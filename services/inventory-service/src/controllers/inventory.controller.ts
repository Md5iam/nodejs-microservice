import { NextFunction, Request, Response } from 'express';
import { inventoryService } from '../services/inventory.service';

export class InventoryController {
  async createProduct(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await inventoryService.createProduct(req.body);
      res.status(201).json({ status: 'success', data: product });
    } catch (err) {
      next(err);
    }
  }

  async getAllProducts(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const products = await inventoryService.getAllProducts();
      res.status(200).json({ status: 'success', data: products });
    } catch (err) {
      next(err);
    }
  }

  async getProductById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await inventoryService.getProductById(req.params.id);
      res.status(200).json({ status: 'success', data: product });
    } catch (err) {
      next(err);
    }
  }

  async reserveStock(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await inventoryService.reserveStock(req.body);
      res.status(200).json({ status: 'success', data: product });
    } catch (err) {
      next(err);
    }
  }

  async releaseStock(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await inventoryService.releaseStock(req.body);
      res.status(200).json({ status: 'success', data: product });
    } catch (err) {
      next(err);
    }
  }
}

export const inventoryController = new InventoryController();