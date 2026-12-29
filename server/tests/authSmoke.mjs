import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const BASE = 'http://127.0.0.1:5000/api/v1';
const prisma = new PrismaClient();
const stamp = Date.now();
const testEmail = `authsmoke_${stamp}@example.com`;
const testUsername = `smoke_${stamp}`.slice(0, 28);
const strongPass = 'TestPass@1234';

const results = [];
const assert = (name, cond, detail = '') => {
  results.push({ name, ok: Boolean(cond), detail });
  console.log(`${cond ? 'PASS' : 'FAIL'} - ${name}${detail ? ` (${detail})` : ''}`);
};

const req = async (path, { method = 'GET', body, token, cookie } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookie = res.headers.get('set-cookie') || '';
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data, setCookie };
};

const extractRefreshCookie = (setCookie) => {
  const match = setCookie.match(/blogsphere_refresh_token=[^;]+/);
  return match ? match[0] : '';
};

try {
  // 1. Health check
  const h = await req('/health');
  assert('Health endpoint connected', h.status === 200 && h.data.database === 'connected', `status=${h.status}`);

  // 2. Weak password rejected
  const weak = await req('/auth/register', {
    method: 'POST',
    body: { name: 'Test User', username: testUsername, email: testEmail, password: 'weak', confirmPassword: 'weak' },
  });
  assert('Weak password rejected (422)', weak.status === 422, `status=${weak.status}`);

  // 3. Valid registration (attempting role escalation to ADMIN)
  const reg = await req('/auth/register', {
    method: 'POST',
    body: {
      name: 'Smoke Test User',
      username: testUsername,
      email: testEmail,
      password: strongPass,
      confirmPassword: strongPass,
      role: 'ADMIN',
    },
  });
  assert(
    'Valid registration (201) forces USER role',
    reg.status === 201 && reg.data.data?.user?.role === 'USER',
    `status=${reg.status}, role=${reg.data.data?.user?.role}`
  );

  // 4. Duplicate email rejected
  const dupEmail = await req('/auth/register', {
    method: 'POST',
    body: { name: 'Dup', username: `${testUsername}x`, email: testEmail, password: strongPass, confirmPassword: strongPass },
  });
  assert('Duplicate email rejected (409)', dupEmail.status === 409, `status=${dupEmail.status}`);

  // 5. Duplicate username rejected
  const dupUser = await req('/auth/register', {
    method: 'POST',
    body: { name: 'Dup', username: testUsername, email: `x_${testEmail}`, password: strongPass, confirmPassword: strongPass },
  });
  assert('Duplicate username rejected (409)', dupUser.status === 409, `status=${dupUser.status}`);

  // 6. Invalid verification token rejected
  const badVerify = await req('/auth/verify-email', { method: 'POST', body: { token: 'invalid_token_123' } });
  assert('Invalid email verify token rejected (400)', badVerify.status === 400, `status=${badVerify.status}`);

  // 7. Unverified login blocked
  const unverified = await req('/auth/login', { method: 'POST', body: { identifier: testEmail, password: strongPass } });
  assert(
    'Unverified login blocked (403)',
    unverified.status === 403 && unverified.data.error?.code === 'EMAIL_NOT_VERIFIED',
    `status=${unverified.status}`
  );

  // 8. Wrong password returns generic 401
  const badPass = await req('/auth/login', { method: 'POST', body: { identifier: testEmail, password: 'WrongPassword@9' } });
  assert('Invalid credentials generic 401', badPass.status === 401, `status=${badPass.status}`);

  // Mark test user verified in DB (since SMTP is not configured in dev)
  await prisma.user.update({ where: { email: testEmail }, data: { isVerified: true } });

  // 9. Valid login
  const login = await req('/auth/login', { method: 'POST', body: { identifier: testUsername, password: strongPass } });
  const cookie1 = extractRefreshCookie(login.setCookie);
  const access1 = login.data.data?.accessToken;
  assert(
    'Verified login returns accessToken + HttpOnly cookie',
    login.status === 200 && Boolean(access1) && Boolean(cookie1) && login.setCookie.includes('HttpOnly'),
    `status=${login.status}`
  );

  // 10. /auth/me without token
  const meNoAuth = await req('/auth/me');
  assert('/auth/me without token rejected (401)', meNoAuth.status === 401, `status=${meNoAuth.status}`);

  // 11. /auth/me with valid Bearer token
  const meOk = await req('/auth/me', { token: access1 });
  assert(
    '/auth/me with valid token (200) hides password',
    meOk.status === 200 && !meOk.data.data?.user?.password,
    `status=${meOk.status}`
  );

  // 12. Refresh token rotation
  const ref1 = await req('/auth/refresh', { method: 'POST', cookie: cookie1 });
  const cookie2 = extractRefreshCookie(ref1.setCookie);
  assert(
    'Refresh rotation succeeds (200) with new cookie',
    ref1.status === 200 && Boolean(cookie2) && cookie2 !== cookie1,
    `status=${ref1.status}`
  );

  // 13. Reuse detection: replay old cookie1
  const reuse = await req('/auth/refresh', { method: 'POST', cookie: cookie1 });
  assert(
    'Refresh token reuse detected (401)',
    reuse.status === 401 && reuse.data.error?.code === 'REFRESH_TOKEN_REUSED',
    `status=${reuse.status}, code=${reuse.data.error?.code}`
  );

  // 14. Confirm cookie2 was also revoked due to reuse detection
  const afterReuse = await req('/auth/refresh', { method: 'POST', cookie: cookie2 });
  assert('All sessions revoked after reuse (401)', afterReuse.status === 401, `status=${afterReuse.status}`);

  // 15. Forgot password generic 200
  const forgot = await req('/auth/forgot-password', { method: 'POST', body: { email: 'nobody_exists@example.com' } });
  assert('Forgot password generic 200 (no enumeration)', forgot.status === 200, `status=${forgot.status}`);

  // 16. Reset password invalid token rejected
  const badReset = await req('/auth/reset-password', {
    method: 'POST',
    body: { token: 'nope', password: strongPass, confirmPassword: strongPass },
  });
  assert('Invalid reset token rejected (400)', badReset.status === 400, `status=${badReset.status}`);

  // 17. Logout clears cookie
  const logout = await req('/auth/logout', { method: 'POST', cookie: cookie2 });
  assert('Logout succeeds (200)', logout.status === 200, `status=${logout.status}`);

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nSUMMARY: ${results.length - failed}/${results.length} passed.`);
  if (failed > 0) process.exitCode = 1;
} finally {
  await prisma.user.deleteMany({ where: { email: testEmail } });
  await prisma.$disconnect();
  console.log('Cleaned up temporary smoke test user.');
}
