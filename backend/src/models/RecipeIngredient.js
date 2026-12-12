const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('RecipeIngredient', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  recipeId: { type: DataTypes.INTEGER, allowNull: false, field: 'recipe_id' },
  ingredientId: { type: DataTypes.INTEGER, allowNull: false, field: 'ingredient_id' },
  quantity: { type: DataTypes.STRING(60), allowNull: false },
}, { tableName: 'recipe_ingredients', timestamps: false });
