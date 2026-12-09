import { NextFunction, Request, Response } from 'express';
import { paymentService } from '../services/payment.service';

export class PaymentController {
  async processPayment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const payment = await paymentService.processPayment(req.body);
      res.status(201).json({ status: 'success', data: payment });
    } catch (err) {
      next(err);
    }
  }

  async getPaymentById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const payment = await paymentService.getPaymentById(req.params.id);
      res.status(200).json({ status: 'success', data: payment });
    } catch (err) {
      next(err);
    }
  }

  async getPaymentByOrderId(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const payment = await paymentService.getPaymentByOrderId(req.params.orderId);
      res.status(200).json({ status: 'success', data: payment });
    } catch (err) {
      next(err);
    }
  }

  async refundPayment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const payment = await paymentService.refundPayment(req.params.id);
      res.status(200).json({ status: 'success', data: payment });
    } catch (err) {
      next(err);
    }
  }
}

export const paymentController = new PaymentController();