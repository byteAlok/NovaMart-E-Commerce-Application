import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env.js';
import { AppError } from './error.middleware.js';

const uuidSchema = z.string().uuid();

function verifyBearerToken(authHeader) {
  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authorization token is required');
  }

  try {
    const decoded = jwt.verify(token, env.jwt.secret, {
      issuer: env.jwt.issuer,
    });
    if (!decoded?.sub || !decoded?.role) {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid token claims');
    }
    if (decoded.role !== 'user') {
      throw new AppError(403, 'FORBIDDEN', 'Customer role is required for cart operations');
    }
    return {
      id: decoded.sub,
      email: decoded.email || '',
      role: decoded.role,
      jti: decoded.jti,
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid or expired access token');
  }
}

/**
 * Requires a valid JWT access token (used for /cart/merge).
 */
export function authenticate(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authorization token is required'));
  }

  try {
    req.user = verifyBearerToken(authHeader);
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Resolves either an authenticated user (JWT) or a guest session (x-guest-id UUID).
 */
export function resolveCartOwner(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const user = verifyBearerToken(authHeader);
      req.user = user;
      req.cartOwner = { type: 'user', id: user.id };
      return next();
    } catch (err) {
      return next(err);
    }
  }

  const rawGuestId = req.headers['x-guest-id'];
  if (typeof rawGuestId === 'string' && rawGuestId.trim()) {
    const guestId = rawGuestId.trim();
    if (!uuidSchema.safeParse(guestId).success) {
      return next(
        new AppError(400, 'VALIDATION_ERROR', 'x-guest-id header must be a valid UUID', [
          { field: 'x-guest-id', message: 'Must be a valid UUID' },
        ]),
      );
    }
    req.cartOwner = { type: 'guest', id: guestId };
    return next();
  }

  return next(
    new AppError(
      401,
      'UNAUTHORIZED',
      'Provide either Authorization Bearer token or x-guest-id header',
    ),
  );
}
