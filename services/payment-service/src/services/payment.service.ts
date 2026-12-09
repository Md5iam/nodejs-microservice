import { randomUUID } from 'crypto';
import { pool } from '../db/pool';
import { ProcessPaymentDto } from '../dtos/payment.dto';
import { AppError } from '../middlewares/errorHandler';

export interface Payment {
  id: string;
  orderId: string;
  userId: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'REFUNDED';
  idempotencyKey: string;
  createdAt: string;
  updatedAt: string;
}

function mapRowToPayment(row: any): Payment {
  return {
    id: row.id,
    orderId: row.order_id,
    userId: row.user_id,
    amount: Number(row.amount),
    currency: row.currency,
    status: row.status,
    idempotencyKey: row.idempotency_key,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

class PaymentService {
  async processPayment(dto: ProcessPaymentDto): Promise<Payment> {
    const existing = await pool.query(
      'SELECT * FROM payments WHERE idempotency_key = $1',
      [dto.idempotencyKey]
    );
    if (existing.rows.length > 0) {
      return mapRowToPayment(existing.rows[0]);
    }

    try {
      const result = await pool.query(
        `INSERT INTO payments (id, order_id, user_id, amount, currency, status, idempotency_key)
         VALUES ($1, $2, $3, $4, $5, 'SUCCEEDED', $6)
         RETURNING *`,
        [
          randomUUID(),
          dto.orderId,
          dto.userId,
          dto.amount,
          dto.currency,
          dto.idempotencyKey,
        ]
      );
      return mapRowToPayment(result.rows[0]);
    } catch (err: any) {
      // Handle concurrent duplicate request with same idempotency_key
      if (err.code === '23505') {
        const retryFetch = await pool.query(
          'SELECT * FROM payments WHERE idempotency_key = $1',
          [dto.idempotencyKey]
        );
        return mapRowToPayment(retryFetch.rows[0]);
      }
      throw err;
    }
  }

  async getPaymentById(id: string): Promise<Payment> {
    const result = await pool.query('SELECT * FROM payments WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      throw new AppError('Payment not found', 404);
    }
    return mapRowToPayment(result.rows[0]);
  }

  async getPaymentByOrderId(orderId: string): Promise<Payment> {
    const result = await pool.query(
      'SELECT * FROM payments WHERE order_id = $1 ORDER BY created_at DESC LIMIT 1',
      [orderId]
    );
    if (result.rows.length === 0) {
      throw new AppError('Payment not found for this order', 404);
    }
    return mapRowToPayment(result.rows[0]);
  }

  async refundPayment(id: string): Promise<Payment> {
    const result = await pool.query(
      `UPDATE payments
       SET status = 'REFUNDED', updated_at = NOW()
       WHERE id = $1 AND status = 'SUCCEEDED'
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      const payment = await this.getPaymentById(id);
      throw new AppError(
        `Cannot refund payment with status "${payment.status}"`,
        409
      );
    }

    return mapRowToPayment(result.rows[0]);
  }
}

export const paymentService = new PaymentService();