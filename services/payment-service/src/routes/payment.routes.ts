import { Router } from 'express';
import { paymentController } from '../controllers/payment.controller';
import { processPaymentSchema } from '../dtos/payment.dto';
import { validateBody } from '../middlewares/validate';

const router = Router();

router.post('/payments', validateBody(processPaymentSchema), (req, res, next) =>
  paymentController.processPayment(req, res, next)
);
router.get('/payments/order/:orderId', (req, res, next) =>
  paymentController.getPaymentByOrderId(req, res, next)
);
router.get('/payments/:id', (req, res, next) =>
  paymentController.getPaymentById(req, res, next)
);
router.post('/payments/:id/refund', (req, res, next) =>
  paymentController.refundPayment(req, res, next)
);

export default router;