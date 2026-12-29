import {
  deleteUserMedia,
  getUserMediaById,
  listUserMedia,
  uploadUserMedia,
} from '../services/mediaService.js';
import { sendSuccess } from '../utils/response.js';

export async function listMediaHandler(req, res, next) {
  try {
    const result = await listUserMedia(req.user.id, req.query);
    return sendSuccess(res, 200, 'Media library retrieved successfully.', result);
  } catch (error) {
    return next(error);
  }
}

export async function getMediaByIdHandler(req, res, next) {
  try {
    const media = await getUserMediaById(req.user.id, req.params.id);
    return sendSuccess(res, 200, 'Media item retrieved successfully.', { media });
  } catch (error) {
    return next(error);
  }
}

export async function uploadMediaHandler(req, res, next) {
  try {
    const media = await uploadUserMedia(req.user.id, req.file, req.body?.altText);
    return sendSuccess(res, 201, 'Media uploaded successfully.', { media });
  } catch (error) {
    return next(error);
  }
}

export async function deleteMediaHandler(req, res, next) {
  try {
    await deleteUserMedia(req.user.id, req.user.role, req.params.id);
    return sendSuccess(res, 200, 'Media deleted successfully.');
  } catch (error) {
    return next(error);
  }
}
