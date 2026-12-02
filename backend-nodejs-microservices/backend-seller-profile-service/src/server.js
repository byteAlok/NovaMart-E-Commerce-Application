import http from 'node:http';
import app from './app.js';
import { env } from './config/env.js';
import { connectSql, closeSql } from './config/sql.js';
import { connectNoSql, closeNoSql } from './config/nosql.js';
import { connectCache, closeCache } from './config/cache.js';
import { logger } from './utils/logger.js';

let server;

async function startServer() {
  try {
    await connectSql();
    await connectNoSql();

    try {
      await connectCache();
    } catch (cacheErr) {
      logger.warn('Starting without initial Redis connection (cache-aside will fail open)', {
        error: cacheErr.message,
      });
    }

    server = http.createServer(app);
    server.listen(env.port, () => {
      logger.info('Seller Profile Service listening', {
        port: env.port,
        env: env.nodeEnv,
        storageProvider: env.storage.provider,
        swaggerUrl: `http://localhost:${env.port}/api-docs`,
      });
    });
  } catch (err) {
    logger.error('Failed to start Seller Profile Service', { error: err });
    process.exit(1);
  }
}

async function shutdown(signal) {
  logger.info('Shutting down Seller Profile Service', { signal });
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await Promise.allSettled([closeSql(), closeNoSql(), closeCache()]);
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
