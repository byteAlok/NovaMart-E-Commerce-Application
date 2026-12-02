import { z } from 'zod';
import { productService } from '../services/product.service.js';
import { AppError, asyncHandler } from '../middlewares/error.middleware.js';

const uuidSchema = z.string().uuid('Invalid UUID identifier');

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  search: z.string().trim().max(120).optional(),
  categoryId: z.string().uuid().optional(),
  sellerId: z.string().uuid().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  inStock: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  sortBy: z.enum(['createdAt', 'price', 'averageRating', 'title']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

const productPayloadSchema = z.object({
  title: z.string().trim().min(2, 'title must be at least 2 characters').max(180),
  sku: z.string().trim().min(2, 'sku must be at least 2 characters').max(64).optional(),
  description: z.string().trim().min(10, 'description must be at least 10 characters').max(5000),
  price: z.coerce.number().positive('price must be greater than 0'),
  currency: z.string().trim().length(3, 'currency must be a 3-letter ISO code').toUpperCase().default('USD'),
  stockQuantity: z.coerce.number().int().min(0, 'stockQuantity cannot be negative'),
  categoryId: z.string().uuid('categoryId must be a valid UUID'),
  isActive: z.boolean().default(true),
});

const stockItemsSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid('productId must be a valid UUID'),
        quantity: z.coerce.number().int().min(1, 'quantity must be at least 1'),
      }),
    )
    .min(1, 'At least one item is required'),
});

const createProductSchema = productPayloadSchema.extend({
  sku: z.string().trim().min(2, 'sku is required').max(64),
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

export const productController = {
  listCategories: asyncHandler(async (_req, res) => {
    const data = await productService.listCategories();
    return res.status(200).json({
      success: true,
      message: 'Categories retrieved successfully',
      data,
    });
  }),

  listProducts: asyncHandler(async (req, res) => {
    const queryParams = validate(listQuerySchema, req.query);
    const { items, pagination } = await productService.listProducts(queryParams);
    return res.status(200).json({
      success: true,
      message: 'Products retrieved successfully',
      data: items,
      meta: { pagination },
    });
  }),

  listSellerProducts: asyncHandler(async (req, res) => {
    const queryParams = validate(listQuerySchema, req.query);
    const { items, pagination } = await productService.listSellerProducts(req.user.id, queryParams);
    return res.status(200).json({
      success: true,
      message: 'Seller products retrieved successfully',
      data: items,
      meta: { pagination },
    });
  }),

  getProduct: asyncHandler(async (req, res) => {
    const productId = validate(uuidSchema, req.params.productId);
    const data = await productService.getProductById(productId);
    return res.status(200).json({
      success: true,
      message: 'Product retrieved successfully',
      data,
    });
  }),

  createProduct: asyncHandler(async (req, res) => {
    const payload = validate(createProductSchema, req.body);
    const data = await productService.createProduct(req.user.id, payload);
    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data,
    });
  }),

  updateProduct: asyncHandler(async (req, res) => {
    const productId = validate(uuidSchema, req.params.productId);
    const payload = validate(productPayloadSchema, req.body);
    const data = await productService.updateProduct(req.user.id, productId, payload);
    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data,
    });
  }),

  deleteProduct: asyncHandler(async (req, res) => {
    const productId = validate(uuidSchema, req.params.productId);
    await productService.deleteProduct(req.user.id, productId);
    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
      data: null,
    });
  }),

  uploadImages: asyncHandler(async (req, res) => {
    const productId = validate(uuidSchema, req.params.productId);
    const data = await productService.uploadImages(req.user.id, productId, req.files);
    return res.status(200).json({
      success: true,
      message: 'Product images uploaded successfully',
      data,
    });
  }),

  deleteImage: asyncHandler(async (req, res) => {
    const productId = validate(uuidSchema, req.params.productId);
    const imageId = validate(uuidSchema, req.params.imageId);
    const images = await productService.deleteImage(req.user.id, productId, imageId);
    return res.status(200).json({
      success: true,
      message: 'Product image deleted successfully',
      data: { images },
    });
  }),

  checkStock: asyncHandler(async (req, res) => {
    const { items } = validate(stockItemsSchema, req.body);
    const data = await productService.checkStock(items);
    return res.status(200).json({
      success: true,
      message: data.available ? 'All items are in stock' : 'Insufficient stock for one or more items',
      data,
    });
  }),

  deductStock: asyncHandler(async (req, res) => {
    const { items } = validate(stockItemsSchema, req.body);
    const updatedProducts = await productService.deductStock(items);
    return res.status(200).json({
      success: true,
      message: 'Product stock updated',
      data: updatedProducts,
    });
  }),
};
