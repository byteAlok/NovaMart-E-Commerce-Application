import { z } from 'zod';
import { cartService } from '../services/cart.service.js';
import { AppError, asyncHandler } from '../middlewares/error.middleware.js';

const uuidSchema = z.string().uuid('Invalid UUID identifier');

const addItemSchema = z.object({
  productId: z.string().uuid('productId must be a valid UUID'),
  sellerId: z.string().uuid('sellerId must be a valid UUID'),
  productTitle: z.string().trim().min(1, 'productTitle is required').max(180),
  productImage: z.string().trim().max(1000).optional().nullable(),
  unitPrice: z.coerce.number().positive('unitPrice must be greater than 0'),
  quantity: z.coerce.number().int().min(1, 'quantity must be at least 1').max(99, 'quantity cannot exceed 99'),
  currency: z.string().trim().length(3, 'currency must be a 3-letter ISO code').toUpperCase().default('USD'),
});

const updateQuantitySchema = z.object({
  quantity: z.coerce.number().int().min(1, 'quantity must be at least 1').max(99, 'quantity cannot exceed 99'),
});

const mergeSchema = z.object({
  guestId: z.string().uuid('guestId must be a valid UUID'),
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

export const cartController = {
  getCart: asyncHandler(async (req, res) => {
    const data = await cartService.getCart(req.cartOwner);
    return res.status(200).json({
      success: true,
      message: 'Cart retrieved successfully',
      data,
    });
  }),

  addItem: asyncHandler(async (req, res) => {
    const item = validate(addItemSchema, req.body);
    const data = await cartService.addItem(req.cartOwner, item);
    return res.status(200).json({
      success: true,
      message: 'Item added to cart',
      data,
    });
  }),

  updateItem: asyncHandler(async (req, res) => {
    const productId = validate(uuidSchema, req.params.productId);
    const { quantity } = validate(updateQuantitySchema, req.body);
    const data = await cartService.updateItemQuantity(req.cartOwner, productId, quantity);
    return res.status(200).json({
      success: true,
      message: 'Cart item updated',
      data,
    });
  }),

  removeItem: asyncHandler(async (req, res) => {
    const productId = validate(uuidSchema, req.params.productId);
    const data = await cartService.removeItem(req.cartOwner, productId);
    return res.status(200).json({
      success: true,
      message: 'Item removed from cart',
      data,
    });
  }),

  clearCart: asyncHandler(async (req, res) => {
    const data = await cartService.clearCart(req.cartOwner);
    return res.status(200).json({
      success: true,
      message: 'Cart cleared',
      data,
    });
  }),

  mergeCart: asyncHandler(async (req, res) => {
    const rawGuestId = req.body?.guestId || req.headers['x-guest-id'];
    const { guestId } = validate(mergeSchema, { guestId: rawGuestId });
    const data = await cartService.mergeGuestCart(req.user.id, guestId);
    return res.status(200).json({
      success: true,
      message: 'Guest cart merged successfully',
      data,
    });
  }),
};
