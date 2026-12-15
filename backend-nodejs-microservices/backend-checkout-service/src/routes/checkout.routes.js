import { Router } from 'express';
import { authenticate, authorizeRoles, requireInternalApiKey } from '../middlewares/auth.middleware.js';
import { checkoutController } from '../controllers/checkout.controller.js';

const router = Router();

router.post(
  '/internal/orders/:orderId/confirm',
  requireInternalApiKey,
  checkoutController.confirmOrderInternal,
);

router.use(authenticate, authorizeRoles('user'));

/**
 * @openapi
 * components:
 *   securitySchemes:
 *     BearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @openapi
 * /api/v1/checkout/start:
 *   post:
 *     tags:
 *       - Checkout
 *     summary: Initiate a checkout session from the user's active cart
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       201:
 *         description: Checkout session created
 *       422:
 *         description: Cart is empty
 */
router.post('/start', checkoutController.startCheckout);

/**
 * @openapi
 * /api/v1/checkout/place-order:
 *   post:
 *     tags:
 *       - Checkout
 *     summary: Place order, process payment, clear cart, record history, and send confirmation email
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [checkoutSessionId, shippingAddress, paymentMethod]
 *             properties:
 *               checkoutSessionId: { type: string, format: uuid }
 *               paymentMethod: { type: string, enum: [card, upi, netbanking, cod] }
 *               simulateStatus: { type: string, enum: [success, failure], default: success }
 *               shippingAddress:
 *                 type: object
 *                 required: [recipientName, phone, streetLine1, city, state, postalCode, country]
 *     responses:
 *       201:
 *         description: Order placed and confirmed
 *       402:
 *         description: Payment failed
 *       409:
 *         description: Checkout session already completed
 */
router.post('/place-order', checkoutController.placeOrder);

/**
 * @openapi
 * /api/v1/checkout/orders/{orderId}:
 *   get:
 *     tags:
 *       - Checkout
 *     summary: Get order details by orderId
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Order details retrieved
 *       404:
 *         description: Order not found
 */
router.get('/orders/:orderId', checkoutController.getOrder);

export default router;
