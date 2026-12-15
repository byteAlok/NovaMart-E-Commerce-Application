import { verifyAccessToken } from '../utils/jwt.js';
import { cacheService } from '../cache/cache.service.js';
import { sessionRepository } from '../repositories/session.repository.js';
import { AppError } from './error.middleware.js';

/**
 * Verifies Bearer JWT and ensures the backing session has not been revoked.
 */
export async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authorization token is required');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authorization token is required');
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid or expired access token');
    }

    if (!decoded?.sub || !decoded?.jti || !decoded?.role) {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid token claims');
    }

    const sessionKey = `auth:session:${decoded.jti}`;
    const session = await cacheService.getOrSet(sessionKey, async () => {
      return sessionRepository.findByTokenId(decoded.jti);
    });

    if (!session || session.isRevoked) {
      throw new AppError(401, 'UNAUTHORIZED', 'Session has been revoked or expired');
    }

    if (session.role !== decoded.role || session.userId !== decoded.sub) {
      throw new AppError(401, 'UNAUTHORIZED', 'Session identity mismatch');
    }

    req.user = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role,
      accountType: decoded.accountType || (decoded.role === 'seller' ? 'seller' : 'customer'),
      jti: decoded.jti,
    };

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Restricts route access to one of the specified roles.
 */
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

export const requireCustomer = authorizeRoles('user');
export const requireSeller = authorizeRoles('seller');
