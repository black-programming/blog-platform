import { prisma } from '../config/database.js';
import {
  deleteAvatarFromCloudinary,
  isCloudinaryConfigured,
  uploadAvatarToCloudinary,
} from '../config/cloudinary.js';
import { removeTempFile } from '../middleware/uploadMiddleware.js';
import { ApiError } from '../utils/ApiError.js';
import { sanitizePublicUser, sanitizeUser } from '../utils/response.js';

/**
 * GET /api/v1/users/me
 */
export async function getCurrentUserProfile(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new ApiError(404, 'User profile not found.', 'USER_NOT_FOUND');
  }
  return sanitizeUser(user);
}

/**
 * PATCH /api/v1/users/me
 * Strict allowlist — prevents mass assignment of id, role, email, password, isVerified, isActive.
 */
export async function updateCurrentUserProfile(userId, payload) {
  const data = {};

  if (typeof payload.name === 'string') {
    data.name = payload.name.trim();
  }

  if (typeof payload.username === 'string') {
    const normalizedUsername = payload.username.trim().toLowerCase();
    const existing = await prisma.user.findFirst({
      where: {
        username: normalizedUsername,
        id: { not: userId },
      },
      select: { id: true },
    });
    if (existing) {
      throw new ApiError(409, 'This username is already taken.', 'USERNAME_EXISTS');
    }
    data.username = normalizedUsername;
  }

  if (payload.bio !== undefined) {
    data.bio = payload.bio ? String(payload.bio).trim() : null;
  }

  if (payload.website !== undefined) {
    data.website = payload.website ? String(payload.website).trim() : null;
  }

  if (payload.location !== undefined) {
    data.location = payload.location ? String(payload.location).trim() : null;
  }

  if (payload.socialLinks !== undefined && payload.socialLinks && typeof payload.socialLinks === 'object') {
    const current = await prisma.user.findUnique({
      where: { id: userId },
      select: { socialLinks: true },
    });
    const base =
      current?.socialLinks && typeof current.socialLinks === 'object'
        ? current.socialLinks
        : {};
    data.socialLinks = {
      linkedin:
        payload.socialLinks.linkedin !== undefined
          ? String(payload.socialLinks.linkedin || '').trim()
          : base.linkedin || '',
      github:
        payload.socialLinks.github !== undefined
          ? String(payload.socialLinks.github || '').trim()
          : base.github || '',
      twitter:
        payload.socialLinks.twitter !== undefined
          ? String(payload.socialLinks.twitter || '').trim()
          : base.twitter || '',
    };
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data,
  });

  return sanitizeUser(updated);
}

/**
 * GET /api/v1/users/check-username/:username
 */
export async function checkUsernameAvailability(username, currentUserId = null) {
  const normalized = username.trim().toLowerCase();
  const existing = await prisma.user.findUnique({
    where: { username: normalized },
    select: { id: true },
  });

  const available = !existing || (currentUserId && existing.id === currentUserId);
  return {
    username: normalized,
    available: Boolean(available),
  };
}

/**
 * GET /api/v1/users/:username
 */
export async function getPublicUserProfile(username) {
  const normalized = username.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { username: normalized },
    select: {
      id: true,
      name: true,
      username: true,
      avatar: true,
      bio: true,
      website: true,
      location: true,
      socialLinks: true,
      isVerified: true,
      isActive: true,
      createdAt: true,
      _count: {
        select: {
          posts: { where: { status: 'PUBLISHED' } },
          followers: true,
          following: true,
        },
      },
      posts: {
        where: { status: 'PUBLISHED' },
        orderBy: { publishedAt: 'desc' },
        take: 12,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          coverImage: true,
          readingTime: true,
          publishedAt: true,
          categories: {
            select: {
              category: {
                select: { name: true, slug: true },
              },
            },
          },
          _count: {
            select: { likes: true, comments: true },
          },
        },
      },
    },
  });

  if (!user || !user.isActive) {
    throw new ApiError(404, 'Author profile not found.', 'USER_NOT_FOUND');
  }

  return {
    profile: {
      id: user.id,
      ...sanitizePublicUser(user),
    },
    stats: {
      publishedPosts: user._count.posts,
      followers: user._count.followers,
      following: user._count.following,
    },
    posts: user.posts.map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      coverImage: post.coverImage,
      readingTime: post.readingTime,
      publishedAt: post.publishedAt,
      category: post.categories[0]?.category || null,
      likesCount: post._count.likes,
      commentsCount: post._count.comments,
    })),
  };
}

/**
 * POST /api/v1/users/me/avatar
 */
export async function updateAvatar(userId, file) {
  if (!file) {
    throw new ApiError(400, 'Please select an image file to upload.', 'FILE_REQUIRED');
  }

  try {
    if (!isCloudinaryConfigured()) {
      throw new ApiError(
        503,
        'Image upload service (Cloudinary) is not configured on the server yet.',
        'CLOUDINARY_NOT_CONFIGURED'
      );
    }

    const current = await prisma.user.findUnique({
      where: { id: userId },
      select: { avatarPublicId: true },
    });

    const uploaded = await uploadAvatarToCloudinary(file.path, userId);

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        avatar: uploaded.url,
        avatarPublicId: uploaded.publicId,
      },
    });

    // Clean up previous Cloudinary asset only after DB update succeeds
    if (current?.avatarPublicId && current.avatarPublicId !== uploaded.publicId) {
      await deleteAvatarFromCloudinary(current.avatarPublicId);
    }

    return sanitizeUser(updated);
  } finally {
    await removeTempFile(file.path);
  }
}

/**
 * DELETE /api/v1/users/me/avatar
 */
export async function removeAvatar(userId) {
  const current = await prisma.user.findUnique({
    where: { id: userId },
    select: { avatarPublicId: true },
  });

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      avatar: null,
      avatarPublicId: null,
    },
  });

  if (current?.avatarPublicId) {
    await deleteAvatarFromCloudinary(current.avatarPublicId);
  }

  return sanitizeUser(updated);
}
