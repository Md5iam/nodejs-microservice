import request from 'supertest';

// Set dummy env var before importing app (since env.ts checks DATABASE_URL)
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/testdb';

// Mock the PostgreSQL pool so tests never touch Neon
jest.mock('../src/db/pool', () => ({
  pool: {
    query: jest.fn(),
  },
}));

import app from '../src/app';
import { pool } from '../src/db/pool';

const mockQuery = pool.query as jest.Mock;

describe('Inventory Service API', () => {
  it('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('inventory-service');
  });

  it('POST /api/products returns 400 when price is negative (Zod validation)', async () => {
    const res = await request(app).post('/api/products').send({
      name: 'Mouse',
      sku: 'MOU-001',
      price: -10,
      stock: 5,
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation failed');
    expect(mockQuery).not.toHaveBeenCalled();
  });

  it('POST /api/inventory/reserve returns 409 when stock is insufficient', async () => {
    // 1st query (UPDATE) returns 0 rows; 2nd query (getProductById) returns product with 1 available
    mockQuery
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'prod-1',
            name: 'Laptop',
            sku: 'LAP-001',
            price: '1200.00',
            stock: 5,
            reserved: 4,
            created_at: '2026-12-09T00:00:00.000Z',
          },
        ],
      });

    const res = await request(app).post('/api/inventory/reserve').send({
      productId: 'prod-1',
      quantity: 2,
    });

    expect(res.status).toBe(409);
    expect(res.body.message).toContain('Insufficient stock');
  });

  it('POST /api/inventory/reserve returns 200 when stock is available', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          id: 'prod-1',
          name: 'Laptop',
          sku: 'LAP-001',
          price: '1200.00',
          stock: 5,
          reserved: 2,
          created_at: '2026-12-09T00:00:00.000Z',
        },
      ],
    });

    const res = await request(app).post('/api/inventory/reserve').send({
      productId: 'prod-1',
      quantity: 2,
    });

    expect(res.status).toBe(200);
    expect(res.body.data.reserved).toBe(2);
    expect(res.body.data.price).toBe(1200);
  });
});