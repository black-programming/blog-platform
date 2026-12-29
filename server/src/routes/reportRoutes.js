import { Router } from 'express';
import { createReportHandler } from '../controllers/adminController.js';
import { authenticateUser, verifyAccountStatus } from '../middleware/authMiddleware.js';
import { engagementLimiter } from '../middleware/rateLimitMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { createReportValidator } from '../validators/adminValidators.js';

const router = Router();

router.post(
  '/',
  authenticateUser,
  verifyAccountStatus,
  engagementLimiter,
  createReportValidator,
  validateRequest,
  createReportHandler
);

export default router;
