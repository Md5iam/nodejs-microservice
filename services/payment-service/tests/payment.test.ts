import request from 'supertest';

process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/testdb';

jest.mock('../src/db/pool', () => ({
  pool: {
    query: jest.fn(),
  },
}));

import app from '../src/app';
import { pool } from '../src/db/pool';

const mockQuery = pool.query as jest.Mock;

describe('Payment Service API', () => {
  it('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('payment-service');
  });

  it('POST /api/payments returns 400 when amount is invalid', async () => {
    const res = await request(app).post('/api/payments').send({
      orderId: 'order-1',
      userId: 'user-1',
      amount: -50,
      idempotencyKey: 'key-1',
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation failed');
    expect(mockQuery).not.toHaveBeenCalled();
  });

  it('POST /api/payments returns existing payment for duplicate idempotencyKey', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          id: 'pay-existing-1',
          order_id: 'order-1',
          user_id: 'user-1',
          amount: '199.98',
          currency: 'USD',
          status: 'SUCCEEDED',
          idempotency_key: 'key-1',
          created_at: '2026-12-09T00:00:00.000Z',
          updated_at: '2026-12-09T00:00:00.000Z',
        },
      ],
    });

    const res = await request(app).post('/api/payments').send({
      orderId: 'order-1',
      userId: 'user-1',
      amount: 199.98,
      idempotencyKey: 'key-1',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.id).toBe('pay-existing-1');
    expect(mockQuery).toHaveBeenCalledTimes(1); // Only SELECT, no second INSERT
  });

  it('POST /api/payments/:id/refund returns 409 if already refunded', async () => {
    mockQuery
      .mockResolvedValueOnce({ rows: [] }) // UPDATE WHERE status='SUCCEEDED' matches 0 rows
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'pay-1',
            order_id: 'order-1',
            user_id: 'user-1',
            amount: '199.98',
            currency: 'USD',
            status: 'REFUNDED',
            idempotency_key: 'key-1',
            created_at: '2026-12-09T00:00:00.000Z',
            updated_at: '2026-12-09T00:00:00.000Z',
          },
        ],
      });

    const res = await request(app).post('/api/payments/pay-1/refund');

    expect(res.status).toBe(409);
    expect(res.body.message).toContain('REFUNDED');
  });
});