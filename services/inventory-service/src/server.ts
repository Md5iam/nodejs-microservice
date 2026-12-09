import app from './app';
import { env } from './config/env';

const server = app.listen(env.PORT, () => {
  console.log(`[inventory-service] running on http://localhost:${env.PORT}`);
});

// Graceful shutdown when the process receives a stop signal
process.on('SIGTERM', () => {
  console.log('[inventory-service] SIGTERM received, shutting down...');
  server.close(() => {
    process.exit(0);
  });
});