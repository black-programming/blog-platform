import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const BASE = 'http://127.0.0.1:5000/api/v1';
const prisma = new PrismaClient();
const stamp = Date.now();
const testEmail = `profsmoke_${stamp}@example.com`;
const testUsername = `prof_${stamp}`.slice(0, 26);
const newUsername = `prof2_${stamp}`.slice(0, 26);
const strongPass = 'TestPass@1234';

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
  // 1. Guest access rejected
  const guestGet = await req('/users/me');
  assert('Guest GET /users/me rejected (401)', guestGet.status === 401, `status=${guestGet.status}`);
  const guestPatch = await req('/users/me', { method: 'PATCH', body: { name: 'Hacker' } });
  assert('Guest PATCH /users/me rejected (401)', guestPatch.status === 401, `status=${guestPatch.status}`);

  // 2. Register, verify, login test user
  await req('/auth/register', {
    method: 'POST',
    body: { name: 'Profile Tester', username: testUsername, email: testEmail, password: strongPass, confirmPassword: strongPass },
  });
  await prisma.user.update({ where: { email: testEmail }, data: { isVerified: true } });
  const login = await req('/auth/login', {
    method: 'POST',
    body: { identifier: testEmail, password: strongPass },
  });
  const token = login.data.data?.accessToken;
  assert('Test user signed in', login.status === 200 && Boolean(token), `status=${login.status}`);

  // 3. Get own profile
  const me = await req('/users/me', { token });
  assert(
    'GET /users/me returns safe profile (no password)',
    me.status === 200 && !me.data.data?.user?.password && me.data.data?.user?.username === testUsername,
    `status=${me.status}`
  );

  // 4. Update profile + attempt mass assignment
  const upd = await req('/users/me', {
    method: 'PATCH',
    token,
    body: {
      name: 'Updated Name',
      username: newUsername,
      bio: 'Building BlogSphere with React and Prisma.',
      website: 'https://blogsphere.example.com',
      location: 'Chennai, India',
      socialLinks: {
        linkedin: 'https://linkedin.com/in/example',
        github: 'https://github.com/example',
        twitter: 'https://x.com/example',
      },
      role: 'ADMIN',
      isVerified: false,
      isActive: false,
    },
  });
  const updatedUser = upd.data.data?.user;
  assert(
    'PATCH /users/me updates allowed fields & blocks mass assignment',
    upd.status === 200 &&
      updatedUser?.name === 'Updated Name' &&
      updatedUser?.username === newUsername &&
      updatedUser?.role === 'USER' &&
      updatedUser?.isVerified === true &&
      updatedUser?.isActive === true,
    `status=${upd.status}, role=${updatedUser?.role}`
  );

  // 5. Invalid URLs rejected
  const badUrl = await req('/users/me', {
    method: 'PATCH',
    token,
    body: { website: 'not-a-valid-url', socialLinks: { github: 'ftp://bad' } },
  });
  assert('Invalid website & social URLs rejected (422)', badUrl.status === 422, `status=${badUrl.status}`);

  // 6. Check username availability
  const checkSelf = await req(`/users/check-username/${newUsername}`, { token });
  assert(
    'Own username returns available=true when authenticated',
    checkSelf.status === 200 && checkSelf.data.data?.available === true,
    `available=${checkSelf.data.data?.available}`
  );
  const checkGuest = await req(`/users/check-username/${newUsername}`);
  assert(
    'Taken username returns available=false for guest',
    checkGuest.status === 200 && checkGuest.data.data?.available === false,
    `available=${checkGuest.data.data?.available}`
  );

  // 7. Public profile excludes private fields
  const pub = await req(`/users/${newUsername}`);
  const p = pub.data.data?.profile;
  assert(
    'Public profile hides email/role/password and includes stats',
    pub.status === 200 &&
      p?.name === 'Updated Name' &&
      !p?.email &&
      !p?.role &&
      !p?.password &&
      pub.data.data?.stats?.publishedPosts === 0,
    `status=${pub.status}`
  );

  // 8. Nonexistent public profile returns 404
  const notFound = await req('/users/no_such_author_999999');
  assert('Nonexistent author returns 404', notFound.status === 404, `status=${notFound.status}`);

  // 9. Remove avatar endpoint works safely
  const rmAvatar = await req('/users/me/avatar', { method: 'DELETE', token });
  assert('DELETE /users/me/avatar succeeds (200)', rmAvatar.status === 200, `status=${rmAvatar.status}`);

  // 10. Upload avatar without Cloudinary config returns honest 503
  const formData = new FormData();
  const tinyPng = new Blob(
    [Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082', 'hex')],
    { type: 'image/png' }
  );
  formData.append('avatar', tinyPng, 'avatar.png');
  const uploadRes = await fetch(`${BASE}/users/me/avatar`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  assert(
    'Avatar upload without Cloudinary env returns honest 503',
    uploadRes.status === 503,
    `status=${uploadRes.status}`
  );

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nSUMMARY: ${results.length - failed}/${results.length} passed.`);
  if (failed > 0) process.exitCode = 1;
} finally {
  await prisma.user.deleteMany({ where: { email: testEmail } });
  await prisma.$disconnect();
  console.log('Cleaned up temporary profile smoke test user.');
}
