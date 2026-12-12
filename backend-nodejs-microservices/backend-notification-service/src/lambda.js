import serverless from 'serverless-http';
import app from './app.js';

import { connectSql } from './config/sql.js';
import { connectNoSql } from './config/nosql.js';
import { connectCache } from './config/cache.js';

import { logger } from './utils/logger.js';

// Lambda database initialization
let initializationPromise = null;

async function initializeConnections() {
  if (!initializationPromise) {
    initializationPromise = (async () => {

      await connectSql();
      logger.info('PostgreSQL connected');

      await connectNoSql();
      logger.info('DocumentDB connected');

      // try {
      //   await connectCache();
      //   logger.info('ElastiCache connected');
      // } catch (err) {
      //   logger.warn('Redis connection failed', {
      //     error: err.message,
      //   });
      // }

    })();
  }

  try {
    await initializationPromise;
  } catch (err) {
    initializationPromise = null;
    throw err;
  }
}

const serverlessHandler = serverless(app);

export const handler = async (event, context) => {
  await initializeConnections();

  return serverlessHandler(event, context);
};