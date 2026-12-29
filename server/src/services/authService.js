import { prisma } from '../config/database.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { comparePassword, hashPassword } from '../utils/password.js';
import { sanitizeUser } from '../utils/response.js';
import {
  generateSecureToken,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens.js';
import { sendPasswordResetEmail, sendVerificationEmail } from './emailService.js';

function getSessionExpiry() {
  return new Date(Date.now() + env.REFRESH_COOKIE_MAX_AGE_MS);
}

/**
 * Helper: issue a new refresh session and access token.
 */
async function createAuthSession(tx, user, meta = {}) {
  const placeholderHash = hashToken(generateSecureToken(32));
  const session = await tx.session.create({
    data: {
      userId: user.id,
      refreshTokenHash: placeholderHash,
      userAgent: meta.userAgent?.slice(0, 255) || null,
      ipAddress: meta.ipAddress?.slice(0, 64) || null,
      expiresAt: getSessionExpiry(),
    },
  });

  const refreshToken = signRefreshToken({ userId: user.id, sessionId: session.id });
  const refreshTokenHash = hashToken(refreshToken);

  await tx.session.update({
    where: { id: session.id },
    data: { refreshTokenHash },
  });

  const accessToken = signAccessToken(user);
  return { accessToken, refreshToken, sessionId: session.id };
}

/**
 * POST /api/v1/auth/register
 */
export async function registerUser({ name, username, email, password }) {
  const normalizedUsername = username.toLowerCase();
  const normalizedEmail = email.toLowerCase();

  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ email: normalizedEmail }, { username: normalizedUsername }],
    },
    select: { email: true, username: true },
  });

  if (existing) {
    if (existing.email === normalizedEmail) {
      throw new ApiError(409, 'An account with this email already exists.', 'EMAIL_EXISTS');
    }
    throw new ApiError(409, 'This username is already taken.', 'USERNAME_EXISTS');
  }

  const passwordHash = await hashPassword(password);
  const rawVerifyToken = generateSecureToken(32);
  const verifyTokenHash = hashToken(rawVerifyToken);
  const expiresAt = new Date(Date.now() + env.EMAIL_VERIFY_TTL_MS);

  // Always force USER role on public registration — never trust client role input.
  const user = await prisma.$transaction(async (tx) => {
    const createdUser = await tx.user.create({
      data: {
        name: name.trim(),
        username: normalizedUsername,
        email: normalizedEmail,
        password: passwordHash,
        role: 'USER',
        isVerified: false,
        isActive: true,
      },
    });

    await tx.emailVerificationToken.create({
      data: {
        userId: createdUser.id,
        tokenHash: verifyTokenHash,
        expiresAt,
      },
    });

    return createdUser;
  });

  const emailResult = await sendVerificationEmail({
    to: user.email,
    name: user.name,
    rawToken: rawVerifyToken,
  });

  return {
    user: sanitizeUser(user),
    verificationEmailSent: emailResult.sent,
  };
}

/**
 * POST /api/v1/auth/verify-email
 */
export async function verifyEmail(rawToken) {
  const tokenHash = hashToken(rawToken);
  const record = await prisma.emailVerificationToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!record || record.usedAt) {
    throw new ApiError(400, 'Invalid or already used verification token.', 'INVALID_TOKEN');
  }

  if (record.expiresAt < new Date()) {
    throw new ApiError(400, 'Verification token has expired. Please request a new one.', 'TOKEN_EXPIRED');
  }

  const updatedUser = await prisma.$transaction(async (tx) => {
    await tx.emailVerificationToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    });

    // Invalidate any other unused verification tokens for this user
    await tx.emailVerificationToken.deleteMany({
      where: {
        userId: record.userId,
        id: { not: record.id },
      },
    });

    return tx.user.update({
      where: { id: record.userId },
      data: { isVerified: true },
    });
  });

  return { user: sanitizeUser(updatedUser) };
}

/**
 * POST /api/v1/auth/resend-verification
 */
export async function resendVerification(email) {
  const normalizedEmail = email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  // Return generic success even when account doesn't exist to prevent enumeration.
  if (!user || user.isVerified || !user.isActive) {
    return { sent: false };
  }

  const rawVerifyToken = generateSecureToken(32);
  const verifyTokenHash = hashToken(rawVerifyToken);
  const expiresAt = new Date(Date.now() + env.EMAIL_VERIFY_TTL_MS);

  await prisma.$transaction(async (tx) => {
    await tx.emailVerificationToken.deleteMany({ where: { userId: user.id } });
    await tx.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash: verifyTokenHash,
        expiresAt,
      },
    });
  });

  const emailResult = await sendVerificationEmail({
    to: user.email,
    name: user.name,
    rawToken: rawVerifyToken,
  });

  return { sent: emailResult.sent };
}

/**
 * POST /api/v1/auth/login
 */
export async function loginUser({ identifier, password, meta }) {
  const lookup = identifier.trim().toLowerCase();
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: lookup }, { username: lookup }],
    },
  });

  // Always use a generic error message for invalid credentials.
  if (!user) {
    throw new ApiError(401, 'Invalid credentials.', 'INVALID_CREDENTIALS');
  }

  const passwordMatches = await comparePassword(password, user.password);
  if (!passwordMatches) {
    throw new ApiError(401, 'Invalid credentials.', 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated.', 'ACCOUNT_INACTIVE');
  }

  if (!user.isVerified) {
    throw new ApiError(
      403,
      'Please verify your email address before signing in.',
      'EMAIL_NOT_VERIFIED'
    );
  }

  const tokens = await prisma.$transaction((tx) => createAuthSession(tx, user, meta));

  return {
    user: sanitizeUser(user),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
}

/**
 * POST /api/v1/auth/refresh
 * Rotates refresh token and detects token reuse (revokes all user sessions if reused).
 */
export async function refreshAuthSession({ incomingRefreshToken, meta }) {
  if (!incomingRefreshToken) {
    throw new ApiError(401, 'Refresh token missing.', 'UNAUTHORIZED');
  }

  let payload;
  try {
    payload = verifyRefreshToken(incomingRefreshToken);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token.', 'INVALID_REFRESH_TOKEN');
  }

  const session = await prisma.session.findUnique({
    where: { id: payload.jti },
    include: { user: true },
  });

  if (!session || session.userId !== payload.sub) {
    throw new ApiError(401, 'Session not found or invalid.', 'INVALID_SESSION');
  }

  const incomingHash = hashToken(incomingRefreshToken);

  // Reuse / compromised token detection:
  // If session is already revoked OR hash doesn't match stored rotated hash,
  // revoke ALL active sessions for this user immediately.
  if (session.revokedAt || session.refreshTokenHash !== incomingHash) {
    await prisma.session.updateMany({
      where: { userId: session.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new ApiError(
      401,
      'Session invalidated due to suspicious activity. Please sign in again.',
      'REFRESH_TOKEN_REUSED'
    );
  }

  if (session.expiresAt < new Date()) {
    await prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });
    throw new ApiError(401, 'Session expired. Please sign in again.', 'SESSION_EXPIRED');
  }

  if (!session.user.isActive || !session.user.isVerified) {
    await prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });
    throw new ApiError(403, 'Account is not authorized to refresh session.', 'FORBIDDEN');
  }

  // Rotate refresh token atomically inside a transaction
  const rotated = await prisma.$transaction(async (tx) => {
    await tx.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });
    return createAuthSession(tx, session.user, meta);
  });

  return {
    user: sanitizeUser(session.user),
    accessToken: rotated.accessToken,
    refreshToken: rotated.refreshToken,
  };
}

/**
 * POST /api/v1/auth/logout
 */
export async function logoutSession(incomingRefreshToken) {
  if (!incomingRefreshToken) return;

  try {
    const payload = verifyRefreshToken(incomingRefreshToken);
    await prisma.session.updateMany({
      where: { id: payload.jti, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  } catch {
    // Even if token is malformed/expired, cookie will still be cleared by controller.
  }
}

/**
 * POST /api/v1/auth/logout-all
 */
export async function logoutAllSessions(userId) {
  await prisma.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

/**
 * POST /api/v1/auth/forgot-password
 */
export async function requestPasswordReset(email) {
  const normalizedEmail = email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  // Never reveal whether the email exists.
  if (!user || !user.isActive) {
    return { sent: false };
  }

  const rawResetToken = generateSecureToken(32);
  const resetTokenHash = hashToken(rawResetToken);
  const expiresAt = new Date(Date.now() + env.PASSWORD_RESET_TTL_MS);

  await prisma.$transaction(async (tx) => {
    await tx.passwordResetToken.deleteMany({ where: { userId: user.id } });
    await tx.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: resetTokenHash,
        expiresAt,
      },
    });
  });

  const emailResult = await sendPasswordResetEmail({
    to: user.email,
    name: user.name,
    rawToken: rawResetToken,
  });

  return { sent: emailResult.sent };
}

/**
 * POST /api/v1/auth/reset-password
 */
export async function resetPassword({ token, newPassword }) {
  const tokenHash = hashToken(token);
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!record || record.usedAt) {
    throw new ApiError(400, 'Invalid or already used password reset token.', 'INVALID_TOKEN');
  }

  if (record.expiresAt < new Date()) {
    throw new ApiError(400, 'Password reset token has expired.', 'TOKEN_EXPIRED');
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: record.userId },
      data: { password: passwordHash },
    });

    await tx.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    });

    // Delete any other reset tokens for this user
    await tx.passwordResetToken.deleteMany({
      where: { userId: record.userId, id: { not: record.id } },
    });

    // Revoke ALL existing sessions on password reset
    await tx.session.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  });
}
