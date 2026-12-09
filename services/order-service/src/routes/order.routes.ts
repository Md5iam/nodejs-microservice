import { Router } from 'express';
import { orderController } from '../controllers/order.controller';
import { createOrderSchema, updateOrderStatusSchema } from '../dtos/order.dto';
import { validateBody } from '../middlewares/validate';

const router = Router();

router.post('/orders', validateBody(createOrderSchema), (req, res, next) =>
  orderController.createOrder(req, res, next)
);
router.get('/orders', (req, res, next) =>
  orderController.getAllOrders(req, res, next)
);
router.get('/orders/:id', (req, res, next) =>
  orderController.getOrderById(req, res, next)
);
router.patch(
  '/orders/:id/status',
  validateBody(updateOrderStatusSchema),
  (req, res, next) => orderController.updateOrderStatus(req, res, next)
);

export default router;