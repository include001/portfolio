import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;

export async function connectDatabase(customUri) {
  const targetUri = customUri !== undefined ? customUri : env.mongodbUri;

  if (targetUri) {
    await mongoose.connect(targetUri);
    return { mode: 'mongodb', uri: targetUri };
  }

  if (env.isProduction) {
    throw new Error('MONGODB_URI is required in production.');
  }

  // Dynamic dev/test import so production bundles do not require mongodb-memory-server
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  return { mode: 'memory', uri: memUri };
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

export function getDatabaseMode() {
  return memoryServer ? 'In-Memory MongoDB (Dev/Test)' : 'MongoDB Atlas / External';
}
