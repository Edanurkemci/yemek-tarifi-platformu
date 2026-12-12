require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');
const { connectRedis } = require('./config/redis');

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log('MySQL connected and synced.');

    try {
      await connectRedis();
      console.log('Redis connected.');
    } catch (redisErr) {
      console.warn('Redis initial connection warning:', redisErr.message);
    }

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
