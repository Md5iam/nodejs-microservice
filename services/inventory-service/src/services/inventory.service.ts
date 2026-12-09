import { randomUUID } from 'crypto';
import { CreateProductDto, StockChangeDto } from '../dtos/inventory.dto';
import { AppError } from '../middlewares/errorHandler';

export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  reserved: number;
  createdAt: string;
}

class InventoryService {
  private products = new Map<string, Product>();

  createProduct(dto: CreateProductDto): Product {
    const skuExists = Array.from(this.products.values()).some(
      (p) => p.sku === dto.sku
    );
    if (skuExists) {
      throw new AppError(`Product with SKU "${dto.sku}" already exists`, 409);
    }

    const product: Product = {
      id: randomUUID(),
      name: dto.name,
      sku: dto.sku,
      price: dto.price,
      stock: dto.stock,
      reserved: 0,
      createdAt: new Date().toISOString(),
    };

    this.products.set(product.id, product);
    return product;
  }

  getAllProducts(): Product[] {
    return Array.from(this.products.values());
  }

  getProductById(id: string): Product {
    const product = this.products.get(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return product;
  }

  reserveStock(dto: StockChangeDto): Product {
    const product = this.getProductById(dto.productId);
    const available = product.stock - product.reserved;

    if (available < dto.quantity) {
      throw new AppError(
        `Insufficient stock. Available: ${available}, requested: ${dto.quantity}`,
        409
      );
    }

    product.reserved += dto.quantity;
    return product;
  }

  releaseStock(dto: StockChangeDto): Product {
    const product = this.getProductById(dto.productId);

    if (product.reserved < dto.quantity) {
      throw new AppError(
        `Cannot release ${dto.quantity}; only ${product.reserved} reserved`,
        409
      );
    }

    product.reserved -= dto.quantity;
    return product;
  }
}

export const inventoryService = new InventoryService();