import sanitizeHtml from 'sanitize-html';
import { createNotification } from './notificationService.js';
import { prisma } from '../config/database.js';
import { ApiError } from '../utils/ApiError.js';

const commentAuthorSelect = {
  id: true,
  name: true,
  username: true,
  avatar: true,
  isVerified: true,
};

function sanitizeCommentText(raw = '') {
  return sanitizeHtml(String(raw), {
    allowedTags: [],
    allowedAttributes: {},
  }).trim();
}

function formatComment(comment) {
  const isDeleted = comment.status === 'DELETED';
  const replies = (comment.replies || [])
    .filter((r) => r.status === 'VISIBLE')
    .map((r) => formatComment(r));

  return {
    id: comment.id,
    postId: comment.postId,
    parentId: comment.parentId,
    content: isDeleted ? '[This comment was deleted]' : comment.content,
    status: comment.status,
    isDeleted,
    isEdited: isDeleted ? false : Boolean(comment.isEdited),
    author: isDeleted
      ? { id: null, name: 'Deleted user', username: null, avatar: null, isVerified: false }
      : comment.author,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    replyCount: comment._count?.replies ?? replies.length,
    replies,
  };
}

/**
 * GET /api/v1/posts/:postId/comments
 * Public paginated top-level comments for a published post.
 * Shows DELETED parent placeholder only when it still has visible replies.
 */
export async function getPostComments(postId, query = {}) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true, status: true },
  });

  if (!post || post.status !== 'PUBLISHED') {
    throw new ApiError(404, 'Post not found.', 'POST_NOT_FOUND');
  }

  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
  const skip = (page - 1) * limit;
  const orderDir = query.sort === 'oldest' ? 'asc' : 'desc';

  const where = {
    postId,
    parentId: null,
    OR: [
      { status: 'VISIBLE' },
      {
        status: 'DELETED',
        replies: { some: { status: 'VISIBLE' } },
      },
    ],
  };

  const [totalTopLevel, totalVisibleAll, items] = await Promise.all([
    prisma.comment.count({ where }),
    prisma.comment.count({ where: { postId, status: 'VISIBLE' } }),
    prisma.comment.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: orderDir },
      include: {
        author: { select: commentAuthorSelect },
        replies: {
          where: { status: 'VISIBLE' },
          orderBy: { createdAt: 'asc' },
          include: {
            author: { select: commentAuthorSelect },
          },
        },
        _count: {
          select: {
            replies: { where: { status: 'VISIBLE' } },
          },
        },
      },
    }),
  ]);

  return {
    comments: items.map(formatComment),
    totalVisibleComments: totalVisibleAll,
    meta: {
      page,
      limit,
      total: totalTopLevel,
      totalPages: Math.max(1, Math.ceil(totalTopLevel / limit)),
    },
  };
}

/**
 * POST /api/v1/posts/:postId/comments
 */
export async function createComment(postId, user, rawContent) {
  const cleanContent = sanitizeCommentText(rawContent);
  if (!cleanContent) {
    throw new ApiError(422, 'Comment cannot be empty.', 'EMPTY_COMMENT');
  }

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true, title: true, authorId: true, status: true },
  });

  if (!post || post.status !== 'PUBLISHED') {
    throw new ApiError(404, 'Post not found or not published.', 'POST_NOT_FOUND');
  }

  const created = await prisma.$transaction(async (tx) => {
    const comment = await tx.comment.create({
      data: {
        postId,
        authorId: user.id,
        content: cleanContent,
        status: 'VISIBLE',
      },
      include: {
        author: { select: commentAuthorSelect },
        _count: { select: { replies: { where: { status: 'VISIBLE' } } } },
      },
    });

    return comment;
  }, { timeout: 15000, maxWait: 10000 });

  await createNotification({
    recipientId: post.authorId,
    actorId: user.id,
    type: 'COMMENT',
    message: `${user.name} commented on "${post.title.slice(0, 80)}"`,
    postId: post.id,
    commentId: created.id,
  });

  return formatComment({ ...created, replies: [] });
}

/**
 * POST /api/v1/comments/:commentId/replies
 * One reply level supported initially.
 */
export async function createReply(parentCommentId, user, rawContent) {
  const cleanContent = sanitizeCommentText(rawContent);
  if (!cleanContent) {
    throw new ApiError(422, 'Reply cannot be empty.', 'EMPTY_COMMENT');
  }

  const parent = await prisma.comment.findUnique({
    where: { id: parentCommentId },
    include: {
      post: { select: { id: true, title: true, status: true } },
    },
  });

  if (!parent || parent.status === 'HIDDEN' || parent.post.status !== 'PUBLISHED') {
    throw new ApiError(404, 'Parent comment not found.', 'COMMENT_NOT_FOUND');
  }

  if (parent.status === 'DELETED') {
    throw new ApiError(400, 'Cannot reply to a deleted comment.', 'PARENT_DELETED');
  }

  if (parent.parentId) {
    throw new ApiError(
      400,
      'Only one level of nested replies is supported.',
      'NESTED_REPLY_LIMIT'
    );
  }

  const created = await prisma.$transaction(async (tx) => {
    const reply = await tx.comment.create({
      data: {
        postId: parent.postId,
        parentId: parent.id,
        authorId: user.id,
        content: cleanContent,
        status: 'VISIBLE',
      },
      include: {
        author: { select: commentAuthorSelect },
      },
    });

    return reply;
  }, { timeout: 15000, maxWait: 10000 });

  await createNotification({
    recipientId: parent.authorId,
    actorId: user.id,
    type: 'REPLY',
    message: `${user.name} replied to your comment on "${parent.post.title.slice(0, 80)}"`,
    postId: parent.postId,
    commentId: created.id,
  });

  return formatComment({ ...created, replies: [] });
}

/**
 * PATCH /api/v1/comments/:commentId
 */
export async function updateComment(commentId, user, rawContent) {
  const cleanContent = sanitizeCommentText(rawContent);
  if (!cleanContent) {
    throw new ApiError(422, 'Comment cannot be empty.', 'EMPTY_COMMENT');
  }

  const existing = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!existing) {
    throw new ApiError(404, 'Comment not found.', 'COMMENT_NOT_FOUND');
  }

  if (existing.authorId !== user.id && user.role !== 'ADMIN') {
    throw new ApiError(403, 'You do not have permission to edit this comment.', 'FORBIDDEN');
  }

  if (existing.status === 'DELETED') {
    throw new ApiError(400, 'Deleted comments cannot be edited.', 'COMMENT_DELETED');
  }

  const updated = await prisma.comment.update({
    where: { id: commentId },
    data: {
      content: cleanContent,
      isEdited: true,
    },
    include: {
      author: { select: commentAuthorSelect },
      replies: {
        where: { status: 'VISIBLE' },
        orderBy: { createdAt: 'asc' },
        include: { author: { select: commentAuthorSelect } },
      },
      _count: { select: { replies: { where: { status: 'VISIBLE' } } } },
    },
  });

  return formatComment(updated);
}

/**
 * DELETE /api/v1/comments/:commentId
 * Soft deletion preserves existing replies.
 */
export async function deleteComment(commentId, user) {
  const existing = await prisma.comment.findUnique({
    where: { id: commentId },
    include: {
      _count: { select: { replies: { where: { status: 'VISIBLE' } } } },
    },
  });

  if (!existing) {
    throw new ApiError(404, 'Comment not found.', 'COMMENT_NOT_FOUND');
  }

  if (existing.authorId !== user.id && user.role !== 'ADMIN') {
    throw new ApiError(403, 'You do not have permission to delete this comment.', 'FORBIDDEN');
  }

  await prisma.comment.update({
    where: { id: commentId },
    data: {
      status: 'DELETED',
      content: '[deleted]',
    },
  });

  return {
    id: commentId,
    status: 'DELETED',
    hasReplies: existing._count.replies > 0,
  };
}
