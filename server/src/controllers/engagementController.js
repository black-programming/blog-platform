import {
  bookmarkPost,
  followUser,
  getBookmarkStatus,
  getFollowersList,
  getFollowingFeed,
  getFollowingList,
  getFollowStatus,
  getLikeStatus,
  getMyBookmarks,
  getPostLikes,
  likePost,
  unbookmarkPost,
  unfollowUser,
  unlikePost,
} from '../services/engagementService.js';
import { sendSuccess } from '../utils/response.js';

export async function likePostHandler(req, res, next) {
  try {
    const result = await likePost(req.params.postId, req.user);
    return sendSuccess(res, 200, 'Post liked.', result);
  } catch (err) {
    return next(err);
  }
}

export async function unlikePostHandler(req, res, next) {
  try {
    const result = await unlikePost(req.params.postId, req.user.id);
    return sendSuccess(res, 200, 'Post unliked.', result);
  } catch (err) {
    return next(err);
  }
}

export async function getPostLikesHandler(req, res, next) {
  try {
    const result = await getPostLikes(req.params.postId);
    return sendSuccess(res, 200, 'Likes count retrieved.', result);
  } catch (err) {
    return next(err);
  }
}

export async function getLikeStatusHandler(req, res, next) {
  try {
    const result = await getLikeStatus(req.params.postId, req.user?.id || null);
    return sendSuccess(res, 200, 'Like status retrieved.', result);
  } catch (err) {
    return next(err);
  }
}

export async function bookmarkPostHandler(req, res, next) {
  try {
    const result = await bookmarkPost(req.params.postId, req.user.id);
    return sendSuccess(res, 200, 'Post bookmarked.', result);
  } catch (err) {
    return next(err);
  }
}

export async function unbookmarkPostHandler(req, res, next) {
  try {
    const result = await unbookmarkPost(req.params.postId, req.user.id);
    return sendSuccess(res, 200, 'Bookmark removed.', result);
  } catch (err) {
    return next(err);
  }
}

export async function getBookmarkStatusHandler(req, res, next) {
  try {
    const result = await getBookmarkStatus(req.params.postId, req.user?.id || null);
    return sendSuccess(res, 200, 'Bookmark status retrieved.', result);
  } catch (err) {
    return next(err);
  }
}

export async function getMyBookmarksHandler(req, res, next) {
  try {
    const result = await getMyBookmarks(req.user.id, req.query);
    return sendSuccess(res, 200, 'Bookmarks retrieved successfully.', result);
  } catch (err) {
    return next(err);
  }
}

export async function followUserHandler(req, res, next) {
  try {
    const result = await followUser(req.params.userId, req.user);
    return sendSuccess(res, 200, 'Now following author.', result);
  } catch (err) {
    return next(err);
  }
}

export async function unfollowUserHandler(req, res, next) {
  try {
    const result = await unfollowUser(req.params.userId, req.user.id);
    return sendSuccess(res, 200, 'Unfollowed author.', result);
  } catch (err) {
    return next(err);
  }
}

export async function getFollowStatusHandler(req, res, next) {
  try {
    const result = await getFollowStatus(req.params.userId, req.user?.id || null);
    return sendSuccess(res, 200, 'Follow status retrieved.', result);
  } catch (err) {
    return next(err);
  }
}

export async function getFollowersHandler(req, res, next) {
  try {
    const result = await getFollowersList(req.params.userId, req.query);
    return sendSuccess(res, 200, 'Followers retrieved successfully.', result);
  } catch (err) {
    return next(err);
  }
}

export async function getFollowingHandler(req, res, next) {
  try {
    const result = await getFollowingList(req.params.userId, req.query);
    return sendSuccess(res, 200, 'Following list retrieved successfully.', result);
  } catch (err) {
    return next(err);
  }
}

export async function getFollowingFeedHandler(req, res, next) {
  try {
    const result = await getFollowingFeed(req.user.id, req.query);
    return sendSuccess(res, 200, 'Following feed retrieved successfully.', result);
  } catch (err) {
    return next(err);
  }
}
