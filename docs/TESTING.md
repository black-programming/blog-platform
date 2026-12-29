# BlogSphere — Testing Guide

## 1. Automated Backend Integration & Regression Suites
All 11 live backend suites live in `server/tests/` and can be executed sequentially via:

```bash
cd server
npm test
```

| Suite | Coverage |
|---|---|
| `securitySmoke.mjs` | Security headers, `X-Request-Id`, disabled `X-Powered-By`, `Cache-Control: no-store`, CORS `403`, malformed JSON `400`, image magic-byte validation |
| `authSmoke.mjs` | Register, duplicate email/username `409`, weak password `422`, email verify token, unverified login `403`, login, `/auth/me`, refresh rotation, reuse detection, logout |
| `profileSmoke.mjs` | `GET`/`PATCH /users/me`, mass-assignment block, URL validation, username availability, public profile privacy, avatar `DELETE` & honest Cloudinary `503` |
| `postSmoke.mjs` | Categories/tags, draft/publish/unpublish lifecycle, XSS sanitization, draft privacy `404`, owner-only edit/delete `403`, slug updates, search |
| `mediaSmoke.mjs` | Owner-scoped media listing/search/delete, cross-user `403`, honest Cloudinary `503`, TipTap sanitization |
| `discoverySmoke.mjs` | Featured, trending, popular, popular authors privacy, `ADMIN`-only featured toggle, search & suggestions, category detail, deduplicated view tracking |
| `commentSmoke.mjs` | Guest read, auth create, empty/oversized `422`, XSS stripping, 1-level replies, edit/delete ownership, soft-delete placeholder, `COMMENT`/`REPLY` notifications |
| `engagementSmoke.mjs` | Idempotent like/unlike, bookmark/unbookmark, bookmark privacy, self-follow block, idempotent follow/unfollow, followers list privacy, following feed |
| `notificationSmoke.mjs` | Notification creation, unread count, mark read/read-all, delete/clear, preferences, JWT-authenticated Socket.IO delivery & room isolation |
| `dashboardSmoke.mjs` | User-scoped overview, recent activity, analytics (`7d`/`30d`/`90d`/`all`), top posts, engagement metrics |
| `adminSmoke.mjs` | Guest `401`, non-ADMIN `403`, overview stats, user search/suspend/activate, self-suspend/self-demote guards, post/comment moderation, category CRUD, report submit/self-report/resolve, analytics, audit log, settings |

> **Important:** Run backend suites against a **development or dedicated test database**, never production. All suites clean up their temporary test records automatically in `finally` blocks.

## 2. Frontend Checks
```bash
cd client
npm run lint
npm run build
```

## 3. Database Schema Validation
```bash
cd server
npx prisma validate
```

## 4. Untested / Deferred Coverage
- Automated React component unit tests (Vitest + React Testing Library) are not installed in `client/` yet.
- Playwright automated E2E browser scripts are not installed in this repo; Chrome remote debugging was unavailable in this environment during Phase 2.
- Live Cloudinary upload & live SMTP email delivery remain untested pending real credentials in `server/.env`.
