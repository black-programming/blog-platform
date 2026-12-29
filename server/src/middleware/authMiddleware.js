import { prisma } from '../config/database.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/tokens.js';
import { sanitizeUser } from '../utils/response.js';

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

/**
 * Verifies Bearer JWT access token, loads the user from PostgreSQL,
 * and attaches sanitized user info to req.user.
 */
export async function authenticateUser(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      throw new ApiError(401, 'Authentication required.', 'UNAUTHORIZED');
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new ApiError(401, 'Invalid or expired access token.', 'INVALID_ACCESS_TOKEN');
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) {
      throw new ApiError(401, 'Authentication required.', 'UNAUTHORIZED');
    }

    if (!user.isActive) {
      throw new ApiError(403, 'Your account has been deactivated.', 'ACCOUNT_INACTIVE');
    }

    req.user = sanitizeUser(user);
    return next();
  } catch (error) {
    return next(error);
  }
}

/**
 * Attaches req.user when a valid Bearer token is present, otherwise proceeds anonymously.
 */
export async function optionalAuthentication(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      req.user = null;
      return next();
    }

    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    req.user = user && user.isActive ? sanitizeUser(user) : null;
    return next();
  } catch {
    req.user = null;
    return next();
  }
}

/**
 * Rejects inactive or unverified accounts on protected operations.
 */
export function verifyAccountStatus(req, _res, next) {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required.', 'UNAUTHORIZED'));
  }
  if (!req.user.isActive) {
    return next(new ApiError(403, 'Your account has been deactivated.', 'ACCOUNT_INACTIVE'));
  }
  if (!req.user.isVerified) {
    return next(new ApiError(403, 'Please verify your email address first.', 'EMAIL_NOT_VERIFIED'));
  }
  return next();
}

/**
 * Role-based access control middleware. Never trusts roles sent from the client.
 */
export function authorizeRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.', 'UNAUTHORIZED'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, 'You do not have permission to access this resource.', 'FORBIDDEN')
      );
    }
    return next();
  };
}
