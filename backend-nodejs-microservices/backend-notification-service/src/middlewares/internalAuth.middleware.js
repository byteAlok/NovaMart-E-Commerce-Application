import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { AppError } from './error.middleware.js';

function timingSafeMatch(a, b) {
  const aBuf = Buffer.from(String(a));
  const bBuf = Buffer.from(String(b));
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

/**
 * Enforces internal service-to-service API key authentication.
 */
export function internalAuthMiddleware(req, _res, next) {
  const apiKey = req.headers['x-internal-api-key'];
  if (typeof apiKey !== 'string' || !timingSafeMatch(apiKey, env.internalApiKey)) {
    return next(
      new AppError(
        401,
        'UNAUTHORIZED',
        'Missing or invalid x-internal-api-key header',
      ),
    );
  }
  return next();
}
