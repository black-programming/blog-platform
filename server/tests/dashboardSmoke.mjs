import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { signAccessToken } from '../src/utils/tokens.js';

dotenv.config();

const BASE = 'http://127.0.0.1:5000/api/v1';
const prisma = new PrismaClient();
const stamp = Date.now();

const u1Email = `dashu1_${stamp}@example.com`;
const u1Name = `du1_${stamp}`.slice(0, 26);
const u2Email = `dashu2_${stamp}@example.com`;
const u2Name = `du2_${stamp}`.slice(0, 26);

const results = [];
const assert = (name, cond, detail = '') => {
  results.push({ name, ok: Boolean(cond), detail });
  console.log(`${cond ? 'PASS' : 'FAIL'} - ${name}${detail ? ` (${detail})` : ''}`);
};

const req = async (path, { method = 'GET', token } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { method, headers });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

try {
  // 1. Guest rejected on dashboard endpoints
  const g1 = await req('/dashboard/overview');
  const g2 = await req('/dashboard/analytics');
  assert('Guest rejected on /dashboard/* (401)', g1.status === 401 && g2.status === 401);

  // Seed isolated test users + content directly via Prisma
  const u1 = await prisma.user.create({
    data: {
      name: 'Dash Author One',
      username: u1Name,
      email: u1Email,
      password: 'hashed_test_password',
      isVerified: true,
      isActive: true,
    },
  });
  const u2 = await prisma.user.create({
    data: {
      name: 'Dash Reader Two',
      username: u2Name,
      email: u2Email,
      password: 'hashed_test_password',
      isVerified: true,
      isActive: true,
    },
  });

  const pubPost = await prisma.post.create({
    data: {
      title: `Dashboard Published ${stamp}`,
      slug: `dashboard-pub-${stamp}`,
      content: '<p>Live dashboard test content.</p>',
      status: 'PUBLISHED',
      publishedAt: new Date(),
      viewsCount: 1,
      readingTime: 1,
      authorId: u1.id,
    },
  });

  await prisma.post.create({
    data: {
      title: `Dashboard Draft ${stamp}`,
      slug: `dashboard-draft-${stamp}`,
      content: '<p>Draft content.</p>',
      status: 'DRAFT',
      authorId: u1.id,
    },
  });

  await Promise.all([
    prisma.like.create({ data: { userId: u2.id, postId: pubPost.id } }),
    prisma.comment.create({
      data: {
        postId: pubPost.id,
        authorId: u2.id,
        content: 'Great analytics test!',
        status: 'VISIBLE',
      },
    }),
    prisma.bookmark.create({ data: { userId: u2.id, postId: pubPost.id } }),
    prisma.follow.create({ data: { followerId: u2.id, followingId: u1.id } }),
  ]);

  const token1 = signAccessToken(u1);
  const token2 = signAccessToken(u2);

  // 2. Overview stats for u1
  const ov1 = await req('/dashboard/overview', { token: token1 });
  const s1 = ov1.data.data?.stats;
  assert(
    'Overview returns accurate counts for u1',
    ov1.status === 200 &&
      s1?.publishedPosts === 1 &&
      s1?.draftPosts === 1 &&
      s1?.totalViews === 1 &&
      s1?.totalLikes === 1 &&
      s1?.totalComments === 1 &&
      s1?.totalBookmarksReceived === 1 &&
      s1?.followersCount === 1,
    JSON.stringify(s1)
  );

  // 3. User isolation: u2 sees only u2 data
  const ov2 = await req('/dashboard/overview', { token: token2 });
  const s2 = ov2.data.data?.stats;
  assert(
    'User isolation: u2 overview shows only u2 data',
    ov2.status === 200 &&
      s2?.publishedPosts === 0 &&
      s2?.totalLikes === 0 &&
      s2?.savedBookmarksCount === 1 &&
      s2?.followingCount === 1,
    JSON.stringify(s2)
  );

  // 4. Recent activity
  const act = await req('/dashboard/recent-activity?page=1&limit=10', { token: token1 });
  assert(
    'Recent activity returns merged paginated events',
    act.status === 200 && act.data.data?.activities?.length >= 5,
    `count=${act.data.data?.activities?.length}`
  );

  // 5. Analytics range filtering
  const a7 = await req('/dashboard/analytics?range=7d', { token: token1 });
  assert(
    'Analytics (7d) returns 7-day buckets & honest hasHistoricalViews=false',
    a7.status === 200 &&
      a7.data.data?.timeline?.length === 7 &&
      a7.data.data?.rangeTotals?.likes === 1 &&
      a7.data.data?.rangeTotals?.comments === 1 &&
      a7.data.data?.hasHistoricalViews === false,
    `buckets=${a7.data.data?.timeline?.length}`
  );

  // 6. Top posts
  const top = await req('/dashboard/top-posts?limit=5', { token: token1 });
  assert(
    'Top posts returns u1 published post only',
    top.status === 200 && top.data.data?.posts?.length === 1 && top.data.data?.posts?.[0]?.id === pubPost.id
  );

  // 7. Engagement summary
  const eng = await req('/dashboard/engagement', { token: token1 });
  assert(
    'Engagement summary calculates real rate',
    eng.status === 200 && eng.data.data?.totalInteractions === 3 && eng.data.data?.engagementRate === 300,
    `rate=${eng.data.data?.engagementRate}%`
  );

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nSUMMARY: ${results.length - failed}/${results.length} passed.`);
  if (failed > 0) process.exitCode = 1;
} finally {
  await prisma.user.deleteMany({ where: { email: { in: [u1Email, u2Email] } } });
  await prisma.$disconnect();
  console.log('Cleaned up temporary dashboard smoke test users.');
}
