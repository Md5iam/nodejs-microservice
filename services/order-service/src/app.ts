import express, { Request, Response } from 'express';
import { errorHandler } from './middlewares/errorHandler';
import orderRoutes from './routes/order.routes';

const app = express();

app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    service: 'order-service',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', orderRoutes);

app.use(errorHandler);

export default app;