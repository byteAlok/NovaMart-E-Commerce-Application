import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3004),
  SERVICE_NAME: z.string().min(1).default('backend-product-service'),
  CORS_ORIGIN: z.string().default('*'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),

  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_ISSUER: z.string().min(1).default('backend-auth-service'),
  INTERNAL_API_KEY: z.string().min(8).default('replace-with-shared-internal-api-key'),

  STORAGE_PROVIDER: z.enum(['local', 's3']).default('local'),
  LOCAL_UPLOAD_DIR: z.string().min(1).default('uploads'),
  LOCAL_PUBLIC_BASE_URL: z.string().min(1).default('/uploads'),
  MAX_FILE_SIZE_MB: z.coerce.number().positive().default(5),
  MAX_PRODUCT_IMAGES: z.coerce.number().int().positive().max(10).default(5),

  AWS_REGION: z.string().default('us-east-1'),
  AWS_S3_BUCKET: z.string().default(''),
  AWS_ACCESS_KEY_ID: z.string().default(''),
  AWS_SECRET_ACCESS_KEY: z.string().default(''),
  AWS_S3_PUBLIC_URL: z.string().default(''),

  PG_HOST: z.string().min(1).default('localhost'),
  PG_PORT: z.coerce.number().int().positive().default(5432),
  PG_DATABASE: z.string().min(1).default('ecommerce_product_db'),
  PG_USER: z.string().min(1).default('postgres'),
  PG_PASSWORD: z.string().default('postgres'),
  PG_SSL: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  PG_POOL_MAX: z.coerce.number().int().positive().default(10),

  MONGO_URI: z.string().min(1).default('mongodb://localhost:27017/ecommerce_product_nosql'),

  REDIS_URL: z.string().min(1).default('redis://localhost:6379'),
  CACHE_TTL_SECONDS: z.coerce.number().int().positive().default(300),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const formatted = parsed.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ');
  throw new Error(`Invalid environment configuration: ${formatted}`);
}

const data = parsed.data;

export const env = {
  nodeEnv: data.NODE_ENV,
  port: data.PORT,
  serviceName: data.SERVICE_NAME,
  corsOrigin: data.CORS_ORIGIN,
  logLevel: data.LOG_LEVEL,
  jwt: {
    secret: data.JWT_SECRET,
    issuer: data.JWT_ISSUER,
  },
  internalApiKey: data.INTERNAL_API_KEY,
  storage: {
    provider: data.STORAGE_PROVIDER,
    localUploadDir: data.LOCAL_UPLOAD_DIR,
    localPublicBaseUrl: data.LOCAL_PUBLIC_BASE_URL.replace(/\/+$/, ''),
    maxFileSizeBytes: data.MAX_FILE_SIZE_MB * 1024 * 1024,
    maxProductImages: data.MAX_PRODUCT_IMAGES,
    s3: {
      region: data.AWS_REGION,
      bucket: data.AWS_S3_BUCKET,
      accessKeyId: data.AWS_ACCESS_KEY_ID,
      secretAccessKey: data.AWS_SECRET_ACCESS_KEY,
      publicUrl: data.AWS_S3_PUBLIC_URL.replace(/\/+$/, ''),
    },
  },
  pg: {
    host: data.PG_HOST,
    port: data.PG_PORT,
    database: data.PG_DATABASE,
    user: data.PG_USER,
    password: data.PG_PASSWORD,
    ssl: data.PG_SSL,
    max: data.PG_POOL_MAX,
  },
  mongoUri: data.MONGO_URI,
  redis: {
    url: data.REDIS_URL,
    ttlSeconds: data.CACHE_TTL_SECONDS,
  },
};
