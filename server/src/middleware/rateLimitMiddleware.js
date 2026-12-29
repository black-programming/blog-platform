import rateLimit from 'express-rate-limit';

function createAuthLimiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      success: false,
      message,
      errors: [],
    },
  });
}

export const registerLimiter = createAuthLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 15,
  message: 'Too many registration attempts. Please try again later.',
});

export const loginLimiter = createAuthLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: 'Too many login attempts. Please wait a few minutes and try again.',
});

export const verificationLimiter = createAuthLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 6,
  message: 'Too many verification requests. Please try again later.',
});

export const passwordResetLimiter = createAuthLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 6,
  message: 'Too many password reset requests. Please try again later.',
});

export const commentLimiter = createAuthLimiter({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 25,
  message: 'You are commenting too quickly. Please wait a moment and try again.',
});

export const engagementLimiter = createAuthLimiter({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 60,
  message: 'Too many actions in a short time. Please slow down.',
});
