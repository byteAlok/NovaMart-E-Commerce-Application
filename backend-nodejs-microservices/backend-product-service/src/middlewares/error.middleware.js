import multer from 'multer';
import { logger } from '../utils/logger.js';

export class AppError extends Error {
  constructor(statusCode, code, message, details = []) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function notFoundMiddleware(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    error: {
      code: 'NOT_FOUND',
      details: [],
    },
  });
}

export function errorMiddleware(err, req, res, _next) {
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error('Application error', { code: err.code, message: err.message, path: req.originalUrl });
    }
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: {
        code: err.code,
        details: err.details || [],
      },
    });
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'One or more uploaded images exceed the maximum file size'
        : err.code === 'LIMIT_UNEXPECTED_FILE'
          ? 'Too many images uploaded in a single request'
          : err.message;
    return res.status(400).json({
      success: false,
      message,
      error: {
        code: 'VALIDATION_ERROR',
        details: [{ field: err.field || 'images', message }],
      },
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request body',
      error: {
        code: 'BAD_REQUEST',
        details: [{ field: 'body', message: 'Malformed JSON payload' }],
      },
    });
  }

  if (err?.code === '23505' || err?.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Resource already exists',
      error: {
        code: 'CONFLICT',
        details: [],
      },
    });
  }

  logger.error('Unhandled server error', {
    path: req.originalUrl,
    method: req.method,
    error: err,
  });

  return res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      details: [],
    },
  });
}
