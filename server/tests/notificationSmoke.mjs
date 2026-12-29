import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { signAccessToken } from '../src/utils/tokens.js';

dotenv.config();

const BASE = 'http://127.0.0.1:5000/api/v1';
const prisma = new PrismaClient();
const stamp = Date.now();
const strongPass = 'TestPass@1234';

const u1Email = `ntfu1_${stamp}@example.com`;
const u1Name = `nu1_${stamp}`.slice(0, 26);
const u2Email = `ntfu2_${stamp}@example.com`;
const u2Name = `nu2_${stamp}`.slice(0, 26);

const results = [];
const assert = (name, cond, detail = '') => {
  results.push({ name, ok: Boolean(cond), detail });
  console.log(`${cond ? 'PASS' : 'FAIL'} - ${name}${detail ? ` (${detail})` : ''}`);
};

const req = async (path, { method = 'GET', body, token } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

async function createAndLogin(email, username, name) {
  const user = await prisma.user.create({
    data: { name, username, email, password: 'hashed_test_password', isVerified: true, isActive: true, role: 'USER' },
  });
  return { token: signAccessToken(user), userId: user.id };
}

try {
  // 1. Guest rejected
  const g1 = await req('/notifications');
  assert('Guest GET /notifications rejected (401)', g1.status === 401);

  const u1 = await createAndLogin(u1Email, u1Name, 'Notif Author One');
  const u2 = await createAndLogin(u2Email, u2Name, 'Notif Actor Two');

  const postRes = await req('/posts', {
    method: 'POST',
    token: u1.token,
    body: {
      title: `Notif Post ${stamp}`,
      content: '<p>Testing real-time notifications.</p>',
      status: 'PUBLISHED',
    },
  });
  const postId = postRes.data.data?.post?.id;

  // 2. Self-like does NOT create notification
  await req(`/posts/${postId}/like`, { method: 'POST', token: u1.token });
  const selfCount = await req('/notifications/unread-count', { token: u1.token });
  assert('Self-like creates no notification', selfCount.data.data?.unreadCount === 0);

  // 3. Other user like, comment, follow create notifications
  await req(`/posts/${postId}/like`, { method: 'POST', token: u2.token });
  const cRes = await req(`/posts/${postId}/comments`, {
    method: 'POST',
    token: u2.token,
    body: { content: 'Nice article!' },
  });
  const commentId = cRes.data.data?.comment?.id;
  await req(`/users/${u1.userId}/follow`, { method: 'POST', token: u2.token });

  const list1 = await req('/notifications', { token: u1.token });
  const items1 = list1.data.data?.notifications || [];
  assert(
    'Like, Comment & Follow notifications created (3 unread)',
    list1.status === 200 && items1.length === 3 && list1.data.data?.unreadCount === 3,
    `count=${items1.length}`
  );

  // 4. Reply notification goes to u2
  await req(`/comments/${commentId}/replies`, {
    method: 'POST',
    token: u1.token,
    body: { content: 'Thanks!' },
  });
  const u2List = await req('/notifications', { token: u2.token });
  assert(
    'Reply notification created for comment author (u2)',
    u2List.data.data?.notifications?.some((n) => n.type === 'REPLY')
  );

  // 5. Cross-user privacy: u2 cannot mark or delete u1's notification
  const firstId = items1[0].id;
  const badRead = await req(`/notifications/${firstId}/read`, { method: 'PATCH', token: u2.token });
  assert('Other user cannot mark notification read (403)', badRead.status === 403);
  const badDel = await req(`/notifications/${firstId}`, { method: 'DELETE', token: u2.token });
  assert('Other user cannot delete notification (403)', badDel.status === 403);

  // 6. Mark single notification as read
  const readOne = await req(`/notifications/${firstId}/read`, { method: 'PATCH', token: u1.token });
  assert(
    'Mark single notification read decrements unreadCount to 2',
    readOne.status === 200 && readOne.data.data?.unreadCount === 2
  );

  // 7. Mark all read
  const readAll = await req('/notifications/read-all', { method: 'PATCH', token: u1.token });
  assert('Mark all read sets unreadCount=0', readAll.status === 200 && readAll.data.data?.unreadCount === 0);

  // 8. Notification preferences respected
  const prefSave = await req('/notifications/preferences', {
    method: 'PATCH',
    token: u1.token,
    body: { likes: false },
  });
  assert('Preferences updated (likes=false)', prefSave.status === 200 && prefSave.data.data?.preferences?.likes === false);

  await req(`/posts/${postId}/like`, { method: 'DELETE', token: u2.token });
  await req(`/posts/${postId}/like`, { method: 'POST', token: u2.token });
  const afterPref = await req('/notifications/unread-count', { token: u1.token });
  assert('Disabled LIKE preference suppresses notification', afterPref.data.data?.unreadCount === 0);

  // 9. Delete single notification & Clear all
  const delOne = await req(`/notifications/${firstId}`, { method: 'DELETE', token: u1.token });
  assert('Delete single notification succeeds (200)', delOne.status === 200);

  const cleared = await req('/notifications', { method: 'DELETE', token: u1.token });
  assert('Clear all notifications succeeds (200)', cleared.status === 200 && cleared.data.data?.unreadCount === 0);

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nSUMMARY: ${results.length - failed}/${results.length} passed.`);
  if (failed > 0) process.exitCode = 1;
} finally {
  await prisma.user.deleteMany({ where: { email: { in: [u1Email, u2Email] } } });
  await prisma.$disconnect();
  console.log('Cleaned up temporary notification smoke test users.');
}
