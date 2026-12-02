import { Router } from 'express';
import { authenticate, authorizeRoles } from '../middlewares/auth.middleware.js';
import { uploadSingleImage } from '../middlewares/upload.middleware.js';
import { userProfileController } from '../controllers/userProfile.controller.js';

const router = Router();

router.use(authenticate, authorizeRoles('user', 'seller'));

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
 * /api/v1/users/profile:
 *   get:
 *     tags:
 *       - User Profile
 *     summary: Get authenticated user's profile and preferences
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved
 *       401:
 *         description: Unauthorized
 *   put:
 *     tags:
 *       - User Profile
 *     summary: Create or update user profile and preferences
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstName, lastName]
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: Alex
 *               lastName:
 *                 type: string
 *                 example: Johnson
 *               phone:
 *                 type: string
 *                 example: "+1-555-0142"
 *               dateOfBirth:
 *                 type: string
 *                 example: "1995-06-15"
 *               gender:
 *                 type: string
 *                 enum: [male, female, other, prefer_not_to_say]
 *               preferences:
 *                 type: object
 *                 properties:
 *                   language:
 *                     type: string
 *                     example: en
 *                   currency:
 *                     type: string
 *                     example: USD
 *                   emailNotifications:
 *                     type: boolean
 *                   smsNotifications:
 *                     type: boolean
 *                   marketingOptIn:
 *                     type: boolean
 *     responses:
 *       200:
 *         description: User profile updated
 *       400:
 *         description: Validation error
 */
router.get('/profile', userProfileController.getProfile);
router.put('/profile', userProfileController.updateProfile);

/**
 * @openapi
 * /api/v1/users/profile/photo:
 *   post:
 *     tags:
 *       - User Profile
 *     summary: Upload or replace user profile photo
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [photo]
 *             properties:
 *               photo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile photo uploaded
 *       400:
 *         description: Invalid image or missing file
 */
router.post('/profile/photo', uploadSingleImage('photo'), userProfileController.uploadPhoto);

/**
 * @openapi
 * /api/v1/users/addresses:
 *   get:
 *     tags:
 *       - Addresses
 *     summary: List user's saved addresses
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Addresses retrieved
 *   post:
 *     tags:
 *       - Addresses
 *     summary: Add a new shipping address
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [label, recipientName, phone, streetLine1, city, state, postalCode, country]
 *             properties:
 *               label:
 *                 type: string
 *                 example: Home
 *               recipientName:
 *                 type: string
 *                 example: Alex Johnson
 *               phone:
 *                 type: string
 *                 example: "+1-555-0142"
 *               streetLine1:
 *                 type: string
 *                 example: 742 Evergreen Terrace
 *               streetLine2:
 *                 type: string
 *                 example: Apt 4B
 *               city:
 *                 type: string
 *                 example: Austin
 *               state:
 *                 type: string
 *                 example: TX
 *               postalCode:
 *                 type: string
 *                 example: "78701"
 *               country:
 *                 type: string
 *                 example: US
 *               isDefault:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Address added
 */
router.get('/addresses', userProfileController.listAddresses);
router.post('/addresses', userProfileController.addAddress);

/**
 * @openapi
 * /api/v1/users/addresses/{addressId}:
 *   put:
 *     tags:
 *       - Addresses
 *     summary: Update a shipping address
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: addressId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Address updated
 *       404:
 *         description: Address not found
 *   delete:
 *     tags:
 *       - Addresses
 *     summary: Delete a shipping address
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: addressId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Address deleted
 *       404:
 *         description: Address not found
 */
router.put('/addresses/:addressId', userProfileController.updateAddress);
router.delete('/addresses/:addressId', userProfileController.deleteAddress);

/**
 * @openapi
 * /api/v1/users/addresses/{addressId}/default:
 *   patch:
 *     tags:
 *       - Addresses
 *     summary: Mark an address as default
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: addressId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Default address updated
 *       404:
 *         description: Address not found
 */
router.patch('/addresses/:addressId/default', userProfileController.setDefaultAddress);

export default router;
