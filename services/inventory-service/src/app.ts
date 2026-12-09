import express, { Request, Response } from 'express';
import { errorHandler } from './middlewares/errorHandler';
import inventoryRoutes from './routes/inventory.routes';

const app = express();

// Parse incoming JSON request bodies
app.use(express.json());

// Health check endpoint (used by Docker, load balancers, and other services)
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    service: 'inventory-service',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', inventoryRoutes);

// Centralized error handler (must be registered AFTER all routes)
app.use(errorHandler);

export default app;