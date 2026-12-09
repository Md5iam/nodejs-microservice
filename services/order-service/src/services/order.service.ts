import { randomUUID } from 'crypto';
import { pool } from '../db/pool';
import { CreateOrderDto, UpdateOrderStatusDto } from '../dtos/order.dto';
import { AppError } from '../middlewares/errorHandler';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  userId: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
}

function mapOrderRow(row: any): Order {
  return {
    id: row.id,
    userId: row.user_id,
    status: row.status,
    totalAmount: Number(row.total_amount),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapItemRow(row: any): OrderItem {
  return {
    id: row.id,
    orderId: row.order_id,
    productId: row.product_id,
    quantity: row.quantity,
    unitPrice: Number(row.unit_price),
  };
}

class OrderService {
  async createOrder(dto: CreateOrderDto): Promise<Order> {
    const orderId = randomUUID();
    const totalAmount = dto.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const orderResult = await client.query(
        `INSERT INTO orders (id, user_id, status, total_amount)
         VALUES ($1, $2, 'PENDING', $3)
         RETURNING *`,
        [orderId, dto.userId, totalAmount]
      );

      const insertedItems: OrderItem[] = [];
      for (const item of dto.items) {
        const itemResult = await client.query(
          `INSERT INTO order_items (id, order_id, product_id, quantity, unit_price)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING *`,
          [randomUUID(), orderId, item.productId, item.quantity, item.unitPrice]
        );
        insertedItems.push(mapItemRow(itemResult.rows[0]));
      }

      await client.query('COMMIT');

      const order = mapOrderRow(orderResult.rows[0]);
      order.items = insertedItems;
      return order;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async getAllOrders(userId?: string): Promise<Order[]> {
    const query = userId
      ? 'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC'
      : 'SELECT * FROM orders ORDER BY created_at DESC';
    const params = userId ? [userId] : [];

    const result = await pool.query(query, params);
    return result.rows.map(mapOrderRow);
  }

  async getOrderById(id: string): Promise<Order> {
    const orderResult = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
    if (orderResult.rows.length === 0) {
      throw new AppError('Order not found', 404);
    }

    const itemsResult = await pool.query(
      'SELECT * FROM order_items WHERE order_id = $1',
      [id]
    );

    const order = mapOrderRow(orderResult.rows[0]);
    order.items = itemsResult.rows.map(mapItemRow);
    return order;
  }

  async updateOrderStatus(id: string, dto: UpdateOrderStatusDto): Promise<Order> {
    const result = await pool.query(
      `UPDATE orders
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [dto.status, id]
    );

    if (result.rows.length === 0) {
      throw new AppError('Order not found', 404);
    }

    return mapOrderRow(result.rows[0]);
  }
}

export const orderService = new OrderService();