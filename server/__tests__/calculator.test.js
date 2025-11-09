const request = require('supertest');
const app = require('../index');

describe('Food Store Calculator API', () => {
  test('GET /api/products returns product list', async () => {
    const res = await request(app).get('/api/products');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'Red set', price: 50 })
      ])
    );
  });

  test('POST /api/calculate applies pair discount', async () => {
    const res = await request(app)
      .post('/api/calculate')
      .send({ items: { orange: 2 } });
    expect(res.statusCode).toBe(200);
    expect(res.body.finalTotal).toBeCloseTo(228, 1);
  });

  test('POST /api/calculate applies member discount', async () => {
    const res = await request(app)
      .post('/api/calculate')
      .send({ items: { pink: 2 }, memberCard: '1234' });
    expect(res.statusCode).toBe(200);
    expect(res.body.finalTotal).toBeCloseTo(136.8, 1);
  });

  test('Rejects second red order within same hour', async () => {
    await request(app).post('/api/calculate').send({ items: { red: 1 } });
    const res = await request(app).post('/api/calculate').send({ items: { red: 1 } });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/Red set already ordered/i);
  });
});
