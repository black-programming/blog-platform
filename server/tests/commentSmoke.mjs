import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { signAccessToken } from '../src/utils/tokens.js';

dotenv.config();

const BASE = 'http://127.0.0.1:5000/api/v1';
const prisma = new PrismaClient();
const stamp = Date.now();
const strongPass = 'TestPass@1234';

const u1Email = `cmu1_${stamp}@example.com`;
const u1Name = `cu1_${stamp}`.slice(0, 26);
const u2Email = `cmu2_${stamp}@example.com`;
const u2Name = `cu2_${stamp}`.slice(0, 26);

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
  const u1 = await createAndLogin(u1Email, u1Name, 'Comment Author One');
  const u2 = await createAndLogin(u2Email, u2Name, 'Comment Author Two');

  // Publish a post by u1
  const postRes = await req('/posts', {
    method: 'POST',
    token: u1.token,
    body: {
      title: `Comment Test Post ${stamp}`,
      content: '<p>Testing comments and replies.</p>',
      status: 'PUBLISHED',
    },
  });
  const postId = postRes.data.data?.post?.id;

  // 1. Guest can read empty comments
  const guestRead = await req(`/posts/${postId}/comments`);
  assert('Guest can read comments (200)', guestRead.status === 200 && guestRead.data.data?.totalVisibleComments === 0);

  // 2. Guest cannot post comment
  const guestPost = await req(`/posts/${postId}/comments`, { method: 'POST', body: { content: 'hi' } });
  assert('Guest cannot post comment (401)', guestPost.status === 401);

  // 3. Empty & oversized comment validation
  const emptyC = await req(`/posts/${postId}/comments`, { method: 'POST', token: u2.token, body: { content: '   ' } });
  assert('Empty comment rejected (422)', emptyC.status === 422);

  const tooLong = await req(`/posts/${postId}/comments`, {
    method: 'POST',
    token: u2.token,
    body: { content: 'a'.repeat(1600) },
  });
  assert('Oversized comment rejected (422)', tooLong.status === 422);

  // 4. Authenticated comment with XSS payload stripped
  const cRes = await req(`/posts/${postId}/comments`, {
    method: 'POST',
    token: u2.token,
    body: { content: 'Great post! <script>alert(1)</script>' },
  });
  const comment = cRes.data.data?.comment;
  assert(
    'Comment created (201) & XSS stripped',
    cRes.status === 201 && !comment?.content.includes('<script>'),
    `content="${comment?.content}"`
  );

  // 5. Notification prepared for post author (u1)
  const notifCount = await prisma.notification.count({
    where: { recipientId: u1.userId, actorId: u2.userId, type: 'COMMENT' },
  });
  assert('COMMENT notification prepared for post author', notifCount === 1, `count=${notifCount}`);

  // 6. Reply to comment (by u1)
  const rRes = await req(`/comments/${comment.id}/replies`, {
    method: 'POST',
    token: u1.token,
    body: { content: 'Thanks for reading!' },
  });
  const reply = rRes.data.data?.reply;
  assert('Reply created (201)', rRes.status === 201 && reply?.parentId === comment.id);

  // 7. Nested reply to a reply rejected (1 level limit)
  const nested = await req(`/comments/${reply.id}/replies`, {
    method: 'POST',
    token: u2.token,
    body: { content: 'Too deep' },
  });
  assert('Nested reply-to-reply rejected (400)', nested.status === 400);

  // 8. Unauthorized edit blocked
  const badEdit = await req(`/comments/${comment.id}`, {
    method: 'PATCH',
    token: u1.token,
    body: { content: 'Hijacked' },
  });
  assert('Other user cannot edit comment (403)', badEdit.status === 403);

  // 9. Owner edit sets isEdited = true
  const goodEdit = await req(`/comments/${comment.id}`, {
    method: 'PATCH',
    token: u2.token,
    body: { content: 'Updated great post!' },
  });
  assert('Owner edit sets isEdited=true (200)', goodEdit.status === 200 && goodEdit.data.data?.comment?.isEdited === true);

  // 10. Unauthorized delete blocked
  const badDel = await req(`/comments/${comment.id}`, { method: 'DELETE', token: u1.token });
  assert('Other user cannot delete comment (403)', badDel.status === 403);

  // 11. Soft delete parent preserves reply!
  const softDel = await req(`/comments/${comment.id}`, { method: 'DELETE', token: u2.token });
  assert('Soft delete succeeds & notes hasReplies=true', softDel.status === 200 && softDel.data.data?.hasReplies === true);

  const afterDel = await req(`/posts/${postId}/comments`);
  const parentAfter = afterDel.data.data?.comments?.[0];
  assert(
    'Deleted parent shows placeholder while preserving reply',
    afterDel.status === 200 &&
      parentAfter?.isDeleted === true &&
      parentAfter?.content === '[This comment was deleted]' &&
      parentAfter?.replies?.length === 1 &&
      afterDel.data.data?.totalVisibleComments === 1,
    `visible=${afterDel.data.data?.totalVisibleComments}, replies=${parentAfter?.replies?.length}`
  );

  // 12. Cannot edit deleted comment
  const editDeleted = await req(`/comments/${comment.id}`, {
    method: 'PATCH',
    token: u2.token,
    body: { content: 'Try revive' },
  });
  assert('Editing deleted comment rejected (400)', editDeleted.status === 400);

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nSUMMARY: ${results.length - failed}/${results.length} passed.`);
  if (failed > 0) process.exitCode = 1;
} finally {
  await prisma.user.deleteMany({ where: { email: { in: [u1Email, u2Email] } } });
  await prisma.$disconnect();
  console.log('Cleaned up temporary comment smoke test users.');
}
