import 'dotenv/config';
import { createApp } from './app.js';
import { initDatabase, closeDatabase } from './database/db.js';
import { logger } from './utils/logger.js';

const PORT = process.env.PORT || 4000;
const HOST = process.env.HOST || '0.0.0.0';

if (process.env.NODE_ENV === 'production' && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET === 'dev-secret-change-me')) {
  logger.error('SESSION_SECRET is not set to a secure value in production. Refusing to start.');
  process.exit(1);
}

initDatabase();

const app = createApp();

const server = app.listen(PORT, HOST, () => {
  logger.info('SecureBank backend started', { port: PORT, host: HOST, env: process.env.NODE_ENV || 'development' });
});

function shutdown(signal) {
  logger.info('Shutdown signal received, closing server gracefully', { signal });
  server.close(() => {
    closeDatabase();
    logger.info('Server closed. Exiting.');
    process.exit(0);
  });

  // Force-exit if graceful shutdown hangs.
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
