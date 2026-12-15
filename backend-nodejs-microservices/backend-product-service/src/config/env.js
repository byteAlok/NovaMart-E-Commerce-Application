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

  // Storage Provider
  STORAGE_PROVIDER: z.enum(['local', 's3', 'blob', 'gcs']).default('local'),

  // Files Size Validations
  MAX_FILE_SIZE_MB: z.coerce.number().positive().default(5),
  MAX_PRODUCT_IMAGES: z.coerce.number().int().positive().max(10).default(5),

  // Local Storage 
  LOCAL_UPLOAD_DIR: z.string().min(1).default('uploads'),
  LOCAL_PUBLIC_BASE_URL: z.string().min(1).default('/uploads'),

  // AWS S3 Storage
  AWS_REGION: z.string().default('us-west-2'),
  AWS_S3_BUCKET: z.string().default(''),
  AWS_ACCESS_KEY_ID: z.string().trim().default(''),
  AWS_SECRET_ACCESS_KEY: z.string().trim().default(''),
  AWS_S3_PUBLIC_URL: z.string().default(''),

  // Azure Blob Storage
  AZURE_STORAGE_REGION: z.string().default('centralindia'),
  AZURE_STORAGE_ACCOUNT_NAME: z.string().default(''),
  AZURE_STORAGE_CONTAINER: z.string().default(''),
  AZURE_STORAGE_CONNECTION_STRING: z.string().trim().default(''),
  AZURE_STORAGE_PUBLIC_URL: z.string().default(''),

  // Google Cloud Storage (GCS)
  GCP_PROJECT_ID: z.string().default(''),
  GCP_STORAGE_REGION: z.string().default('asia-south1'),
  GCP_STORAGE_BUCKET: z.string().default(''),
  GCP_SERVICE_ACCOUNT_JSON: z.string().trim().default(''),
  GCP_STORAGE_PUBLIC_URL: z.string().default(''),

  // PostgreSQL Database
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

  // MongoDB Database
  MONGO_URI: z.string().min(1).default('mongodb://localhost:27017/ecommerce_product_nosql'),

  // Redis Cache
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
    // Storage Provider
    provider: data.STORAGE_PROVIDER,

    // Files Size Validations
    maxFileSizeBytes: data.MAX_FILE_SIZE_MB * 1024 * 1024,
    maxProductImages: data.MAX_PRODUCT_IMAGES,

    // Local Storage
    localUploadDir: data.LOCAL_UPLOAD_DIR,
    localPublicBaseUrl: data.LOCAL_PUBLIC_BASE_URL.replace(/\/+$/, ''),

    // AWS S3 Storage
    s3: {
      region: data.AWS_REGION,
      bucket: data.AWS_S3_BUCKET,
      accessKeyId: data.AWS_ACCESS_KEY_ID,
      secretAccessKey: data.AWS_SECRET_ACCESS_KEY,
      publicUrl: data.AWS_S3_PUBLIC_URL.replace(/\/+$/, ''),
    },

    // Azure Blob Storage
    blob: {
      region: data.AZURE_STORAGE_REGION,
      accountName: data.AZURE_STORAGE_ACCOUNT_NAME,
      container: data.AZURE_STORAGE_CONTAINER,
      connectionString: data.AZURE_STORAGE_CONNECTION_STRING,
      publicUrl: data.AZURE_STORAGE_PUBLIC_URL.replace(/\/+$/, ''),
    },

    // Google Cloud Storage
    gcs: {
      projectId: data.GCP_PROJECT_ID,
      region: data.GCP_STORAGE_REGION,
      bucket: data.GCP_STORAGE_BUCKET,
      serviceAccountJson: data.GCP_SERVICE_ACCOUNT_JSON,
      publicUrl: data.GCP_STORAGE_PUBLIC_URL.replace(/\/+$/, ''),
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
