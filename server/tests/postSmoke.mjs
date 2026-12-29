import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const BASE = 'http://127.0.0.1:5000/api/v1';
const prisma = new PrismaClient();
const stamp = Date.now();
const strongPass = 'TestPass@1234';

const u1Email = `postu1_${stamp}@example.com`;
const u1Name = `pu1_${stamp}`.slice(0, 26);
const u2Email = `postu2_${stamp}@example.com`;
const u2Name = `pu2_${stamp}`.slice(0, 26);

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
  await req('/auth/register', {
    method: 'POST',
    body: { name, username, email, password: strongPass, confirmPassword: strongPass },
  });
  await prisma.user.update({ where: { email }, data: { isVerified: true } });
  const login = await req('/auth/login', {
    method: 'POST',
    body: { identifier: email, password: strongPass },
  });
  return login.data.data?.accessToken;
}

try {
  // 1. Seeded categories & tags available
  const cats = await req('/categories');
  const tags = await req('/tags');
  const firstCatId = cats.data.data?.categories?.[0]?.id;
  const firstTagId = tags.data.data?.tags?.[0]?.id;
  assert(
    'Categories & tags retrieved from PostgreSQL',
    cats.status === 200 && tags.status === 200 && Boolean(firstCatId) && Boolean(firstTagId),
    `cats=${cats.data.data?.categories?.length}, tags=${tags.data.data?.tags?.length}`
  );

  const token1 = await createAndLogin(u1Email, u1Name, 'Post Author One');
  const token2 = await createAndLogin(u2Email, u2Name, 'Post Author Two');

  // 2. Missing title rejected
  const noTitle = await req('/posts', {
    method: 'POST',
    token: token1,
    body: { content: '<p>Hello world</p>' },
  });
  assert('Missing title rejected (422)', noTitle.status === 422, `status=${noTitle.status}`);

  // 3. Invalid category rejected
  const badCat = await req('/posts', {
    method: 'POST',
    token: token1,
    body: {
      title: 'Invalid Cat Post',
      content: '<p>Hello world</p>',
      categoryIds: ['00000000-0000-0000-0000-000000000000'],
    },
  });
  assert('Invalid category ID rejected (400)', badCat.status === 400, `status=${badCat.status}`);

  // 4. Create draft post with XSS payload
  const draftRes = await req('/posts', {
    method: 'POST',
    token: token1,
    body: {
      title: `Smoke Draft ${stamp}`,
      excerpt: 'Testing secure drafts and XSS sanitization.',
      content: '<p>Clean paragraph.</p><script>alert("xss")</script>',
      status: 'DRAFT',
      categoryIds: [firstCatId],
      tagIds: [firstTagId],
    },
  });
  const post = draftRes.data.data?.post;
  assert(
    'Create draft post (201) sanitizes script tag',
    draftRes.status === 201 &&
      post?.status === 'DRAFT' &&
      !post?.content.includes('<script>'),
    `status=${draftRes.status}, slug=${post?.slug}`
  );

  // 5. Draft hidden from guest & other users
  const guestDraft = await req(`/posts/${post.slug}`);
  assert('Guest cannot view draft (404)', guestDraft.status === 404, `status=${guestDraft.status}`);
  const otherDraft = await req(`/posts/${post.slug}`, { token: token2 });
  assert('Other user cannot view draft (404)', otherDraft.status === 404, `status=${otherDraft.status}`);

  // 6. Author CAN view own draft
  const ownerDraft = await req(`/posts/${post.slug}`, { token: token1 });
  assert('Author can view own draft (200)', ownerDraft.status === 200, `status=${ownerDraft.status}`);

  // 7. My Posts includes draft counts
  const myPosts = await req('/posts/my-posts', { token: token1 });
  assert(
    'GET /posts/my-posts returns drafts count',
    myPosts.status === 200 && myPosts.data.data?.counts?.drafts >= 1,
    `drafts=${myPosts.data.data?.counts?.drafts}`
  );

  // 8. Other user cannot edit or delete
  const otherEdit = await req(`/posts/${post.id}`, {
    method: 'PATCH',
    token: token2,
    body: { title: 'Hijacked Title' },
  });
  assert('Other user cannot edit post (403)', otherEdit.status === 403, `status=${otherEdit.status}`);
  const otherDel = await req(`/posts/${post.id}`, { method: 'DELETE', token: token2 });
  assert('Other user cannot delete post (403)', otherDel.status === 403, `status=${otherDel.status}`);

  // 9. Publish draft
  const pub = await req(`/posts/${post.id}/publish`, { method: 'PATCH', token: token1 });
  assert(
    'Publish draft (200) sets publishedAt',
    pub.status === 200 && pub.data.data?.post?.status === 'PUBLISHED' && Boolean(pub.data.data?.post?.publishedAt),
    `status=${pub.status}`
  );

  // 10. Public can read published post & find in listing
  const pubRead = await req(`/posts/${post.slug}`);
  assert('Public can read published post (200)', pubRead.status === 200, `status=${pubRead.status}`);
  const searchList = await req(`/posts?search=${stamp}`);
  assert(
    'Public search returns published post',
    searchList.status === 200 && searchList.data.data?.posts?.length === 1,
    `found=${searchList.data.data?.posts?.length}`
  );

  // 11. Update title & check slug update
  const upd = await req(`/posts/${post.id}`, {
    method: 'PATCH',
    token: token1,
    body: { title: `Updated Smoke Title ${stamp}` },
  });
  const newSlug = upd.data.data?.post?.slug;
  assert(
    'PATCH /posts/:id updates title and slug',
    upd.status === 200 && newSlug !== post.slug,
    `newSlug=${newSlug}`
  );

  // 12. Unpublish hides from public
  const unpub = await req(`/posts/${post.id}/unpublish`, { method: 'PATCH', token: token1 });
  assert('Unpublish moves post to DRAFT (200)', unpub.status === 200 && unpub.data.data?.post?.status === 'DRAFT');
  const afterUnpub = await req(`/posts/${newSlug}`);
  assert('Unpublished post hidden from public (404)', afterUnpub.status === 404, `status=${afterUnpub.status}`);

  // 13. Delete own post
  const del = await req(`/posts/${post.id}`, { method: 'DELETE', token: token1 });
  assert('Author can delete own post (200)', del.status === 200, `status=${del.status}`);

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nSUMMARY: ${results.length - failed}/${results.length} passed.`);
  if (failed > 0) process.exitCode = 1;
} finally {
  await prisma.user.deleteMany({ where: { email: { in: [u1Email, u2Email] } } });
  await prisma.$disconnect();
  console.log('Cleaned up temporary post smoke test users.');
}
