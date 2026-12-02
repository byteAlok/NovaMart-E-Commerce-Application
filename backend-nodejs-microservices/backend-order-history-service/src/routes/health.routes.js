import { Router } from 'express';
import { env } from '../config/env.js';
import { checkSqlHealth } from '../config/sql.js';
import { checkNoSqlHealth } from '../config/nosql.js';
import { checkCacheHealth } from '../config/cache.js';

const router = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     tags:
 *       - Health
 *     summary: Service health check
 *     description: Checks PostgreSQL, MongoDB, and Redis connectivity for backend-order-history-service.
 *     responses:
 *       200:
 *         description: Service is healthy
 *       503:
 *         description: One or more primary dependencies are down
 */
router.get('/health', async (_req, res) => {
  const [postgresql, redis] = await Promise.all([checkSqlHealth(), checkCacheHealth()]);
  const mongodb = checkNoSqlHealth();

  const coreHealthy = postgresql === 'up' && mongodb === 'up';
  const statusCode = coreHealthy ? 200 : 503;

  res.status(statusCode).json({
    success: coreHealthy,
    message: coreHealthy ? 'Order History Service is healthy' : 'Order History Service is degraded',
    data: {
      service: env.serviceName,
      status: coreHealthy ? 'ok' : 'degraded',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      dependencies: {
        postgresql,
        mongodb,
        redis,
      },
    },
  });
});

export default router;
