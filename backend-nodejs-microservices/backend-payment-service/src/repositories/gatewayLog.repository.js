import mongoose from 'mongoose';

const gatewayLogSchema = new mongoose.Schema(
  {
    paymentId: { type: String, required: true, index: true },
    orderId: { type: String, required: true, index: true },
    provider: { type: String, default: 'mock_gateway' },
    requestPayload: { type: mongoose.Schema.Types.Mixed, required: true },
    responsePayload: { type: mongoose.Schema.Types.Mixed, required: true },
    statusCode: { type: Number, required: true },
    durationMs: { type: Number, required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'gateway_logs',
  },
);

const GatewayLogModel =
  mongoose.models.GatewayLog || mongoose.model('GatewayLog', gatewayLogSchema);

export const gatewayLogRepository = {
  async createLog(logEntry) {
    const doc = await GatewayLogModel.create(logEntry);
    return doc.toObject();
  },
};
