require('dotenv').config();
const bcrypt = require('bcrypt');
const { sequelize, User, Recipe, Ingredient, RecipeIngredient, Comment } = require('./models');
const { redisClient, connectRedis } = require('./config/redis');

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    const defaultPasswordHash = await bcrypt.hash(process.env.SEED_PASSWORD, 10);

    const [chefEda] = await User.findOrCreate({
      where: { email: 'eda.sef@example.com' },
      defaults: {
        name: 'Eda Nur',
        email: 'eda.sef@example.com',
        passwordHash: defaultPasswordHash,
        role: 'admin',
      },
    });

    const [userMert] = await User.findOrCreate({
      where: { email: 'mert.gurme@example.com' },
      defaults: {
        name: 'Mert Kaya',
        email: 'mert.gurme@example.com',
        passwordHash: defaultPasswordHash,
        role: 'user',
      },
    });

    const sampleRecipes = [
      {
        authorId: chefEda.id,
        title: 'Kremali Mantarli Makarna',
        description: '20 dakikada hazirlanan pratik ve doyurucu aksam yemegi.',
        instructions: 'Makarnayi haslayin. Mantarlari tereyaginda soteleyip krema ve baharatlari ekleyin, makarna ile harmanlayin.',
        prepTimeMinutes: 20,
        category: 'Ana Yemek',
        viewCount: 42,
        ingredients: [
          { name: 'Penne Makarna', quantity: '1 paket', unit: 'paket' },
          { name: 'Kultur Mantari', quantity: '300 gram', unit: 'gram' },
          { name: 'Sivi Krema', quantity: '200 ml', unit: 'ml' },
        ],
        comment: { userId: userMert.id, body: 'Cok pratik ve tam kivaminda oldu!', rating: 5 },
      },
      {
        authorId: chefEda.id,
        title: 'Firin Sutlac',
        description: 'Uzeri nar gibi kizarmis geleneksel sutlu tatli.',
        instructions: 'Pirinci haslayip sut ve sekerle pisirin. Nisasta ekleyip kivam aldirin, guveclere paylastirip firinda kizartin.',
        prepTimeMinutes: 45,
        category: 'Tatli',
        viewCount: 68,
        ingredients: [
          { name: 'Sut', quantity: '1 litre', unit: 'litre' },
          { name: 'Baldo Pirinc', quantity: '1 cay bardagi', unit: 'cay bardagi' },
          { name: 'Toz Seker', quantity: '1 su bardagi', unit: 'su bardagi' },
        ],
        comment: { userId: userMert.id, body: 'Kivami harika, seker orani tam kararinda.', rating: 5 },
      },
      {
        authorId: userMert.id,
        title: 'Zeytinyagli Enginar',
        description: 'Hafif ve ferahlatan Ege usulu zeytinyagli.',
        instructions: 'Enginar canaklarini limonlu suda bekletin. Garniturleri soteleyip enginarlarin uzerine yerlestirin ve kisik ateste pisirin.',
        prepTimeMinutes: 35,
        category: 'Zeytinyagli',
        viewCount: 25,
        ingredients: [
          { name: 'Canak Enginar', quantity: '4 adet', unit: 'adet' },
          { name: 'Zeytinyagi', quantity: '1 cay bardagi', unit: 'cay bardagi' },
          { name: 'Limon', quantity: '1 adet', unit: 'adet' },
        ],
        comment: { userId: chefEda.id, body: 'Dereotu ile servis edince nefis oluyor.', rating: 4 },
      },
      {
        authorId: userMert.id,
        title: 'Menemen',
        description: 'Kahvaltilarin vazgecilmez klasik lezzeti.',
        instructions: 'Biberleri zeytinyaginda kavurun, kabugu soyulmus domatesleri ekleyip suyunu cektirin, yumurtalari kirip karistirin.',
        prepTimeMinutes: 15,
        category: 'Kahvalti',
        viewCount: 53,
        ingredients: [
          { name: 'Yumurta', quantity: '3 adet', unit: 'adet' },
          { name: 'Domates', quantity: '3 adet', unit: 'adet' },
          { name: 'Yesil Biber', quantity: '2 adet', unit: 'adet' },
        ],
        comment: { userId: chefEda.id, body: 'Ekmek banmalik super bir tarif.', rating: 5 },
      },
    ];

    for (const item of sampleRecipes) {
      const [recipe, created] = await Recipe.findOrCreate({
        where: { title: item.title },
        defaults: {
          userId: item.authorId,
          title: item.title,
          description: item.description,
          instructions: item.instructions,
          prepTimeMinutes: item.prepTimeMinutes,
          category: item.category,
          viewCount: item.viewCount,
        },
      });

      if (created) {
        for (const ing of item.ingredients) {
          const [ingredient] = await Ingredient.findOrCreate({
            where: { name: ing.name },
            defaults: { name: ing.name, defaultUnit: ing.unit },
          });

          await RecipeIngredient.findOrCreate({
            where: { recipeId: recipe.id, ingredientId: ingredient.id },
            defaults: {
              recipeId: recipe.id,
              ingredientId: ingredient.id,
              quantity: ing.quantity,
            },
          });
        }

        await Comment.create({
          recipeId: recipe.id,
          userId: item.comment.userId,
          body: item.comment.body,
          rating: item.comment.rating,
        });
      }
    }

    for (const item of require('./seed-data.json')) {
      const { ingredients, ...fields } = item;
      const [recipe, created] = await Recipe.findOrCreate({
        where: { title: item.title },
        defaults: { ...fields, userId: chefEda.id },
      });
      if (!created) continue;
      for (const ing of ingredients) {
        const [ingredient] = await Ingredient.findOrCreate({
          where: { name: ing.name },
          defaults: { name: ing.name, defaultUnit: ing.unit },
        });
        await RecipeIngredient.findOrCreate({
          where: { recipeId: recipe.id, ingredientId: ingredient.id },
          defaults: { recipeId: recipe.id, ingredientId: ingredient.id, quantity: ing.quantity },
        });
      }
    }

    try {
      await connectRedis();
      if (redisClient.isOpen) {
        await redisClient.del('recipes:popular:v1');
        await redisClient.quit();
      }
    } catch (_) {}

    const totalRecipes = await Recipe.count();
    const totalIngredients = await Ingredient.count();
    console.log(`SEED_OK | Recipes: ${totalRecipes} | Ingredients: ${totalIngredients}`);
    process.exit(0);
  } catch (err) {
    console.error('SEED_ERROR:', err);
    process.exit(1);
  }
}

seed();
