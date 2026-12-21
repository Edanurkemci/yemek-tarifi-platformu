const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('Ingredient', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING(120), allowNull: false, unique: true },
  defaultUnit: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'adet', field: 'default_unit' },
}, { tableName: 'ingredients' });
