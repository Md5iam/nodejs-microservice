import { randomUUID } from 'crypto';
import { pool } from '../db/pool';
import { CreateProductDto, StockChangeDto } from '../dtos/inventory.dto';
import { AppError } from '../middlewares/errorHandler';

export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  reserved: number;
  createdAt: string;
}

function mapRowToProduct(row: any): Product {
  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    price: Number(row.price), // pg returns NUMERIC as string
    stock: row.stock,
    reserved: row.reserved,
    createdAt: row.created_at,
  };
}

class InventoryService {
  async createProduct(dto: CreateProductDto): Promise<Product> {
    const id = randomUUID();
    try {
      const result = await pool.query(
        `INSERT INTO products (id, name, sku, price, stock)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [id, dto.name, dto.sku, dto.price, dto.stock]
      );
      return mapRowToProduct(result.rows[0]);
    } catch (err: any) {
      // 23505 is PostgreSQL's unique_violation error code (duplicate SKU)
      if (err.code === '23505') {
        throw new AppError(`Product with SKU "${dto.sku}" already exists`, 409);
      }
      throw err;
    }
  }

  async getAllProducts(): Promise<Product[]> {
    const result = await pool.query(
      'SELECT * FROM products ORDER BY created_at DESC'
    );
    return result.rows.map(mapRowToProduct);
  }

  async getProductById(id: string): Promise<Product> {
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      throw new AppError('Product not found', 404);
    }
    return mapRowToProduct(result.rows[0]);
  }

  async reserveStock(dto: StockChangeDto): Promise<Product> {
    const result = await pool.query(
      `UPDATE products
       SET reserved = reserved + $1
       WHERE id = $2 AND (stock - reserved) >= $1
       RETURNING *`,
      [dto.quantity, dto.productId]
    );

    if (result.rows.length === 0) {
      // Check whether the product doesn't exist or simply lacks stock
      const product = await this.getProductById(dto.productId);
      const available = product.stock - product.reserved;
      throw new AppError(
        `Insufficient stock. Available: ${available}, requested: ${dto.quantity}`,
        409
      );
    }

    return mapRowToProduct(result.rows[0]);
  }

  async releaseStock(dto: StockChangeDto): Promise<Product> {
    const result = await pool.query(
      `UPDATE products
       SET reserved = reserved - $1
       WHERE id = $2 AND reserved >= $1
       RETURNING *`,
      [dto.quantity, dto.productId]
    );

    if (result.rows.length === 0) {
      const product = await this.getProductById(dto.productId);
      throw new AppError(
        `Cannot release ${dto.quantity}; only ${product.reserved} reserved`,
        409
      );
    }

    return mapRowToProduct(result.rows[0]);
  }
}

export const inventoryService = new InventoryService();