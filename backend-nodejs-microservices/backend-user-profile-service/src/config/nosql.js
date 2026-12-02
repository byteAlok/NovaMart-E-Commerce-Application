import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

export async function connectNoSql() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
  logger.info('MongoDB connection established');
  return mongoose.connection;
}

export function checkNoSqlHealth() {
  return mongoose.connection.readyState === 1 ? 'up' : 'down';
}

export async function closeNoSql() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info('MongoDB connection closed');
  }
}
