import {
  createPost,
  deletePost,
  getMyPosts,
  getPostByIdForEdit,
  getPostBySlug,
  getPublishedPosts,
  publishPost,
  unpublishPost,
  updatePost,
  uploadPostCover,
} from '../services/postService.js';
import { sendSuccess } from '../utils/response.js';

export async function createPostHandler(req, res, next) {
  try {
    const post = await createPost(req.user.id, req.body);
    return sendSuccess(res, 201, 'Post created successfully.', { post });
  } catch (error) {
    return next(error);
  }
}

export async function listPostsHandler(req, res, next) {
  try {
    const result = await getPublishedPosts(req.query);
    return sendSuccess(res, 200, 'Published posts retrieved successfully.', result);
  } catch (error) {
    return next(error);
  }
}

export async function getMyPostsHandler(req, res, next) {
  try {
    const result = await getMyPosts(req.user.id, req.query);
    return sendSuccess(res, 200, 'Your posts retrieved successfully.', result);
  } catch (error) {
    return next(error);
  }
}

export async function getPostByIdHandler(req, res, next) {
  try {
    const post = await getPostByIdForEdit(req.params.id, req.user);
    return sendSuccess(res, 200, 'Post retrieved successfully.', { post });
  } catch (error) {
    return next(error);
  }
}

export async function getPostBySlugHandler(req, res, next) {
  try {
    const post = await getPostBySlug(req.params.slug, req.user);
    return sendSuccess(res, 200, 'Post retrieved successfully.', { post });
  } catch (error) {
    return next(error);
  }
}

export async function updatePostHandler(req, res, next) {
  try {
    const post = await updatePost(req.params.id, req.user, req.body);
    return sendSuccess(res, 200, 'Post updated successfully.', { post });
  } catch (error) {
    return next(error);
  }
}

export async function publishPostHandler(req, res, next) {
  try {
    const post = await publishPost(req.params.id, req.user);
    return sendSuccess(res, 200, 'Post published successfully.', { post });
  } catch (error) {
    return next(error);
  }
}

export async function unpublishPostHandler(req, res, next) {
  try {
    const post = await unpublishPost(req.params.id, req.user);
    return sendSuccess(res, 200, 'Post unpublished and moved to drafts.', { post });
  } catch (error) {
    return next(error);
  }
}

export async function deletePostHandler(req, res, next) {
  try {
    await deletePost(req.params.id, req.user);
    return sendSuccess(res, 200, 'Post deleted successfully.');
  } catch (error) {
    return next(error);
  }
}

export async function uploadCoverHandler(req, res, next) {
  try {
    const result = await uploadPostCover(req.user.id, req.file);
    return sendSuccess(res, 200, 'Cover image uploaded successfully.', result);
  } catch (error) {
    return next(error);
  }
}
