import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { userRepository, toPublicUser } from '../repositories/user.repository.js';
import { sellerRepository, toPublicSeller } from '../repositories/seller.repository.js';
import { sessionRepository } from '../repositories/session.repository.js';
import { cacheService } from '../cache/cache.service.js';
import { otpService } from './otp.service.js';
import { parseExpiryToSeconds, signAccessToken } from '../utils/jwt.js';
import { AppError } from '../middlewares/error.middleware.js';

function getAccountAdapter(role = 'user') {
  if (role === 'seller') {
    return {
      role: 'seller',
      findByEmail: (email) => sellerRepository.findByEmail(email),
      findById: (id) => sellerRepository.findById(id),
      create: (payload) => sellerRepository.createSeller(payload),
      markVerified: (id) => sellerRepository.markVerified(id),
      toPublic: toPublicSeller,
      cacheKey: (id) => `auth:user:seller:${id}`,
      notFoundMessage: 'Seller not found',
    };
  }

  return {
    role: 'user',
    findByEmail: (email) => userRepository.findByEmail(email),
    findById: (id) => userRepository.findById(id),
    create: (payload) => userRepository.createUser(payload),
    markVerified: (id) => userRepository.markVerified(id),
    toPublic: toPublicUser,
    cacheKey: (id) => `auth:user:user:${id}`,
    notFoundMessage: 'User not found',
  };
}

/**
 * Resolves the target account and its adapter for OTP endpoints.
 * When `role` is provided, strictly targets that table.
 * When `role` is omitted, resolves unambiguously if only one account exists.
 */
async function resolveAccountForOtp(normalizedEmail, role) {
  if (role) {
    const adapter = getAccountAdapter(role);
    const account = await adapter.findByEmail(normalizedEmail);
    if (!account) {
      throw new AppError(404, 'NOT_FOUND', adapter.notFoundMessage);
    }
    return { account, adapter };
  }

  const [customer, seller] = await Promise.all([
    userRepository.findByEmail(normalizedEmail),
    sellerRepository.findByEmail(normalizedEmail),
  ]);

  if (!customer && !seller) {
    throw new AppError(404, 'NOT_FOUND', 'User not found');
  }

  if (customer && seller) {
    if (!customer.isVerified && seller.isVerified) {
      return { account: customer, adapter: getAccountAdapter('user') };
    }
    if (!seller.isVerified && customer.isVerified) {
      return { account: seller, adapter: getAccountAdapter('seller') };
    }
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Both customer and seller accounts exist for this email; please specify role',
      [{ field: 'role', message: 'role must be "user" or "seller"' }],
    );
  }

  return customer
    ? { account: customer, adapter: getAccountAdapter('user') }
    : { account: seller, adapter: getAccountAdapter('seller') };
}

export const authService = {
  /**
   * Registers a new customer (users table) or seller (sellers table) independently,
   * hashes password, and sends verification OTP.
   */
  async register({ email, password, fullName, role = 'user' }) {
    const normalizedEmail = email.trim().toLowerCase();
    const adapter = getAccountAdapter(role);

    const existing = await adapter.findByEmail(normalizedEmail);
    if (existing) {
      throw new AppError(409, 'CONFLICT', 'Email is already registered', [
        { field: 'email', message: 'Email is already in use' },
      ]);
    }

    const passwordHash = await bcrypt.hash(password, env.bcryptSaltRounds);
    const id = crypto.randomUUID();

    const account = await adapter.create({
      id,
      email: normalizedEmail,
      passwordHash,
      fullName: fullName.trim(),
    });

    const { otpExpiresInMinutes } = await otpService.issueOtp({
      userId: account.id,
      email: account.email,
      fullName: account.fullName,
      role: adapter.role,
    });

    return {
      user: adapter.toPublic(account),
      otpExpiresInMinutes,
    };
  },

  /**
   * Verifies email using 6-digit OTP and marks the target account verified.
   */
  async verifyEmailOtp({ email, otp, role }) {
    const normalizedEmail = email.trim().toLowerCase();
    const { account, adapter } = await resolveAccountForOtp(normalizedEmail, role);

    if (account.isVerified) {
      throw new AppError(409, 'CONFLICT', 'Email is already verified');
    }

    await otpService.verifyOtp({ email: normalizedEmail, otp, role: adapter.role });
    const updatedAccount = await adapter.markVerified(account.id);

    await cacheService.del(adapter.cacheKey(account.id));

    return {
      email: updatedAccount.email,
      role: adapter.role,
      isVerified: updatedAccount.isVerified,
    };
  },

  /**
   * Resends an email verification OTP for unverified accounts.
   */
  async resendEmailOtp({ email, role }) {
    const normalizedEmail = email.trim().toLowerCase();
    const { account, adapter } = await resolveAccountForOtp(normalizedEmail, role);

    if (account.isVerified) {
      throw new AppError(409, 'CONFLICT', 'Email is already verified');
    }

    const result = await otpService.resendOtp({
      userId: account.id,
      email: account.email,
      fullName: account.fullName,
      role: adapter.role,
    });

    return {
      email: account.email,
      role: adapter.role,
      ...result,
    };
  },

  /**
   * Authenticates verified customer (users table) or seller (sellers table) independently
   * and persists a session record.
   */
  async login({ email, password, role = 'user', userAgent, ipAddress }) {
    const normalizedEmail = email.trim().toLowerCase();
    const adapter = getAccountAdapter(role);

    const account = await adapter.findByEmail(normalizedEmail);
    if (!account) {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(password, account.passwordHash);
    if (!passwordMatches) {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid email or password');
    }

    if (!account.isActive) {
      throw new AppError(403, 'FORBIDDEN', 'Account is deactivated');
    }

    if (!account.isVerified) {
      throw new AppError(
        403,
        'EMAIL_NOT_VERIFIED',
        'Please verify your email before logging in',
      );
    }

    const jti = crypto.randomUUID();
    const ttlSeconds = parseExpiryToSeconds(env.jwt.expiresIn);
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);

    const session = await sessionRepository.createSession({
      userId: account.id,
      tokenId: jti,
      role: adapter.role,
      userAgent,
      ipAddress,
      expiresAt,
    });

    await cacheService.set(`auth:session:${jti}`, session, ttlSeconds);
    await cacheService.set(adapter.cacheKey(account.id), adapter.toPublic(account), env.redis.ttlSeconds);

    const accessToken = signAccessToken({
      userId: account.id,
      email: account.email,
      role: adapter.role,
      jti,
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: env.jwt.expiresIn,
      user: adapter.toPublic(account),
    };
  },

  /**
   * Revokes the active session on logout.
   */
  async logout({ jti }) {
    await sessionRepository.revokeByTokenId(jti);
    await cacheService.del(`auth:session:${jti}`);
  },

  /**
   * Retrieves authenticated customer or seller profile via Redis cache-aside.
   */
  async getCurrentUser(userId, role = 'user') {
    const adapter = getAccountAdapter(role);
    const publicUser = await cacheService.getOrSet(adapter.cacheKey(userId), async () => {
      const account = await adapter.findById(userId);
      return adapter.toPublic(account);
    });

    if (!publicUser) {
      throw new AppError(404, 'NOT_FOUND', adapter.notFoundMessage);
    }

    return publicUser;
  },
};
