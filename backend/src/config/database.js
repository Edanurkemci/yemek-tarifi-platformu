require('dotenv').config({ quiet: true });
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'yemek_tarifi_db',
  process.env.DB_USER || 'tarif_user',
  process.env.DB_PASSWORD || 'Tarif1234!',
  {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    dialect: 'mysql',
    logging: false,
    dialectOptions: {
      allowPublicKeyRetrieval: true,
    },
    define: {
      underscored: true,
      timestamps: true,
    },
  }
);

module.exports = { sequelize };
