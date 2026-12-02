import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from './error.middleware.js';

const ALLOWED_MIME_TYPES = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

function hasValidImageMagicBytes(buffer, mimeType) {
  if (!buffer || buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.storage.maxFileSizeBytes,
    files: env.storage.maxProductImages,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new AppError(400, 'VALIDATION_ERROR', 'Unsupported image format. Allowed: JPEG, PNG, WEBP', [
          { field: file.fieldname, message: 'Only JPEG, PNG, and WEBP images are allowed' },
        ]),
      );
    }
    return cb(null, true);
  },
});

export function uploadProductImages(fieldName = 'images') {
  const handler = upload.array(fieldName, env.storage.maxProductImages);
  return (req, res, next) => {
    handler(req, res, (err) => {
      if (err) return next(err);
      if (!req.files || req.files.length === 0) {
        return next(
          new AppError(400, 'VALIDATION_ERROR', `At least one file in '${fieldName}' is required`, [
            { field: fieldName, message: 'No product images provided' },
          ]),
        );
      }

      for (const file of req.files) {
        if (!hasValidImageMagicBytes(file.buffer, file.mimetype)) {
          return next(
            new AppError(400, 'VALIDATION_ERROR', 'File content does not match declared image type', [
              { field: fieldName, message: `Invalid image signature in ${file.originalname}` },
            ]),
          );
        }
        file.resolvedExtension = ALLOWED_MIME_TYPES.get(file.mimetype);
      }

      return next();
    });
  };
}
