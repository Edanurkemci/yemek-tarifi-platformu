require('dotenv').config();
const { createClient } = require('redis');

const redisClient = createClient({
  socket: {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: Number(process.env.REDIS_PORT || 6379),
    reconnectStrategy: (retries) => Math.min(retries * 100, 2000),
  },
  password: process.env.REDIS_PASSWORD || undefined,
});

redisClient.on('error', (err) => {
  console.error('Redis Client Error:', err.message);
});

let isConnecting = false;

async function connectRedis() {
  if (redisClient.isOpen) return redisClient;
  if (!isConnecting) {
    isConnecting = true;
    try {
      await redisClient.connect();
    } finally {
      isConnecting = false;
    }
  }
  return redisClient;
}

module.exports = { redisClient, connectRedis };
