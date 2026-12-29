import { createNotification } from './notificationService.js';
import { prisma } from '../config/database.js';
import { ApiError } from '../utils/ApiError.js';

const publicUserSelect = {
  id: true,
  name: true,
  username: true,
  avatar: true,
  bio: true,
  isVerified: true,
};

async function assertPublishedPost(postId) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true, title: true, authorId: true, status: true },
  });
  if (!post || post.status !== 'PUBLISHED') {
    throw new ApiError(404, 'Published post not found.', 'POST_NOT_FOUND');
  }
  return post;
}

// ---------------------------------------------------------------------------
// Likes
// ---------------------------------------------------------------------------

export async function likePost(postId, user) {
  const post = await assertPublishedPost(postId);

  let createdNew = false;
  const likesCount = await prisma.$transaction(async (tx) => {
    const existing = await tx.like.findUnique({
      where: { userId_postId: { userId: user.id, postId } },
    });

    if (!existing) {
      await tx.like.create({ data: { userId: user.id, postId } });
      createdNew = true;
    }

    return tx.like.count({ where: { postId } });
  }, { timeout: 15000, maxWait: 10000 });

  if (createdNew) {
    await createNotification({
      recipientId: post.authorId,
      actorId: user.id,
      type: 'LIKE',
      message: `${user.name} liked your post "${post.title.slice(0, 80)}"`,
      postId: post.id,
      dedupe: true,
    });
  }

  return { liked: true, likesCount };
}

export async function unlikePost(postId, userId) {
  await assertPublishedPost(postId);
  await prisma.like.deleteMany({ where: { userId, postId } });
  const likesCount = await prisma.like.count({ where: { postId } });
  return { liked: false, likesCount };
}

export async function getPostLikes(postId) {
  await assertPublishedPost(postId);
  const likesCount = await prisma.like.count({ where: { postId } });
  return { postId, likesCount };
}

export async function getLikeStatus(postId, userId = null) {
  await assertPublishedPost(postId);
  const [likesCount, existing] = await Promise.all([
    prisma.like.count({ where: { postId } }),
    userId
      ? prisma.like.findUnique({ where: { userId_postId: { userId, postId } }, select: { id: true } })
      : null,
  ]);
  return { liked: Boolean(existing), likesCount };
}

// ---------------------------------------------------------------------------
// Bookmarks
// ---------------------------------------------------------------------------

export async function bookmarkPost(postId, userId) {
  await assertPublishedPost(postId);

  const existing = await prisma.bookmark.findUnique({
    where: { userId_postId: { userId, postId } },
  });
  if (!existing) {
    await prisma.bookmark.create({ data: { userId, postId } });
  }

  const bookmarksCount = await prisma.bookmark.count({ where: { postId } });
  return { bookmarked: true, bookmarksCount };
}

export async function unbookmarkPost(postId, userId) {
  await assertPublishedPost(postId);
  await prisma.bookmark.deleteMany({ where: { userId, postId } });
  const bookmarksCount = await prisma.bookmark.count({ where: { postId } });
  return { bookmarked: false, bookmarksCount };
}

export async function getBookmarkStatus(postId, userId = null) {
  await assertPublishedPost(postId);
  const [bookmarksCount, existing] = await Promise.all([
    prisma.bookmark.count({ where: { postId } }),
    userId
      ? prisma.bookmark.findUnique({
          where: { userId_postId: { userId, postId } },
          select: { id: true },
        })
      : null,
  ]);
  return { bookmarked: Boolean(existing), bookmarksCount };
}

export async function getMyBookmarks(userId, query = {}) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 9, 1), 50);
  const skip = (page - 1) * limit;
  const search = (query.search || '').trim();
  const orderDir = query.sort === 'oldest' ? 'asc' : 'desc';

  const where = {
    userId,
    post: {
      status: 'PUBLISHED',
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { excerpt: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
  };

  const [total, items] = await Promise.all([
    prisma.bookmark.count({ where }),
    prisma.bookmark.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: orderDir },
      include: {
        post: {
          include: {
            author: { select: publicUserSelect },
            categories: {
              include: { category: { select: { id: true, name: true, slug: true } } },
            },
            tags: {
              include: { tag: { select: { id: true, name: true, slug: true } } },
            },
            _count: { select: { likes: true, comments: true, bookmarks: true } },
          },
        },
      },
    }),
  ]);

  return {
    bookmarks: items.map((b) => ({
      bookmarkId: b.id,
      bookmarkedAt: b.createdAt,
      post: {
        id: b.post.id,
        title: b.post.title,
        slug: b.post.slug,
        excerpt: b.post.excerpt || '',
        coverImage: b.post.coverImage || '',
        readingTime: b.post.readingTime || 1,
        publishedAt: b.post.publishedAt,
        viewsCount: b.post.viewsCount ?? 0,
        author: b.post.author,
        categories: b.post.categories.map((pc) => pc.category),
        tags: b.post.tags.map((pt) => pt.tag),
        counts: {
          likes: b.post._count.likes,
          comments: b.post._count.comments,
          bookmarks: b.post._count.bookmarks,
        },
      },
    })),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

// ---------------------------------------------------------------------------
// Following
// ---------------------------------------------------------------------------

export async function followUser(targetUserId, currentUser) {
  if (targetUserId === currentUser.id) {
    throw new ApiError(400, 'You cannot follow yourself.', 'SELF_FOLLOW_NOT_ALLOWED');
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, isActive: true, name: true },
  });

  if (!target || !target.isActive) {
    throw new ApiError(404, 'User not found.', 'USER_NOT_FOUND');
  }

  let createdFollow = false;
  const followersCount = await prisma.$transaction(async (tx) => {
    const existing = await tx.follow.findUnique({
      where: {
        followerId_followingId: { followerId: currentUser.id, followingId: targetUserId },
      },
    });

    if (!existing) {
      await tx.follow.create({
        data: { followerId: currentUser.id, followingId: targetUserId },
      });
      createdFollow = true;
    }

    return tx.follow.count({ where: { followingId: targetUserId } });
  }, { timeout: 15000, maxWait: 10000 });

  if (createdFollow) {
    await createNotification({
      recipientId: targetUserId,
      actorId: currentUser.id,
      type: 'FOLLOW',
      message: `${currentUser.name} started following you`,
      dedupe: true,
    });
  }

  return { following: true, followersCount };
}

export async function unfollowUser(targetUserId, currentUserId) {
  await prisma.follow.deleteMany({
    where: { followerId: currentUserId, followingId: targetUserId },
  });
  const followersCount = await prisma.follow.count({ where: { followingId: targetUserId } });
  return { following: false, followersCount };
}

export async function getFollowStatus(targetUserId, currentUserId = null) {
  const [followersCount, followingCount, existing] = await Promise.all([
    prisma.follow.count({ where: { followingId: targetUserId } }),
    prisma.follow.count({ where: { followerId: targetUserId } }),
    currentUserId && currentUserId !== targetUserId
      ? prisma.follow.findUnique({
          where: {
            followerId_followingId: { followerId: currentUserId, followingId: targetUserId },
          },
          select: { id: true },
        })
      : null,
  ]);
  return { following: Boolean(existing), followersCount, followingCount };
}

export async function getFollowersList(targetUserId, query = {}) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 50);
  const skip = (page - 1) * limit;

  const [total, rows] = await Promise.all([
    prisma.follow.count({ where: { followingId: targetUserId } }),
    prisma.follow.findMany({
      where: { followingId: targetUserId },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        follower: {
          select: {
            ...publicUserSelect,
            _count: { select: { posts: { where: { status: 'PUBLISHED' } } } },
          },
        },
      },
    }),
  ]);

  return {
    users: rows.map((r) => ({
      ...r.follower,
      postsCount: r.follower._count.posts,
      followedAt: r.createdAt,
    })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getFollowingList(targetUserId, query = {}) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 50);
  const skip = (page - 1) * limit;

  const [total, rows] = await Promise.all([
    prisma.follow.count({ where: { followerId: targetUserId } }),
    prisma.follow.findMany({
      where: { followerId: targetUserId },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        following: {
          select: {
            ...publicUserSelect,
            _count: { select: { posts: { where: { status: 'PUBLISHED' } } } },
          },
        },
      },
    }),
  ]);

  return {
    users: rows.map((r) => ({
      ...r.following,
      postsCount: r.following._count.posts,
      followedAt: r.createdAt,
    })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

// ---------------------------------------------------------------------------
// Following Feed
// ---------------------------------------------------------------------------

export async function getFollowingFeed(currentUserId, query = {}) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 9, 1), 50);
  const skip = (page - 1) * limit;

  const follows = await prisma.follow.findMany({
    where: { followerId: currentUserId },
    select: { followingId: true },
  });

  const followingIds = follows.map((f) => f.followingId);
  if (followingIds.length === 0) {
    return {
      posts: [],
      followingCount: 0,
      meta: { page, limit, total: 0, totalPages: 1 },
    };
  }

  const where = {
    status: 'PUBLISHED',
    authorId: { in: followingIds },
  };

  const [total, items] = await Promise.all([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      skip,
      take: limit,
      orderBy: { publishedAt: 'desc' },
      include: {
        author: { select: publicUserSelect },
        categories: {
          include: { category: { select: { id: true, name: true, slug: true } } },
        },
        tags: {
          include: { tag: { select: { id: true, name: true, slug: true } } },
        },
        _count: { select: { likes: true, comments: true, bookmarks: true } },
      },
    }),
  ]);

  return {
    posts: items.map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt || '',
      coverImage: post.coverImage || '',
      readingTime: post.readingTime || 1,
      publishedAt: post.publishedAt,
      viewsCount: post.viewsCount ?? 0,
      author: post.author,
      categories: post.categories.map((pc) => pc.category),
      tags: post.tags.map((pt) => pt.tag),
      counts: {
        likes: post._count.likes,
        comments: post._count.comments,
        bookmarks: post._count.bookmarks,
      },
    })),
    followingCount: followingIds.length,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}
