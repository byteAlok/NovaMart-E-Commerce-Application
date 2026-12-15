import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from './error.middleware.js';

function timingSafeMatch(a, b) {
  const aBuf = Buffer.from(String(a));
  const bBuf = Buffer.from(String(b));
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

/**
 * Accepts either valid Bearer JWT or valid x-internal-api-key header.
 */
export function authenticate(req, _res, next) {
  const internalKey = req.headers['x-internal-api-key'];
  if (typeof internalKey === 'string' && timingSafeMatch(internalKey, env.internalApiKey)) {
    req.isInternal = true;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Authorization token is required'));
    }

    try {
      const decoded = jwt.verify(token, env.jwt.secret, { issuer: env.jwt.issuer });
      if (!decoded?.sub || !decoded?.role) {
        return next(new AppError(401, 'UNAUTHORIZED', 'Invalid token claims'));
      }
      req.user = {
        id: decoded.sub,
        email: decoded.email || '',
        role: decoded.role,
        jti: decoded.jti,
      };
    } catch {
      if (!req.isInternal) {
        return next(new AppError(401, 'UNAUTHORIZED', 'Invalid or expired access token'));
      }
    }
  }

  if (!req.isInternal && !req.user) {
    return next(
      new AppError(401, 'UNAUTHORIZED', 'Bearer JWT or valid x-internal-api-key is required'),
    );
  }

  return next();
}

export function requireCustomerOrInternal(req, _res, next) {
  if (req.isInternal && !req.user) {
    return next();
  }
  if (!req.user) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
  }
  if (req.user.role !== 'user') {
    return next(new AppError(403, 'FORBIDDEN', 'Customer role is required for payment operations'));
  }
  return next();
}
