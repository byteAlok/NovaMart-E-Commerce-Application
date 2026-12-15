import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Parses duration strings like "24h", "7d", "60m", "3600s", or numeric seconds.
 */
export function parseExpiryToSeconds(expiresIn) {
  if (typeof expiresIn === 'number' && Number.isFinite(expiresIn)) {
    return Math.max(1, Math.floor(expiresIn));
  }

  const raw = String(expiresIn || '24h').trim();
  const match = /^(\d+)([smhd])?$/i.exec(raw);
  if (!match) return 86400;

  const amount = Number(match[1]);
  const unit = (match[2] || 's').toLowerCase();
  const multipliers = { s: 1, m: 60, h: 3600, d: 86400 };
  return amount * multipliers[unit];
}

/**
 * Signs an access token embedding sub, email, role, and jti claims.
 */
export function signAccessToken({ userId, email, role, jti }) {
  return jwt.sign(
    {
      sub: userId,
      email,
      role,
      accountType: role === 'seller' ? 'seller' : 'customer',
      jti,
    },
    env.jwt.secret,
    {
      expiresIn: env.jwt.expiresIn,
      issuer: env.serviceName,
    },
  );
}

/**
 * Verifies a JWT access token and returns its decoded claims.
 */
export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwt.secret, {
    issuer: env.serviceName,
  });
}
