import { Router } from 'express';
import {
  checkUsername,
  deleteMyAvatar,
  getMe,
  getPublicProfile,
  updateMe,
  uploadMyAvatar,
} from '../controllers/userController.js';
import {
  authenticateUser,
  optionalAuthentication,
  verifyAccountStatus,
} from '../middleware/authMiddleware.js';
import { avatarUploadMiddleware } from '../middleware/uploadMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import {
  updateProfileValidator,
  usernameParamValidator,
} from '../validators/userValidators.js';

import { param } from 'express-validator';
import {
  followUserHandler,
  getFollowersHandler,
  getFollowingHandler,
  getFollowStatusHandler,
  getMyBookmarksHandler,
  unfollowUserHandler,
} from '../controllers/engagementController.js';
import { engagementLimiter } from '../middleware/rateLimitMiddleware.js';
import { prisma } from '../config/database.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();

// Public popular authors discovery (must come before /:username)
router.get('/popular-authors', async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 4, 1), 20);
    const authors = await prisma.user.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        bio: true,
        isVerified: true,
        _count: {
          select: {
            posts: { where: { status: 'PUBLISHED' } },
            followers: true,
          },
        },
      },
      orderBy: [{ posts: { _count: 'desc' } }, { followers: { _count: 'desc' } }],
      take: limit,
    });

    return sendSuccess(res, 200, 'Popular authors retrieved successfully.', {
      authors: authors.map((a) => ({
        id: a.id,
        name: a.name,
        username: a.username,
        avatar: a.avatar,
        bio: a.bio || '',
        isVerified: a.isVerified,
        postsCount: a._count.posts,
        followers: a._count.followers,
      })),
    });
  } catch (error) {
    return next(error);
  }
});

// Authenticated private profile routes
router.get('/me', authenticateUser, verifyAccountStatus, getMe);
router.patch(
  '/me',
  authenticateUser,
  verifyAccountStatus,
  updateProfileValidator,
  validateRequest,
  updateMe
);
router.post(
  '/me/avatar',
  authenticateUser,
  verifyAccountStatus,
  avatarUploadMiddleware,
  uploadMyAvatar
);
router.delete('/me/avatar', authenticateUser, verifyAccountStatus, deleteMyAvatar);
router.get('/me/bookmarks', authenticateUser, verifyAccountStatus, getMyBookmarksHandler);

// Follow system (Phase 10)
const userIdValidator = [param('userId').isUUID().withMessage('Invalid user ID.')];
router.post('/:userId/follow', authenticateUser, verifyAccountStatus, engagementLimiter, userIdValidator, validateRequest, followUserHandler);
router.delete('/:userId/follow', authenticateUser, verifyAccountStatus, engagementLimiter, userIdValidator, validateRequest, unfollowUserHandler);
router.get('/:userId/follow-status', optionalAuthentication, userIdValidator, validateRequest, getFollowStatusHandler);
router.get('/:userId/followers', userIdValidator, validateRequest, getFollowersHandler);
router.get('/:userId/following', userIdValidator, validateRequest, getFollowingHandler);

// Username availability check (must come before /:username)
router.get(
  '/check-username/:username',
  optionalAuthentication,
  usernameParamValidator,
  validateRequest,
  checkUsername
);

// Public author profile
router.get('/:username', usernameParamValidator, validateRequest, getPublicProfile);

export default router;
