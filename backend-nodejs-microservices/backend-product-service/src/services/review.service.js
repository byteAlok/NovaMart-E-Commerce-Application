import { productRepository } from '../repositories/product.repository.js';
import { reviewRepository } from '../repositories/review.repository.js';
import { cacheService } from '../cache/cache.service.js';
import { AppError } from '../middlewares/error.middleware.js';

function buildPagination(page, limit, totalItems) {
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

async function syncProductRatingStats(productId) {
  const summary = await reviewRepository.getRatingSummary(productId);
  await productRepository.updateRatingStats(productId, {
    averageRating: summary.averageRating,
    reviewCount: summary.reviewCount,
  });
  await Promise.all([
    cacheService.del(`product:${productId}`),
    cacheService.set(`products:reviews:${productId}:summary`, summary),
  ]);
  return summary;
}

export const reviewService = {
  async listProductReviews(productId, queryParams) {
    const product = await productRepository.findById(productId);
    if (!product) {
      throw new AppError(404, 'NOT_FOUND', 'Product not found');
    }

    const [{ items, totalItems }, summary] = await Promise.all([
      reviewRepository.findByProductId(productId, queryParams),
      cacheService.getOrSet(`products:reviews:${productId}:summary`, () =>
        reviewRepository.getRatingSummary(productId),
      ),
    ]);

    return {
      summary,
      reviews: items,
      pagination: buildPagination(queryParams.page, queryParams.limit, totalItems),
    };
  },

  async createReview(productId, user, payload) {
    const product = await productRepository.findById(productId);
    if (!product) {
      throw new AppError(404, 'NOT_FOUND', 'Product not found');
    }

    const existing = await reviewRepository.findByProductAndUser(productId, user.id);
    if (existing) {
      throw new AppError(409, 'CONFLICT', 'You have already reviewed this product');
    }

    const userName = user.email ? user.email.split('@')[0] : 'Customer';
    const created = await reviewRepository.createReview({
      productId,
      userId: user.id,
      userName,
      rating: payload.rating,
      title: payload.title.trim(),
      comment: payload.comment.trim(),
    });

    await syncProductRatingStats(productId);
    return created;
  },

  async updateReview(productId, reviewId, userId, payload) {
    const existing = await reviewRepository.findById(reviewId);
    if (!existing || existing.productId !== productId) {
      throw new AppError(404, 'NOT_FOUND', 'Review not found');
    }
    if (existing.userId !== userId) {
      throw new AppError(403, 'FORBIDDEN', 'You can only update your own review');
    }

    const updated = await reviewRepository.updateReview(reviewId, {
      rating: payload.rating,
      title: payload.title.trim(),
      comment: payload.comment.trim(),
    });

    await syncProductRatingStats(productId);
    return updated;
  },

  async deleteReview(productId, reviewId, userId) {
    const existing = await reviewRepository.findById(reviewId);
    if (!existing || existing.productId !== productId) {
      throw new AppError(404, 'NOT_FOUND', 'Review not found');
    }
    if (existing.userId !== userId) {
      throw new AppError(403, 'FORBIDDEN', 'You can only delete your own review');
    }

    await reviewRepository.deleteReview(reviewId);
    await syncProductRatingStats(productId);
  },
};
