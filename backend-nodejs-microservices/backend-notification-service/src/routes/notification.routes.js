import { Router } from 'express';
import { internalAuthMiddleware } from '../middlewares/internalAuth.middleware.js';
import { notificationController } from '../controllers/notification.controller.js';

const router = Router();

// All notification business routes require internal service-to-service API key
router.use(internalAuthMiddleware);

/**
 * @openapi
 * components:
 *   securitySchemes:
 *     InternalApiKey:
 *       type: apiKey
 *       in: header
 *       name: x-internal-api-key
 */

/**
 * @openapi
 * /api/v1/notifications/otp-email:
 *   post:
 *     tags:
 *       - Notifications (Internal)
 *     summary: Dispatch OTP verification email
 *     security:
 *       - InternalApiKey: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [recipientEmail, recipientName, otp]
 *             properties:
 *               recipientEmail: { type: string, format: email }
 *               recipientName: { type: string }
 *               otp: { type: string, example: "482910" }
 *               expiresInMinutes: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: OTP email dispatched
 *       401:
 *         description: Missing or invalid x-internal-api-key
 */
router.post('/otp-email', notificationController.sendOtpEmail);

/**
 * @openapi
 * /api/v1/notifications/order-confirmation:
 *   post:
 *     tags:
 *       - Notifications (Internal)
 *     summary: Dispatch order confirmation email
 *     security:
 *       - InternalApiKey: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [recipientEmail, orderId, orderNumber, totalAmount, items]
 *             properties:
 *               recipientEmail: { type: string, format: email }
 *               orderId: { type: string, format: uuid }
 *               orderNumber: { type: string }
 *               totalAmount: { type: number }
 *               currency: { type: string, default: USD }
 *               items: { type: array, items: { type: object } }
 *     responses:
 *       200:
 *         description: Order confirmation email dispatched
 *       401:
 *         description: Missing or invalid x-internal-api-key
 */
router.post('/order-confirmation', notificationController.sendOrderConfirmation);

/**
 * @openapi
 * /api/v1/notifications/logs:
 *   get:
 *     tags:
 *       - Notifications (Internal)
 *     summary: List paginated notification delivery logs
 *     security:
 *       - InternalApiKey: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [otp_email, order_confirmation] }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [sent, failed] }
 *     responses:
 *       200:
 *         description: Notification logs retrieved
 */
router.get('/logs', notificationController.listLogs);

export default router;
