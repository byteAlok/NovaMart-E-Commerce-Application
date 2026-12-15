import { Router } from 'express';
import {
  authenticate,
  authorizeRoles,
  requireInternalApiKey,
} from '../middlewares/auth.middleware.js';
import { orderHistoryController } from '../controllers/orderHistory.controller.js';

const router = Router();

/**
 * @openapi
 * components:
 *   securitySchemes:
 *     BearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *     InternalApiKey:
 *       type: apiKey
 *       in: header
 *       name: x-internal-api-key
 */

/**
 * @openapi
 * /api/v1/order-history/records:
 *   post:
 *     tags:
 *       - Order History (Internal)
 *     summary: Record order summary upsert and activity timeline event
 *     security:
 *       - InternalApiKey: []
 *     responses:
 *       201:
 *         description: Order activity recorded
 *       401:
 *         description: Invalid internal API key
 */
router.post('/records', requireInternalApiKey, orderHistoryController.recordEntry);

/**
 * @openapi
 * /api/v1/order-history/orders:
 *   get:
 *     tags:
 *       - Order History
 *     summary: Get authenticated user's paginated order history
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc], default: desc }
 *     responses:
 *       200:
 *         description: Paginated user order summaries
 */
router.get('/orders', authenticate, authorizeRoles('user'), orderHistoryController.getUserOrders);

/**
 * @openapi
 * /api/v1/order-history/orders/{orderId}:
 *   get:
 *     tags:
 *       - Order History
 *     summary: Get order summary and full chronological activity timeline
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Order summary and activity timeline
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Order record not found
 */
router.get('/orders/:orderId', authenticate, authorizeRoles('user'), orderHistoryController.getOrderDetail);

/**
 * @openapi
 * /api/v1/order-history/seller/orders:
 *   get:
 *     tags:
 *       - Seller Orders
 *     summary: Get paginated orders containing authenticated seller's products
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Paginated seller orders
 *       403:
 *         description: Seller role required
 */
router.get(
  '/seller/orders',
  authenticate,
  authorizeRoles('seller'),
  orderHistoryController.getSellerOrders,
);

export default router;
