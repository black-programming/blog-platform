import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Generate a cryptographically secure random hex token.
 */
export function generateSecureToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

/**
 * Hash tokens with SHA-256 before storing in PostgreSQL.
 * Raw tokens are never stored in the database or logged.
 */
export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

/**
 * Constant-time hash comparison for defense in depth.
 */
export function safeCompareHex(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

/**
 * Sign short-lived JWT access token (default 15m).
 */
export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      type: 'access',
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    }
  );
}

/**
 * Verify JWT access token.
 */
export function verifyAccessToken(token) {
  const payload = jwt.verify(token, env.JWT_SECRET);
  if (payload.type !== 'access') {
    throw new jwt.JsonWebTokenError('Invalid token type');
  }
  return payload;
}

/**
 * Sign refresh token JWT (default 7d) containing session ID (jti).
 */
export function signRefreshToken({ userId, sessionId }) {
  return jwt.sign(
    {
      sub: userId,
      jti: sessionId,
      type: 'refresh',
    },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    }
  );
}

/**
 * Verify refresh token JWT.
 */
export function verifyRefreshToken(token) {
  const payload = jwt.verify(token, env.JWT_REFRESH_SECRET);
  if (payload.type !== 'refresh' || !payload.jti) {
    throw new jwt.JsonWebTokenError('Invalid refresh token type');
  }
  return payload;
}

export function getRefreshCookieOptions() {
  const sameSite = ['strict', 'lax', 'none'].includes(String(env.COOKIE_SAME_SITE).toLowerCase())
    ? String(env.COOKIE_SAME_SITE).toLowerCase()
    : env.isProduction
      ? 'strict'
      : 'lax';

  return {
    httpOnly: true,
    secure: env.isProduction || sameSite === 'none',
    sameSite,
    path: '/api/v1/auth',
    maxAge: env.REFRESH_COOKIE_MAX_AGE_MS,
  };
}

export function setRefreshTokenCookie(res, refreshToken) {
  res.cookie(env.REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());
}

export function clearRefreshTokenCookie(res) {
  const { httpOnly, secure, sameSite, path } = getRefreshCookieOptions();
  res.clearCookie(env.REFRESH_COOKIE_NAME, {
    httpOnly,
    secure,
    sameSite,
    path,
  });
}
