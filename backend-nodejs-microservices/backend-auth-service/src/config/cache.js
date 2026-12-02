import { createClient } from 'redis';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

let redisClient = null;

export function getCacheClient() {
  if (!redisClient) {
    redisClient = createClient({
      url: env.redis.url,
      socket: {
        connectTimeout: 5000,
        reconnectStrategy: (retries) => Math.min(retries * 200, 3000),
      },
    });

    redisClient.on('error', (err) => {
      logger.warn('Redis client error', { error: err.message });
    });
  }
  return redisClient;
}

export async function connectCache() {
  const client = getCacheClient();
  if (!client.isOpen) {
    await client.connect();
    logger.info('Redis connection established');
  }
  return client;
}

export async function checkCacheHealth() {
  try {
    const client = getCacheClient();
    if (!client.isOpen) return 'down';
    const pong = await client.ping();
    return pong === 'PONG' ? 'up' : 'down';
  } catch (err) {
    logger.warn('Redis health check failed', { error: err.message });
    return 'down';
  }
}

export async function closeCache() {
  if (redisClient && redisClient.isOpen) {
    await redisClient.quit();
    redisClient = null;
    logger.info('Redis connection closed');
  }
}
