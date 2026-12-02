import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from './error.middleware.js';

export function authenticate(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authorization token is required'));
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authorization token is required'));
  }

  try {
    const decoded = jwt.verify(token, env.jwt.secret, {
      issuer: env.jwt.issuer,
    });

    if (!decoded?.sub || !decoded?.role) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Invalid token claims'));
    }

    req.user = {
      id: decoded.sub,
      email: decoded.email || '',
      role: decoded.role,
      jti: decoded.jti,
    };

    return next();
  } catch {
    return next(new AppError(401, 'UNAUTHORIZED', 'Invalid or expired access token'));
  }
}

/**
 * Enforces seller-only access for seller management endpoints.
 */
export function requireSeller(req, _res, next) {
  if (!req.user) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
  }
  if (req.user.role !== 'seller') {
    return next(new AppError(403, 'FORBIDDEN', 'Seller role is required for this resource'));
  }
  return next();
}
