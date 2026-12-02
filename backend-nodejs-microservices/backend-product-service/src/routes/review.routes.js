import { Router } from 'express';
import { authenticate, authorizeRoles } from '../middlewares/auth.middleware.js';
import { reviewController } from '../controllers/review.controller.js';

const router = Router();

/**
 * @openapi
 * /api/v1/products/{productId}/reviews:
 *   get:
 *     tags:
 *       - Reviews
 *     summary: List paginated reviews and rating breakdown for a product
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: rating
 *         schema: { type: integer, minimum: 1, maximum: 5 }
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc] }
 *     responses:
 *       200:
 *         description: Reviews retrieved
 *   post:
 *     tags:
 *       - Reviews
 *     summary: Submit a review for a product
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       201:
 *         description: Review submitted
 *       409:
 *         description: User already reviewed this product
 */
router.get('/:productId/reviews', reviewController.listReviews);
router.post(
  '/:productId/reviews',
  authenticate,
  authorizeRoles('user', 'seller'),
  reviewController.createReview,
);

/**
 * @openapi
 * /api/v1/products/{productId}/reviews/{reviewId}:
 *   put:
 *     tags:
 *       - Reviews
 *     summary: Update own product review
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: path
 *         name: reviewId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Review updated
 *   delete:
 *     tags:
 *       - Reviews
 *     summary: Delete own product review
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: path
 *         name: reviewId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Review deleted
 */
router.put(
  '/:productId/reviews/:reviewId',
  authenticate,
  authorizeRoles('user', 'seller'),
  reviewController.updateReview,
);
router.delete(
  '/:productId/reviews/:reviewId',
  authenticate,
  authorizeRoles('user', 'seller'),
  reviewController.deleteReview,
);

export default router;
