import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(serverRoot, '.env') });

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required in production.');
}

if (isProduction && !process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI environment variable is required in production.');
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT || 5000),
  corsOrigins: (
    process.env.CORS_ORIGIN ||
    'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173'
  )
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  jwtSecret:
    process.env.JWT_SECRET || 'dev_local_fallback_secret_never_use_in_production_012345',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminName: (process.env.ADMIN_NAME || 'Raj Kumar Verma').trim(),
  adminEmail: (process.env.ADMIN_EMAIL || 'raj360773@gmail.com').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  cloudinary: {
    cloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
    apiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
    apiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
    folder: (process.env.CLOUDINARY_FOLDER || 'raj_portfolio').trim(),
  },
  serverRoot,
  uploadsDir: path.join(serverRoot, 'uploads'),
};

export const isCloudinaryConfigured = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
);
