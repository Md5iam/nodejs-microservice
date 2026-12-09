import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required'),
  sku: z.string().trim().min(1, 'SKU is required'),
  price: z.number().positive('Price must be greater than 0'),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
});

export const stockChangeSchema = z.object({
  productId: z.string().trim().min(1, 'productId is required'),
  quantity: z.number().int().positive('Quantity must be a positive integer'),
});

export type CreateProductDto = z.infer<typeof createProductSchema>;
export type StockChangeDto = z.infer<typeof stockChangeSchema>;