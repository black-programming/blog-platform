import {
  checkUsernameAvailability,
  getCurrentUserProfile,
  getPublicUserProfile,
  removeAvatar,
  updateAvatar,
  updateCurrentUserProfile,
} from '../services/userService.js';
import { sendSuccess } from '../utils/response.js';

export async function getMe(req, res, next) {
  try {
    const user = await getCurrentUserProfile(req.user.id);
    return sendSuccess(res, 200, 'Profile retrieved successfully.', { user });
  } catch (error) {
    return next(error);
  }
}

export async function updateMe(req, res, next) {
  try {
    const user = await updateCurrentUserProfile(req.user.id, req.body);
    return sendSuccess(res, 200, 'Profile updated successfully.', { user });
  } catch (error) {
    return next(error);
  }
}

export async function uploadMyAvatar(req, res, next) {
  try {
    const user = await updateAvatar(req.user.id, req.file);
    return sendSuccess(res, 200, 'Avatar updated successfully.', { user });
  } catch (error) {
    return next(error);
  }
}

export async function deleteMyAvatar(req, res, next) {
  try {
    const user = await removeAvatar(req.user.id);
    return sendSuccess(res, 200, 'Avatar removed successfully.', { user });
  } catch (error) {
    return next(error);
  }
}

export async function checkUsername(req, res, next) {
  try {
    const result = await checkUsernameAvailability(
      req.params.username,
      req.user?.id || null
    );
    return sendSuccess(res, 200, 'Username availability checked.', result);
  } catch (error) {
    return next(error);
  }
}

export async function getPublicProfile(req, res, next) {
  try {
    const data = await getPublicUserProfile(req.params.username);
    return sendSuccess(res, 200, 'Author profile retrieved successfully.', data);
  } catch (error) {
    return next(error);
  }
}
