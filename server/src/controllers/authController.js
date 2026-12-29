import { env } from '../config/env.js';
import {
  loginUser,
  logoutAllSessions,
  logoutSession,
  refreshAuthSession,
  registerUser,
  requestPasswordReset,
  resendVerification,
  resetPassword,
  verifyEmail,
} from '../services/authService.js';
import { sendSuccess } from '../utils/response.js';
import { clearRefreshTokenCookie, setRefreshTokenCookie } from '../utils/tokens.js';

function getRequestMeta(req) {
  return {
    userAgent: req.headers['user-agent'] || null,
    ipAddress: req.ip || null,
  };
}

export async function register(req, res, next) {
  try {
    const result = await registerUser(req.body);
    return sendSuccess(
      res,
      201,
      'Registration successful. Please check your email to verify your account.',
      result
    );
  } catch (error) {
    return next(error);
  }
}

export async function verifyEmailHandler(req, res, next) {
  try {
    const result = await verifyEmail(req.body.token);
    return sendSuccess(res, 200, 'Email verified successfully. You can now sign in.', result);
  } catch (error) {
    return next(error);
  }
}

export async function resendVerificationHandler(req, res, next) {
  try {
    await resendVerification(req.body.email);
    return sendSuccess(
      res,
      200,
      'If an unverified account exists for that email, a new verification link has been sent.'
    );
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { user, accessToken, refreshToken } = await loginUser({
      identifier: req.body.identifier,
      password: req.body.password,
      meta: getRequestMeta(req),
    });

    setRefreshTokenCookie(res, refreshToken);

    return sendSuccess(res, 200, 'Signed in successfully.', {
      user,
      accessToken,
    });
  } catch (error) {
    return next(error);
  }
}

export async function refresh(req, res, next) {
  try {
    const incomingRefreshToken = req.cookies?.[env.REFRESH_COOKIE_NAME];
    const { user, accessToken, refreshToken } = await refreshAuthSession({
      incomingRefreshToken,
      meta: getRequestMeta(req),
    });

    setRefreshTokenCookie(res, refreshToken);

    return sendSuccess(res, 200, 'Session refreshed successfully.', {
      user,
      accessToken,
    });
  } catch (error) {
    clearRefreshTokenCookie(res);
    return next(error);
  }
}

export async function logout(req, res, next) {
  try {
    const incomingRefreshToken = req.cookies?.[env.REFRESH_COOKIE_NAME];
    await logoutSession(incomingRefreshToken);
    clearRefreshTokenCookie(res);
    return sendSuccess(res, 200, 'Signed out successfully.');
  } catch (error) {
    clearRefreshTokenCookie(res);
    return next(error);
  }
}

export async function logoutAll(req, res, next) {
  try {
    await logoutAllSessions(req.user.id);
    clearRefreshTokenCookie(res);
    return sendSuccess(res, 200, 'Signed out from all devices successfully.');
  } catch (error) {
    clearRefreshTokenCookie(res);
    return next(error);
  }
}

export async function getCurrentUser(req, res) {
  return sendSuccess(res, 200, 'Authenticated user retrieved.', {
    user: req.user,
  });
}

export async function forgotPasswordHandler(req, res, next) {
  try {
    await requestPasswordReset(req.body.email);
    return sendSuccess(
      res,
      200,
      'If an account exists for that email, a password reset link has been sent.'
    );
  } catch (error) {
    return next(error);
  }
}

export async function resetPasswordHandler(req, res, next) {
  try {
    await resetPassword({
      token: req.body.token,
      newPassword: req.body.password,
    });
    clearRefreshTokenCookie(res);
    return sendSuccess(
      res,
      200,
      'Password reset successfully. Please sign in with your new password.'
    );
  } catch (error) {
    return next(error);
  }
}
