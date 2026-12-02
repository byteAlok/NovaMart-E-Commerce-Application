import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { userRepository, toPublicUser } from '../repositories/user.repository.js';
import { sessionRepository } from '../repositories/session.repository.js';
import { cacheService } from '../cache/cache.service.js';
import { otpService } from './otp.service.js';
import { parseExpiryToSeconds, signAccessToken } from '../utils/jwt.js';
import { AppError } from '../middlewares/error.middleware.js';

export const authService = {
  /**
   * Registers a new user or seller, hashes password, and sends verification OTP.
   */
  async register({ email, password, fullName, role = 'user' }) {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await userRepository.findByEmail(normalizedEmail);
    if (existing) {
      throw new AppError(409, 'CONFLICT', 'Email is already registered', [
        { field: 'email', message: 'Email is already in use' },
      ]);
    }

    const passwordHash = await bcrypt.hash(password, env.bcryptSaltRounds);
    const id = crypto.randomUUID();

    const user = await userRepository.createUser({
      id,
      email: normalizedEmail,
      passwordHash,
      fullName: fullName.trim(),
      role,
    });

    const { otpExpiresInMinutes } = await otpService.issueOtp({
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
    });

    return {
      user: toPublicUser(user),
      otpExpiresInMinutes,
    };
  },

  /**
   * Verifies email using 6-digit OTP and marks the user account verified.
   */
  async verifyEmailOtp({ email, otp }) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await userRepository.findByEmail(normalizedEmail);
    if (!user) {
      throw new AppError(404, 'NOT_FOUND', 'User not found');
    }

    if (user.isVerified) {
      throw new AppError(409, 'CONFLICT', 'Email is already verified');
    }

    await otpService.verifyOtp({ email: normalizedEmail, otp });
    const updatedUser = await userRepository.markVerified(user.id);

    await cacheService.del(`auth:user:${user.id}`);

    return {
      email: updatedUser.email,
      isVerified: updatedUser.isVerified,
    };
  },

  /**
   * Resends an email verification OTP for unverified accounts.
   */
  async resendEmailOtp({ email }) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await userRepository.findByEmail(normalizedEmail);
    if (!user) {
      throw new AppError(404, 'NOT_FOUND', 'User not found');
    }

    if (user.isVerified) {
      throw new AppError(409, 'CONFLICT', 'Email is already verified');
    }

    const result = await otpService.resendOtp({
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
    });

    return {
      email: user.email,
      ...result,
    };
  },

  /**
   * Authenticates verified users/sellers and persists a session record.
   */
  async login({ email, password, role, userAgent, ipAddress }) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await userRepository.findByEmail(normalizedEmail);
    if (!user) {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid email or password');
    }

    if (!user.isActive) {
      throw new AppError(403, 'FORBIDDEN', 'Account is deactivated');
    }

    if (!user.isVerified) {
      throw new AppError(
        403,
        'EMAIL_NOT_VERIFIED',
        'Please verify your email before logging in',
      );
    }

    if (role && user.role !== role) {
      throw new AppError(
        403,
        'ROLE_MISMATCH',
        `Account role '${user.role}' cannot log in as '${role}'`,
      );
    }

    const jti = crypto.randomUUID();
    const ttlSeconds = parseExpiryToSeconds(env.jwt.expiresIn);
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);

    const session = await sessionRepository.createSession({
      userId: user.id,
      tokenId: jti,
      role: user.role,
      userAgent,
      ipAddress,
      expiresAt,
    });

    await cacheService.set(`auth:session:${jti}`, session, ttlSeconds);
    await cacheService.set(`auth:user:${user.id}`, toPublicUser(user), env.redis.ttlSeconds);

    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      jti,
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: env.jwt.expiresIn,
      user: toPublicUser(user),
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
   * Retrieves authenticated user's profile via Redis cache-aside.
   */
  async getCurrentUser(userId) {
    const publicUser = await cacheService.getOrSet(`auth:user:${userId}`, async () => {
      const user = await userRepository.findById(userId);
      return toPublicUser(user);
    });

    if (!publicUser) {
      throw new AppError(404, 'NOT_FOUND', 'User not found');
    }

    return publicUser;
  },
};
