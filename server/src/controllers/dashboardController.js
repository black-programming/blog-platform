import {
  getDashboardAnalytics,
  getDashboardOverview,
  getEngagementSummary,
  getRecentActivity,
  getTopPosts,
} from '../services/dashboardService.js';
import { sendSuccess } from '../utils/response.js';

export async function overviewHandler(req, res, next) {
  try {
    const data = await getDashboardOverview(req.user.id);
    return sendSuccess(res, 200, 'Dashboard overview retrieved successfully.', data);
  } catch (err) {
    return next(err);
  }
}

export async function recentActivityHandler(req, res, next) {
  try {
    const data = await getRecentActivity(req.user.id, req.query);
    return sendSuccess(res, 200, 'Recent activity retrieved successfully.', data);
  } catch (err) {
    return next(err);
  }
}

export async function analyticsHandler(req, res, next) {
  try {
    const data = await getDashboardAnalytics(req.user.id, req.query.range);
    return sendSuccess(res, 200, 'Analytics retrieved successfully.', data);
  } catch (err) {
    return next(err);
  }
}

export async function topPostsHandler(req, res, next) {
  try {
    const data = await getTopPosts(req.user.id, req.query.limit);
    return sendSuccess(res, 200, 'Top posts retrieved successfully.', data);
  } catch (err) {
    return next(err);
  }
}

export async function engagementHandler(req, res, next) {
  try {
    const data = await getEngagementSummary(req.user.id);
    return sendSuccess(res, 200, 'Engagement summary retrieved successfully.', data);
  } catch (err) {
    return next(err);
  }
}
