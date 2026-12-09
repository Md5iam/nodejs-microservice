import app from './app';
import { env } from './config/env';

const server = app.listen(env.PORT, () => {
  console.log(`[payment-service] running on http://localhost:${env.PORT}`);
});

process.on('SIGTERM', () => {
  console.log('[payment-service] SIGTERM received, shutting down...');
  server.close(() => {
    process.exit(0);
  });
});