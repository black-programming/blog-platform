import { Router } from 'express';
import { query } from 'express-validator';
import {
  analyticsHandler,
  engagementHandler,
  overviewHandler,
  recentActivityHandler,
  topPostsHandler,
} from '../controllers/dashboardController.js';
import { authenticateUser, verifyAccountStatus } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();
router.use(authenticateUser, verifyAccountStatus);

router.get('/overview', overviewHandler);
router.get(
  '/recent-activity',
  [query('page').optional().isInt({ min: 1 }).toInt(), query('limit').optional().isInt({ min: 1, max: 50 }).toInt()],
  validateRequest,
  recentActivityHandler
);
router.get(
  '/analytics',
  [query('range').optional().isIn(['7d', '30d', '90d', 'all'])],
  validateRequest,
  analyticsHandler
);
router.get(
  '/top-posts',
  [query('limit').optional().isInt({ min: 1, max: 20 }).toInt()],
  validateRequest,
  topPostsHandler
);
router.get('/engagement', engagementHandler);

export default router;
