import mongoose from 'mongoose';
import { env } from './env.js';

let listenersRegistered = false;

function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    console.log('[InternTrack DB] MongoDB connected');
  });

  mongoose.connection.on('error', (err) => {
    console.error(`[InternTrack DB] MongoDB connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[InternTrack DB] MongoDB disconnected');
  });
}

/**
 * Connect to MongoDB using Mongoose with explicit timeout and safe error handling.
 *
 * @param {string} [uri] Optional connection URI override (used in integration tests)
 * @returns {Promise<boolean>} True if connected, false if connection failed
 */
export async function connectDatabase(uri = env.mongoUri) {
  registerConnectionListeners();
  mongoose.set('strictQuery', true);

  if (!uri) {
    console.warn('[InternTrack DB] MONGO_URI is not configured.');
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    return true;
  } catch (err) {
    console.error(`[InternTrack DB] Failed to connect to MongoDB: ${err.message}`);
    return false;
  }
}

/**
 * Disconnect cleanly from MongoDB.
 */
export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Return whether Mongoose currently has an active database connection.
 */
export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
