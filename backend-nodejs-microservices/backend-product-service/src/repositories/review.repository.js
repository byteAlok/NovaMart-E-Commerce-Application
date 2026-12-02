import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    userName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true },
    comment: { type: String, required: true },
  },
  {
    timestamps: true,
    collection: 'reviews',
  },
);

reviewSchema.index({ productId: 1, userId: 1 }, { unique: true });

const ReviewModel = mongoose.models.Review || mongoose.model('Review', reviewSchema);

function mapReviewDoc(doc) {
  if (!doc) return null;
  return {
    id: String(doc._id),
    productId: doc.productId,
    userId: doc.userId,
    userName: doc.userName,
    rating: doc.rating,
    title: doc.title,
    comment: doc.comment,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt,
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : doc.updatedAt,
  };
}

export const reviewRepository = {
  async findByProductId(productId, { page = 1, limit = 10, rating, sortOrder = 'desc' }) {
    const filter = { productId };
    if (rating !== undefined) {
      filter.rating = rating;
    }
    const sortDir = sortOrder === 'asc' ? 1 : -1;
    const skip = (page - 1) * limit;

    const [docs, totalItems] = await Promise.all([
      ReviewModel.find(filter).sort({ createdAt: sortDir }).skip(skip).limit(limit).lean(),
      ReviewModel.countDocuments(filter),
    ]);

    return {
      items: docs.map(mapReviewDoc),
      totalItems,
    };
  },

  async findById(reviewId) {
    if (!mongoose.Types.ObjectId.isValid(reviewId)) return null;
    const doc = await ReviewModel.findById(reviewId).lean();
    return mapReviewDoc(doc);
  },

  async findByProductAndUser(productId, userId) {
    const doc = await ReviewModel.findOne({ productId, userId }).lean();
    return mapReviewDoc(doc);
  },

  async createReview({ productId, userId, userName, rating, title, comment }) {
    const doc = await ReviewModel.create({
      productId,
      userId,
      userName,
      rating,
      title,
      comment,
    });
    return mapReviewDoc(doc.toObject());
  },

  async updateReview(reviewId, { rating, title, comment }) {
    if (!mongoose.Types.ObjectId.isValid(reviewId)) return null;
    const doc = await ReviewModel.findByIdAndUpdate(
      reviewId,
      { $set: { rating, title, comment } },
      { new: true },
    ).lean();
    return mapReviewDoc(doc);
  },

  async deleteReview(reviewId) {
    if (!mongoose.Types.ObjectId.isValid(reviewId)) return false;
    const res = await ReviewModel.findByIdAndDelete(reviewId);
    return Boolean(res);
  },

  async getRatingSummary(productId) {
    const agg = await ReviewModel.aggregate([
      { $match: { productId } },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 },
        },
      },
    ]);

    const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let totalCount = 0;
    let totalScore = 0;

    for (const row of agg) {
      const star = Number(row._id);
      const count = Number(row.count);
      if (star >= 1 && star <= 5) {
        breakdown[star] = count;
        totalCount += count;
        totalScore += star * count;
      }
    }

    const averageRating = totalCount > 0 ? Number((totalScore / totalCount).toFixed(2)) : 0;
    return {
      averageRating,
      reviewCount: totalCount,
      ratingBreakdown: breakdown,
    };
  },
};
