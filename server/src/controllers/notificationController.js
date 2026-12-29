import {
  clearAllNotifications,
  deleteNotification,
  getPreferences,
  getUnreadCount,
  getUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  updatePreferences,
} from '../services/notificationService.js';
import { sendSuccess } from '../utils/response.js';

export async function listNotificationsHandler(req, res, next) {
  try {
    const result = await getUserNotifications(req.user.id, req.query);
    return sendSuccess(res, 200, 'Notifications retrieved successfully.', result);
  } catch (err) {
    return next(err);
  }
}

export async function unreadCountHandler(req, res, next) {
  try {
    const result = await getUnreadCount(req.user.id);
    return sendSuccess(res, 200, 'Unread count retrieved.', result);
  } catch (err) {
    return next(err);
  }
}

export async function markReadHandler(req, res, next) {
  try {
    const result = await markNotificationRead(req.user.id, req.params.id);
    return sendSuccess(res, 200, 'Notification marked as read.', result);
  } catch (err) {
    return next(err);
  }
}

export async function markAllReadHandler(req, res, next) {
  try {
    const result = await markAllNotificationsRead(req.user.id);
    return sendSuccess(res, 200, 'All notifications marked as read.', result);
  } catch (err) {
    return next(err);
  }
}

export async function deleteNotificationHandler(req, res, next) {
  try {
    const result = await deleteNotification(req.user.id, req.params.id);
    return sendSuccess(res, 200, 'Notification deleted.', result);
  } catch (err) {
    return next(err);
  }
}

export async function clearNotificationsHandler(req, res, next) {
  try {
    const result = await clearAllNotifications(req.user.id);
    return sendSuccess(res, 200, 'All notifications cleared.', result);
  } catch (err) {
    return next(err);
  }
}

export async function getPreferencesHandler(req, res, next) {
  try {
    const preferences = await getPreferences(req.user.id);
    return sendSuccess(res, 200, 'Preferences retrieved.', { preferences });
  } catch (err) {
    return next(err);
  }
}

export async function updatePreferencesHandler(req, res, next) {
  try {
    const preferences = await updatePreferences(req.user.id, req.body);
    return sendSuccess(res, 200, 'Preferences updated.', { preferences });
  } catch (err) {
    return next(err);
  }
}
