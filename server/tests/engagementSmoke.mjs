import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { signAccessToken } from '../src/utils/tokens.js';

dotenv.config();

const BASE = 'http://127.0.0.1:5000/api/v1';
const prisma = new PrismaClient();
const stamp = Date.now();
const strongPass = 'TestPass@1234';

const u1Email = `engu1_${stamp}@example.com`;
const u1Name = `eu1_${stamp}`.slice(0, 26);
const u2Email = `engu2_${stamp}@example.com`;
const u2Name = `eu2_${stamp}`.slice(0, 26);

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
  const u1 = await createAndLogin(u1Email, u1Name, 'Engagement Author One');
  const u2 = await createAndLogin(u2Email, u2Name, 'Engagement Reader Two');

  const pubRes = await req('/posts', {
    method: 'POST',
    token: u1.token,
    body: {
      title: `Engagement Post ${stamp}`,
      excerpt: 'Testing likes, bookmarks, follows, and feed.',
      content: '<p>Hello engagement world.</p>',
      status: 'PUBLISHED',
    },
  });
  const postId = pubRes.data.data?.post?.id;

  const draftRes = await req('/posts', {
    method: 'POST',
    token: u1.token,
    body: {
      title: `Hidden Draft ${stamp}`,
      content: '<p>Draft only.</p>',
      status: 'DRAFT',
    },
  });
  const draftId = draftRes.data.data?.post?.id;

  // --- LIKES ---
  const guestLike = await req(`/posts/${postId}/like`, { method: 'POST' });
  assert('Guest cannot like post (401)', guestLike.status === 401);

  const l1 = await req(`/posts/${postId}/like`, { method: 'POST', token: u2.token });
  const l2 = await req(`/posts/${postId}/like`, { method: 'POST', token: u2.token });
  assert(
    'Like is idempotent (no duplicate likes, count=1)',
    l1.status === 200 && l1.data.data?.likesCount === 1 && l2.data.data?.likesCount === 1
  );

  const likeNotif = await prisma.notification.count({
    where: { recipientId: u1.userId, actorId: u2.userId, type: 'LIKE' },
  });
  assert('LIKE notification created once (no duplicate)', likeNotif === 1, `count=${likeNotif}`);

  const ls = await req(`/posts/${postId}/like-status`, { token: u2.token });
  assert('Like status returns liked=true', ls.status === 200 && ls.data.data?.liked === true);

  const ul = await req(`/posts/${postId}/like`, { method: 'DELETE', token: u2.token });
  assert('Unlike drops count to 0', ul.status === 200 && ul.data.data?.likesCount === 0);

  // --- BOOKMARKS ---
  const b1 = await req(`/posts/${postId}/bookmark`, { method: 'POST', token: u2.token });
  const b2 = await req(`/posts/${postId}/bookmark`, { method: 'POST', token: u2.token });
  assert(
    'Bookmark is idempotent (count=1)',
    b1.status === 200 && b1.data.data?.bookmarksCount === 1 && b2.data.data?.bookmarksCount === 1
  );

  const myBm = await req('/users/me/bookmarks', { token: u2.token });
  assert('Owner sees saved bookmark', myBm.status === 200 && myBm.data.data?.bookmarks?.length === 1);

  const otherBm = await req('/users/me/bookmarks', { token: u1.token });
  assert('Other user bookmarks list is private & empty', otherBm.status === 200 && otherBm.data.data?.bookmarks?.length === 0);

  const ub = await req(`/posts/${postId}/bookmark`, { method: 'DELETE', token: u2.token });
  assert('Unbookmark drops count to 0', ub.status === 200 && ub.data.data?.bookmarksCount === 0);

  // --- FOLLOWING ---
  const selfFollow = await req(`/users/${u1.userId}/follow`, { method: 'POST', token: u1.token });
  assert('Self-follow blocked (400)', selfFollow.status === 400);

  const f1 = await req(`/users/${u1.userId}/follow`, { method: 'POST', token: u2.token });
  const f2 = await req(`/users/${u1.userId}/follow`, { method: 'POST', token: u2.token });
  assert(
    'Follow is idempotent (followersCount=1)',
    f1.status === 200 && f1.data.data?.followersCount === 1 && f2.data.data?.followersCount === 1
  );

  const followers = await req(`/users/${u1.userId}/followers`);
  assert('Followers list returns u2 without email', followers.status === 200 && followers.data.data?.users?.length === 1 && !followers.data.data?.users?.[0]?.email);

  // --- FOLLOWING FEED ---
  const feed = await req('/posts/following', { token: u2.token });
  const feedIds = (feed.data.data?.posts || []).map((p) => p.id);
  assert(
    'Following feed returns published post and excludes draft',
    feed.status === 200 && feedIds.includes(postId) && !feedIds.includes(draftId),
    `count=${feedIds.length}`
  );

  const unfollow = await req(`/users/${u1.userId}/follow`, { method: 'DELETE', token: u2.token });
  assert('Unfollow drops followersCount to 0', unfollow.status === 200 && unfollow.data.data?.followersCount === 0);

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nSUMMARY: ${results.length - failed}/${results.length} passed.`);
  if (failed > 0) process.exitCode = 1;
} finally {
  await prisma.user.deleteMany({ where: { email: { in: [u1Email, u2Email] } } });
  await prisma.$disconnect();
  console.log('Cleaned up temporary engagement smoke test users.');
}
