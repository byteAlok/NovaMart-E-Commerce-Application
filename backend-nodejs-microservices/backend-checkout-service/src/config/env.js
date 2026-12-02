import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3006),
  SERVICE_NAME: z.string().min(1).default('backend-checkout-service'),
  CORS_ORIGIN: z.string().default('*'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),

  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_ISSUER: z.string().min(1).default('backend-auth-service'),

  INTERNAL_API_KEY: z.string().min(8, 'INTERNAL_API_KEY must be at least 8 characters'),
  CART_SERVICE_URL: z.string().url().default('http://localhost:3005'),
  PRODUCT_SERVICE_URL: z.string().url().default('http://localhost:3004'),
  PAYMENT_SERVICE_URL: z.string().url().default('http://localhost:3007'),
  ORDER_HISTORY_SERVICE_URL: z.string().url().default('http://localhost:3008'),
  NOTIFICATION_SERVICE_URL: z.string().url().default('http://localhost:3009'),
  SERVICE_REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(5000),

  CHECKOUT_SESSION_TTL_MINUTES: z.coerce.number().int().positive().default(30),
  TAX_RATE: z.coerce.number().min(0).max(1).default(0.08),
  SHIPPING_FEE: z.coerce.number().min(0).default(9.99),
  FREE_SHIPPING_THRESHOLD: z.coerce.number().min(0).default(100),

  PG_HOST: z.string().min(1).default('localhost'),
  PG_PORT: z.coerce.number().int().positive().default(5432),
  PG_DATABASE: z.string().min(1).default('ecommerce_checkout_db'),
  PG_USER: z.string().min(1).default('postgres'),
  PG_PASSWORD: z.string().default('postgres'),
  PG_SSL: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  PG_POOL_MAX: z.coerce.number().int().positive().default(10),

  MONGO_URI: z.string().min(1).default('mongodb://localhost:27017/ecommerce_checkout_nosql'),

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
  services: {
    cartUrl: data.CART_SERVICE_URL.replace(/\/+$/, ''),
    productUrl: data.PRODUCT_SERVICE_URL.replace(/\/+$/, ''),
    paymentUrl: data.PAYMENT_SERVICE_URL.replace(/\/+$/, ''),
    orderHistoryUrl: data.ORDER_HISTORY_SERVICE_URL.replace(/\/+$/, ''),
    notificationUrl: data.NOTIFICATION_SERVICE_URL.replace(/\/+$/, ''),
    timeoutMs: data.SERVICE_REQUEST_TIMEOUT_MS,
  },
  checkout: {
    sessionTtlMinutes: data.CHECKOUT_SESSION_TTL_MINUTES,
    taxRate: data.TAX_RATE,
    shippingFee: data.SHIPPING_FEE,
    freeShippingThreshold: data.FREE_SHIPPING_THRESHOLD,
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
