import { z } from 'zod';
import { notificationService } from '../services/notification.service.js';
import { AppError, asyncHandler } from '../middlewares/error.middleware.js';

const otpEmailSchema = z.object({
  recipientEmail: z.string().trim().email('recipientEmail must be a valid email'),
  recipientName: z.string().trim().min(1, 'recipientName is required').max(120),
  otp: z.string().trim().regex(/^\d{6}$/, 'otp must be a 6-digit numeric code'),
  expiresInMinutes: z.coerce.number().int().positive().default(10),
});

const orderConfirmationSchema = z.object({
  recipientEmail: z.string().trim().email('recipientEmail must be a valid email'),
  orderId: z.string().uuid('orderId must be a valid UUID'),
  orderNumber: z.string().trim().min(1, 'orderNumber is required').max(40),
  totalAmount: z.coerce.number().min(0),
  currency: z.string().trim().length(3).toUpperCase().default('USD'),
  items: z
    .array(
      z.object({
        productTitle: z.string().min(1),
        quantity: z.coerce.number().int().positive(),
        unitPrice: z.coerce.number().min(0).optional(),
        lineTotal: z.coerce.number().min(0).optional(),
      }),
    )
    .min(1, 'items must contain at least one item'),
});

const logsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  type: z.enum(['otp_email', 'order_confirmation']).optional(),
  status: z.enum(['sent', 'failed']).optional(),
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

export const notificationController = {
  sendOtpEmail: asyncHandler(async (req, res) => {
    const payload = validate(otpEmailSchema, req.body);
    const data = await notificationService.sendOtpEmail(payload);
    return res.status(200).json({
      success: true,
      message: 'OTP email dispatched',
      data,
    });
  }),

  sendOrderConfirmation: asyncHandler(async (req, res) => {
    const payload = validate(orderConfirmationSchema, req.body);
    const data = await notificationService.sendOrderConfirmation(payload);
    return res.status(200).json({
      success: true,
      message: 'Order confirmation email dispatched',
      data,
    });
  }),

  listLogs: asyncHandler(async (req, res) => {
    const queryParams = validate(logsQuerySchema, req.query);
    const { items, pagination } = await notificationService.listLogs(queryParams);
    return res.status(200).json({
      success: true,
      message: 'Notification logs retrieved',
      data: items,
      meta: { pagination },
    });
  }),
};
