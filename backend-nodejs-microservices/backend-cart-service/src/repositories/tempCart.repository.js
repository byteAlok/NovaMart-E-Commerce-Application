import mongoose from 'mongoose';
import { env } from '../config/env.js';

const tempCartItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    sellerId: { type: String, required: true },
    productTitle: { type: String, required: true },
    productImage: { type: String, default: null },
    unitPrice: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1, max: 99 },
    currency: { type: String, default: 'USD' },
  },
  { _id: false },
);

const tempCartSchema = new mongoose.Schema(
  {
    guestId: { type: String, required: true, unique: true, index: true },
    items: { type: [tempCartItemSchema], default: [] },
    expiresAt: { type: Date, required: true },
  },
  {
    timestamps: true,
    collection: 'temp_carts',
  },
);

tempCartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const TempCartModel = mongoose.models.TempCart || mongoose.model('TempCart', tempCartSchema);

function getExpiryDate() {
  return new Date(Date.now() + env.guestCartTtlDays * 24 * 60 * 60 * 1000);
}

function mapGuestItems(doc) {
  if (!doc || !Array.isArray(doc.items)) return [];
  return doc.items.map((item) => ({
    productId: item.productId,
    sellerId: item.sellerId,
    productTitle: item.productTitle,
    productImage: item.productImage || null,
    unitPrice: Number(item.unitPrice),
    quantity: Number(item.quantity),
    currency: item.currency || 'USD',
  }));
}

export const tempCartRepository = {
  async findByGuestId(guestId) {
    const doc = await TempCartModel.findOne({ guestId }).lean();
    return mapGuestItems(doc);
  },

  async upsertAddItem(guestId, item) {
    const doc = await TempCartModel.findOne({ guestId });
    const expiresAt = getExpiryDate();

    if (!doc) {
      const created = await TempCartModel.create({
        guestId,
        items: [item],
        expiresAt,
      });
      return mapGuestItems(created.toObject());
    }

    const existing = doc.items.find((i) => i.productId === item.productId);
    if (existing) {
      existing.sellerId = item.sellerId;
      existing.productTitle = item.productTitle;
      existing.productImage = item.productImage ?? null;
      existing.unitPrice = item.unitPrice;
      existing.quantity = Math.min(99, existing.quantity + item.quantity);
      existing.currency = item.currency || 'USD';
    } else {
      doc.items.push(item);
    }
    doc.expiresAt = expiresAt;
    await doc.save();
    return mapGuestItems(doc.toObject());
  },

  async updateItemQuantity(guestId, productId, quantity) {
    const doc = await TempCartModel.findOne({ guestId });
    if (!doc) return null;

    const existing = doc.items.find((i) => i.productId === productId);
    if (!existing) return null;

    existing.quantity = quantity;
    doc.expiresAt = getExpiryDate();
    await doc.save();
    return mapGuestItems(doc.toObject());
  },

  async removeItem(guestId, productId) {
    const doc = await TempCartModel.findOne({ guestId });
    if (!doc) return null;

    const initialLength = doc.items.length;
    doc.items = doc.items.filter((i) => i.productId !== productId);
    if (doc.items.length === initialLength) return null;

    doc.expiresAt = getExpiryDate();
    await doc.save();
    return mapGuestItems(doc.toObject());
  },

  async clearCart(guestId) {
    await TempCartModel.deleteOne({ guestId });
    return [];
  },
};
