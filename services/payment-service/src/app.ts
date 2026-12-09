import express, { Request, Response } from 'express';
import { errorHandler } from './middlewares/errorHandler';
import paymentRoutes from './routes/payment.routes';

const app = express();

app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    service: 'payment-service',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', paymentRoutes);

app.use(errorHandler);

export default app;