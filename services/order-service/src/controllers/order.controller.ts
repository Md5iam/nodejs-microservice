import { NextFunction, Request, Response } from 'express';
import { orderService } from '../services/order.service';

export class OrderController {
  async createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const order = await orderService.createOrder(req.body);
      res.status(201).json({ status: 'success', data: order });
    } catch (err) {
      next(err);
    }
  }

  async getAllOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId =
        typeof req.query.userId === 'string' ? req.query.userId : undefined;
      const orders = await orderService.getAllOrders(userId);
      res.status(200).json({ status: 'success', data: orders });
    } catch (err) {
      next(err);
    }
  }

  async getOrderById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const order = await orderService.getOrderById(req.params.id);
      res.status(200).json({ status: 'success', data: order });
    } catch (err) {
      next(err);
    }
  }

  async updateOrderStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const order = await orderService.updateOrderStatus(req.params.id, req.body);
      res.status(200).json({ status: 'success', data: order });
    } catch (err) {
      next(err);
    }
  }
}

export const orderController = new OrderController();