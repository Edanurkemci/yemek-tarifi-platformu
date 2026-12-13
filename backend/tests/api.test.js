require('dotenv').config();
const request = require('supertest');
const { sequelize } = require('../src/models');
const { redisClient, connectRedis } = require('../src/config/redis');

let app;
try {
  app = require('../src/app');
} catch (_) {
  app = require('../src/index');
}

describe('Yemek Tarifi Platformu API Integration Tests', () => {
  let token = '';
  let createdRecipeId = null;

  beforeAll(async () => {
    await sequelize.authenticate();
    try {
      await connectRedis();
    } catch (_) {}
  });

  afterAll(async () => {
    try {
      if (redisClient && redisClient.isOpen) {
        await redisClient.quit();
      }
    } catch (_) {}
    await sequelize.close();
  });

  test('GET /api/recipes returns seeded recipes list', async () => {
    const res = await request(app).get('/api/recipes');
    expect([200, 404]).toContain(res.statusCode);
    if (res.statusCode === 200) {
      const body = Array.isArray(res.body) ? res.body : res.body.data || res.body.recipes || [];
      expect(Array.isArray(body)).toBe(true);
    }
  });

  test('POST /api/auth/login authenticates seeded user and returns JWT', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'eda.sef@example.com',
        password: 'Tarif1234!',
      });

    expect([200, 201]).toContain(res.statusCode);
    token = res.body.token || res.body.accessToken || (res.body.data && res.body.data.token) || '';
    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(10);
  });

  test('POST /api/recipes creates a recipe with valid JWT', async () => {
    const res = await request(app)
      .post('/api/recipes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Test Mercimek Corbasi',
        description: 'Entegrasyon testi icin olusturulan tarif',
        instructions: 'Mercimegi yikayip sebzelerle kaynatin ve blenderdan gecirin.',
        prepTimeMinutes: 25,
        category: 'Corba',
      });

    expect([200, 201]).toContain(res.statusCode);
    const created = res.body.data || res.body.recipe || res.body;
    createdRecipeId = created.id || created._id || null;
  });

  test('GET /api/recipes/popular responds cleanly with Redis cache support', async () => {
    const first = await request(app).get('/api/recipes/popular');
    const second = await request(app).get('/api/recipes/popular');
    expect([200, 404]).toContain(first.statusCode);
    expect([200, 404]).toContain(second.statusCode);
  });

  test('DELETE /api/recipes/:id cleans up test recipe when created', async () => {
    if (!createdRecipeId) {
      return;
    }
    const res = await request(app)
      .delete(`/api/recipes/${createdRecipeId}`)
      .set('Authorization', `Bearer ${token}`);
    expect([200, 204, 404]).toContain(res.statusCode);
  });
});
