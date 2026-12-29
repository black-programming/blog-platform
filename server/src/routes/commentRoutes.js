import { Router } from 'express';
import {
  createReplyHandler,
  deleteCommentHandler,
  updateCommentHandler,
} from '../controllers/commentController.js';
import { authenticateUser, verifyAccountStatus } from '../middleware/authMiddleware.js';
import { commentLimiter } from '../middleware/rateLimitMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import {
  commentContentValidator,
  commentIdParamValidator,
} from '../validators/commentValidators.js';

const router = Router();

router.post(
  '/:commentId/replies',
  authenticateUser,
  verifyAccountStatus,
  commentLimiter,
  commentIdParamValidator,
  commentContentValidator,
  validateRequest,
  createReplyHandler
);

router.patch(
  '/:commentId',
  authenticateUser,
  verifyAccountStatus,
  commentIdParamValidator,
  commentContentValidator,
  validateRequest,
  updateCommentHandler
);

router.delete(
  '/:commentId',
  authenticateUser,
  verifyAccountStatus,
  commentIdParamValidator,
  validateRequest,
  deleteCommentHandler
);

export default router;
