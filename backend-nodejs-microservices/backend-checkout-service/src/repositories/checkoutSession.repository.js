import mongoose from 'mongoose';

const checkoutSessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    items: { type: Array, required: true },
    subtotal: { type: Number, required: true },
    taxAmount: { type: Number, required: true },
    shippingFee: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    status: {
      type: String,
      enum: ['initiated', 'completed', 'failed'],
      default: 'initiated',
    },
    orderId: { type: String, default: null },
    expiresAt: { type: Date, required: true },
  },
  {
    timestamps: true,
    collection: 'checkout_sessions',
  },
);

checkoutSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const CheckoutSessionModel =
  mongoose.models.CheckoutSession || mongoose.model('CheckoutSession', checkoutSessionSchema);

export const checkoutSessionRepository = {
  async createSession(data) {
    const doc = await CheckoutSessionModel.create(data);
    return doc.toObject();
  },

  async findBySessionId(sessionId) {
    return CheckoutSessionModel.findOne({ sessionId }).lean();
  },

  async updateSessionStatus(sessionId, { status, orderId }) {
    return CheckoutSessionModel.findOneAndUpdate(
      { sessionId },
      { $set: { status, orderId } },
      { new: true },
    ).lean();
  },
};
