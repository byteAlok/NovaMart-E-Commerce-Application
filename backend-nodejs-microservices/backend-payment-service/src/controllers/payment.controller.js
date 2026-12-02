import { z } from 'zod';
import { paymentService } from '../services/payment.service.js';
import { AppError, asyncHandler } from '../middlewares/error.middleware.js';

const uuidSchema = z.string().uuid('Invalid UUID identifier');

const createPaymentSchema = z.object({
  orderId: z.string().uuid('orderId must be a valid UUID'),
  userId: z.string().uuid('userId must be a valid UUID').optional(),
  amount: z.coerce.number().positive('amount must be greater than 0'),
  currency: z.string().trim().length(3, 'currency must be a 3-letter ISO code').toUpperCase().default('USD'),
  paymentMethod: z.enum(['card', 'upi', 'netbanking', 'cod']),
  simulateStatus: z.enum(['success', 'failure']).default('success'),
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

export const paymentController = {
  createPayment: asyncHandler(async (req, res) => {
    const payload = validate(createPaymentSchema, req.body);
    const resolvedUserId = req.user?.id || payload.userId;

    if (!resolvedUserId) {
      throw new AppError(400, 'VALIDATION_ERROR', 'userId is required', [
        { field: 'userId', message: 'userId is required for internal payment creation' },
      ]);
    }

    const authHeader = req.headers.authorization;
    const authToken =
      authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

    const data = await paymentService.createPayment({
      ...payload,
      userId: resolvedUserId,
      isInternalCaller: Boolean(req.isInternal),
      authToken,
    });

    return res.status(201).json({
      success: true,
      message: 'Payment processed',
      data,
    });
  }),

  getPaymentById: asyncHandler(async (req, res) => {
    const paymentId = validate(uuidSchema, req.params.paymentId);
    const data = await paymentService.getPaymentById(paymentId, {
      isInternal: Boolean(req.isInternal),
      userId: req.user?.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Payment retrieved successfully',
      data,
    });
  }),

  getPaymentByOrderId: asyncHandler(async (req, res) => {
    const orderId = validate(uuidSchema, req.params.orderId);
    const data = await paymentService.getPaymentByOrderId(orderId, {
      isInternal: Boolean(req.isInternal),
      userId: req.user?.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Payment retrieved successfully',
      data,
    });
  }),
};
