const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('Recipe', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
  title: { type: DataTypes.STRING(180), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  instructions: { type: DataTypes.TEXT, allowNull: false },
  prepTimeMinutes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 15, field: 'prep_time_minutes' },
  category: { type: DataTypes.STRING(80), allowNull: false, defaultValue: 'Genel' },
  viewCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'view_count' },
}, { tableName: 'recipes' });
