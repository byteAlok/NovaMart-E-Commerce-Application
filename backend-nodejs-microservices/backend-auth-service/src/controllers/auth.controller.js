import { z } from 'zod';
import { authService } from '../services/auth.service.js';
import { AppError, asyncHandler } from '../middlewares/error.middleware.js';

const registerSchema = z.object({
  email: z.string().trim().email('email must be a valid email address').max(255),
  password: z
    .string()
    .min(8, 'password must be at least 8 characters')
    .max(72, 'password must not exceed 72 characters')
    .regex(/[A-Z]/, 'password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'password must contain at least one digit'),
  fullName: z.string().trim().min(2, 'fullName must be at least 2 characters').max(120),
  role: z.enum(['user', 'seller']).default('user'),
});

const verifyOtpSchema = z.object({
  email: z.string().trim().email('email must be a valid email address'),
  otp: z.string().trim().regex(/^\d{6}$/, 'otp must be a 6-digit numeric code'),
  role: z.enum(['user', 'seller']).optional(),
});

const resendOtpSchema = z.object({
  email: z.string().trim().email('email must be a valid email address'),
  role: z.enum(['user', 'seller']).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email('email must be a valid email address'),
  password: z.string().min(1, 'password is required'),
  role: z.enum(['user', 'seller']).default('user'),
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

export const authController = {
  register: asyncHandler(async (req, res) => {
    const input = validate(registerSchema, req.body);
    const data = await authService.register(input);

    return res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your email using the OTP sent.',
      data,
    });
  }),

  verifyOtp: asyncHandler(async (req, res) => {
    const input = validate(verifyOtpSchema, req.body);
    const data = await authService.verifyEmailOtp(input);

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully. You can now log in.',
      data,
    });
  }),

  resendOtp: asyncHandler(async (req, res) => {
    const input = validate(resendOtpSchema, req.body);
    const data = await authService.resendEmailOtp(input);

    return res.status(200).json({
      success: true,
      message: 'A new OTP has been sent to your email.',
      data,
    });
  }),

  login: asyncHandler(async (req, res) => {
    const input = validate(loginSchema, req.body);
    const data = await authService.login({
      ...input,
      userAgent: req.headers['user-agent'] || 'unknown',
      ipAddress: req.ip || req.socket?.remoteAddress || 'unknown',
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data,
    });
  }),

  logout: asyncHandler(async (req, res) => {
    await authService.logout({ jti: req.user.jti });

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
      data: null,
    });
  }),

  me: asyncHandler(async (req, res) => {
    const user = await authService.getCurrentUser(req.user.id, req.user.role);

    return res.status(200).json({
      success: true,
      message: 'Authenticated user retrieved',
      data: user,
    });
  }),
};
