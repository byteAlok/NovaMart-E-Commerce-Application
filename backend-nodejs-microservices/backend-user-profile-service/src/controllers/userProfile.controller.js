import { z } from 'zod';
import { userProfileService } from '../services/userProfile.service.js';
import { AppError, asyncHandler } from '../middlewares/error.middleware.js';

const uuidSchema = z.string().uuid('Invalid UUID identifier');

const preferencesSchema = z
  .object({
    language: z.string().trim().min(2).max(10).optional(),
    currency: z.string().trim().length(3, 'currency must be a 3-letter ISO code').toUpperCase().optional(),
    emailNotifications: z.boolean().optional(),
    smsNotifications: z.boolean().optional(),
    marketingOptIn: z.boolean().optional(),
  })
  .optional();

const updateProfileSchema = z.object({
  firstName: z.string().trim().min(1, 'firstName is required').max(80),
  lastName: z.string().trim().min(1, 'lastName is required').max(80),
  phone: z.string().trim().max(30).optional().nullable(),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'dateOfBirth must be YYYY-MM-DD')
    .optional()
    .nullable(),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).optional().nullable(),
  preferences: preferencesSchema,
});

const addressSchema = z.object({
  label: z.string().trim().min(1, 'label is required').max(50),
  recipientName: z.string().trim().min(2, 'recipientName must be at least 2 characters').max(120),
  phone: z.string().trim().min(5, 'phone is required').max(30),
  streetLine1: z.string().trim().min(3, 'streetLine1 is required').max(200),
  streetLine2: z.string().trim().max(200).optional().nullable(),
  city: z.string().trim().min(1, 'city is required').max(100),
  state: z.string().trim().min(1, 'state is required').max(100),
  postalCode: z.string().trim().min(2, 'postalCode is required').max(20),
  country: z.string().trim().min(2, 'country is required').max(100),
  isDefault: z.boolean().optional(),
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

export const userProfileController = {
  getProfile: asyncHandler(async (req, res) => {
    const data = await userProfileService.getProfile({
      userId: req.user.id,
      email: req.user.email,
    });
    return res.status(200).json({
      success: true,
      message: 'User profile retrieved',
      data,
    });
  }),

  updateProfile: asyncHandler(async (req, res) => {
    const payload = validate(updateProfileSchema, req.body);
    const data = await userProfileService.updateProfile({
      userId: req.user.id,
      email: req.user.email,
      payload,
    });
    return res.status(200).json({
      success: true,
      message: 'User profile updated',
      data,
    });
  }),

  uploadPhoto: asyncHandler(async (req, res) => {
    const data = await userProfileService.uploadProfilePhoto({
      userId: req.user.id,
      email: req.user.email,
      file: req.file,
    });
    return res.status(200).json({
      success: true,
      message: 'Profile photo uploaded successfully',
      data,
    });
  }),

  listAddresses: asyncHandler(async (req, res) => {
    const data = await userProfileService.listAddresses(req.user.id);
    return res.status(200).json({
      success: true,
      message: 'Addresses retrieved successfully',
      data,
    });
  }),

  addAddress: asyncHandler(async (req, res) => {
    const payload = validate(addressSchema, req.body);
    const data = await userProfileService.addAddress(req.user.id, payload);
    return res.status(201).json({
      success: true,
      message: 'Address added successfully',
      data,
    });
  }),

  updateAddress: asyncHandler(async (req, res) => {
    const addressId = validate(uuidSchema, req.params.addressId);
    const payload = validate(addressSchema, req.body);
    const data = await userProfileService.updateAddress(req.user.id, addressId, payload);
    return res.status(200).json({
      success: true,
      message: 'Address updated successfully',
      data,
    });
  }),

  setDefaultAddress: asyncHandler(async (req, res) => {
    const addressId = validate(uuidSchema, req.params.addressId);
    const data = await userProfileService.setDefaultAddress(req.user.id, addressId);
    return res.status(200).json({
      success: true,
      message: 'Default address updated',
      data,
    });
  }),

  deleteAddress: asyncHandler(async (req, res) => {
    const addressId = validate(uuidSchema, req.params.addressId);
    await userProfileService.deleteAddress(req.user.id, addressId);
    return res.status(200).json({
      success: true,
      message: 'Address deleted successfully',
      data: null,
    });
  }),
};
