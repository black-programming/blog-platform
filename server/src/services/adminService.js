import { prisma } from '../config/database.js';
import { deleteAssetFromCloudinary } from '../config/cloudinary.js';
import { ApiError } from '../utils/ApiError.js';
import { slugifyTitle } from '../utils/postHelpers.js';

/**
 * Append-only audit logger. Never stores passwords, tokens, or secrets.
 */
export async function logAdminAction({
  tx = prisma,
  adminId,
  action,
  targetType,
  targetId = null,
  description,
  metadata = null,
}) {
  return tx.adminAuditLog.create({
    data: {
      adminId,
      action,
      targetType,
      targetId: targetId ? String(targetId) : null,
      description: String(description).slice(0, 300),
      metadata: metadata || undefined,
    },
  });
}

// ---------------------------------------------------------------------------
// Overview
// ---------------------------------------------------------------------------

export async function getAdminOverview() {
  const [totalUsers, activeUsers, suspendedUsers, publishedPosts] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({ where: { isActive: false } }),
    prisma.post.count({ where: { status: 'PUBLISHED' } }),
  ]);

  const [draftPosts, totalComments, totalLikes, totalFollows, viewsAgg, pendingReports] =
    await Promise.all([
      prisma.post.count({ where: { status: 'DRAFT' } }),
      prisma.comment.count({ where: { status: { not: 'DELETED' } } }),
      prisma.like.count(),
      prisma.follow.count(),
      prisma.post.aggregate({ _sum: { viewsCount: true } }),
      prisma.report.count({ where: { status: 'PENDING' } }),
    ]);

  const [recentUsers, recentPosts, recentComments, recentLogs] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        avatar: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    }),
    prisma.post.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { publishedAt: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        slug: true,
        viewsCount: true,
        isFeatured: true,
        publishedAt: true,
        author: { select: { name: true, username: true } },
      },
    }),
    prisma.comment.findMany({
      where: { status: { not: 'DELETED' } },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        content: true,
        status: true,
        createdAt: true,
        author: { select: { name: true, username: true } },
        post: { select: { title: true, slug: true } },
      },
    }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: {
        admin: { select: { name: true, username: true } },
      },
    }),
  ]);

  return {
    stats: {
      totalUsers,
      activeUsers,
      suspendedUsers,
      publishedPosts,
      draftPosts,
      totalComments,
      totalLikes,
      totalFollows,
      totalViews: viewsAgg._sum.viewsCount ?? 0,
      pendingReports,
    },
    recentUsers,
    recentPosts,
    recentComments,
    recentActivity: recentLogs,
  };
}

// ---------------------------------------------------------------------------
// User Management
// ---------------------------------------------------------------------------

export async function listAdminUsers(query = {}) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 12, 1), 50);
  const skip = (page - 1) * limit;
  const search = (query.search || '').trim();
  const role = query.role === 'USER' || query.role === 'ADMIN' ? query.role : null;
  const status = query.status === 'active' ? true : query.status === 'suspended' ? false : null;
  const orderDir = query.sort === 'oldest' ? 'asc' : 'desc';

  const where = {
    ...(role ? { role } : {}),
    ...(status !== null ? { isActive: status } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { username: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: orderDir },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        avatar: true,
        role: true,
        isVerified: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            posts: { where: { status: 'PUBLISHED' } },
            comments: { where: { status: 'VISIBLE' } },
          },
        },
      },
    }),
  ]);

  return {
    users: items.map((u) => ({
      id: u.id,
      name: u.name,
      username: u.username,
      email: u.email,
      avatar: u.avatar,
      role: u.role,
      isVerified: u.isVerified,
      isActive: u.isActive,
      createdAt: u.createdAt,
      publishedPostsCount: u._count.posts,
      commentsCount: u._count.comments,
    })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getAdminUserDetail(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      avatar: true,
      bio: true,
      website: true,
      location: true,
      role: true,
      isVerified: true,
      isActive: true,
      createdAt: true,
      _count: {
        select: {
          posts: true,
          comments: true,
          followers: true,
          following: true,
        },
      },
      posts: {
        where: { status: 'PUBLISHED' },
        orderBy: { publishedAt: 'desc' },
        take: 10,
        select: { id: true, title: true, slug: true, viewsCount: true, publishedAt: true },
      },
    },
  });

  if (!user) throw new ApiError(404, 'User not found.', 'USER_NOT_FOUND');
  return { user };
}

export async function updateAdminUserStatus(adminId, targetUserId, isActive) {
  if (adminId === targetUserId && !isActive) {
    throw new ApiError(400, 'You cannot suspend your own admin account.', 'CANNOT_SELF_SUSPEND');
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, name: true, role: true, isActive: true },
  });
  if (!target) throw new ApiError(404, 'User not found.', 'USER_NOT_FOUND');

  // Protect the final active administrator account
  if (!isActive && target.role === 'ADMIN' && target.isActive) {
    const activeAdmins = await prisma.user.count({ where: { role: 'ADMIN', isActive: true } });
    if (activeAdmins <= 1) {
      throw new ApiError(
        400,
        'Cannot suspend the final active administrator account.',
        'LAST_ADMIN_PROTECTED'
      );
    }
  }

  const updated = await prisma.$transaction(
    async (tx) => {
      const user = await tx.user.update({
        where: { id: targetUserId },
        data: { isActive: Boolean(isActive) },
        select: { id: true, name: true, username: true, email: true, role: true, isActive: true },
      });

      if (!isActive) {
        await tx.session.updateMany({
          where: { userId: targetUserId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      await logAdminAction({
        tx,
        adminId,
        action: isActive ? 'USER_ACTIVATED' : 'USER_SUSPENDED',
        targetType: 'USER',
        targetId: targetUserId,
        description: `${isActive ? 'Activated' : 'Suspended'} user "${target.name}"`,
        metadata: { previousStatus: target.isActive, newStatus: Boolean(isActive) },
      });

      return user;
    },
    { timeout: 15000, maxWait: 10000 }
  );

  return { user: updated };
}

export async function updateAdminUserRole(adminId, targetUserId, role) {
  if (adminId === targetUserId && role !== 'ADMIN') {
    throw new ApiError(
      400,
      'You cannot remove your own administrative access.',
      'CANNOT_SELF_DEMOTE'
    );
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, name: true, role: true, isActive: true },
  });
  if (!target) throw new ApiError(404, 'User not found.', 'USER_NOT_FOUND');

  if (role !== 'ADMIN' && target.role === 'ADMIN' && target.isActive) {
    const activeAdmins = await prisma.user.count({ where: { role: 'ADMIN', isActive: true } });
    if (activeAdmins <= 1) {
      throw new ApiError(
        400,
        'Cannot demote the final active administrator account.',
        'LAST_ADMIN_PROTECTED'
      );
    }
  }

  const updated = await prisma.$transaction(
    async (tx) => {
      const user = await tx.user.update({
        where: { id: targetUserId },
        data: { role },
        select: { id: true, name: true, username: true, email: true, role: true, isActive: true },
      });

      await logAdminAction({
        tx,
        adminId,
        action: 'USER_ROLE_CHANGED',
        targetType: 'USER',
        targetId: targetUserId,
        description: `Changed role of "${target.name}" from ${target.role} to ${role}`,
        metadata: { previousRole: target.role, newRole: role },
      });

      return user;
    },
    { timeout: 15000, maxWait: 10000 }
  );

  return { user: updated };
}

// ---------------------------------------------------------------------------
// Post Moderation
// ---------------------------------------------------------------------------

export async function listAdminPosts(query = {}) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 12, 1), 50);
  const skip = (page - 1) * limit;
  const search = (query.search || '').trim();
  const status = query.status === 'PUBLISHED' || query.status === 'DRAFT' ? query.status : null;
  const orderDir = query.sort === 'oldest' ? 'asc' : 'desc';

  const where = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { author: { name: { contains: search, mode: 'insensitive' } } },
            { author: { username: { contains: search, mode: 'insensitive' } } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: orderDir },
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        isFeatured: true,
        viewsCount: true,
        publishedAt: true,
        createdAt: true,
        author: { select: { id: true, name: true, username: true } },
        categories: {
          select: { category: { select: { id: true, name: true, slug: true } } },
        },
        _count: { select: { likes: true, comments: { where: { status: 'VISIBLE' } } } },
      },
    }),
  ]);

  return {
    posts: items.map((p) => ({
      ...p,
      categories: p.categories.map((pc) => pc.category),
      likesCount: p._count.likes,
      commentsCount: p._count.comments,
    })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function moderatePost(adminId, postId, action) {
  const existing = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true, title: true, status: true, publishedAt: true, coverImagePublicId: true },
  });
  if (!existing) throw new ApiError(404, 'Post not found.', 'POST_NOT_FOUND');

  if (action === 'DELETE') {
    await prisma.$transaction(
      async (tx) => {
        await tx.post.delete({ where: { id: postId } });
        await logAdminAction({
          tx,
          adminId,
          action: 'POST_DELETED',
          targetType: 'POST',
          targetId: postId,
          description: `Deleted post "${existing.title}"`,
        });
      },
      { timeout: 15000, maxWait: 10000 }
    );
    if (existing.coverImagePublicId) {
      await deleteAssetFromCloudinary(existing.coverImagePublicId);
    }
    return { deleted: true, id: postId };
  }

  let data = {};
  let logAction = 'POST_MODERATED';
  if (action === 'PUBLISH') {
    data = { status: 'PUBLISHED', publishedAt: existing.publishedAt || new Date() };
    logAction = 'POST_PUBLISHED';
  } else if (action === 'UNPUBLISH') {
    data = { status: 'DRAFT', publishedAt: null };
    logAction = 'POST_UNPUBLISHED';
  } else if (action === 'FEATURE') {
    data = { isFeatured: true };
    logAction = 'POST_FEATURED';
  } else if (action === 'UNFEATURE') {
    data = { isFeatured: false };
    logAction = 'POST_UNFEATURED';
  }

  const post = await prisma.$transaction(
    async (tx) => {
      const updated = await tx.post.update({
        where: { id: postId },
        data,
        select: { id: true, title: true, slug: true, status: true, isFeatured: true, publishedAt: true },
      });
      await logAdminAction({
        tx,
        adminId,
        action: logAction,
        targetType: 'POST',
        targetId: postId,
        description: `${logAction.replace('_', ' ')}: "${existing.title}"`,
      });
      return updated;
    },
    { timeout: 15000, maxWait: 10000 }
  );

  return { post };
}

// ---------------------------------------------------------------------------
// Comment Moderation
// ---------------------------------------------------------------------------

export async function listAdminComments(query = {}) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 15, 1), 50);
  const skip = (page - 1) * limit;
  const search = (query.search || '').trim();
  const status = ['VISIBLE', 'HIDDEN', 'DELETED'].includes(query.status) ? query.status : null;
  const orderDir = query.sort === 'oldest' ? 'asc' : 'desc';

  const where = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { content: { contains: search, mode: 'insensitive' } },
            { author: { username: { contains: search, mode: 'insensitive' } } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.comment.count({ where }),
    prisma.comment.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: orderDir },
      select: {
        id: true,
        content: true,
        status: true,
        parentId: true,
        isEdited: true,
        createdAt: true,
        author: { select: { id: true, name: true, username: true, avatar: true } },
        post: { select: { id: true, title: true, slug: true } },
      },
    }),
  ]);

  return {
    comments: items,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function moderateComment(adminId, commentId, action) {
  const existing = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!existing) throw new ApiError(404, 'Comment not found.', 'COMMENT_NOT_FOUND');

  const statusMap = {
    HIDE: 'HIDDEN',
    RESTORE: 'VISIBLE',
    DELETE: 'DELETED',
  };
  const nextStatus = statusMap[action];

  const comment = await prisma.$transaction(
    async (tx) => {
      const updated = await tx.comment.update({
        where: { id: commentId },
        data: {
          status: nextStatus,
          ...(action === 'DELETE' ? { content: '[deleted]' } : {}),
        },
        select: { id: true, status: true, content: true },
      });

      await logAdminAction({
        tx,
        adminId,
        action: `COMMENT_${action}`,
        targetType: 'COMMENT',
        targetId: commentId,
        description: `Moderated comment (${action})`,
      });

      return updated;
    },
    { timeout: 15000, maxWait: 10000 }
  );

  return { comment };
}

// ---------------------------------------------------------------------------
// Category Management
// ---------------------------------------------------------------------------

export async function listAdminCategories(query = {}) {
  const search = (query.search || '').trim();
  const categories = await prisma.category.findMany({
    where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      createdAt: true,
      _count: { select: { posts: true } },
    },
  });

  return {
    categories: categories.map((c) => ({
      ...c,
      postsCount: c._count.posts,
    })),
  };
}

export async function createAdminCategory(adminId, payload) {
  const slug = (payload.slug || slugifyTitle(payload.name)).toLowerCase();
  const dup = await prisma.category.findFirst({
    where: { OR: [{ name: { equals: payload.name, mode: 'insensitive' } }, { slug }] },
  });
  if (dup) throw new ApiError(409, 'A category with this name or slug already exists.', 'DUPLICATE_CATEGORY');

  const category = await prisma.$transaction(
    async (tx) => {
      const created = await tx.category.create({
        data: {
          name: payload.name.trim(),
          slug,
          description: payload.description ? payload.description.trim() : null,
        },
      });
      await logAdminAction({
        tx,
        adminId,
        action: 'CATEGORY_CREATED',
        targetType: 'CATEGORY',
        targetId: created.id,
        description: `Created category "${created.name}"`,
      });
      return created;
    },
    { timeout: 15000, maxWait: 10000 }
  );

  return { category };
}

export async function updateAdminCategory(adminId, categoryId, payload) {
  const existing = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!existing) throw new ApiError(404, 'Category not found.', 'CATEGORY_NOT_FOUND');

  const slug = payload.slug ? payload.slug.toLowerCase() : existing.slug;
  const dup = await prisma.category.findFirst({
    where: {
      id: { not: categoryId },
      OR: [{ name: { equals: payload.name, mode: 'insensitive' } }, { slug }],
    },
  });
  if (dup) throw new ApiError(409, 'Another category already uses this name or slug.', 'DUPLICATE_CATEGORY');

  const category = await prisma.$transaction(
    async (tx) => {
      const updated = await tx.category.update({
        where: { id: categoryId },
        data: {
          name: payload.name.trim(),
          slug,
          description:
            payload.description !== undefined
              ? payload.description?.trim() || null
              : existing.description,
        },
      });
      await logAdminAction({
        tx,
        adminId,
        action: 'CATEGORY_UPDATED',
        targetType: 'CATEGORY',
        targetId: categoryId,
        description: `Updated category "${updated.name}"`,
      });
      return updated;
    },
    { timeout: 15000, maxWait: 10000 }
  );

  return { category };
}

export async function deleteAdminCategory(adminId, categoryId) {
  const existing = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!existing) throw new ApiError(404, 'Category not found.', 'CATEGORY_NOT_FOUND');

  await prisma.$transaction(
    async (tx) => {
      await tx.postCategory.deleteMany({ where: { categoryId } });
      await tx.category.delete({ where: { id: categoryId } });
      await logAdminAction({
        tx,
        adminId,
        action: 'CATEGORY_DELETED',
        targetType: 'CATEGORY',
        targetId: categoryId,
        description: `Deleted category "${existing.name}"`,
      });
    },
    { timeout: 15000, maxWait: 10000 }
  );
}

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export async function submitReport(reporterId, payload) {
  const { targetType, targetId, reason, description } = payload;

  if (targetType === 'POST') {
    const post = await prisma.post.findUnique({ where: { id: targetId }, select: { authorId: true } });
    if (!post) throw new ApiError(404, 'Post not found.', 'POST_NOT_FOUND');
    if (post.authorId === reporterId) {
      throw new ApiError(400, 'You cannot report your own post.', 'SELF_REPORT_NOT_ALLOWED');
    }
  } else {
    const comment = await prisma.comment.findUnique({
      where: { id: targetId },
      select: { authorId: true },
    });
    if (!comment) throw new ApiError(404, 'Comment not found.', 'COMMENT_NOT_FOUND');
    if (comment.authorId === reporterId) {
      throw new ApiError(400, 'You cannot report your own comment.', 'SELF_REPORT_NOT_ALLOWED');
    }
  }

  const dup = await prisma.report.findFirst({
    where: {
      reporterId,
      targetType,
      targetId,
      status: { in: ['PENDING', 'UNDER_REVIEW'] },
    },
  });
  if (dup) {
    throw new ApiError(409, 'You already have an active report for this item.', 'DUPLICATE_REPORT');
  }

  const report = await prisma.report.create({
    data: {
      reporterId,
      targetType,
      targetId,
      reason,
      description: description ? description.trim() : null,
    },
  });

  return { report: { id: report.id, status: report.status, createdAt: report.createdAt } };
}

export async function listAdminReports(query = {}) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 15, 1), 50);
  const skip = (page - 1) * limit;
  const status = ['PENDING', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'].includes(query.status)
    ? query.status
    : null;

  const where = status ? { status } : undefined;
  const [total, items] = await Promise.all([
    prisma.report.count({ where }),
    prisma.report.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        reporter: { select: { id: true, name: true, username: true } },
        reviewer: { select: { id: true, name: true, username: true } },
      },
    }),
  ]);

  return {
    reports: items,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function reviewAdminReport(adminId, reportId, payload) {
  const existing = await prisma.report.findUnique({ where: { id: reportId } });
  if (!existing) throw new ApiError(404, 'Report not found.', 'REPORT_NOT_FOUND');

  const report = await prisma.$transaction(
    async (tx) => {
      const updated = await tx.report.update({
        where: { id: reportId },
        data: {
          status: payload.status,
          moderationNotes: payload.moderationNotes ?? existing.moderationNotes,
          reviewedBy: adminId,
          reviewedAt: new Date(),
        },
        include: {
          reporter: { select: { id: true, name: true, username: true } },
          reviewer: { select: { id: true, name: true, username: true } },
        },
      });
      await logAdminAction({
        tx,
        adminId,
        action: `REPORT_${payload.status}`,
        targetType: 'REPORT',
        targetId: reportId,
        description: `Marked report as ${payload.status}`,
      });
      return updated;
    },
    { timeout: 15000, maxWait: 10000 }
  );

  return { report };
}

// ---------------------------------------------------------------------------
// Analytics, Audit Logs & Settings
// ---------------------------------------------------------------------------

export async function getAdminAnalytics(range = '30d') {
  const normalizedRange = ['7d', '30d', '90d', '12m', 'all'].includes(range) ? range : '30d';
  const now = new Date();
  const startDate =
    normalizedRange === '7d'
      ? new Date(now.getTime() - 7 * 86400000)
      : normalizedRange === '30d'
        ? new Date(now.getTime() - 30 * 86400000)
        : normalizedRange === '90d'
          ? new Date(now.getTime() - 90 * 86400000)
          : normalizedRange === '12m'
            ? new Date(now.getTime() - 365 * 86400000)
            : null;
  const dateFilter = startDate ? { gte: startDate } : undefined;

  const [usersCount, postsCount, commentsCount, likesCount] = await Promise.all([
    prisma.user.count({ where: dateFilter ? { createdAt: dateFilter } : undefined }),
    prisma.post.count({ where: { status: 'PUBLISHED', ...(dateFilter ? { publishedAt: dateFilter } : {}) } }),
    prisma.comment.count({ where: { status: 'VISIBLE', ...(dateFilter ? { createdAt: dateFilter } : {}) } }),
    prisma.like.count({ where: dateFilter ? { createdAt: dateFilter } : undefined }),
  ]);

  const [topCategories, topPosts] = await Promise.all([
    prisma.category.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        _count: { select: { posts: { where: { post: { status: 'PUBLISHED' } } } } },
      },
      orderBy: { posts: { _count: 'desc' } },
      take: 6,
    }),
    prisma.post.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { viewsCount: 'desc' },
      take: 6,
      select: {
        id: true,
        title: true,
        slug: true,
        viewsCount: true,
        _count: { select: { likes: true, comments: { where: { status: 'VISIBLE' } }, bookmarks: true } },
      },
    }),
  ]);

  return {
    range: normalizedRange,
    totals: {
      newUsers: usersCount,
      publishedPosts: postsCount,
      comments: commentsCount,
      likes: likesCount,
    },
    topCategories: topCategories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      postsCount: c._count.posts,
    })),
    topPosts: topPosts.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      viewsCount: p.viewsCount ?? 0,
      likesCount: p._count.likes,
      commentsCount: p._count.comments,
      bookmarksCount: p._count.bookmarks,
    })),
  };
}

export async function listAuditLogs(query = {}) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 50);
  const skip = (page - 1) * limit;

  const [total, logs] = await Promise.all([
    prisma.adminAuditLog.count(),
    prisma.adminAuditLog.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { admin: { select: { id: true, name: true, username: true } } },
    }),
  ]);

  return {
    logs,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getPlatformSettings() {
  const existing = await prisma.platformSetting.findUnique({ where: { id: 'default' } });
  if (existing) return { settings: existing };
  const created = await prisma.platformSetting.create({ data: { id: 'default' } });
  return { settings: created };
}

export async function updatePlatformSettings(adminId, payload) {
  const allowed = {};
  if (typeof payload.platformName === 'string') allowed.platformName = payload.platformName.trim();
  if (typeof payload.platformDescription === 'string')
    allowed.platformDescription = payload.platformDescription.trim();
  if (typeof payload.allowRegistration === 'boolean')
    allowed.allowRegistration = payload.allowRegistration;
  if (typeof payload.requirePostReview === 'boolean')
    allowed.requirePostReview = payload.requirePostReview;
  if (payload.defaultPostStatus === 'DRAFT' || payload.defaultPostStatus === 'PUBLISHED')
    allowed.defaultPostStatus = payload.defaultPostStatus;
  if (typeof payload.maintenanceMode === 'boolean')
    allowed.maintenanceMode = payload.maintenanceMode;
  if (typeof payload.commentsEnabled === 'boolean')
    allowed.commentsEnabled = payload.commentsEnabled;

  const settings = await prisma.$transaction(
    async (tx) => {
      const updated = await tx.platformSetting.upsert({
        where: { id: 'default' },
        create: { id: 'default', ...allowed },
        update: allowed,
      });
      await logAdminAction({
        tx,
        adminId,
        action: 'SETTINGS_UPDATED',
        targetType: 'SETTINGS',
        targetId: 'default',
        description: 'Updated platform settings',
        metadata: allowed,
      });
      return updated;
    },
    { timeout: 15000, maxWait: 10000 }
  );

  return { settings };
}
