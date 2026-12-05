import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connect to MongoDB using Mongoose.
 * Scheduled for full database wiring in Task 2.
 *
 * @returns {Promise<typeof mongoose>} Active Mongoose instance
 */
export async function connectDatabase() {
  mongoose.set('strictQuery', true);
  const connection = await mongoose.connect(env.mongodbUri);
  return connection;
}
