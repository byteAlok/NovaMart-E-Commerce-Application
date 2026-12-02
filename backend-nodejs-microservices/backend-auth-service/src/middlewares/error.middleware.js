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

/**
 * Wraps async route handlers to forward rejections to errorMiddleware.
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Handles unknown routes with standardized 404 envelope.
 */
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

/**
 * Global Express error handling middleware matching the cross-service error contract.
 */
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

  // Handle malformed JSON payloads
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

  // Handle PostgreSQL unique violation
  if (err?.code === '23505') {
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
