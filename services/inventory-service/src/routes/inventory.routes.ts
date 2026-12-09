import { Router } from 'express';
import { inventoryController } from '../controllers/inventory.controller';
import { createProductSchema, stockChangeSchema } from '../dtos/inventory.dto';
import { validateBody } from '../middlewares/validate';

const router = Router();

router.post('/products', validateBody(createProductSchema), (req, res, next) =>
  inventoryController.createProduct(req, res, next)
);
router.get('/products', (req, res, next) =>
  inventoryController.getAllProducts(req, res, next)
);
router.get('/products/:id', (req, res, next) =>
  inventoryController.getProductById(req, res, next)
);
router.post('/inventory/reserve', validateBody(stockChangeSchema), (req, res, next) =>
  inventoryController.reserveStock(req, res, next)
);
router.post('/inventory/release', validateBody(stockChangeSchema), (req, res, next) =>
  inventoryController.releaseStock(req, res, next)
);

export default router;