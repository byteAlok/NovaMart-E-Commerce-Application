import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3009),
  SERVICE_NAME: z.string().min(1).default('backend-notification-service'),
  CORS_ORIGIN: z.string().default('*'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),

  INTERNAL_API_KEY: z.string().min(8, 'INTERNAL_API_KEY must be at least 8 characters'),

  EMAIL_PROVIDER: z.enum(['console', 'smtp']).default('console'),
  EMAIL_FROM: z.string().email().default('no-reply@ecommerce.local'),

  SMTP_HOST: z.string().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  SMTP_USER: z.string().default(''),
  SMTP_PASS: z.string().default(''),

  PG_HOST: z.string().min(1).default('localhost'),
  PG_PORT: z.coerce.number().int().positive().default(5432),
  PG_DATABASE: z.string().min(1).default('ecommerce_notification_db'),
  PG_USER: z.string().min(1).default('postgres'),
  PG_PASSWORD: z.string().default('postgres'),
  PG_SSL: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  PG_POOL_MAX: z.coerce.number().int().positive().default(10),

  MONGO_URI: z.string().min(1).default('mongodb://localhost:27017/ecommerce_notification_nosql'),

  REDIS_URL: z.string().min(1).default('redis://localhost:6379'),
  CACHE_TTL_SECONDS: z.coerce.number().int().positive().default(600),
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
  internalApiKey: data.INTERNAL_API_KEY,
  email: {
    provider: data.EMAIL_PROVIDER,
    from: data.EMAIL_FROM,
    smtp: {
      host: data.SMTP_HOST,
      port: data.SMTP_PORT,
      secure: data.SMTP_SECURE,
      user: data.SMTP_USER,
      pass: data.SMTP_PASS,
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
