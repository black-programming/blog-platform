import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminAnalytics,
  getAdminOverview,
  getAdminUserDetail,
  getPlatformSettings,
  listAdminCategories,
  listAdminComments,
  listAdminPosts,
  listAdminReports,
  listAdminUsers,
  listAuditLogs,
  moderateComment,
  moderatePost,
  reviewAdminReport,
  submitReport,
  updateAdminCategory,
  updateAdminUserRole,
  updateAdminUserStatus,
  updatePlatformSettings,
} from '../services/adminService.js';
import { sendSuccess } from '../utils/response.js';

export const overview = async (_req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Admin overview retrieved.', await getAdminOverview());
  } catch (err) { return next(err); }
};

export const listUsers = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Users retrieved.', await listAdminUsers(req.query));
  } catch (err) { return next(err); }
};

export const getUserDetail = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'User details retrieved.', await getAdminUserDetail(req.params.id));
  } catch (err) { return next(err); }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'User status updated.', await updateAdminUserStatus(req.user.id, req.params.id, req.body.isActive));
  } catch (err) { return next(err); }
};

export const updateUserRole = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'User role updated.', await updateAdminUserRole(req.user.id, req.params.id, req.body.role));
  } catch (err) { return next(err); }
};

export const listPosts = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Posts retrieved.', await listAdminPosts(req.query));
  } catch (err) { return next(err); }
};

export const moderatePostHandler = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Post moderated.', await moderatePost(req.user.id, req.params.id, req.body.action));
  } catch (err) { return next(err); }
};

export const listComments = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Comments retrieved.', await listAdminComments(req.query));
  } catch (err) { return next(err); }
};

export const moderateCommentHandler = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Comment moderated.', await moderateComment(req.user.id, req.params.id, req.body.action));
  } catch (err) { return next(err); }
};

export const listCategories = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Categories retrieved.', await listAdminCategories(req.query));
  } catch (err) { return next(err); }
};

export const createCategory = async (req, res, next) => {
  try {
    return sendSuccess(res, 201, 'Category created.', await createAdminCategory(req.user.id, req.body));
  } catch (err) { return next(err); }
};

export const updateCategory = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Category updated.', await updateAdminCategory(req.user.id, req.params.id, req.body));
  } catch (err) { return next(err); }
};

export const deleteCategory = async (req, res, next) => {
  try {
    await deleteAdminCategory(req.user.id, req.params.id);
    return sendSuccess(res, 200, 'Category deleted.');
  } catch (err) { return next(err); }
};

export const createReportHandler = async (req, res, next) => {
  try {
    return sendSuccess(res, 201, 'Report submitted for moderation review.', await submitReport(req.user.id, req.body));
  } catch (err) { return next(err); }
};

export const listReports = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Reports retrieved.', await listAdminReports(req.query));
  } catch (err) { return next(err); }
};

export const reviewReport = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Report updated.', await reviewAdminReport(req.user.id, req.params.id, req.body));
  } catch (err) { return next(err); }
};

export const analytics = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Admin analytics retrieved.', await getAdminAnalytics(req.query.range));
  } catch (err) { return next(err); }
};

export const activity = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Audit logs retrieved.', await listAuditLogs(req.query));
  } catch (err) { return next(err); }
};

export const getSettings = async (_req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Platform settings retrieved.', await getPlatformSettings());
  } catch (err) { return next(err); }
};

export const updateSettings = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Platform settings saved.', await updatePlatformSettings(req.user.id, req.body));
  } catch (err) { return next(err); }
};
