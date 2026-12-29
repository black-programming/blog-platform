import { Router } from 'express';
import {
  createPostHandler,
  deletePostHandler,
  getMyPostsHandler,
  getPostByIdHandler,
  getPostBySlugHandler,
  listPostsHandler,
  publishPostHandler,
  unpublishPostHandler,
  updatePostHandler,
  uploadCoverHandler,
} from '../controllers/postController.js';
import {
  createCommentHandler,
  listPostCommentsHandler,
} from '../controllers/commentController.js';
import {
  bookmarkPostHandler,
  getBookmarkStatusHandler,
  getFollowingFeedHandler,
  getLikeStatusHandler,
  getPostLikesHandler,
  likePostHandler,
  unbookmarkPostHandler,
  unlikePostHandler,
} from '../controllers/engagementController.js';
import { commentLimiter, engagementLimiter } from '../middleware/rateLimitMiddleware.js';
import {
  commentContentValidator,
  listCommentsQueryValidator,
  postIdCommentsParamValidator,
} from '../validators/commentValidators.js';
import {
  featuredPostsHandler,
  popularPostsHandler,
  recordViewHandler,
  searchPostsHandler,
  toggleFeaturedHandler,
  trendingPostsHandler,
} from '../controllers/discoveryController.js';
import {
  authenticateUser,
  authorizeRole,
  optionalAuthentication,
  verifyAccountStatus,
} from '../middleware/authMiddleware.js';
import { coverUploadMiddleware } from '../middleware/uploadMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import {
  createPostValidator,
  featuredToggleValidator,
  postIdParamValidator,
  postListQueryValidator,
  updatePostValidator,
} from '../validators/postValidators.js';

const router = Router();

// Static discovery & authenticated routes BEFORE /:slug
router.get('/featured', featuredPostsHandler);
router.get('/trending', trendingPostsHandler);
router.get('/popular', popularPostsHandler);
router.get('/search', searchPostsHandler);
router.get('/following', authenticateUser, verifyAccountStatus, getFollowingFeedHandler);
router.get('/my-posts', authenticateUser, verifyAccountStatus, postListQueryValidator, validateRequest, getMyPostsHandler);
router.post('/upload-cover', authenticateUser, verifyAccountStatus, coverUploadMiddleware, uploadCoverHandler);
router.get('/id/:id', authenticateUser, verifyAccountStatus, postIdParamValidator, validateRequest, getPostByIdHandler);

// Public listing
router.get('/', postListQueryValidator, validateRequest, listPostsHandler);

// Create post
router.post('/', authenticateUser, verifyAccountStatus, createPostValidator, validateRequest, createPostHandler);

// Update / publish / unpublish / featured / delete
router.patch('/:id/publish', authenticateUser, verifyAccountStatus, postIdParamValidator, validateRequest, publishPostHandler);
router.patch('/:id/unpublish', authenticateUser, verifyAccountStatus, postIdParamValidator, validateRequest, unpublishPostHandler);
router.patch(
  '/:id/featured',
  authenticateUser,
  verifyAccountStatus,
  authorizeRole('ADMIN'),
  featuredToggleValidator,
  validateRequest,
  toggleFeaturedHandler
);
router.patch('/:id', authenticateUser, verifyAccountStatus, updatePostValidator, validateRequest, updatePostHandler);
router.delete('/:id', authenticateUser, verifyAccountStatus, postIdParamValidator, validateRequest, deletePostHandler);

// Likes & Bookmarks (Phase 10)
router.post('/:postId/like', authenticateUser, verifyAccountStatus, engagementLimiter, postIdCommentsParamValidator, validateRequest, likePostHandler);
router.delete('/:postId/like', authenticateUser, verifyAccountStatus, engagementLimiter, postIdCommentsParamValidator, validateRequest, unlikePostHandler);
router.get('/:postId/likes', postIdCommentsParamValidator, validateRequest, getPostLikesHandler);
router.get('/:postId/like-status', optionalAuthentication, postIdCommentsParamValidator, validateRequest, getLikeStatusHandler);

router.post('/:postId/bookmark', authenticateUser, verifyAccountStatus, engagementLimiter, postIdCommentsParamValidator, validateRequest, bookmarkPostHandler);
router.delete('/:postId/bookmark', authenticateUser, verifyAccountStatus, engagementLimiter, postIdCommentsParamValidator, validateRequest, unbookmarkPostHandler);
router.get('/:postId/bookmark-status', optionalAuthentication, postIdCommentsParamValidator, validateRequest, getBookmarkStatusHandler);

// Comments for a post (Phase 9)
router.get(
  '/:postId/comments',
  postIdCommentsParamValidator,
  listCommentsQueryValidator,
  validateRequest,
  listPostCommentsHandler
);
router.post(
  '/:postId/comments',
  authenticateUser,
  verifyAccountStatus,
  commentLimiter,
  postIdCommentsParamValidator,
  commentContentValidator,
  validateRequest,
  createCommentHandler
);

// Lightweight deduplicated view tracking
router.post('/:slug/view', optionalAuthentication, recordViewHandler);

// Single post by slug (public for published, author/ADMIN for drafts)
router.get('/:slug', optionalAuthentication, getPostBySlugHandler);

export default router;
