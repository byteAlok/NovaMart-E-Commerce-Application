import { z } from 'zod';
import { reviewService } from '../services/review.service.js';
import { AppError, asyncHandler } from '../middlewares/error.middleware.js';

const uuidSchema = z.string().uuid('Invalid productId UUID');

const reviewQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

const reviewBodySchema = z.object({
  rating: z.coerce.number().int().min(1, 'rating must be between 1 and 5').max(5, 'rating must be between 1 and 5'),
  title: z.string().trim().min(2, 'title must be at least 2 characters').max(120),
  comment: z.string().trim().min(5, 'comment must be at least 5 characters').max(2000),
});

function validate(schema, payload) {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    }));
    throw new AppError(400, 'VALIDATION_ERROR', 'Validation failed', details);
  }
  return result.data;
}

export const reviewController = {
  listReviews: asyncHandler(async (req, res) => {
    const productId = validate(uuidSchema, req.params.productId);
    const queryParams = validate(reviewQuerySchema, req.query);
    const { summary, reviews, pagination } = await reviewService.listProductReviews(
      productId,
      queryParams,
    );

    return res.status(200).json({
      success: true,
      message: 'Product reviews retrieved successfully',
      data: {
        summary,
        reviews,
      },
      meta: { pagination },
    });
  }),

  createReview: asyncHandler(async (req, res) => {
    const productId = validate(uuidSchema, req.params.productId);
    const payload = validate(reviewBodySchema, req.body);
    const data = await reviewService.createReview(productId, req.user, payload);

    return res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data,
    });
  }),

  updateReview: asyncHandler(async (req, res) => {
    const productId = validate(uuidSchema, req.params.productId);
    const payload = validate(reviewBodySchema, req.body);
    const data = await reviewService.updateReview(
      productId,
      req.params.reviewId,
      req.user.id,
      payload,
    );

    return res.status(200).json({
      success: true,
      message: 'Review updated successfully',
      data,
    });
  }),

  deleteReview: asyncHandler(async (req, res) => {
    const productId = validate(uuidSchema, req.params.productId);
    await reviewService.deleteReview(productId, req.params.reviewId, req.user.id);

    return res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
      data: null,
    });
  }),
};
