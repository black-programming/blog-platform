import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const BASE = 'http://127.0.0.1:5000/api/v1';
const prisma = new PrismaClient();
const stamp = Date.now();
const strongPass = 'TestPass@1234';
const email = `disc_${stamp}@example.com`;
const username = `disc_${stamp}`.slice(0, 26);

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

try {
  // Register + verify + login user
  await req('/auth/register', {
    method: 'POST',
    body: { name: 'Discovery Author', username, email, password: strongPass, confirmPassword: strongPass },
  });
  await prisma.user.update({ where: { email }, data: { isVerified: true } });
  const login = await req('/auth/login', {
    method: 'POST',
    body: { identifier: email, password: strongPass },
  });
  const token = login.data.data?.accessToken;

  const cats = await req('/categories');
  const cat = cats.data.data?.categories?.[0];

  // Create published & draft posts
  const pubRes = await req('/posts', {
    method: 'POST',
    token,
    body: {
      title: `Quantum Discovery Guide ${stamp}`,
      excerpt: 'Testing live feed discovery endpoints.',
      content: '<p>Unique searchable body phrase zenith-orbit-42.</p>',
      status: 'PUBLISHED',
      categoryIds: cat ? [cat.id] : [],
    },
  });
  const pubPost = pubRes.data.data?.post;

  const draftRes = await req('/posts', {
    method: 'POST',
    token,
    body: {
      title: `Secret Draft ${stamp}`,
      content: '<p>Hidden phrase zenith-orbit-42.</p>',
      status: 'DRAFT',
    },
  });
  const draftPost = draftRes.data.data?.post;

  // 1. Featured, Trending, Popular, Popular Authors
  const feat = await req('/posts/featured?limit=3');
  assert('GET /posts/featured (200)', feat.status === 200 && Array.isArray(feat.data.data?.posts));

  const trend = await req('/posts/trending?limit=4');
  assert('GET /posts/trending (200)', trend.status === 200 && Array.isArray(trend.data.data?.posts));

  const pop = await req('/posts/popular?limit=5');
  assert('GET /posts/popular (200)', pop.status === 200 && Array.isArray(pop.data.data?.posts));

  const authList = await req('/users/popular-authors?limit=4');
  assert('GET /users/popular-authors (200) hides email', authList.status === 200 && !authList.data.data?.authors?.[0]?.email);

  // 2. Non-ADMIN cannot toggle featured
  const nonAdminFeat = await req(`/posts/${pubPost.id}/featured`, {
    method: 'PATCH',
    token,
    body: { isFeatured: true },
  });
  assert('Non-ADMIN cannot set featured (403)', nonAdminFeat.status === 403, `status=${nonAdminFeat.status}`);

  // 3. Deep search finds published post by content, NEVER draft
  const search = await req('/posts/search?q=zenith-orbit-42');
  const foundSlugs = (search.data.data?.posts || []).map((p) => p.slug);
  assert(
    'Search finds published post and excludes draft',
    search.status === 200 && foundSlugs.includes(pubPost.slug) && !foundSlugs.includes(draftPost.slug),
    `found=${foundSlugs.length}`
  );

  // 4. Search suggestions
  const suggest = await req(`/posts/search?q=${stamp}&suggest=true&limit=5`);
  assert(
    'Search suggestions return published matches only',
    suggest.status === 200 && (suggest.data.data?.suggestions || []).every((s) => s.slug !== draftPost.slug)
  );

  // 5. Category detail endpoint
  if (cat) {
    const catDetail = await req(`/categories/${cat.slug}`);
    assert('GET /categories/:slug (200)', catDetail.status === 200 && catDetail.data.data?.category?.slug === cat.slug);
  }

  // 6. View tracking deduplication
  const v1 = await req(`/posts/${pubPost.slug}/view`, { method: 'POST' });
  const v2 = await req(`/posts/${pubPost.slug}/view`, { method: 'POST' });
  assert(
    'View tracking increments once and deduplicates repeat view',
    v1.status === 200 && v1.data.data?.counted === true && v2.data.data?.counted === false,
    `v1=${v1.data.data?.viewsCount}, v2=${v2.data.data?.viewsCount}`
  );

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nSUMMARY: ${results.length - failed}/${results.length} passed.`);
  if (failed > 0) process.exitCode = 1;
} finally {
  await prisma.user.deleteMany({ where: { email } });
  await prisma.$disconnect();
  console.log('Cleaned up temporary discovery smoke test user.');
}
