import {
  getFeaturedPosts,
  getPopularPosts,
  getTrendingPosts,
  recordPostView,
  searchPublishedPosts,
  setPostFeatured,
} from '../services/discoveryService.js';
import { sendSuccess } from '../utils/response.js';

export async function featuredPostsHandler(req, res, next) {
  try {
    const result = await getFeaturedPosts(req.query.limit);
    return sendSuccess(res, 200, 'Featured posts retrieved successfully.', result);
  } catch (error) {
    return next(error);
  }
}

export async function trendingPostsHandler(req, res, next) {
  try {
    const result = await getTrendingPosts(req.query.limit);
    return sendSuccess(res, 200, 'Trending posts retrieved successfully.', result);
  } catch (error) {
    return next(error);
  }
}

export async function popularPostsHandler(req, res, next) {
  try {
    const result = await getPopularPosts(req.query.limit);
    return sendSuccess(res, 200, 'Popular posts retrieved successfully.', result);
  } catch (error) {
    return next(error);
  }
}

export async function searchPostsHandler(req, res, next) {
  try {
    const result = await searchPublishedPosts(req.query);
    return sendSuccess(res, 200, 'Search results retrieved successfully.', result);
  } catch (error) {
    return next(error);
  }
}

export async function recordViewHandler(req, res, next) {
  try {
    const viewerKey = req.user?.id || req.ip || 'anon';
    const result = await recordPostView(req.params.slug, viewerKey);
    return sendSuccess(res, 200, 'View processed.', result);
  } catch (error) {
    return next(error);
  }
}

export async function toggleFeaturedHandler(req, res, next) {
  try {
    const post = await setPostFeatured(req.params.id, req.body.isFeatured);
    return sendSuccess(res, 200, 'Featured status updated.', { post });
  } catch (error) {
    return next(error);
  }
}
