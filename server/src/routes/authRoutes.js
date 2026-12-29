import { Router } from 'express';
import {
  forgotPasswordHandler,
  getCurrentUser,
  login,
  logout,
  logoutAll,
  refresh,
  register,
  resendVerificationHandler,
  resetPasswordHandler,
  verifyEmailHandler,
} from '../controllers/authController.js';
import { authenticateUser, verifyAccountStatus } from '../middleware/authMiddleware.js';
import {
  loginLimiter,
  passwordResetLimiter,
  registerLimiter,
  verificationLimiter,
} from '../middleware/rateLimitMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import {
  forgotPasswordValidator,
  loginValidator,
  registerValidator,
  resendVerificationValidator,
  resetPasswordValidator,
  verifyEmailValidator,
} from '../validators/authValidators.js';

const router = Router();

router.post('/register', registerLimiter, registerValidator, validateRequest, register);
router.post('/verify-email', verificationLimiter, verifyEmailValidator, validateRequest, verifyEmailHandler);
router.post(
  '/resend-verification',
  verificationLimiter,
  resendVerificationValidator,
  validateRequest,
  resendVerificationHandler
);
router.post('/login', loginLimiter, loginValidator, validateRequest, login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.post('/logout-all', authenticateUser, verifyAccountStatus, logoutAll);
router.get('/me', authenticateUser, verifyAccountStatus, getCurrentUser);
router.post(
  '/forgot-password',
  passwordResetLimiter,
  forgotPasswordValidator,
  validateRequest,
  forgotPasswordHandler
);
router.post(
  '/reset-password',
  passwordResetLimiter,
  resetPasswordValidator,
  validateRequest,
  resetPasswordHandler
);

export default router;
