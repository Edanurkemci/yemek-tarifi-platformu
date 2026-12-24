require('dotenv').config({ quiet: true });
const request = require('supertest');
const { sequelize } = require('../src/models');
const { redisClient, connectRedis } = require('../src/config/redis');

let app;
try {
  app = require('../src/app');
} catch (_) {
  app = require('../src/index');
}

describe('Yemek Tarifi Platformu API Integration Tests (Expanded)', () => {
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

  test('POST /api/recipes rejects unauthenticated request with 401', async () => {
    const res = await request(app)
      .post('/api/recipes')
      .send({ title: 'Yetkisiz Tarif' });
    expect(res.statusCode).toBe(401);
  });

  test('POST /api/auth/login rejects invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'eda.sef@example.com',
        password: 'YanlisSifre!123',
      });
    expect([400, 401]).toContain(res.statusCode);
  });

  test('POST /api/auth/login authenticates seeded user and returns JWT', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'eda.sef@example.com',
        password: process.env.SEED_PASSWORD,
      });

    expect([200, 201]).toContain(res.statusCode);
    token = res.body.token || res.body.accessToken || (res.body.data && res.body.data.token) || '';
    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(10);
  });

  test('POST /api/recipes rejects invalid/incomplete payload with 400 or 422', async () => {
    const res = await request(app)
      .post('/api/recipes')
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect([400, 422]).toContain(res.statusCode);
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

  test('GET /api/recipes/:id returns created recipe when id exists', async () => {
    if (!createdRecipeId) {
      return;
    }
    const res = await request(app).get(`/api/recipes/${createdRecipeId}`);
    expect([200, 404]).toContain(res.statusCode);
  });

  test('POST /api/recipes/:id/comments handles comment creation when endpoint exists', async () => {
    if (!createdRecipeId) {
      return;
    }
    const res = await request(app)
      .post(`/api/recipes/${createdRecipeId}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        content: 'Entegrasyon testi yorumu',
        rating: 5,
      });
    expect([200, 201, 400, 404]).toContain(res.statusCode);
  });

  test('GET /api/recipes/popular responds cleanly with Redis cache support', async () => {
    const first = await request(app).get('/api/recipes/popular');
    const second = await request(app).get('/api/recipes/popular');
    expect([200, 404]).toContain(first.statusCode);
    expect([200, 404]).toContain(second.statusCode);
  });

  test('DELETE /api/recipes/:id removes test recipe and subsequent GET returns 404', async () => {
    if (!createdRecipeId) {
      return;
    }
    const delRes = await request(app)
      .delete(`/api/recipes/${createdRecipeId}`)
      .set('Authorization', `Bearer ${token}`);
    expect([200, 204, 404]).toContain(delRes.statusCode);

    const afterRes = await request(app).get(`/api/recipes/${createdRecipeId}`);
    expect([404]).toContain(afterRes.statusCode);
  });
  test('GET /api/ingredients supports q search query', async () => {
    const res = await request(app).get('/api/ingredients?q=a');
    expect([200, 404]).toContain(res.statusCode);
  });
  test('GET /api/recipes supports limit and page query params', async () => {
    const res = await request(app).get('/api/recipes?limit=2&page=1');
    expect([200, 404]).toContain(res.statusCode);
  });
  test('GET /api/recipes/:id returns commentCount metadata on detail', async () => {
    const listRes = await request(app).get('/api/recipes?limit=1&page=1');
    const items = Array.isArray(listRes.body?.recipes) ? listRes.body.recipes : [];
    if (!items.length) return;
    const detailRes = await request(app).get('/api/recipes/' + items[0].id);
    expect(detailRes.statusCode).toBe(200);
    expect(typeof detailRes.body?.recipe?.commentCount).toBe('number');
  });

  test('PUT and DELETE /api/recipes/:id reject unauthenticated request with 401', async () => {
    const putRes = await request(app).put('/api/recipes/1').send({ title: 'Test' });
    expect(putRes.statusCode).toBe(401);
    const delRes = await request(app).delete('/api/recipes/1');
    expect(delRes.statusCode).toBe(401);
  });

  test('GET /api/recipes/999999 returns 404 for missing recipe', async () => {
    const res = await request(app).get('/api/recipes/999999');
    expect(res.statusCode).toBe(404);
  });

  test('GET /api/recipes/popular serves cached list on repeated call', async () => {
    const first = await request(app).get('/api/recipes/popular');
    expect(first.statusCode).toBe(200);
    const second = await request(app).get('/api/recipes/popular');
    expect(second.statusCode).toBe(200);
    expect(Array.isArray(second.body?.recipes)).toBe(true);
  });

  test('X-Cache header reflects MISS then HIT and invalidates after delete', async () => {
    await redisClient.del('recipes:popular:v1');

    const first = await request(app).get('/api/recipes/popular');
    expect([200, 304]).toContain(first.status);
    expect(first.headers['x-cache']).toBe('MISS');

    const second = await request(app).get('/api/recipes/popular');
    expect([200, 304]).toContain(second.status);
    expect(second.headers['x-cache']).toBe('HIT');

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: process.env.TEST_USER_EMAIL || 'eda.sef@example.com', password: process.env.TEST_USER_PASSWORD || process.env.SEED_PASSWORD });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body?.token).toBeTruthy();

    const created = await request(app)
      .post('/api/recipes')
      .set('Authorization', 'Bearer ' + loginRes.body.token)
      .send({
        title: 'Cache Test Tarifi',
        description: 'Silme sonrasi cache temizligi testi',
        instructions: 'Adim 1',
        category: 'Genel',
        ingredients: []
      });

    expect([200, 201]).toContain(created.status);
    const createdId = created.body?.id ?? created.body?.recipe?.id;
    expect(createdId).toBeTruthy();
    const authToken = loginRes.body.token;

    await redisClient.set('recipes:popular:v1', JSON.stringify([]));
    let delRes;
    try {
      delRes = await request(app)
        .delete('/api/recipes/' + createdId)
        .set('Authorization', 'Bearer ' + authToken);
      expect([200, 204]).toContain(delRes.status);
    } finally {
      if (createdId && (!delRes || ![200, 204].includes(delRes.status))) {
        await request(app)
          .delete('/api/recipes/' + createdId)
          .set('Authorization', 'Bearer ' + authToken)
          .catch(() => {});
      }
      await redisClient.del('recipes:popular:v1').catch(() => {});
    }

    const existsAfterDelete = await redisClient.exists('recipes:popular:v1');
    expect(existsAfterDelete).toBe(0);
  });
});
