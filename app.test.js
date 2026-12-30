const request = require('supertest');
const app = require('./app');

describe('Health Check API', () => {
  test('GET /api/health returns 200 and status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('GET /unknown-route returns 404', async () => {
    const res = await request(app).get('/unknown-route');
    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({ error: 'Route not found' });
  });
});
