import { z } from 'zod';
import { checkoutService } from '../services/checkout.service.js';
import { AppError, asyncHandler } from '../middlewares/error.middleware.js';

const uuidSchema = z.string().uuid('Invalid UUID identifier');

const startCheckoutSchema = z
  .object({
    currency: z.string().trim().length(3).toUpperCase().optional(),
  })
  .default({});

const shippingAddressSchema = z.object({
  recipientName: z.string().trim().min(2, 'recipientName is required').max(120),
  phone: z.string().trim().min(5, 'phone is required').max(30),
  streetLine1: z.string().trim().min(3, 'streetLine1 is required').max(200),
  streetLine2: z.string().trim().max(200).optional().nullable(),
  city: z.string().trim().min(1, 'city is required').max(100),
  state: z.string().trim().min(1, 'state is required').max(100),
  postalCode: z.string().trim().min(2, 'postalCode is required').max(20),
  country: z.string().trim().min(2, 'country is required').max(100),
});

const placeOrderSchema = z.object({
  checkoutSessionId: z.string().uuid('checkoutSessionId must be a valid UUID'),
  shippingAddress: shippingAddressSchema,
  paymentMethod: z.enum(['card', 'upi', 'netbanking', 'cod']),
  simulateStatus: z.enum(['success', 'failure']).default('success'),
});

const confirmOrderInternalSchema = z.object({
  paymentId: z.string().uuid('paymentId must be a valid UUID').optional(),
  authToken: z.string().optional().nullable(),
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

export const checkoutController = {
  startCheckout: asyncHandler(async (req, res) => {
    const { currency } = validate(startCheckoutSchema, req.body || {});
    const data = await checkoutService.startCheckout({
      user: req.user,
      authToken: req.authToken,
      currency,
    });

    return res.status(201).json({
      success: true,
      message: 'Checkout session started',
      data,
    });
  }),

  placeOrder: asyncHandler(async (req, res) => {
    const payload = validate(placeOrderSchema, req.body);
    const data = await checkoutService.placeOrder({
      user: req.user,
      authToken: req.authToken,
      payload,
    });

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data,
    });
  }),

  getOrder: asyncHandler(async (req, res) => {
    const orderId = validate(uuidSchema, req.params.orderId);
    const data = await checkoutService.getOrderById(req.user.id, orderId);

    return res.status(200).json({
      success: true,
      message: 'Order retrieved successfully',
      data,
    });
  }),

  confirmOrderInternal: asyncHandler(async (req, res) => {
    const orderId = validate(uuidSchema, req.params.orderId);
    const payload = validate(confirmOrderInternalSchema, req.body || {});
    const data = await checkoutService.confirmOrderAfterPayment({
      orderId,
      paymentId: payload.paymentId,
      authToken: payload.authToken || null,
    });

    return res.status(200).json({
      success: true,
      message: data.alreadyConfirmed ? 'Order was already confirmed' : 'Order confirmed',
      data,
    });
  }),
};
