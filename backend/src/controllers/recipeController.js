const { Op } = require('sequelize');
const { sequelize, Recipe, Ingredient, RecipeIngredient, User, Comment } = require('../models');
const { redisClient, connectRedis } = require('../config/redis');
const { sanitizePlainText } = require('../utils/sanitize');

const POPULAR_TTL = Number(process.env.REDIS_POPULAR_TTL || 120);
const POPULAR_CACHE_KEY = 'recipes:popular:v1';

async function invalidateRecipeCaches(recipeId) {
  try {
    await connectRedis();
    if (!redisClient.isOpen) return;
    const keys = [POPULAR_CACHE_KEY];
    if (recipeId) {
      keys.push(`recipes:detail:${recipeId}:v1`);
    }
    await redisClient.del(keys);
  } catch (err) {
    console.warn('Redis cache invalidation skipped:', err.message);
  }
}

async function attachIngredients(recipeId, ingredientsInput, transaction) {
  if (!Array.isArray(ingredientsInput) || ingredientsInput.length === 0) return;

  for (const item of ingredientsInput) {
    const cleanName = String(item.name || '').trim();
    if (!cleanName) continue;

    const [ingredient] = await Ingredient.findOrCreate({
      where: { name: cleanName },
      defaults: {
        name: cleanName,
        defaultUnit: String(item.unit || 'adet').trim() || 'adet',
      },
      transaction,
    });

    await RecipeIngredient.create(
      {
        recipeId,
        ingredientId: ingredient.id,
        quantity: String(item.quantity || '1 porsiyon').trim(),
      },
      { transaction }
    );
  }
}

async function listRecipes(req, res, next) {
  try {
    const { category, q, limit, page } = req.query;
    const where = {};

    if (category && String(category).trim()) {
      where.category = String(category).trim();
    }

    if (q && String(q).trim()) {
      const term = `%${String(q).trim()}%`;
      where[Op.or] = [
        { title: { [Op.like]: term } },
        { description: { [Op.like]: term } },
        { category: { [Op.like]: term } },
      ];
    }

    const pageSize = Math.min(Math.max(parseInt(limit, 10) || 0, 0), 100);
    const pageNo = Math.max(parseInt(page, 10) || 1, 1);

    const { rows: recipes, count } = await Recipe.findAndCountAll({
      where,
      distinct: true,
      ...(pageSize ? { limit: pageSize, offset: (pageNo - 1) * pageSize } : {}),
      include: [
        { model: User, as: 'author', attributes: ['id', 'name'] },
        {
          model: Ingredient,
          as: 'ingredients',
          attributes: ['id', 'name', 'defaultUnit'],
          through: { attributes: ['quantity'] },
        },
      ],
      order: [['createdAt', 'DESC'], ['id', 'DESC']],
    });
    const totalPages = pageSize ? Math.max(Math.ceil(count / pageSize), 1) : 1;
    return res.json({ source: 'database', recipes, total: count, page: pageNo, totalPages });
  } catch (err) {
    return next(err);
  }
}

async function getPopularRecipes(req, res, next) {
  try {
    try {
      await connectRedis();
      if (redisClient.isOpen) {
        const cached = await redisClient.get(POPULAR_CACHE_KEY);
        if (cached) {
          res.setHeader('X-Cache', 'HIT');
          return res.json({ source: 'redis-cache', recipes: JSON.parse(cached) });
        }
      }
    } catch (redisErr) {
      console.warn('Redis read fallback to MySQL:', redisErr.message);
    }

    const recipes = await Recipe.findAll({
      include: [
        { model: User, as: 'author', attributes: ['id', 'name'] },
        {
          model: Ingredient,
          as: 'ingredients',
          attributes: ['id', 'name', 'defaultUnit'],
          through: { attributes: ['quantity'] },
        },
      ],
      order: [
        ['viewCount', 'DESC'],
        ['createdAt', 'DESC'],
      ],
      limit: 10,
    });

    try {
      await connectRedis();
      if (redisClient.isOpen) {
        await redisClient.set(POPULAR_CACHE_KEY, JSON.stringify(recipes), {
          EX: POPULAR_TTL,
        });
      }
    } catch (redisWriteErr) {
      console.warn('Redis write skipped:', redisWriteErr.message);
    }

    res.setHeader('X-Cache', 'MISS');
    return res.json({ source: 'database', recipes });
  } catch (err) {
    return next(err);
  }
}

async function getRecipeById(req, res, next) {
  try {
    const recipeId = Number(req.params.id);
    if (!Number.isInteger(recipeId) || recipeId <= 0) {
      return res.status(400).json({ error: 'Gecersiz tarif ID.' });
    }

    const detailKey = `recipes:detail:${recipeId}:v1`;
    try {
      await connectRedis();
      if (redisClient.isOpen) {
        const cached = await redisClient.get(detailKey);
        if (cached) {
          res.setHeader('X-Cache', 'HIT');
          await Recipe.increment('viewCount', { by: 1, where: { id: recipeId } });
          return res.json({ source: 'redis-cache', recipe: JSON.parse(cached) });
        }
      }
    } catch (redisErr) {
      console.warn('Redis detail read fallback:', redisErr.message);
    }

    const recipe = await Recipe.findByPk(recipeId, {
      include: [
        { model: User, as: 'author', attributes: ['id', 'name'] },
        {
          model: Ingredient,
          as: 'ingredients',
          attributes: ['id', 'name', 'defaultUnit'],
          through: { attributes: ['quantity'] },
        },
        {
          model: Comment,
          as: 'comments',
          include: [{ model: User, as: 'author', attributes: ['id', 'name'] }],
          order: [['createdAt', 'DESC']],
        },
      ],
    });

    if (!recipe) {
      return res.status(404).json({ error: 'Tarif bulunamadi.' });
    }

    await recipe.increment('viewCount', { by: 1 });
    await recipe.reload();
    const commentsArr = Array.isArray(recipe.comments) ? recipe.comments : [];
    const validRatings = commentsArr.map((x) => Number(x.rating)).filter((n) => Number.isFinite(n) && n > 0);
    const averageRating = validRatings.length ? Number((validRatings.reduce((a, b) => a + b, 0) / validRatings.length).toFixed(1)) : null;
    const payload = { ...recipe.toJSON(), commentCount: commentsArr.length, averageRating };

    try {
      await connectRedis();
      if (redisClient.isOpen) {
        await redisClient.set(detailKey, JSON.stringify(payload), { EX: POPULAR_TTL });
      }
    } catch (redisWriteErr) {
      console.warn('Redis detail write skipped:', redisWriteErr.message);
    }

    return res.json({ source: 'database', recipe: payload });
  } catch (err) {
    return next(err);
  }
}

async function createRecipe(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { title, description, instructions, prepTimeMinutes, category, ingredients } = req.body;

    const recipe = await Recipe.create(
      {
        userId: req.user.id,
        title: sanitizePlainText(title),
        description: sanitizePlainText(description),
        instructions: sanitizePlainText(instructions),
        prepTimeMinutes: Number(prepTimeMinutes) || 15,
        category: sanitizePlainText(category || 'Genel') || 'Genel',
      },
      { transaction: t }
    );

    await attachIngredients(recipe.id, ingredients, t);
    await t.commit();

    await invalidateRecipeCaches(recipe.id);

    const fullRecipe = await Recipe.findByPk(recipe.id, {
      include: [
        { model: User, as: 'author', attributes: ['id', 'name'] },
        {
          model: Ingredient,
          as: 'ingredients',
          attributes: ['id', 'name', 'defaultUnit'],
          through: { attributes: ['quantity'] },
        },
      ],
    });

    return res.status(201).json({ recipe: fullRecipe });
  } catch (err) {
    await t.rollback();
    return next(err);
  }
}

async function updateRecipe(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const recipeId = Number(req.params.id);
    const recipe = await Recipe.findByPk(recipeId, { transaction: t });

    if (!recipe) {
      await t.rollback();
      return res.status(404).json({ error: 'Tarif bulunamadi.' });
    }

    if (recipe.userId !== req.user.id && req.user.role !== 'admin') {
      await t.rollback();
      return res.status(403).json({ error: 'Bu tarifi guncelleme yetkiniz yok.' });
    }

    const { title, description, instructions, prepTimeMinutes, category, ingredients } = req.body;
    await recipe.update(
      {
        title: title !== undefined ? sanitizePlainText(title) : recipe.title,
        description: description !== undefined ? sanitizePlainText(description) : recipe.description,
        instructions: instructions !== undefined ? sanitizePlainText(instructions) : recipe.instructions,
        prepTimeMinutes:
          prepTimeMinutes !== undefined ? Number(prepTimeMinutes) : recipe.prepTimeMinutes,
        category: category !== undefined ? (sanitizePlainText(category) || recipe.category) : recipe.category,
      },
      { transaction: t }
    );

    if (Array.isArray(ingredients)) {
      await RecipeIngredient.destroy({ where: { recipeId }, transaction: t });
      await attachIngredients(recipeId, ingredients, t);
    }

    await t.commit();
    await invalidateRecipeCaches(recipeId);

    const updated = await Recipe.findByPk(recipeId, {
      include: [
        { model: User, as: 'author', attributes: ['id', 'name'] },
        {
          model: Ingredient,
          as: 'ingredients',
          attributes: ['id', 'name', 'defaultUnit'],
          through: { attributes: ['quantity'] },
        },
      ],
    });

    return res.json({ recipe: updated });
  } catch (err) {
    await t.rollback();
    return next(err);
  }
}

async function deleteRecipe(req, res, next) {
  try {
    const recipeId = Number(req.params.id);
    const recipe = await Recipe.findByPk(recipeId);

    if (!recipe) {
      return res.status(404).json({ error: 'Tarif bulunamadi.' });
    }

    if (recipe.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Bu tarifi silme yetkiniz yok.' });
    }

    await recipe.destroy();
    await invalidateRecipeCaches(recipeId);

    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
}

async function addComment(req, res, next) {
  try {
    const recipeId = Number(req.params.id);
    const recipe = await Recipe.findByPk(recipeId);
    if (!recipe) {
      return res.status(404).json({ error: 'Tarif bulunamadi.' });
    }

    const { body, rating } = req.body;
    const comment = await Comment.create({
      recipeId,
      userId: req.user.id,
      body: sanitizePlainText(body),
      rating: Number(rating) || 5,
    });

    await invalidateRecipeCaches(recipeId);

    const created = await Comment.findByPk(comment.id, {
      include: [{ model: User, as: 'author', attributes: ['id', 'name'] }],
    });

    return res.status(201).json({ comment: created });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listRecipes,
  getPopularRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  addComment,
};
