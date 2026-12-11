import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { AppError } from './errorHandler.js';

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  return header.slice(7).trim() || null;
}

function getJwtSecretOrThrow() {
  if (!env.jwtSecret) {
    throw new AppError(
      500,
      'AUTH_CONFIG_ERROR',
      'JWT_SECRET environment variable is not configured'
    );
  }
  return env.jwtSecret;
}

/**
 * Require a valid JWT Bearer token and attach the authenticated user to req.user.
 */
export async function protect(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Authentication token is required'));
    }

    const secret = getJwtSecretOrThrow();
    const decoded = jwt.verify(token, secret);

    const user = await User.findById(decoded.sub);
    if (!user) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Authenticated user no longer exists'));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Optionally attach req.user if a Bearer token is supplied; continue anonymously otherwise.
 */
export async function optionalAuth(req, _res, next) {
  const token = extractBearerToken(req);
  if (!token || !env.jwtSecret) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.sub);
    if (user) {
      req.user = user;
    }
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Restrict route access to specific user roles.
 */
export function authorizeRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          403,
          'FORBIDDEN',
          'You do not have permission to perform this action'
        )
      );
    }
    return next();
  };
}
