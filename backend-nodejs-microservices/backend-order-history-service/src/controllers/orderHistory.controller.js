import { z } from 'zod';
import { orderHistoryService } from '../services/orderHistory.service.js';
import { AppError, asyncHandler } from '../middlewares/error.middleware.js';

const uuidSchema = z.string().uuid('Invalid orderId UUID');

const recordSchema = z.object({
  orderId: z.string().uuid('orderId must be a valid UUID'),
  orderNumber: z.string().trim().max(40).optional(),
  userId: z.string().uuid('userId must be a valid UUID'),
  userEmail: z.string().trim().email().optional(),
  sellerIds: z.array(z.string().uuid()).optional(),
  items: z.array(z.record(z.unknown())).optional(),
  shippingAddress: z.record(z.unknown()).optional().nullable(),
  subtotal: z.coerce.number().min(0).optional().nullable(),
  taxAmount: z.coerce.number().min(0).optional().nullable(),
  shippingFee: z.coerce.number().min(0).optional().nullable(),
  totalAmount: z.coerce.number().min(0).optional(),
  currency: z.string().trim().length(3).toUpperCase().optional(),
  orderStatus: z.string().trim().max(30).optional(),
  paymentStatus: z.string().trim().max(30).optional(),
  paymentMethod: z.string().trim().max(30).optional().nullable(),
  paymentId: z.string().uuid().optional().nullable(),
  eventType: z.string().trim().min(2).max(60),
  actorService: z.string().trim().min(2).max(60),
  description: z.string().trim().min(2).max(500),
  metadata: z.record(z.unknown()).optional(),
});

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.string().trim().max(30).optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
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

export const orderHistoryController = {
  recordEntry: asyncHandler(async (req, res) => {
    const payload = validate(recordSchema, req.body);
    const data = await orderHistoryService.recordEntry(payload);
    return res.status(201).json({
      success: true,
      message: 'Order activity recorded',
      data,
    });
  }),

  getUserOrders: asyncHandler(async (req, res) => {
    const queryParams = validate(listQuerySchema, req.query);
    const { items, pagination } = await orderHistoryService.getUserOrders(req.user.id, queryParams);
    return res.status(200).json({
      success: true,
      message: 'User order history retrieved',
      data: items,
      meta: { pagination },
    });
  }),

  getSellerOrders: asyncHandler(async (req, res) => {
    const queryParams = validate(listQuerySchema, req.query);
    const { items, pagination } = await orderHistoryService.getSellerOrders(req.user.id, queryParams);
    return res.status(200).json({
      success: true,
      message: 'Seller orders retrieved',
      data: items,
      meta: { pagination },
    });
  }),

  getOrderDetail: asyncHandler(async (req, res) => {
    const orderId = validate(uuidSchema, req.params.orderId);
    const data = await orderHistoryService.getOrderDetail(orderId, req.user);
    return res.status(200).json({
      success: true,
      message: 'Order history detail retrieved',
      data,
    });
  }),
};
