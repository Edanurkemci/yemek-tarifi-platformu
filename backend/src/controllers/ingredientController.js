const { Ingredient } = require('../models');

async function listIngredients(req, res, next) {
  try {
    const items = await Ingredient.findAll({ order: [['name', 'ASC']] });
    return res.json({ ingredients: items });
  } catch (err) {
    return next(err);
  }
}

async function createIngredient(req, res, next) {
  try {
    const { name, defaultUnit } = req.body;
    const normalizedName = name.trim();

    const existing = await Ingredient.findOne({ where: { name: normalizedName } });
    if (existing) {
      return res.status(409).json({ error: 'Bu malzeme zaten mevcut.' });
    }

    const ingredient = await Ingredient.create({
      name: normalizedName,
      defaultUnit: (defaultUnit || 'adet').trim(),
    });

    return res.status(201).json({ ingredient });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listIngredients, createIngredient };
