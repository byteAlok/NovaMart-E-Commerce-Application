import { Router } from 'express';
import { authenticate, resolveCartOwner } from '../middlewares/auth.middleware.js';
import { cartController } from '../controllers/cart.controller.js';

const router = Router();

/**
 * @openapi
 * components:
 *   securitySchemes:
 *     BearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *     GuestIdHeader:
 *       type: apiKey
 *       in: header
 *       name: x-guest-id
 */

/**
 * @openapi
 * /api/v1/cart:
 *   get:
 *     tags:
 *       - Cart
 *     summary: Get active cart (authenticated user or guest)
 *     security:
 *       - BearerAuth: []
 *       - GuestIdHeader: []
 *     responses:
 *       200:
 *         description: Cart retrieved successfully
 *       401:
 *         description: Missing Bearer token or x-guest-id header
 *   delete:
 *     tags:
 *       - Cart
 *     summary: Clear all items from cart
 *     security:
 *       - BearerAuth: []
 *       - GuestIdHeader: []
 *     responses:
 *       200:
 *         description: Cart cleared
 */
router.get('/', resolveCartOwner, cartController.getCart);
router.delete('/', resolveCartOwner, cartController.clearCart);

/**
 * @openapi
 * /api/v1/cart/items:
 *   post:
 *     tags:
 *       - Cart
 *     summary: Add item to cart or increment quantity
 *     security:
 *       - BearerAuth: []
 *       - GuestIdHeader: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productId, sellerId, productTitle, unitPrice, quantity]
 *             properties:
 *               productId: { type: string, format: uuid }
 *               sellerId: { type: string, format: uuid }
 *               productTitle: { type: string }
 *               productImage: { type: string, nullable: true }
 *               unitPrice: { type: number }
 *               quantity: { type: integer, minimum: 1, maximum: 99 }
 *               currency: { type: string, default: USD }
 *     responses:
 *       200:
 *         description: Item added to cart
 */
router.post('/items', resolveCartOwner, cartController.addItem);

/**
 * @openapi
 * /api/v1/cart/items/{productId}:
 *   put:
 *     tags:
 *       - Cart
 *     summary: Update cart item quantity
 *     security:
 *       - BearerAuth: []
 *       - GuestIdHeader: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quantity]
 *             properties:
 *               quantity: { type: integer, minimum: 1, maximum: 99 }
 *     responses:
 *       200:
 *         description: Cart item updated
 *       404:
 *         description: Item not found in cart
 *   delete:
 *     tags:
 *       - Cart
 *     summary: Remove item from cart
 *     security:
 *       - BearerAuth: []
 *       - GuestIdHeader: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Item removed from cart
 */
router.put('/items/:productId', resolveCartOwner, cartController.updateItem);
router.delete('/items/:productId', resolveCartOwner, cartController.removeItem);

/**
 * @openapi
 * /api/v1/cart/merge:
 *   post:
 *     tags:
 *       - Cart
 *     summary: Merge guest MongoDB cart into authenticated user SQL cart
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               guestId: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Guest cart merged successfully
 */
router.post('/merge', authenticate, cartController.mergeCart);

export default router;
