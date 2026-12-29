import { Router } from 'express';
import { param, query } from 'express-validator';
import {
  clearNotificationsHandler,
  deleteNotificationHandler,
  getPreferencesHandler,
  listNotificationsHandler,
  markAllReadHandler,
  markReadHandler,
  unreadCountHandler,
  updatePreferencesHandler,
} from '../controllers/notificationController.js';
import { authenticateUser, verifyAccountStatus } from '../middleware/authMiddleware.js';
import { engagementLimiter } from '../middleware/rateLimitMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = Router();
router.use(authenticateUser, verifyAccountStatus);

const idValidator = [param('id').isUUID().withMessage('Invalid notification ID.')];
const listValidator = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('filter').optional().isIn(['all', 'unread', 'read']),
];

router.get('/', listValidator, validateRequest, listNotificationsHandler);
router.get('/unread-count', unreadCountHandler);
router.get('/preferences', getPreferencesHandler);
router.patch('/preferences', engagementLimiter, updatePreferencesHandler);
router.patch('/read-all', engagementLimiter, markAllReadHandler);
router.patch('/:id/read', engagementLimiter, idValidator, validateRequest, markReadHandler);
router.delete('/:id', engagementLimiter, idValidator, validateRequest, deleteNotificationHandler);
router.delete('/', engagementLimiter, clearNotificationsHandler);

export default router;
