import { Router } from 'express';
import { authenticate, requireCustomerOrInternal } from '../middlewares/auth.middleware.js';
import { paymentController } from '../controllers/payment.controller.js';

const router = Router();

router.use(authenticate, requireCustomerOrInternal);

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
 * /api/v1/payments:
 *   post:
 *     tags:
 *       - Payments
 *     summary: Process payment via mock gateway and record activity
 *     security:
 *       - BearerAuth: []
 *       - InternalApiKey: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [orderId, amount, paymentMethod]
 *             properties:
 *               orderId: { type: string, format: uuid }
 *               userId: { type: string, format: uuid }
 *               amount: { type: number }
 *               currency: { type: string, default: USD }
 *               paymentMethod: { type: string, enum: [card, upi, netbanking, cod] }
 *               simulateStatus: { type: string, enum: [success, failure], default: success }
 *     responses:
 *       201:
 *         description: Payment processed
 */
router.post('/', paymentController.createPayment);

/**
 * @openapi
 * /api/v1/payments/order/{orderId}:
 *   get:
 *     tags:
 *       - Payments
 *     summary: Get latest payment status for an order
 *     security:
 *       - BearerAuth: []
 *       - InternalApiKey: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Payment details retrieved
 *       404:
 *         description: Payment not found
 */
router.get('/order/:orderId', paymentController.getPaymentByOrderId);

/**
 * @openapi
 * /api/v1/payments/{paymentId}:
 *   get:
 *     tags:
 *       - Payments
 *     summary: Get payment status and transactions by paymentId
 *     security:
 *       - BearerAuth: []
 *       - InternalApiKey: []
 *     parameters:
 *       - in: path
 *         name: paymentId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Payment details retrieved
 *       404:
 *         description: Payment not found
 */
router.get('/:paymentId', paymentController.getPaymentById);

export default router;
