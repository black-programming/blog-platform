import { prisma } from '../config/database.js';
import { ApiError } from '../utils/ApiError.js';

const VIEW_DEDUPE_WINDOW_MS = 30 * 60 * 1000; // 30 minutes
const recentViews = new Map();

function cleanupViewCache() {
  const now = Date.now();
  for (const [key, expiresAt] of recentViews.entries()) {
    if (expiresAt <= now) recentViews.delete(key);
  }
}

const discoveryInclude = {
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

function formatSummary(post) {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt || '',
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

/**
 * GET /api/v1/posts/featured
 * Returns ADMIN-curated featured published posts; falls back to latest published if none flagged.
 */
export async function getFeaturedPosts(limit = 3) {
  const safeLimit = Math.min(Math.max(Number(limit) || 3, 1), 10);
  let items = await prisma.post.findMany({
    where: { status: 'PUBLISHED', isFeatured: true },
    orderBy: { publishedAt: 'desc' },
    take: safeLimit,
    include: discoveryInclude,
  });

  if (items.length === 0) {
    items = await prisma.post.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { publishedAt: 'desc' },
      take: safeLimit,
      include: discoveryInclude,
    });
  }

  return { posts: items.map(formatSummary) };
}

/**
 * GET /api/v1/posts/trending
 * Simple transparent engagement score over recent 30-day published posts:
 *   score = viewsCount + (likes * 3) + (comments * 4) + (bookmarks * 2)
 */
export async function getTrendingPosts(limit = 4) {
  const safeLimit = Math.min(Math.max(Number(limit) || 4, 1), 12);
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  let candidates = await prisma.post.findMany({
    where: {
      status: 'PUBLISHED',
      publishedAt: { gte: since },
    },
    orderBy: { publishedAt: 'desc' },
    take: 40,
    include: discoveryInclude,
  });

  if (candidates.length < safeLimit) {
    candidates = await prisma.post.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { publishedAt: 'desc' },
      take: 40,
      include: discoveryInclude,
    });
  }

  const scored = candidates
    .map((post) => {
      const score =
        (post.viewsCount || 0) +
        (post._count?.likes || 0) * 3 +
        (post._count?.comments || 0) * 4 +
        (post._count?.bookmarks || 0) * 2;
      return { post, score };
    })
    .sort((a, b) => b.score - a.score || new Date(b.post.publishedAt) - new Date(a.post.publishedAt))
    .slice(0, safeLimit)
    .map((entry) => formatSummary(entry.post));

  return { posts: scored };
}

/**
 * GET /api/v1/posts/popular
 */
export async function getPopularPosts(limit = 6) {
  const safeLimit = Math.min(Math.max(Number(limit) || 6, 1), 20);
  const items = await prisma.post.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: [{ likes: { _count: 'desc' } }, { viewsCount: 'desc' }, { publishedAt: 'desc' }],
    take: safeLimit,
    include: discoveryInclude,
  });
  return { posts: items.map(formatSummary) };
}

/**
 * GET /api/v1/posts/search
 * Case-insensitive search across title, excerpt, content, author, category, and tags.
 */
export async function searchPublishedPosts(query = {}) {
  const q = String(query.q || query.search || '').trim();
  const suggest = query.suggest === 'true';
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || (suggest ? 5 : 10), 1), 50);
  const skip = (page - 1) * limit;

  if (!q) {
    return {
      query: '',
      posts: [],
      meta: { page, limit, total: 0, totalPages: 1 },
    };
  }

  const where = {
    status: 'PUBLISHED',
    OR: [
      { title: { contains: q, mode: 'insensitive' } },
      { excerpt: { contains: q, mode: 'insensitive' } },
      { content: { contains: q, mode: 'insensitive' } },
      { author: { username: { contains: q, mode: 'insensitive' } } },
      { author: { name: { contains: q, mode: 'insensitive' } } },
      { categories: { some: { category: { name: { contains: q, mode: 'insensitive' } } } } },
      { tags: { some: { tag: { name: { contains: q, mode: 'insensitive' } } } } },
    ],
  };

  if (suggest) {
    const items = await prisma.post.findMany({
      where,
      take: limit,
      orderBy: { publishedAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        readingTime: true,
        author: { select: { name: true, username: true } },
      },
    });
    return { query: q, suggestions: items };
  }

  const [total, items] = await Promise.all([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      skip,
      take: limit,
      orderBy: { publishedAt: 'desc' },
      include: discoveryInclude,
    }),
  ]);

  return {
    query: q,
    posts: items.map(formatSummary),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

/**
 * POST /api/v1/posts/:slug/view
 * Deduplicated lightweight view counter (30 min window per viewer+slug).
 */
export async function recordPostView(slug, viewerKey = 'anon') {
  const post = await prisma.post.findUnique({
    where: { slug },
    select: { id: true, status: true, viewsCount: true },
  });

  if (!post || post.status !== 'PUBLISHED') {
    throw new ApiError(404, 'Post not found.', 'POST_NOT_FOUND');
  }

  cleanupViewCache();
  const dedupeKey = `${viewerKey}:${slug}`;
  if (recentViews.has(dedupeKey)) {
    return { viewsCount: post.viewsCount, counted: false };
  }

  recentViews.set(dedupeKey, Date.now() + VIEW_DEDUPE_WINDOW_MS);
  const updated = await prisma.post.update({
    where: { id: post.id },
    data: { viewsCount: { increment: 1 } },
    select: { viewsCount: true },
  });

  return { viewsCount: updated.viewsCount, counted: true };
}

/**
 * PATCH /api/v1/posts/:id/featured (ADMIN only)
 */
export async function setPostFeatured(postId, isFeatured) {
  const existing = await prisma.post.findUnique({ where: { id: postId }, select: { id: true } });
  if (!existing) {
    throw new ApiError(404, 'Post not found.', 'POST_NOT_FOUND');
  }

  const updated = await prisma.post.update({
    where: { id: postId },
    data: { isFeatured: Boolean(isFeatured) },
    include: discoveryInclude,
  });

  return formatSummary(updated);
}
