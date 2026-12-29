import {
  createComment,
  createReply,
  deleteComment,
  getPostComments,
  updateComment,
} from '../services/commentService.js';
import { sendSuccess } from '../utils/response.js';

export async function listPostCommentsHandler(req, res, next) {
  try {
    const result = await getPostComments(req.params.postId, req.query);
    return sendSuccess(res, 200, 'Comments retrieved successfully.', result);
  } catch (error) {
    return next(error);
  }
}

export async function createCommentHandler(req, res, next) {
  try {
    const comment = await createComment(req.params.postId, req.user, req.body.content);
    return sendSuccess(res, 201, 'Comment posted successfully.', { comment });
  } catch (error) {
    return next(error);
  }
}

export async function createReplyHandler(req, res, next) {
  try {
    const reply = await createReply(req.params.commentId, req.user, req.body.content);
    return sendSuccess(res, 201, 'Reply posted successfully.', { reply });
  } catch (error) {
    return next(error);
  }
}

export async function updateCommentHandler(req, res, next) {
  try {
    const comment = await updateComment(req.params.commentId, req.user, req.body.content);
    return sendSuccess(res, 200, 'Comment updated successfully.', { comment });
  } catch (error) {
    return next(error);
  }
}

export async function deleteCommentHandler(req, res, next) {
  try {
    const result = await deleteComment(req.params.commentId, req.user);
    return sendSuccess(res, 200, 'Comment deleted successfully.', result);
  } catch (error) {
    return next(error);
  }
}
