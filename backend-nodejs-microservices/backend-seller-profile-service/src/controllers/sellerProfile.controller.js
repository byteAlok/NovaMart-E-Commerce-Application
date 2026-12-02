import { z } from 'zod';
import { sellerProfileService } from '../services/sellerProfile.service.js';
import { AppError, asyncHandler } from '../middlewares/error.middleware.js';

const uuidSchema = z.string().uuid('Invalid sellerId UUID');

const updateSellerSchema = z.object({
  storeName: z.string().trim().min(2, 'storeName must be at least 2 characters').max(120),
  storeSlug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/i, 'storeSlug may only contain letters, numbers, and hyphens')
    .max(140)
    .optional(),
  description: z.string().trim().max(2000).optional(),
  businessEmail: z.string().trim().email('businessEmail must be a valid email'),
  businessPhone: z.string().trim().min(5, 'businessPhone is required').max(30),
  taxId: z.string().trim().max(60).optional().nullable(),
  businessAddress: z.string().trim().min(5, 'businessAddress is required').max(300),
  bankInfo: z
    .object({
      accountHolderName: z.string().trim().min(2).max(120),
      bankName: z.string().trim().min(2).max(120),
      accountNumber: z.string().trim().min(4).max(34),
      routingCode: z.string().trim().min(4).max(30),
    })
    .optional(),
  storeSettings: z
    .object({
      returnPolicy: z.string().trim().max(500).optional(),
      shippingPolicy: z.string().trim().max(500).optional(),
      supportHours: z.string().trim().max(120).optional(),
      vacationMode: z.boolean().optional(),
      minOrderAmount: z.number().min(0).optional(),
    })
    .optional(),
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

export const sellerProfileController = {
  getProfile: asyncHandler(async (req, res) => {
    const data = await sellerProfileService.getOwnProfile(req.user.id);
    return res.status(200).json({
      success: true,
      message: 'Seller profile retrieved',
      data,
    });
  }),

  updateProfile: asyncHandler(async (req, res) => {
    const payload = validate(updateSellerSchema, req.body);
    const data = await sellerProfileService.upsertOwnProfile({
      userId: req.user.id,
      email: req.user.email,
      payload,
    });
    return res.status(200).json({
      success: true,
      message: 'Seller profile updated',
      data,
    });
  }),

  uploadLogo: asyncHandler(async (req, res) => {
    const data = await sellerProfileService.uploadLogo({
      userId: req.user.id,
      file: req.file,
    });
    return res.status(200).json({
      success: true,
      message: 'Store logo uploaded successfully',
      data,
    });
  }),

  getPublicStore: asyncHandler(async (req, res) => {
    const sellerId = validate(uuidSchema, req.params.sellerId);
    const data = await sellerProfileService.getPublicStore(sellerId);
    return res.status(200).json({
      success: true,
      message: 'Storefront retrieved',
      data,
    });
  }),
};
