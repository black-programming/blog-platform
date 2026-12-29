import crypto from 'crypto';
import { prisma } from '../config/database.js';
import {
  deleteAssetFromCloudinary,
  isCloudinaryConfigured,
  uploadCoverToCloudinary,
} from '../config/cloudinary.js';
import { removeTempFile } from '../middleware/uploadMiddleware.js';
import { ApiError } from '../utils/ApiError.js';
import {
  calculateReadingTime,
  sanitizePostHtml,
  slugifyTitle,
  stripHtmlToText,
} from '../utils/postHelpers.js';

const postInclude = {
  author: {
    select: {
      id: true,
      name: true,
      username: true,
      avatar: true,
      isVerified: true,
      bio: true,
    },
  },
  categories: {
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
    },
  },
  tags: {
    include: {
      tag: {
        select: { id: true, name: true, slug: true },
      },
    },
  },
  _count: {
    select: {
      likes: true,
      comments: true,
      bookmarks: true,
    },
  },
};

function formatPost(post) {
  if (!post) return null;
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt || '',
    content: post.content,
    coverImage: post.coverImage || '',
    status: post.status,
    isFeatured: Boolean(post.isFeatured),
    viewsCount: post.viewsCount ?? 0,
    readingTime: post.readingTime || 1,
    publishedAt: post.publishedAt,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    author: post.author,
    categories: (post.categories || []).map((pc) => pc.category),
    tags: (post.tags || []).map((pt) => pt.tag),
    counts: {
      likes: post._count?.likes ?? 0,
      comments: post._count?.comments ?? 0,
      bookmarks: post._count?.bookmarks ?? 0,
    },
  };
}

function formatPostSummary(post) {
  const full = formatPost(post);
  if (!full) return null;
  const { content: _content, ...summary } = full;
  return summary;
}

async function generateUniqueSlug(title, excludePostId = null) {
  const base = slugifyTitle(title);
  let candidate = base;
  let existing = await prisma.post.findFirst({
    where: {
      slug: candidate,
      ...(excludePostId ? { id: { not: excludePostId } } : {}),
    },
    select: { id: true },
  });

  if (!existing) return candidate;

  for (let i = 0; i < 5; i += 1) {
    const suffix = crypto.randomBytes(3).toString('hex');
    candidate = `${base.slice(0, 190)}-${suffix}`;
    existing = await prisma.post.findFirst({
      where: {
        slug: candidate,
        ...(excludePostId ? { id: { not: excludePostId } } : {}),
      },
      select: { id: true },
    });
    if (!existing) return candidate;
  }

  return `${base.slice(0, 180)}-${Date.now()}`;
}

async function validateCategoryIds(categoryIds = []) {
  if (!Array.isArray(categoryIds) || categoryIds.length === 0) return [];
  const uniqueIds = [...new Set(categoryIds.filter((id) => typeof id === 'string' && id.trim()))];
  if (uniqueIds.length === 0) return [];

  const found = await prisma.category.findMany({
    where: { id: { in: uniqueIds } },
    select: { id: true },
  });

  if (found.length !== uniqueIds.length) {
    throw new ApiError(400, 'One or more selected categories are invalid.', 'INVALID_CATEGORY');
  }

  return uniqueIds;
}

async function validateTagIds(tagIds = []) {
  if (!Array.isArray(tagIds) || tagIds.length === 0) return [];
  const uniqueIds = [...new Set(tagIds.filter((id) => typeof id === 'string' && id.trim()))];
  if (uniqueIds.length === 0) return [];

  const found = await prisma.tag.findMany({
    where: { id: { in: uniqueIds } },
    select: { id: true },
  });

  if (found.length !== uniqueIds.length) {
    throw new ApiError(400, 'One or more selected tags are invalid.', 'INVALID_TAG');
  }

  return uniqueIds;
}

function assertCanManagePost(post, user) {
  if (!user) {
    throw new ApiError(401, 'Authentication required.', 'UNAUTHORIZED');
  }
  if (post.authorId !== user.id && user.role !== 'ADMIN') {
    throw new ApiError(
      403,
      'You do not have permission to modify this post.',
      'FORBIDDEN'
    );
  }
}

function getOrderBy(sort = 'latest', isPublic = true) {
  switch (sort) {
    case 'oldest':
      return isPublic ? { publishedAt: 'asc' } : { createdAt: 'asc' };
    case 'popular':
      return [{ likes: { _count: 'desc' } }, { viewsCount: 'desc' }];
    case 'most-viewed':
      return [{ viewsCount: 'desc' }, { publishedAt: 'desc' }];
    case 'reading-time':
      return { readingTime: 'asc' };
    case 'latest':
    default:
      return isPublic ? { publishedAt: 'desc' } : { updatedAt: 'desc' };
  }
}

/**
 * POST /api/v1/posts
 */
export async function createPost(userId, payload) {
  const sanitizedContent = sanitizePostHtml(payload.content);
  if (!stripHtmlToText(sanitizedContent)) {
    throw new ApiError(422, 'Post content cannot be empty.', 'EMPTY_CONTENT');
  }

  const validCategoryIds = await validateCategoryIds(payload.categoryIds);
  const validTagIds = await validateTagIds(payload.tagIds);

  const status = payload.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT';
  const slug = await generateUniqueSlug(payload.title);
  const readingTime = calculateReadingTime(sanitizedContent);
  const publishedAt = status === 'PUBLISHED' ? new Date() : null;

  const created = await prisma.post.create({
    data: {
      title: payload.title.trim(),
      slug,
      excerpt: payload.excerpt ? payload.excerpt.trim() : null,
      content: sanitizedContent,
      coverImage: payload.coverImage ? payload.coverImage.trim() : null,
      coverImagePublicId: payload.coverImagePublicId || null,
      status,
      readingTime,
      publishedAt,
      authorId: userId, // Never trust authorId from client
      ...(validCategoryIds.length > 0
        ? {
            categories: {
              create: validCategoryIds.map((categoryId) => ({ categoryId })),
            },
          }
        : {}),
      ...(validTagIds.length > 0
        ? {
            tags: {
              create: validTagIds.map((tagId) => ({ tagId })),
            },
          }
        : {}),
    },
    include: postInclude,
  });

  return formatPost(created);
}

/**
 * GET /api/v1/posts (public published posts only)
 */
export async function getPublishedPosts(query = {}) {
  const page = Number(query.page) || 1;
  const limit = Math.min(Number(query.limit) || 10, 50);
  const skip = (page - 1) * limit;
  const search = (query.search || '').trim();
  const categorySlug = (query.category || '').trim().toLowerCase();
  const tagSlug = (query.tag || '').trim().toLowerCase();

  const where = {
    status: 'PUBLISHED',
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { excerpt: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
    ...(categorySlug
      ? {
          categories: {
            some: {
              category: { slug: categorySlug },
            },
          },
        }
      : {}),
    ...(tagSlug
      ? {
          tags: {
            some: {
              tag: { slug: tagSlug },
            },
          },
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      skip,
      take: limit,
      orderBy: getOrderBy(query.sort, true),
      include: postInclude,
    }),
  ]);

  return {
    posts: items.map(formatPostSummary),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

/**
 * GET /api/v1/posts/my-posts (authenticated user's drafts & published posts)
 */
export async function getMyPosts(userId, query = {}) {
  const page = Number(query.page) || 1;
  const limit = Math.min(Number(query.limit) || 10, 50);
  const skip = (page - 1) * limit;
  const search = (query.search || '').trim();
  const statusFilter =
    query.status === 'DRAFT' || query.status === 'PUBLISHED' ? query.status : null;

  const where = {
    authorId: userId,
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { excerpt: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [filteredTotal, allCount, draftCount, publishedCount, items] = await Promise.all([
    prisma.post.count({ where }),
    prisma.post.count({ where: { authorId: userId } }),
    prisma.post.count({ where: { authorId: userId, status: 'DRAFT' } }),
    prisma.post.count({ where: { authorId: userId, status: 'PUBLISHED' } }),
    prisma.post.findMany({
      where,
      skip,
      take: limit,
      orderBy: getOrderBy(query.sort, false),
      include: postInclude,
    }),
  ]);

  return {
    posts: items.map(formatPostSummary),
    counts: {
      total: allCount,
      drafts: draftCount,
      published: publishedCount,
    },
    meta: {
      page,
      limit,
      total: filteredTotal,
      totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
    },
  };
}

/**
 * GET /api/v1/posts/id/:id (authenticated edit loader)
 */
export async function getPostByIdForEdit(postId, currentUser) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: postInclude,
  });
  if (!post) {
    throw new ApiError(404, 'Post not found.', 'POST_NOT_FOUND');
  }
  assertCanManagePost(post, currentUser);
  return formatPost(post);
}

/**
 * GET /api/v1/posts/:slug
 * Published posts are public; drafts are restricted to author or ADMIN.
 */
export async function getPostBySlug(slug, currentUser = null) {
  const post = await prisma.post.findUnique({
    where: { slug },
    include: postInclude,
  });

  if (!post) {
    throw new ApiError(404, 'Post not found.', 'POST_NOT_FOUND');
  }

  if (post.status !== 'PUBLISHED') {
    const canView =
      currentUser && (currentUser.id === post.authorId || currentUser.role === 'ADMIN');
    if (!canView) {
      throw new ApiError(404, 'Post not found.', 'POST_NOT_FOUND');
    }
  }

  return formatPost(post);
}

/**
 * PATCH /api/v1/posts/:id
 */
export async function updatePost(postId, currentUser, payload) {
  const existing = await prisma.post.findUnique({
    where: { id: postId },
    select: {
      id: true,
      title: true,
      authorId: true,
      status: true,
      publishedAt: true,
      coverImagePublicId: true,
    },
  });

  if (!existing) {
    throw new ApiError(404, 'Post not found.', 'POST_NOT_FOUND');
  }
  assertCanManagePost(existing, currentUser);

  const data = {};

  if (typeof payload.title === 'string') {
    const trimmedTitle = payload.title.trim();
    data.title = trimmedTitle;
    if (trimmedTitle !== existing.title) {
      data.slug = await generateUniqueSlug(trimmedTitle, postId);
    }
  }

  if (payload.excerpt !== undefined) {
    data.excerpt = payload.excerpt ? payload.excerpt.trim() : null;
  }

  if (typeof payload.content === 'string') {
    const sanitized = sanitizePostHtml(payload.content);
    if (!stripHtmlToText(sanitized)) {
      throw new ApiError(422, 'Post content cannot be empty.', 'EMPTY_CONTENT');
    }
    data.content = sanitized;
    data.readingTime = calculateReadingTime(sanitized);
  }

  let oldCoverToDelete = null;
  if (payload.coverImage !== undefined) {
    data.coverImage = payload.coverImage ? payload.coverImage.trim() : null;
    if (payload.coverImagePublicId !== undefined) {
      data.coverImagePublicId = payload.coverImagePublicId || null;
      if (
        existing.coverImagePublicId &&
        existing.coverImagePublicId !== payload.coverImagePublicId
      ) {
        oldCoverToDelete = existing.coverImagePublicId;
      }
    } else if (!payload.coverImage && existing.coverImagePublicId) {
      data.coverImagePublicId = null;
      oldCoverToDelete = existing.coverImagePublicId;
    }
  }

  if (payload.status === 'PUBLISHED' || payload.status === 'DRAFT') {
    data.status = payload.status;
    if (payload.status === 'PUBLISHED' && !existing.publishedAt) {
      data.publishedAt = new Date();
    }
    if (payload.status === 'DRAFT') {
      data.publishedAt = null;
    }
  }

  const validCategoryIds =
    payload.categoryIds !== undefined
      ? await validateCategoryIds(payload.categoryIds)
      : undefined;
  const validTagIds =
    payload.tagIds !== undefined ? await validateTagIds(payload.tagIds) : undefined;

  const updated = await prisma.$transaction(async (tx) => {
    if (validCategoryIds !== undefined) {
      await tx.postCategory.deleteMany({ where: { postId } });
      if (validCategoryIds.length > 0) {
        await tx.postCategory.createMany({
          data: validCategoryIds.map((categoryId) => ({ postId, categoryId })),
        });
      }
    }

    if (validTagIds !== undefined) {
      await tx.postTag.deleteMany({ where: { postId } });
      if (validTagIds.length > 0) {
        await tx.postTag.createMany({
          data: validTagIds.map((tagId) => ({ postId, tagId })),
        });
      }
    }

    return tx.post.update({
      where: { id: postId },
      data,
      include: postInclude,
    });
  });

  if (oldCoverToDelete) {
    await deleteAssetFromCloudinary(oldCoverToDelete);
  }

  return formatPost(updated);
}

/**
 * PATCH /api/v1/posts/:id/publish
 */
export async function publishPost(postId, currentUser) {
  const existing = await prisma.post.findUnique({ where: { id: postId } });
  if (!existing) {
    throw new ApiError(404, 'Post not found.', 'POST_NOT_FOUND');
  }
  assertCanManagePost(existing, currentUser);

  const updated = await prisma.post.update({
    where: { id: postId },
    data: {
      status: 'PUBLISHED',
      publishedAt: existing.publishedAt || new Date(),
    },
    include: postInclude,
  });

  return formatPost(updated);
}

/**
 * PATCH /api/v1/posts/:id/unpublish
 */
export async function unpublishPost(postId, currentUser) {
  const existing = await prisma.post.findUnique({ where: { id: postId } });
  if (!existing) {
    throw new ApiError(404, 'Post not found.', 'POST_NOT_FOUND');
  }
  assertCanManagePost(existing, currentUser);

  const updated = await prisma.post.update({
    where: { id: postId },
    data: {
      status: 'DRAFT',
      publishedAt: null,
    },
    include: postInclude,
  });

  return formatPost(updated);
}

/**
 * DELETE /api/v1/posts/:id
 */
export async function deletePost(postId, currentUser) {
  const existing = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true, authorId: true, coverImagePublicId: true },
  });

  if (!existing) {
    throw new ApiError(404, 'Post not found.', 'POST_NOT_FOUND');
  }
  assertCanManagePost(existing, currentUser);

  await prisma.$transaction(async (tx) => {
    await tx.post.delete({ where: { id: postId } });
  });

  if (existing.coverImagePublicId) {
    await deleteAssetFromCloudinary(existing.coverImagePublicId);
  }
}

/**
 * POST /api/v1/posts/upload-cover
 */
export async function uploadPostCover(userId, file) {
  if (!file) {
    throw new ApiError(400, 'Please select a cover image file to upload.', 'FILE_REQUIRED');
  }

  try {
    if (!isCloudinaryConfigured()) {
      throw new ApiError(
        503,
        'Image upload service (Cloudinary) is not configured on the server yet.',
        'CLOUDINARY_NOT_CONFIGURED'
      );
    }

    const uploaded = await uploadCoverToCloudinary(file.path, userId);
    return {
      url: uploaded.url,
      publicId: uploaded.publicId,
    };
  } finally {
    await removeTempFile(file.path);
  }
}
