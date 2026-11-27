import fs from 'node:fs';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { sanitizeRequest } from './utils/sanitize.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  fs.mkdirSync(env.uploadsDir, { recursive: true });

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        // Allow requests with no origin (e.g., server-to-server, curl, supertest)
        if (!origin) return callback(null, true);
        if (env.corsOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Origin not allowed by CORS policy.'));
      },
      credentials: true,
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(sanitizeRequest);

  app.use('/uploads', express.static(env.uploadsDir));

  app.get('/', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'Portfolio CMS API',
      health: '/api/health',
      portfolio: '/api/portfolio',
    });
  });

  app.get('/api', (_req, res) => {
    res.json({
      status: 'ok',
      endpoints: [
        '/api/health',
        '/api/portfolio',
        '/api/projects',
        '/api/certificates',
        '/api/skills',
        '/api/profile',
        '/api/resume',
      ],
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api', apiLimiter);
  app.use('/api/admin', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', publicRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  app.use(errorHandler);

  return app;
}
