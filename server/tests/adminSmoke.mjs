import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { prisma } from '../src/config/database.js';
import { signAccessToken } from '../src/utils/tokens.js';

dotenv.config();

const BASE = 'http://127.0.0.1:5000/api/v1';
const runId = Date.now().toString(36);
let passed = 0;
let failed = 0;

function assert(cond, label, detail = '') {
  if (cond) {
    console.log(`PASS  ${label}`);
    passed += 1;
  } else {
    console.error(`FAIL  ${label}${detail ? ` — ${detail}` : ''}`);
    failed += 1;
  }
}

async function req(path, { method = 'GET', token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  return { status: res.status, json };
}

let adminUser = null;
let regularUser = null;
let testPost = null;
let testComment = null;
let testCategoryId = null;
let testReportId = null;
let originalSettings = null;

try {
  const passwordHash = await bcrypt.hash('SmokeTest!123', 10);

  adminUser = await prisma.user.create({
    data: {
      name: 'Smoke Admin',
      username: `smoke_admin_${runId}`,
      email: `smoke_admin_${runId}@example.com`,
      password: passwordHash,
      role: 'ADMIN',
      isVerified: true,
      isActive: true,
    },
  });

  regularUser = await prisma.user.create({
    data: {
      name: 'Smoke Writer',
      username: `smoke_user_${runId}`,
      email: `smoke_user_${runId}@example.com`,
      password: passwordHash,
      role: 'USER',
      isVerified: true,
      isActive: true,
    },
  });

  testPost = await prisma.post.create({
    data: {
      title: `Admin Smoke Post ${runId}`,
      slug: `admin-smoke-post-${runId}`,
      excerpt: 'Smoke test post for admin moderation.',
      content: '<p>Testing admin moderation workflow.</p>',
      status: 'PUBLISHED',
      publishedAt: new Date(),
      readingTime: 1,
      authorId: regularUser.id,
    },
  });

  testComment = await prisma.comment.create({
    data: {
      content: `Smoke test comment ${runId}`,
      postId: testPost.id,
      authorId: regularUser.id,
      status: 'VISIBLE',
    },
  });

  const adminToken = signAccessToken(adminUser);
  const userToken = signAccessToken(regularUser);

  // 1. Guest rejected (401)
  const guestRes = await req('/admin/overview');
  assert(guestRes.status === 401, 'Guest rejected from /admin/overview (401)', `got ${guestRes.status}`);

  // 2. Non-ADMIN rejected (403)
  const nonAdminRes = await req('/admin/overview', { token: userToken });
  assert(nonAdminRes.status === 403, 'Non-ADMIN rejected from /admin/overview (403)', `got ${nonAdminRes.status}`);

  // 3. Admin overview (200)
  const overviewRes = await req('/admin/overview', { token: adminToken });
  assert(
    overviewRes.status === 200 && overviewRes.json?.success && typeof overviewRes.json?.data?.stats?.totalUsers === 'number',
    'ADMIN overview returns real DB stats (200)',
    `got ${overviewRes.status}: ${JSON.stringify(overviewRes.json)}`
  );

  // 4. User list & search
  const usersRes = await req(`/admin/users?search=${encodeURIComponent(regularUser.username)}`, { token: adminToken });
  assert(
    usersRes.status === 200 && usersRes.json?.data?.users?.some((u) => u.id === regularUser.id),
    'ADMIN users search finds created user (200)',
    `got ${usersRes.status}`
  );

  // 5. Self-suspend & self-demote blocked
  const selfSuspendRes = await req(`/admin/users/${adminUser.id}/status`, {
    method: 'PATCH',
    token: adminToken,
    body: { isActive: false },
  });
  assert(selfSuspendRes.status === 400, 'ADMIN cannot suspend self (400)', `got ${selfSuspendRes.status}`);

  const selfDemoteRes = await req(`/admin/users/${adminUser.id}/role`, {
    method: 'PATCH',
    token: adminToken,
    body: { role: 'USER' },
  });
  assert(selfDemoteRes.status === 400, 'ADMIN cannot demote self (400)', `got ${selfDemoteRes.status}`);

  // 6. Suspend & reactivate regular user
  const suspendRes = await req(`/admin/users/${regularUser.id}/status`, {
    method: 'PATCH',
    token: adminToken,
    body: { isActive: false },
  });
  assert(
    suspendRes.status === 200 && suspendRes.json?.data?.user?.isActive === false,
    'ADMIN suspends regular user (200)',
    `got ${suspendRes.status}`
  );

  const activateRes = await req(`/admin/users/${regularUser.id}/status`, {
    method: 'PATCH',
    token: adminToken,
    body: { isActive: true },
  });
  assert(
    activateRes.status === 200 && activateRes.json?.data?.user?.isActive === true,
    'ADMIN reactivates regular user (200)',
    `got ${activateRes.status}`
  );

  // 7. Post moderation (FEATURE -> UNFEATURE -> UNPUBLISH -> PUBLISH)
  const featRes = await req(`/admin/posts/${testPost.id}/moderate`, {
    method: 'PATCH',
    token: adminToken,
    body: { action: 'FEATURE' },
  });
  assert(featRes.status === 200 && featRes.json?.data?.post?.isFeatured === true, 'ADMIN features post (200)');

  const unpubRes = await req(`/admin/posts/${testPost.id}/moderate`, {
    method: 'PATCH',
    token: adminToken,
    body: { action: 'UNPUBLISH' },
  });
  assert(unpubRes.status === 200 && unpubRes.json?.data?.post?.status === 'DRAFT', 'ADMIN unpublishes post (200)');

  await req(`/admin/posts/${testPost.id}/moderate`, {
    method: 'PATCH',
    token: adminToken,
    body: { action: 'PUBLISH' },
  });

  // 8. Comment moderation (HIDE -> RESTORE)
  const hideRes = await req(`/admin/comments/${testComment.id}/moderate`, {
    method: 'PATCH',
    token: adminToken,
    body: { action: 'HIDE' },
  });
  assert(hideRes.status === 200 && hideRes.json?.data?.comment?.status === 'HIDDEN', 'ADMIN hides comment (200)');

  const restoreRes = await req(`/admin/comments/${testComment.id}/moderate`, {
    method: 'PATCH',
    token: adminToken,
    body: { action: 'RESTORE' },
  });
  assert(restoreRes.status === 200 && restoreRes.json?.data?.comment?.status === 'VISIBLE', 'ADMIN restores comment (200)');

  // 9. Category CRUD + duplicate check
  const catName = `SmokeCat ${runId}`;
  const catSlug = `smokecat-${runId}`;
  const createCatRes = await req('/admin/categories', {
    method: 'POST',
    token: adminToken,
    body: { name: catName, slug: catSlug, description: 'Temporary smoke category' },
  });
  testCategoryId = createCatRes.json?.data?.category?.id || null;
  assert(createCatRes.status === 201 && Boolean(testCategoryId), 'ADMIN creates category (201)', `got ${createCatRes.status}`);

  const dupCatRes = await req('/admin/categories', {
    method: 'POST',
    token: adminToken,
    body: { name: catName, slug: catSlug },
  });
  assert(dupCatRes.status === 409, 'Duplicate category rejected (409)', `got ${dupCatRes.status}`);

  const delCatRes = await req(`/admin/categories/${testCategoryId}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert(delCatRes.status === 200, 'ADMIN deletes category (200)', `got ${delCatRes.status}`);
  testCategoryId = null;

  // 10. Report submit + self-report block + admin review
  const selfReportRes = await req('/reports', {
    method: 'POST',
    token: userToken,
    body: { targetType: 'POST', targetId: testPost.id, reason: 'SPAM' },
  });
  assert(selfReportRes.status === 400, 'Self-report blocked (400)', `got ${selfReportRes.status}`);

  const reportRes = await req('/reports', {
    method: 'POST',
    token: adminToken,
    body: { targetType: 'POST', targetId: testPost.id, reason: 'SPAM', description: 'Smoke report' },
  });
  testReportId = reportRes.json?.data?.report?.id || null;
  assert(reportRes.status === 201 && Boolean(testReportId), 'Authenticated user submits report (201)', `got ${reportRes.status}`);

  const reviewRes = await req(`/admin/reports/${testReportId}`, {
    method: 'PATCH',
    token: adminToken,
    body: { status: 'RESOLVED', moderationNotes: 'Verified in smoke test' },
  });
  assert(reviewRes.status === 200 && reviewRes.json?.data?.report?.status === 'RESOLVED', 'ADMIN resolves report (200)');

  // 11. Analytics, activity audit log, settings
  const analyticsRes = await req('/admin/analytics?range=30d', { token: adminToken });
  assert(analyticsRes.status === 200 && analyticsRes.json?.success, 'ADMIN analytics responds (200)', `got ${analyticsRes.status}`);

  const activityRes = await req('/admin/activity?page=1&limit=10', { token: adminToken });
  assert(
    activityRes.status === 200 && Array.isArray(activityRes.json?.data?.logs) && activityRes.json.data.logs.length > 0,
    'ADMIN activity audit log records actions (200)',
    `got ${activityRes.status}`
  );

  const getSettingsRes = await req('/admin/settings', { token: adminToken });
  originalSettings = getSettingsRes.json?.data?.settings || null;
  assert(getSettingsRes.status === 200 && Boolean(originalSettings), 'ADMIN get settings (200)', `got ${getSettingsRes.status}`);

  const patchSettingsRes = await req('/admin/settings', {
    method: 'PATCH',
    token: adminToken,
    body: { platformName: 'BlogSphere Smoke' },
  });
  assert(
    patchSettingsRes.status === 200 && patchSettingsRes.json?.data?.settings?.platformName === 'BlogSphere Smoke',
    'ADMIN update settings (200)',
    `got ${patchSettingsRes.status}`
  );
} catch (err) {
  console.error('UNEXPECTED ERROR:', err);
  failed += 1;
} finally {
  // Cleanup temporary test data
  try {
    if (originalSettings) {
      await req('/admin/settings', {
        method: 'PATCH',
        token: adminUser ? signAccessToken(adminUser) : undefined,
        body: {
          platformName: originalSettings.platformName,
          platformDescription: originalSettings.platformDescription,
          allowRegistration: originalSettings.allowRegistration,
          requirePostReview: originalSettings.requirePostReview,
          defaultPostStatus: originalSettings.defaultPostStatus,
          maintenanceMode: originalSettings.maintenanceMode,
          commentsEnabled: originalSettings.commentsEnabled,
        },
      }).catch(() => {});
    }
    if (testReportId) await prisma.report.deleteMany({ where: { id: testReportId } });
    if (testCategoryId) await prisma.category.deleteMany({ where: { id: testCategoryId } });
    if (adminUser) await prisma.adminAuditLog.deleteMany({ where: { adminId: adminUser.id } });
    if (testComment) await prisma.comment.deleteMany({ where: { id: testComment.id } });
    if (testPost) await prisma.post.deleteMany({ where: { id: testPost.id } });
    if (regularUser) await prisma.user.deleteMany({ where: { id: regularUser.id } });
    if (adminUser) await prisma.user.deleteMany({ where: { id: adminUser.id } });
  } catch (cleanupErr) {
    console.error('CLEANUP WARNING:', cleanupErr.message);
  }
  await prisma.$disconnect();
}

console.log(`\nResult: ${passed}/${passed + failed} passed`);
if (failed > 0) process.exit(1);
