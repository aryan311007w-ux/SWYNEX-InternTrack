import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User, { USER_ROLES } from '../models/User.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

function signToken(user) {
  if (!env.jwtSecret) {
    throw new AppError(
      500,
      'AUTH_CONFIG_ERROR',
      'JWT_SECRET environment variable is not configured'
    );
  }

  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/**
 * POST /api/auth/register
 * Register a candidate (default) or a recruiter when a valid inviteCode is supplied.
 */
export async function register(req, res, next) {
  try {
    const { name, email, password, role = 'candidate', inviteCode } = req.body || {};

    if (!password || typeof password !== 'string' || password.length < 8) {
      return next(
        new AppError(400, 'VALIDATION_ERROR', 'Password must be at least 8 characters long', [
          { field: 'password', message: 'Password must be at least 8 characters long' },
        ])
      );
    }

    if (!USER_ROLES.includes(role)) {
      return next(
        new AppError(
          400,
          'VALIDATION_ERROR',
          `Role must be one of: ${USER_ROLES.join(', ')}`,
          [{ field: 'role', message: `Role must be one of: ${USER_ROLES.join(', ')}` }]
        )
      );
    }

    if (role === 'recruiter') {
      if (!env.recruiterInviteCode || inviteCode !== env.recruiterInviteCode) {
        return next(
          new AppError(
            403,
            'RECRUITER_REGISTRATION_RESTRICTED',
            'Recruiter registration requires a valid recruiter invite code'
          )
        );
      }
    }

    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return next(
        new AppError(409, 'DUPLICATE_RESOURCE', 'An account with this email already exists')
      );
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash,
      role,
    });

    const token = signToken(user);

    return res.status(201).json({
      success: true,
      data: {
        token,
        user: serializeUser(user),
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/login
 * Authenticate an existing user and issue a JWT token.
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (
      !email ||
      typeof email !== 'string' ||
      !password ||
      typeof password !== 'string'
    ) {
      return next(
        new AppError(400, 'VALIDATION_ERROR', 'Email and password are required')
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

    if (!user) {
      return next(new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password'));
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return next(new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password'));
    }

    const token = signToken(user);

    return res.status(200).json({
      success: true,
      data: {
        token,
        user: serializeUser(user),
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/auth/me
 * Return authenticated user's profile.
 */
export async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    data: serializeUser(req.user),
  });
}
