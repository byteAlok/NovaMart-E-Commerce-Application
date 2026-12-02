import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import healthRoutes from './routes/health.routes.js';
import productRoutes from './routes/product.routes.js';
import reviewRoutes from './routes/review.routes.js';
import { errorMiddleware, notFoundMiddleware } from './middlewares/error.middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serviceRootDir = path.resolve(__dirname, '..');

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Product Service API',
      version: '1.0.0',
      description: 'Independent E-Commerce Product & Reviews Microservice (Port 3004)',
    },
    servers: [
      {
        url: `http://localhost:${env.port}`,
        description: 'Local Development Server',
      },
    ],
  },
  apis: [path.join(__dirname, 'routes', '*.js').replace(/\\/g, '/')],
});

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(
    cors({
      origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(',').map((o) => o.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '100kb' }));

  if (env.storage.provider === 'local') {
    const uploadRoot = path.isAbsolute(env.storage.localUploadDir)
      ? env.storage.localUploadDir
      : path.join(serviceRootDir, env.storage.localUploadDir);
    app.use(env.storage.localPublicBaseUrl, express.static(uploadRoot));
  }

  app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use('/', healthRoutes);
  app.use('/api/v1', productRoutes);
  app.use('/api/v1/products', reviewRoutes);

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}

const app = createApp();
export default app;
