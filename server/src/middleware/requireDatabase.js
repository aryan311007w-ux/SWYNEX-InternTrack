import { isDatabaseConnected } from '../config/db.js';
import { AppError } from './errorHandler.js';

/**
 * Ensure MongoDB is connected before executing database-backed controllers.
 */
export function requireDatabase(_req, _res, next) {
  if (!isDatabaseConnected()) {
    return next(
      new AppError(
        503,
        'DATABASE_UNAVAILABLE',
        'Database connection is currently unavailable. Verify MONGO_URI and ensure MongoDB is running.'
      )
    );
  }
  return next();
}
