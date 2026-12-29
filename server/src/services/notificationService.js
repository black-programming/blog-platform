import { prisma } from '../config/database.js';
import { emitNotificationToUser } from '../config/socket.js';
import { ApiError } from '../utils/ApiError.js';

const notificationInclude = {
  actor: {
    select: {
      id: true,
      name: true,
      username: true,
      avatar: true,
    },
  },
  post: {
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
    },
  },
  comment: {
    select: {
      id: true,
      status: true,
    },
  },
};

const TYPE_TO_PREF_KEY = {
  LIKE: 'likes',
  COMMENT: 'comments',
  REPLY: 'replies',
  FOLLOW: 'follows',
};

function formatNotification(n) {
  return {
    id: n.id,
    type: n.type,
    message: n.message,
    isRead: Boolean(n.isRead),
    readAt: n.readAt,
    createdAt: n.createdAt,
    actor: n.actor || null,
    post: n.post ? { id: n.post.id, title: n.post.title, slug: n.post.slug, status: n.post.status } : null,
    commentId: n.commentId || null,
    commentDeleted: n.comment ? n.comment.status === 'DELETED' : Boolean(n.commentId),
  };
}

/**
 * Reusable notification generator that checks preferences, prevents self-notifications,
 * avoids duplicates, persists to PostgreSQL, and pushes in real time via Socket.IO.
 */
export async function createNotification({
  tx = prisma,
  recipientId,
  actorId = null,
  type,
  message,
  postId = null,
  commentId = null,
  dedupe = false,
}) {
  if (!recipientId || (actorId && actorId === recipientId)) {
    return null;
  }

  const prefKey = TYPE_TO_PREF_KEY[type];
  if (prefKey) {
    const pref = await tx.notificationPreference.findUnique({
      where: { userId: recipientId },
      select: { [prefKey]: true },
    });
    if (pref && pref[prefKey] === false) {
      return null;
    }
  }

  if (dedupe) {
    const existing = await tx.notification.findFirst({
      where: {
        recipientId,
        actorId,
        type,
        postId,
        message,
      },
      select: { id: true },
    });
    if (existing) return null;
  }

  const created = await tx.notification.create({
    data: {
      recipientId,
      actorId,
      type,
      message: String(message).slice(0, 300),
      postId,
      commentId,
    },
    include: notificationInclude,
  });

  // Push real-time update outside the DB write if using main client
  const formatted = formatNotification(created);
  if (tx === prisma) {
    const unreadCount = await prisma.notification.count({
      where: { recipientId, isRead: false },
    });
    emitNotificationToUser(recipientId, 'notification:new', formatted);
    emitNotificationToUser(recipientId, 'notification:unread_count', { unreadCount });
  }

  return formatted;
}

export async function pushUnreadCount(userId) {
  const unreadCount = await prisma.notification.count({
    where: { recipientId: userId, isRead: false },
  });
  emitNotificationToUser(userId, 'notification:unread_count', { unreadCount });
  return unreadCount;
}

export async function getUserNotifications(userId, query = {}) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 15, 1), 50);
  const skip = (page - 1) * limit;
  const filter = query.filter || 'all';

  const where = {
    recipientId: userId,
    ...(filter === 'unread' ? { isRead: false } : filter === 'read' ? { isRead: true } : {}),
  };

  const [total, unreadCount, items] = await Promise.all([
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { recipientId: userId, isRead: false } }),
    prisma.notification.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: notificationInclude,
    }),
  ]);

  return {
    notifications: items.map(formatNotification),
    unreadCount,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getUnreadCount(userId) {
  const unreadCount = await prisma.notification.count({
    where: { recipientId: userId, isRead: false },
  });
  return { unreadCount };
}

export async function markNotificationRead(userId, notificationId) {
  const existing = await prisma.notification.findUnique({ where: { id: notificationId } });
  if (!existing) {
    throw new ApiError(404, 'Notification not found.', 'NOTIFICATION_NOT_FOUND');
  }
  if (existing.recipientId !== userId) {
    throw new ApiError(403, 'You do not have permission to modify this notification.', 'FORBIDDEN');
  }

  const updated = await prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true, readAt: existing.readAt || new Date() },
    include: notificationInclude,
  });

  const unreadCount = await pushUnreadCount(userId);
  return { notification: formatNotification(updated), unreadCount };
}

export async function markAllNotificationsRead(userId) {
  await prisma.notification.updateMany({
    where: { recipientId: userId, isRead: false },
    data: { isRead: true, readAt: new Date() },
  });
  emitNotificationToUser(userId, 'notification:unread_count', { unreadCount: 0 });
  return { unreadCount: 0 };
}

export async function deleteNotification(userId, notificationId) {
  const existing = await prisma.notification.findUnique({ where: { id: notificationId } });
  if (!existing) {
    throw new ApiError(404, 'Notification not found.', 'NOTIFICATION_NOT_FOUND');
  }
  if (existing.recipientId !== userId) {
    throw new ApiError(403, 'You do not have permission to delete this notification.', 'FORBIDDEN');
  }

  await prisma.notification.delete({ where: { id: notificationId } });
  const unreadCount = await pushUnreadCount(userId);
  return { unreadCount };
}

export async function clearAllNotifications(userId) {
  await prisma.notification.deleteMany({ where: { recipientId: userId } });
  emitNotificationToUser(userId, 'notification:unread_count', { unreadCount: 0 });
  return { unreadCount: 0 };
}

export async function getPreferences(userId) {
  const existing = await prisma.notificationPreference.findUnique({ where: { userId } });
  if (existing) {
    return {
      likes: existing.likes,
      comments: existing.comments,
      replies: existing.replies,
      follows: existing.follows,
      emailEnabled: existing.emailEnabled,
    };
  }
  return {
    likes: true,
    comments: true,
    replies: true,
    follows: true,
    emailEnabled: false,
  };
}

export async function updatePreferences(userId, payload = {}) {
  const data = {};
  if (typeof payload.likes === 'boolean') data.likes = payload.likes;
  if (typeof payload.comments === 'boolean') data.comments = payload.comments;
  if (typeof payload.replies === 'boolean') data.replies = payload.replies;
  if (typeof payload.follows === 'boolean') data.follows = payload.follows;
  if (typeof payload.emailEnabled === 'boolean') data.emailEnabled = payload.emailEnabled;

  const pref = await prisma.notificationPreference.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });

  return {
    likes: pref.likes,
    comments: pref.comments,
    replies: pref.replies,
    follows: pref.follows,
    emailEnabled: pref.emailEnabled,
  };
}
