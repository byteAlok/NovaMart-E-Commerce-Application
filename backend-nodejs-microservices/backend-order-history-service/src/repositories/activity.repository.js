import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    eventType: { type: String, required: true },
    actorService: { type: String, required: true },
    description: { type: String, required: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    occurredAt: { type: Date, default: Date.now },
  },
  {
    timestamps: false,
    collection: 'activity_timeline',
  },
);

activitySchema.index({ orderId: 1, occurredAt: 1 });

const ActivityModel = mongoose.models.Activity || mongoose.model('Activity', activitySchema);

function mapActivityDoc(doc) {
  return {
    id: String(doc._id),
    orderId: doc.orderId,
    userId: doc.userId,
    eventType: doc.eventType,
    actorService: doc.actorService,
    description: doc.description,
    metadata: doc.metadata || {},
    occurredAt: doc.occurredAt instanceof Date ? doc.occurredAt.toISOString() : doc.occurredAt,
  };
}

export const activityRepository = {
  async appendEvent({ orderId, userId, eventType, actorService, description, metadata = {} }) {
    const doc = await ActivityModel.create({
      orderId,
      userId,
      eventType,
      actorService,
      description,
      metadata,
      occurredAt: new Date(),
    });
    return mapActivityDoc(doc.toObject());
  },

  async findByOrderId(orderId) {
    const docs = await ActivityModel.find({ orderId }).sort({ occurredAt: 1 }).lean();
    return docs.map(mapActivityDoc);
  },
};
