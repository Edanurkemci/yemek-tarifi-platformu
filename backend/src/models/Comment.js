const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('Comment', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  recipeId: { type: DataTypes.INTEGER, allowNull: false, field: 'recipe_id' },
  userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
  body: { type: DataTypes.TEXT, allowNull: false },
  rating: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 5 },
}, { tableName: 'comments' });
