import { prisma } from '../config/database.js';

function getRangeStartDate(range = '30d') {
  const now = new Date();
  switch (range) {
    case '7d':
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case '90d':
      return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    case 'all':
      return null;
    case '30d':
    default:
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }
}

function toDayKey(date) {
  return new Date(date).toISOString().slice(0, 10);
}

function buildDateBuckets(startDate, range = '30d') {
  if (!startDate) return null;
  const days = range === '7d' ? 7 : range === '90d' ? 90 : 30;
  const buckets = new Map();
  const now = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    buckets.set(toDayKey(d), { date: toDayKey(d), likes: 0, comments: 0 });
  }
  return buckets;
}

/**
 * GET /api/v1/dashboard/overview
 */
export async function getDashboardOverview(userId) {
  // Run in small batches to avoid saturating pooled cloud PostgreSQL connections
  const [publishedPosts, draftPosts, viewsAgg, likesReceived] = await Promise.all([
    prisma.post.count({ where: { authorId: userId, status: 'PUBLISHED' } }),
    prisma.post.count({ where: { authorId: userId, status: 'DRAFT' } }),
    prisma.post.aggregate({
      where: { authorId: userId },
      _sum: { viewsCount: true },
    }),
    prisma.like.count({ where: { post: { authorId: userId } } }),
  ]);

  const [
    commentsReceived,
    bookmarksReceived,
    followersCount,
    followingCount,
    savedBookmarksCount,
  ] = await Promise.all([
    prisma.comment.count({ where: { post: { authorId: userId }, status: 'VISIBLE' } }),
    prisma.bookmark.count({ where: { post: { authorId: userId } } }),
    prisma.follow.count({ where: { followingId: userId } }),
    prisma.follow.count({ where: { followerId: userId } }),
    prisma.bookmark.count({ where: { userId } }),
  ]);

  const [recentPosts, recentComments, recentNotifications, recentFollowers] = await Promise.all([
    prisma.post.findMany({
      where: { authorId: userId },
      orderBy: { updatedAt: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        viewsCount: true,
        readingTime: true,
        publishedAt: true,
        updatedAt: true,
        coverImage: true,
        _count: {
          select: {
            likes: true,
            comments: { where: { status: 'VISIBLE' } },
          },
        },
      },
    }),
    prisma.comment.findMany({
      where: { post: { authorId: userId }, status: 'VISIBLE' },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        content: true,
        createdAt: true,
        author: { select: { id: true, name: true, username: true, avatar: true } },
        post: { select: { id: true, title: true, slug: true } },
      },
    }),
    prisma.notification.findMany({
      where: { recipientId: userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        type: true,
        message: true,
        isRead: true,
        createdAt: true,
        actor: { select: { id: true, name: true, username: true, avatar: true } },
        post: { select: { id: true, slug: true, title: true, status: true } },
      },
    }),
    prisma.follow.findMany({
      where: { followingId: userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        createdAt: true,
        follower: {
          select: { id: true, name: true, username: true, avatar: true, isVerified: true },
        },
      },
    }),
  ]);

  const totalViews = viewsAgg._sum.viewsCount ?? 0;

  return {
    stats: {
      publishedPosts,
      draftPosts,
      totalPosts: publishedPosts + draftPosts,
      totalViews,
      totalLikes: likesReceived,
      totalComments: commentsReceived,
      totalBookmarksReceived: bookmarksReceived,
      followersCount,
      followingCount,
      savedBookmarksCount,
    },
    recentPosts: recentPosts.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      status: p.status,
      viewsCount: p.viewsCount ?? 0,
      readingTime: p.readingTime || 1,
      publishedAt: p.publishedAt,
      updatedAt: p.updatedAt,
      coverImage: p.coverImage || '',
      likesCount: p._count.likes,
      commentsCount: p._count.comments,
    })),
    recentComments,
    recentNotifications,
    recentFollowers: recentFollowers.map((r) => ({
      ...r.follower,
      followedAt: r.createdAt,
    })),
  };
}

/**
 * GET /api/v1/dashboard/recent-activity
 */
export async function getRecentActivity(userId, query = {}) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 15, 1), 50);

  const [posts, likes, comments, followers] = await Promise.all([
    prisma.post.findMany({
      where: { authorId: userId },
      orderBy: { updatedAt: 'desc' },
      take: 20,
      select: { id: true, title: true, slug: true, status: true, updatedAt: true },
    }),
    prisma.like.findMany({
      where: { post: { authorId: userId } },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: {
        id: true,
        createdAt: true,
        user: { select: { name: true, username: true, avatar: true } },
        post: { select: { title: true, slug: true } },
      },
    }),
    prisma.comment.findMany({
      where: { post: { authorId: userId }, status: 'VISIBLE' },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: {
        id: true,
        createdAt: true,
        author: { select: { name: true, username: true, avatar: true } },
        post: { select: { title: true, slug: true } },
      },
    }),
    prisma.follow.findMany({
      where: { followingId: userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: {
        id: true,
        createdAt: true,
        follower: { select: { name: true, username: true, avatar: true } },
      },
    }),
  ]);

  const merged = [
    ...posts.map((p) => ({
      id: `post-${p.id}`,
      type: p.status === 'PUBLISHED' ? 'POST_PUBLISHED' : 'POST_DRAFT',
      message:
        p.status === 'PUBLISHED'
          ? `Published "${p.title}"`
          : `Saved draft "${p.title}"`,
      href: p.status === 'PUBLISHED' ? `/blog/${p.slug}` : `/dashboard/edit-post/${p.id}`,
      createdAt: p.updatedAt,
    })),
    ...likes.map((l) => ({
      id: `like-${l.id}`,
      type: 'LIKE',
      message: `${l.user.name} liked "${l.post.title}"`,
      href: `/blog/${l.post.slug}`,
      actor: l.user,
      createdAt: l.createdAt,
    })),
    ...comments.map((c) => ({
      id: `comment-${c.id}`,
      type: 'COMMENT',
      message: `${c.author.name} commented on "${c.post.title}"`,
      href: `/blog/${c.post.slug}#comments-heading`,
      actor: c.author,
      createdAt: c.createdAt,
    })),
    ...followers.map((f) => ({
      id: `follow-${f.id}`,
      type: 'FOLLOW',
      message: `${f.follower.name} started following you`,
      href: `/author/${f.follower.username}`,
      actor: f.follower,
      createdAt: f.createdAt,
    })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const total = merged.length;
  const start = (page - 1) * limit;
  const items = merged.slice(start, start + limit);

  return {
    activities: items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

/**
 * GET /api/v1/dashboard/engagement
 */
export async function getEngagementSummary(userId) {
  const [publishedPosts, viewsAgg, likesCount, commentsCount, bookmarksCount] = await Promise.all([
    prisma.post.count({ where: { authorId: userId, status: 'PUBLISHED' } }),
    prisma.post.aggregate({ where: { authorId: userId }, _sum: { viewsCount: true } }),
    prisma.like.count({ where: { post: { authorId: userId } } }),
    prisma.comment.count({ where: { post: { authorId: userId }, status: 'VISIBLE' } }),
    prisma.bookmark.count({ where: { post: { authorId: userId } } }),
  ]);

  const totalViews = viewsAgg._sum.viewsCount ?? 0;
  const totalInteractions = likesCount + commentsCount + bookmarksCount;
  const engagementRate =
    totalViews > 0 ? Number(((totalInteractions / totalViews) * 100).toFixed(2)) : null;

  return {
    publishedPosts,
    totalViews,
    totalLikes: likesCount,
    totalComments: commentsCount,
    totalBookmarks: bookmarksCount,
    totalInteractions,
    engagementRate,
    avgViewsPerPost: publishedPosts > 0 ? Math.round(totalViews / publishedPosts) : 0,
  };
}

/**
 * GET /api/v1/dashboard/top-posts
 */
export async function getTopPosts(userId, limit = 5) {
  const safeLimit = Math.min(Math.max(Number(limit) || 5, 1), 20);
  const posts = await prisma.post.findMany({
    where: { authorId: userId, status: 'PUBLISHED' },
    select: {
      id: true,
      title: true,
      slug: true,
      viewsCount: true,
      publishedAt: true,
      readingTime: true,
      _count: {
        select: {
          likes: true,
          comments: { where: { status: 'VISIBLE' } },
          bookmarks: true,
        },
      },
    },
  });

  const ranked = posts
    .map((p) => {
      const score =
        (p.viewsCount || 0) +
        p._count.likes * 3 +
        p._count.comments * 4 +
        p._count.bookmarks * 2;
      return {
        id: p.id,
        title: p.title,
        slug: p.slug,
        viewsCount: p.viewsCount ?? 0,
        likesCount: p._count.likes,
        commentsCount: p._count.comments,
        bookmarksCount: p._count.bookmarks,
        readingTime: p.readingTime || 1,
        publishedAt: p.publishedAt,
        score,
      };
    })
    .sort((a, b) => b.score - a.score || b.viewsCount - a.viewsCount)
    .slice(0, safeLimit);

  return { posts: ranked };
}

/**
 * GET /api/v1/dashboard/analytics?range=7d|30d|90d|all
 * Note: BlogSphere stores aggregate viewsCount on Post (no per-day historical view table),
 * so time-series charts show real Likes & Comments by day, while Views are reported accurately
 * as total/per-post aggregates without fabricating historical view points.
 */
export async function getDashboardAnalytics(userId, range = '30d') {
  const normalizedRange = ['7d', '30d', '90d', 'all'].includes(range) ? range : '30d';
  const startDate = getRangeStartDate(normalizedRange);
  const dateFilter = startDate ? { gte: startDate } : undefined;

  const [engagement, topPostsResult, likesInRange, commentsInRange] = await Promise.all([
    getEngagementSummary(userId),
    getTopPosts(userId, 6),
    prisma.like.findMany({
      where: {
        post: { authorId: userId },
        ...(dateFilter ? { createdAt: dateFilter } : {}),
      },
      select: { createdAt: true },
    }),
    prisma.comment.findMany({
      where: {
        post: { authorId: userId },
        status: 'VISIBLE',
        ...(dateFilter ? { createdAt: dateFilter } : {}),
      },
      select: { createdAt: true },
    }),
  ]);

  let timeline = [];
  const buckets = buildDateBuckets(startDate, normalizedRange);

  if (buckets) {
    likesInRange.forEach((row) => {
      const key = toDayKey(row.createdAt);
      if (buckets.has(key)) buckets.get(key).likes += 1;
    });
    commentsInRange.forEach((row) => {
      const key = toDayKey(row.createdAt);
      if (buckets.has(key)) buckets.get(key).comments += 1;
    });
    timeline = Array.from(buckets.values());
  } else {
    // Group "all time" by YYYY-MM
    const monthMap = new Map();
    const touch = (d) => {
      const key = new Date(d).toISOString().slice(0, 7);
      if (!monthMap.has(key)) monthMap.set(key, { date: key, likes: 0, comments: 0 });
      return monthMap.get(key);
    };
    likesInRange.forEach((r) => {
      touch(r.createdAt).likes += 1;
    });
    commentsInRange.forEach((r) => {
      touch(r.createdAt).comments += 1;
    });
    timeline = Array.from(monthMap.values()).sort((a, b) => a.date.localeCompare(b.date));
  }

  return {
    range: normalizedRange,
    engagement,
    rangeTotals: {
      likes: likesInRange.length,
      comments: commentsInRange.length,
    },
    timeline,
    topPosts: topPostsResult.posts,
    hasHistoricalViews: false,
  };
}
