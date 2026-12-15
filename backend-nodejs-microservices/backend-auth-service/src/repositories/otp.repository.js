import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    email: { type: String, required: true, lowercase: true, index: true },
    role: { type: String, enum: ['user', 'seller'], default: 'user', required: true, index: true },
    otpHash: { type: String, required: true },
    purpose: { type: String, enum: ['email_verification'], default: 'email_verification' },
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 5 },
    lastSentAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'otps',
  },
);

// Automatically remove expired OTP records
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
otpSchema.index({ email: 1, purpose: 1, role: 1 });

const OtpModel = mongoose.models.Otp || mongoose.model('Otp', otpSchema);

export const otpRepository = {
  async createOrReplaceOtp({ userId, email, role = 'user', otpHash, purpose = 'email_verification', maxAttempts, expiresAt }) {
    const normalizedEmail = email.toLowerCase();
    await OtpModel.deleteMany({ email: normalizedEmail, purpose, role });

    const doc = await OtpModel.create({
      userId,
      email: normalizedEmail,
      role,
      otpHash,
      purpose,
      attempts: 0,
      maxAttempts,
      lastSentAt: new Date(),
      expiresAt,
    });
    return doc.toObject();
  },

  async findLatestByEmail(email, purpose = 'email_verification', role = 'user') {
    return OtpModel.findOne({ email: email.toLowerCase(), purpose, role })
      .sort({ createdAt: -1 })
      .lean();
  },

  async incrementAttempts(otpId) {
    return OtpModel.findByIdAndUpdate(
      otpId,
      { $inc: { attempts: 1 } },
      { new: true },
    ).lean();
  },

  async deleteByEmail(email, purpose = 'email_verification', role = 'user') {
    return OtpModel.deleteMany({ email: email.toLowerCase(), purpose, role });
  },
};
