import { getCacheClient } from '../config/cache.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

/**
 * Cache-aside helper for SQL and NoSQL repositories.
 * Fails open so transient cache outages never break authentication flows.
 */
export const cacheService = {
  async get(key) {
    try {
      const client = getCacheClient();
      if (!client.isOpen) return null;
      const raw = await client.get(key);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      logger.warn('Cache get failed', { key, error: err.message });
      return null;
    }
  },

  async set(key, value, ttlSeconds = env.redis.ttlSeconds) {
    try {
      const client = getCacheClient();
      if (!client.isOpen) return;
      await client.set(key, JSON.stringify(value), { EX: ttlSeconds });
    } catch (err) {
      logger.warn('Cache set failed', { key, error: err.message });
    }
  },

  async del(key) {
    try {
      const client = getCacheClient();
      if (!client.isOpen) return;
      await client.del(key);
    } catch (err) {
      logger.warn('Cache delete failed', { key, error: err.message });
    }
  },

  async getOrSet(key, fetcher, ttlSeconds = env.redis.ttlSeconds) {
    const cached = await this.get(key);
    if (cached !== null) return cached;

    const fresh = await fetcher();
    if (fresh !== null && fresh !== undefined) {
      await this.set(key, fresh, ttlSeconds);
    }
    return fresh;
  },
};
