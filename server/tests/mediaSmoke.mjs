import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const BASE = 'http://127.0.0.1:5000/api/v1';
const prisma = new PrismaClient();
const stamp = Date.now();
const strongPass = 'TestPass@1234';

const u1Email = `medu1_${stamp}@example.com`;
const u1Name = `mu1_${stamp}`.slice(0, 26);
const u2Email = `medu2_${stamp}@example.com`;
const u2Name = `mu2_${stamp}`.slice(0, 26);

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
  const user = await prisma.user.update({ where: { email }, data: { isVerified: true } });
  const login = await req('/auth/login', {
    method: 'POST',
    body: { identifier: email, password: strongPass },
  });
  return { token: login.data.data?.accessToken, userId: user.id };
}

try {
  // 1. Guest access rejected
  const g1 = await req('/media');
  assert('Guest GET /media rejected (401)', g1.status === 401, `status=${g1.status}`);

  const u1 = await createAndLogin(u1Email, u1Name, 'Media User One');
  const u2 = await createAndLogin(u2Email, u2Name, 'Media User Two');

  // 2. Authenticated media list
  const listEmpty = await req('/media?page=1&limit=8&type=all&sort=newest', { token: u1.token });
  assert(
    'GET /media returns paginated payload (200)',
    listEmpty.status === 200 && Array.isArray(listEmpty.data.data?.media) && listEmpty.data.data?.meta?.page === 1,
    `status=${listEmpty.status}`
  );

  // 3. Upload without Cloudinary env returns honest 503
  const formData = new FormData();
  const tinyPng = new Blob(
    [Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082', 'hex')],
    { type: 'image/png' }
  );
  formData.append('file', tinyPng, 'sample.png');
  const upRes = await fetch(`${BASE}/media/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${u1.token}` },
    body: formData,
  });
  assert('POST /media/upload without Cloudinary returns honest 503', upRes.status === 503, `status=${upRes.status}`);

  // 4. Ownership checks on a synthetic DB media record
  const mediaRow = await prisma.media.create({
    data: {
      userId: u1.userId,
      filename: 'smoke_image.png',
      url: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      publicId: `smoke_pub_${stamp}`,
      mimeType: 'image/png',
      size: 1024,
      width: 400,
      height: 300,
      altText: 'Smoke test image',
    },
  });

  const u1Search = await req('/media?search=smoke_image&type=png', { token: u1.token });
  assert('Search & filter returns owner media (200)', u1Search.status === 200 && u1Search.data.data?.media?.length === 1);

  const u2Get = await req(`/media/${mediaRow.id}`, { token: u2.token });
  assert('Other user GET /media/:id blocked (403)', u2Get.status === 403, `status=${u2Get.status}`);

  const u2Del = await req(`/media/${mediaRow.id}`, { method: 'DELETE', token: u2.token });
  assert('Other user DELETE /media/:id blocked (403)', u2Del.status === 403, `status=${u2Del.status}`);

  const u1Del = await req(`/media/${mediaRow.id}`, { method: 'DELETE', token: u1.token });
  assert('Owner DELETE /media/:id succeeds (200)', u1Del.status === 200, `status=${u1Del.status}`);

  // 5. Phase 7 sanitization check (keeps safe tags + YouTube embed, strips untrusted iframe & script)
  const postRes = await req('/posts', {
    method: 'POST',
    token: u1.token,
    body: {
      title: `Phase7 Sanitize ${stamp}`,
      content:
        '<p>H<sub>2</sub>O and x<sup>2</sup></p>' +
        '<iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ"></iframe>' +
        '<iframe src="https://evil.example.com/phish"></iframe>' +
        '<script>alert(1)</script>',
      status: 'DRAFT',
    },
  });
  const savedHtml = postRes.data.data?.post?.content || '';
  assert(
    'Sanitizer keeps sub/sup & YouTube embed, strips script & evil iframe',
    postRes.status === 201 &&
      savedHtml.includes('<sub>') &&
      savedHtml.includes('<sup>') &&
      savedHtml.includes('youtube.com') &&
      !savedHtml.includes('evil.example.com') &&
      !savedHtml.includes('<script>'),
    `status=${postRes.status}`
  );

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nSUMMARY: ${results.length - failed}/${results.length} passed.`);
  if (failed > 0) process.exitCode = 1;
} finally {
  await prisma.user.deleteMany({ where: { email: { in: [u1Email, u2Email] } } });
  await prisma.$disconnect();
  console.log('Cleaned up temporary media smoke test users.');
}
