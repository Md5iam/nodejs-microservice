import request from 'supertest';

process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/testdb';

const mockClient = {
  query: jest.fn(),
  release: jest.fn(),
};

jest.mock('../src/db/pool', () => ({
  pool: {
    query: jest.fn(),
    connect: jest.fn(() => Promise.resolve(mockClient)),
  },
}));

import app from '../src/app';
import { pool } from '../src/db/pool';

const mockPoolQuery = pool.query as jest.Mock;

describe('Order Service API', () => {
  it('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('order-service');
  });

  it('POST /api/orders returns 400 when items array is empty', async () => {
    const res = await request(app).post('/api/orders').send({
      userId: 'user-1',
      items: [],
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation failed');
    expect(mockClient.query).not.toHaveBeenCalled();
  });

  it('POST /api/orders creates a PENDING order inside a transaction', async () => {
    mockClient.query
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'order-1',
            user_id: 'user-1',
            status: 'PENDING',
            total_amount: '199.98',
            created_at: '2026-12-09T00:00:00.000Z',
            updated_at: '2026-12-09T00:00:00.000Z',
          },
        ],
      }) // INSERT orders
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'item-1',
            order_id: 'order-1',
            product_id: 'prod-1',
            quantity: 2,
            unit_price: '99.99',
          },
        ],
      }) // INSERT order_items
      .mockResolvedValueOnce({}); // COMMIT

    const res = await request(app)
      .post('/api/orders')
      .send({
        userId: 'user-1',
        items: [{ productId: 'prod-1', quantity: 2, unitPrice: 99.99 }],
      });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('PENDING');
    expect(res.body.data.totalAmount).toBe(199.98);
    expect(res.body.data.items).toHaveLength(1);
    expect(mockClient.release).toHaveBeenCalled();
  });

  it('GET /api/orders/:id returns 404 when order does not exist', async () => {
    mockPoolQuery.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).get('/api/orders/missing-id');

    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Order not found');
  });
});