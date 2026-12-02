import mongoose from 'mongoose';

const preferenceSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    language: { type: String, default: 'en' },
    currency: { type: String, default: 'USD' },
    emailNotifications: { type: Boolean, default: true },
    smsNotifications: { type: Boolean, default: false },
    marketingOptIn: { type: Boolean, default: false },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
    collection: 'preferences',
  },
);

const PreferenceModel =
  mongoose.models.Preference || mongoose.model('Preference', preferenceSchema);

export const DEFAULT_PREFERENCES = {
  language: 'en',
  currency: 'USD',
  emailNotifications: true,
  smsNotifications: false,
  marketingOptIn: false,
};

function toPreferenceDto(doc) {
  if (!doc) return { ...DEFAULT_PREFERENCES };
  return {
    language: doc.language ?? DEFAULT_PREFERENCES.language,
    currency: doc.currency ?? DEFAULT_PREFERENCES.currency,
    emailNotifications: doc.emailNotifications ?? DEFAULT_PREFERENCES.emailNotifications,
    smsNotifications: doc.smsNotifications ?? DEFAULT_PREFERENCES.smsNotifications,
    marketingOptIn: doc.marketingOptIn ?? DEFAULT_PREFERENCES.marketingOptIn,
  };
}

export const preferenceRepository = {
  async findByUserId(userId) {
    const doc = await PreferenceModel.findOne({ userId }).lean();
    return toPreferenceDto(doc);
  },

  async upsertByUserId(userId, updates) {
    const doc = await PreferenceModel.findOneAndUpdate(
      { userId },
      {
        $set: {
          userId,
          ...updates,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean();

    return toPreferenceDto(doc);
  },
};
