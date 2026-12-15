import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { otpRepository } from '../repositories/otp.repository.js';
import { notificationClient } from '../clients/notification.client.js';
import { AppError } from '../middlewares/error.middleware.js';

function generateSixDigitOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

function hashOtp(otp) {
  return crypto.createHmac('sha256', env.jwt.secret).update(String(otp)).digest('hex');
}

function timingSafeCompareHex(aHex, bHex) {
  const aBuf = Buffer.from(aHex, 'hex');
  const bBuf = Buffer.from(bHex, 'hex');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export const otpService = {
  /**
   * Generates a new 6-digit OTP, stores its hash in MongoDB, and sends it via Notification Service.
   */
  async issueOtp({ userId, email, fullName, role = 'user' }) {
    const otp = generateSixDigitOtp();
    const otpHash = hashOtp(otp);
    const expiresAt = new Date(Date.now() + env.otp.expiryMinutes * 60 * 1000);

    await otpRepository.createOrReplaceOtp({
      userId,
      email,
      role,
      otpHash,
      purpose: 'email_verification',
      maxAttempts: env.otp.maxAttempts,
      expiresAt,
    });

    await notificationClient.sendOtpEmail({
      recipientEmail: email,
      recipientName: fullName,
      otp,
      expiresInMinutes: env.otp.expiryMinutes,
    });

    return {
      otpExpiresInMinutes: env.otp.expiryMinutes,
    };
  },

  /**
   * Generates and sends a fresh verification OTP.
   */
  async resendOtp({ userId, email, fullName, role = 'user' }) {
    await this.issueOtp({ userId, email, fullName, role });

    return {
      otpExpiresInMinutes: env.otp.expiryMinutes,
    };
  },

  /**
   * Validates OTP expiry, max attempts, and HMAC digest before clearing the OTP record.
   */
  async verifyOtp({ email, otp, role = 'user' }) {
    const record = await otpRepository.findLatestByEmail(email, 'email_verification', role);
    if (!record) {
      throw new AppError(404, 'NOT_FOUND', 'No active OTP found for this email');
    }

    if (new Date(record.expiresAt).getTime() <= Date.now()) {
      await otpRepository.deleteByEmail(email, 'email_verification', role);
      throw new AppError(422, 'UNPROCESSABLE_ENTITY', 'OTP has expired. Please request a new one');
    }

    if (record.attempts >= record.maxAttempts) {
      throw new AppError(
        422,
        'UNPROCESSABLE_ENTITY',
        'Maximum OTP verification attempts exceeded. Please request a new OTP',
      );
    }

    const candidateHash = hashOtp(otp);
    const isMatch = timingSafeCompareHex(record.otpHash, candidateHash);

    if (!isMatch) {
      const updated = await otpRepository.incrementAttempts(record._id);
      const remaining = Math.max(0, record.maxAttempts - (updated?.attempts ?? record.attempts + 1));
      throw new AppError(
        422,
        'UNPROCESSABLE_ENTITY',
        `Invalid OTP. ${remaining} attempt(s) remaining`,
        [{ field: 'otp', message: 'Invalid OTP code' }],
      );
    }

    await otpRepository.deleteByEmail(email, 'email_verification', role);
    return true;
  },
};
