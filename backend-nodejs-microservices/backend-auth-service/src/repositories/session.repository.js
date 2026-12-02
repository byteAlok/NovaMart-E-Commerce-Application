import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    tokenId: { type: String, required: true, unique: true, index: true },
    role: { type: String, enum: ['user', 'seller'], required: true },
    userAgent: { type: String, default: 'unknown' },
    ipAddress: { type: String, default: 'unknown' },
    isRevoked: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'sessions',
  },
);

// Automatically expire documents when expiresAt is reached
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const SessionModel = mongoose.models.Session || mongoose.model('Session', sessionSchema);

export const sessionRepository = {
  async createSession({ userId, tokenId, role, userAgent, ipAddress, expiresAt }) {
    const doc = await SessionModel.create({
      userId,
      tokenId,
      role,
      userAgent: userAgent || 'unknown',
      ipAddress: ipAddress || 'unknown',
      isRevoked: false,
      expiresAt,
    });
    return doc.toObject();
  },

  async findByTokenId(tokenId) {
    return SessionModel.findOne({ tokenId }).lean();
  },

  async revokeByTokenId(tokenId) {
    return SessionModel.findOneAndUpdate(
      { tokenId },
      { $set: { isRevoked: true } },
      { new: true },
    ).lean();
  },

  async revokeAllForUser(userId) {
    return SessionModel.updateMany({ userId, isRevoked: false }, { $set: { isRevoked: true } });
  },
};
