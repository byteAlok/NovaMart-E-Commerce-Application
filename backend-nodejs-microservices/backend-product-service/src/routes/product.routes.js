import { Router } from 'express';
import { authenticate, authorizeRoles, requireInternalApiKey } from '../middlewares/auth.middleware.js';
import { uploadProductImages } from '../middlewares/upload.middleware.js';
import { productController } from '../controllers/product.controller.js';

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
 * /api/v1/categories:
 *   get:
 *     tags:
 *       - Categories
 *     summary: List all product categories
 *     responses:
 *       200:
 *         description: Categories retrieved
 */
router.get('/categories', productController.listCategories);

/**
 * @openapi
 * /api/v1/products:
 *   get:
 *     tags:
 *       - Products
 *     summary: List active products with search, filtering, sorting, and pagination
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 12 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: categoryId
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: sellerId
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: minPrice
 *         schema: { type: number }
 *       - in: query
 *         name: maxPrice
 *         schema: { type: number }
 *       - in: query
 *         name: inStock
 *         schema: { type: boolean }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [createdAt, price, averageRating, title] }
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc] }
 *     responses:
 *       200:
 *         description: Paginated product list
 *   post:
 *     tags:
 *       - Products
 *     summary: Create a new product (Seller only)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       201:
 *         description: Product created
 *       403:
 *         description: Seller role required
 */
router.get('/products', productController.listProducts);
router.post('/products', authenticate, authorizeRoles('seller'), productController.createProduct);

/**
 * @openapi
 * /api/v1/products/seller/me:
 *   get:
 *     tags:
 *       - Products
 *     summary: List authenticated seller's own products (including inactive)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Seller products retrieved
 *       403:
 *         description: Seller role required
 */
router.post('/products/internal/check-stock', requireInternalApiKey, productController.checkStock);
router.post('/products/internal/deduct-stock', requireInternalApiKey, productController.deductStock);

router.get(
  '/products/seller/me',
  authenticate,
  authorizeRoles('seller'),
  productController.listSellerProducts,
);

/**
 * @openapi
 * /api/v1/products/{productId}:
 *   get:
 *     tags:
 *       - Products
 *     summary: Get single product details
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Product retrieved
 *       404:
 *         description: Product not found
 *   put:
 *     tags:
 *       - Products
 *     summary: Update a product owned by the authenticated seller
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Product updated
 *       403:
 *         description: Forbidden
 *   delete:
 *     tags:
 *       - Products
 *     summary: Delete a product owned by the authenticated seller
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Product deleted
 */
router.get('/products/:productId', productController.getProduct);
router.put(
  '/products/:productId',
  authenticate,
  authorizeRoles('seller'),
  productController.updateProduct,
);
router.delete(
  '/products/:productId',
  authenticate,
  authorizeRoles('seller'),
  productController.deleteProduct,
);

/**
 * @openapi
 * /api/v1/products/{productId}/images:
 *   post:
 *     tags:
 *       - Products
 *     summary: Upload up to 5 images for a seller's product
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [images]
 *             properties:
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Product images uploaded
 */
router.post(
  '/products/:productId/images',
  authenticate,
  authorizeRoles('seller'),
  uploadProductImages('images'),
  productController.uploadImages,
);

/**
 * @openapi
 * /api/v1/products/{productId}/images/{imageId}:
 *   delete:
 *     tags:
 *       - Products
 *     summary: Remove an image from a seller's product
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: path
 *         name: imageId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Product image deleted
 */
router.delete(
  '/products/:productId/images/:imageId',
  authenticate,
  authorizeRoles('seller'),
  productController.deleteImage,
);

export default router;
