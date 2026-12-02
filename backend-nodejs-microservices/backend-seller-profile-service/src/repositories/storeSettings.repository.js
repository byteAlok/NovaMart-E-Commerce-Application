import mongoose from 'mongoose';

const storeSettingsSchema = new mongoose.Schema(
  {
    sellerId: { type: String, required: true, unique: true, index: true },
    returnPolicy: { type: String, default: '30-day standard returns' },
    shippingPolicy: { type: String, default: 'Ships within 2 business days' },
    supportHours: { type: String, default: 'Mon-Fri 9AM-5PM' },
    vacationMode: { type: Boolean, default: false },
    minOrderAmount: { type: Number, default: 0 },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
    collection: 'store_settings',
  },
);

const StoreSettingsModel =
  mongoose.models.StoreSettings || mongoose.model('StoreSettings', storeSettingsSchema);

export const DEFAULT_STORE_SETTINGS = {
  returnPolicy: '30-day standard returns',
  shippingPolicy: 'Ships within 2 business days',
  supportHours: 'Mon-Fri 9AM-5PM',
  vacationMode: false,
  minOrderAmount: 0,
};

function toSettingsDto(doc) {
  if (!doc) return { ...DEFAULT_STORE_SETTINGS };
  return {
    returnPolicy: doc.returnPolicy ?? DEFAULT_STORE_SETTINGS.returnPolicy,
    shippingPolicy: doc.shippingPolicy ?? DEFAULT_STORE_SETTINGS.shippingPolicy,
    supportHours: doc.supportHours ?? DEFAULT_STORE_SETTINGS.supportHours,
    vacationMode: doc.vacationMode ?? DEFAULT_STORE_SETTINGS.vacationMode,
    minOrderAmount: doc.minOrderAmount ?? DEFAULT_STORE_SETTINGS.minOrderAmount,
  };
}

export const storeSettingsRepository = {
  async findBySellerId(sellerId) {
    const doc = await StoreSettingsModel.findOne({ sellerId }).lean();
    return toSettingsDto(doc);
  },

  async upsertBySellerId(sellerId, updates) {
    const doc = await StoreSettingsModel.findOneAndUpdate(
      { sellerId },
      { $set: { sellerId, ...updates } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean();
    return toSettingsDto(doc);
  },
};
