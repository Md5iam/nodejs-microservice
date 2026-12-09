import { z } from 'zod';

export const processPaymentSchema = z.object({
  orderId: z.string().trim().min(1, 'orderId is required'),
  userId: z.string().trim().min(1, 'userId is required'),
  amount: z.number().positive('Amount must be greater than 0'),
  currency: z.string().trim().length(3).default('USD'),
  idempotencyKey: z.string().trim().min(1, 'idempotencyKey is required'),
});

export type ProcessPaymentDto = z.infer<typeof processPaymentSchema>;