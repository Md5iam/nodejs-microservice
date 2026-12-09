import { NextFunction, Request, Response } from 'express';
import { inventoryService } from '../services/inventory.service';

export class InventoryController {
  createProduct(req: Request, res: Response, next: NextFunction): void {
    try {
      const product = inventoryService.createProduct(req.body);
      res.status(201).json({ status: 'success', data: product });
    } catch (err) {
      next(err);
    }
  }

  getAllProducts(_req: Request, res: Response, next: NextFunction): void {
    try {
      const products = inventoryService.getAllProducts();
      res.status(200).json({ status: 'success', data: products });
    } catch (err) {
      next(err);
    }
  }

  getProductById(req: Request, res: Response, next: NextFunction): void {
    try {
      const product = inventoryService.getProductById(req.params.id);
      res.status(200).json({ status: 'success', data: product });
    } catch (err) {
      next(err);
    }
  }

  reserveStock(req: Request, res: Response, next: NextFunction): void {
    try {
      const product = inventoryService.reserveStock(req.body);
      res.status(200).json({ status: 'success', data: product });
    } catch (err) {
      next(err);
    }
  }

  releaseStock(req: Request, res: Response, next: NextFunction): void {
    try {
      const product = inventoryService.releaseStock(req.body);
      res.status(200).json({ status: 'success', data: product });
    } catch (err) {
      next(err);
    }
  }
}

export const inventoryController = new InventoryController();