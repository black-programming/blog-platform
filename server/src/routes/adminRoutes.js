import { Router } from 'express';
import {
  activity,
  analytics,
  createCategory,
  deleteCategory,
  getSettings,
  getUserDetail,
  listCategories,
  listComments,
  listPosts,
  listReports,
  listUsers,
  moderateCommentHandler,
  moderatePostHandler,
  overview,
  reviewReport,
  updateCategory,
  updateSettings,
  updateUserRole,
  updateUserStatus,
} from '../controllers/adminController.js';
import {
  authenticateUser,
  authorizeRole,
  verifyAccountStatus,
} from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import {
  adminSettingsValidator,
  categoryBodyValidator,
  moderateCommentValidator,
  moderatePostValidator,
  paginationQuery,
  reviewReportValidator,
  updateUserRoleValidator,
  updateUserStatusValidator,
  uuidParam,
} from '../validators/adminValidators.js';

const router = Router();

// Strictly ADMIN only — enforced on the backend for every endpoint
router.use(authenticateUser, verifyAccountStatus, authorizeRole('ADMIN'));

router.get('/overview', overview);

router.get('/users', paginationQuery, validateRequest, listUsers);
router.get('/users/:id', uuidParam('id'), validateRequest, getUserDetail);
router.patch('/users/:id/status', updateUserStatusValidator, validateRequest, updateUserStatus);
router.patch('/users/:id/role', updateUserRoleValidator, validateRequest, updateUserRole);

router.get('/posts', paginationQuery, validateRequest, listPosts);
router.patch('/posts/:id/moderate', moderatePostValidator, validateRequest, moderatePostHandler);

router.get('/comments', paginationQuery, validateRequest, listComments);
router.patch('/comments/:id/moderate', moderateCommentValidator, validateRequest, moderateCommentHandler);

router.get('/categories', listCategories);
router.post('/categories', categoryBodyValidator, validateRequest, createCategory);
router.patch('/categories/:id', [...uuidParam('id'), ...categoryBodyValidator], validateRequest, updateCategory);
router.delete('/categories/:id', uuidParam('id'), validateRequest, deleteCategory);

router.get('/reports', paginationQuery, validateRequest, listReports);
router.patch('/reports/:id', reviewReportValidator, validateRequest, reviewReport);

router.get('/analytics', analytics);
router.get('/activity', paginationQuery, validateRequest, activity);

router.get('/settings', getSettings);
router.patch('/settings', adminSettingsValidator, validateRequest, updateSettings);

export default router;
