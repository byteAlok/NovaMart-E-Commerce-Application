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

export function requireInternalApiKey(req, _res, next) {
  const apiKey = req.headers['x-internal-api-key'];
  if (!apiKey || typeof apiKey !== 'string' || !timingSafeMatch(apiKey, env.internalApiKey)) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Valid internal API key is required'));
  }
  req.isInternal = true;
  return next();
}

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

    req.authToken = token;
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

export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError(403, 'FORBIDDEN', 'You do not have permission to perform this action'));
    }
    return next();
  };
}
