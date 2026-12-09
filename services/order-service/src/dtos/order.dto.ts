import { z } from 'zod';

export const orderItemSchema = z.object({
  productId: z.string().trim().min(1, 'productId is required'),
  quantity: z.number().int().positive('Quantity must be a positive integer'),
  unitPrice: z.number().positive('unitPrice must be greater than 0'),
});

export const createOrderSchema = z.object({
  userId: z.string().trim().min(1, 'userId is required'),
  items: z.array(orderItemSchema).min(1, 'Order must contain at least one item'),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED']),
});

export type CreateOrderDto = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusDto = z.infer<typeof updateOrderStatusSchema>;