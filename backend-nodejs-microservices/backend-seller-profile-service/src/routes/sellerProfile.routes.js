import { Router } from 'express';
import { authenticate, requireSeller } from '../middlewares/auth.middleware.js';
import { uploadSingleLogo } from '../middlewares/upload.middleware.js';
import { sellerProfileController } from '../controllers/sellerProfile.controller.js';

const router = Router();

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
 * /api/v1/sellers/profile:
 *   get:
 *     tags:
 *       - Seller Profile
 *     summary: Get authenticated seller's profile, bank info, and store settings
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Seller profile retrieved
 *       403:
 *         description: Seller role required
 *       404:
 *         description: Seller profile not found
 *   put:
 *     tags:
 *       - Seller Profile
 *     summary: Create or update seller profile, store info, bank info, and store settings
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [storeName, businessEmail, businessPhone, businessAddress]
 *             properties:
 *               storeName:
 *                 type: string
 *                 example: TechNova Gear
 *               storeSlug:
 *                 type: string
 *                 example: technova-gear
 *               description:
 *                 type: string
 *               businessEmail:
 *                 type: string
 *                 format: email
 *               businessPhone:
 *                 type: string
 *               taxId:
 *                 type: string
 *               businessAddress:
 *                 type: string
 *               bankInfo:
 *                 type: object
 *                 properties:
 *                   accountHolderName:
 *                     type: string
 *                   bankName:
 *                     type: string
 *                   accountNumber:
 *                     type: string
 *                   routingCode:
 *                     type: string
 *               storeSettings:
 *                 type: object
 *                 properties:
 *                   returnPolicy:
 *                     type: string
 *                   shippingPolicy:
 *                     type: string
 *                   supportHours:
 *                     type: string
 *                   vacationMode:
 *                     type: boolean
 *                   minOrderAmount:
 *                     type: number
 *     responses:
 *       200:
 *         description: Seller profile updated
 *       403:
 *         description: Seller role required
 *       409:
 *         description: Store slug conflict
 */
router.get('/profile', authenticate, requireSeller, sellerProfileController.getProfile);
router.put('/profile', authenticate, requireSeller, sellerProfileController.updateProfile);

/**
 * @openapi
 * /api/v1/sellers/profile/logo:
 *   post:
 *     tags:
 *       - Seller Profile
 *     summary: Upload or replace seller store logo
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [logo]
 *             properties:
 *               logo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Store logo uploaded
 *       403:
 *         description: Seller role required
 */
router.post(
  '/profile/logo',
  authenticate,
  requireSeller,
  uploadSingleLogo('logo'),
  sellerProfileController.uploadLogo,
);

/**
 * @openapi
 * /api/v1/sellers/{sellerId}/store:
 *   get:
 *     tags:
 *       - Seller Storefront
 *     summary: Get public seller storefront information
 *     parameters:
 *       - in: path
 *         name: sellerId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Public storefront details
 *       404:
 *         description: Storefront not found
 */
router.get('/:sellerId/store', sellerProfileController.getPublicStore);

export default router;
