# BlogSphere — System Architecture

## 1. Three-Layer Architecture

BlogSphere keeps its frontend (`client/`), backend (`server/`), and PostgreSQL database decoupled and independently maintainable.

```text
React Frontend (client/ — Vite + Axios)
        ↓  HTTP / JSON (CORS + credentials)
Express REST API (server/ — /api/v1)
        ↓  Helmet → CORS → Rate Limit → Body Parser → Logger → Routes → Controllers
Centralized Prisma Client (server/src/config/database.js)
        ↓
PostgreSQL Database (local blogsphere_db or Supabase PostgreSQL)
```

## 2. Backend Request Lifecycle

1. **Security & Transport Middleware (`src/app.js`):**
   - `helmet()` sets hardened HTTP response headers.
   - `cors()` restricts browser origins to `CLIENT_URL` (plus `localhost`/`127.0.0.1:5173` in development).
   - `express-rate-limit` caps requests to `/api` (200 req / 15 min window).
   - `express.json({ limit: '1mb' })`, `express.urlencoded({ limit: '1mb' })`, and `cookieParser()`.
   - `morgan` logs HTTP requests (`dev` locally, `combined` in production).
2. **Routing (`src/routes/index.js`):**
   - Active in Phase 3: `/api/v1/health` → `healthRoutes.js` → `healthController.js`.
   - Placeholder routers returning `501 Not Implemented`: `/auth`, `/users`, `/posts`, `/categories`, `/tags`, `/comments`, `/likes`, `/bookmarks`, `/follows`, `/notifications`.
3. **Database Layer (`src/config/database.js`):**
   - Single shared `PrismaClient` instance stored on `globalThis` in development to prevent pool exhaustion across hot reloads.
   - `checkDatabaseHealth()` executes `SELECT 1` to report real database status.
4. **Error Handling:**
   - `notFoundMiddleware` forwards unknown routes as `ApiError(404)`.
   - `errorMiddleware` maps Prisma errors (`P2002`, `P2025`, `P2003`, init & validation errors), malformed JSON, and CORS rejections into consistent JSON responses. Stack traces are never exposed in production.

## 3. Server Lifecycle (`src/server.js`)

- Loads and validates environment variables (`validateEnv()`).
- Connects to PostgreSQL via Prisma (`connectDatabase()`).
- Starts the HTTP server on `PORT` (default `5000`).
- Handles `SIGINT` and `SIGTERM` gracefully by closing the HTTP server and disconnecting Prisma.

## 4. Frontend-Backend Communication

- [`client/src/services/api.js`](../client/src/services/api.js) reads `import.meta.env.VITE_API_URL` (default `http://localhost:5000/api/v1`).
- Sends JSON headers and `withCredentials: true`.
- Normalizes Axios errors into `{ status, code, message, data }`.
- [`client/src/services/healthService.js`](../client/src/services/healthService.js) exposes `checkApiHealth()` for verifying connectivity against `GET /api/v1/health`.
- Authentication headers/token interceptors are intentionally deferred to Phase 4.

## 5. Authentication & JWT Lifecycle (Phase 4)

- **Access Token:** Short-lived JWT (`15m`), held strictly in frontend **memory** (`client/src/services/api.js`), never persisted to `localStorage`.
- **Refresh Token:** Long-lived JWT (`7d`), stored in an **HttpOnly, SameSite** cookie scoped to `/api/v1/auth` (`Secure` in production), with only its SHA-256 hash saved in the PostgreSQL `sessions` table.
- **Session Restoration:** On app mount, `AuthContext` calls `POST /api/v1/auth/refresh` through a single-flight shared promise so simultaneous requests never trigger duplicate refreshes or infinite retry loops.
- **Rotation & Reuse Detection:** Every `/auth/refresh` atomically revokes the old session and issues a new one. Presenting a revoked or mismatched token revokes all sessions for that user.
## 6. Profile Management & Cloudinary Upload Flow (Phase 5)

- **Private Profile (`GET`/`PATCH /api/v1/users/me`):** Protected by `authenticateUser` + `verifyAccountStatus` with a strict field allowlist in `userService.js` to prevent mass assignment.
- **Public Author Profile (`GET /api/v1/users/:username`):** Returns only public-safe fields (never `email`, `role`, `isActive`, or `password`) plus Prisma `_count` aggregates.
- **Avatar Uploads (`POST /api/v1/users/me/avatar`):**
  1. Multer validates MIME type (`JPG`, `JPEG`, `PNG`, `WebP`) and max size (`5 MB`) into temporary `server/uploads/` with a randomized filename.
  2. Server uploads to Cloudinary (`blogsphere/avatars`, 400×400 face-crop, auto quality/format).
  3. PostgreSQL stores only `avatar` (`secure_url`) and `avatarPublicId`.
  4. Previous Cloudinary asset is deleted after DB update succeeds; temp file is always removed in a `finally` block.
## 7. Blog Post Lifecycle, Editor & Cover Upload (Phase 6)

- **Rich Text Editor (`client/src/components/editor/RichTextEditor.jsx`):** Built on TipTap (`StarterKit`, `Underline`, `Link`, `Image`, `Placeholder`) storing sanitized HTML.
- **Dual-Layer XSS Protection:** Server sanitizes all HTML with `sanitize-html` before persisting to PostgreSQL (`server/src/utils/postHelpers.js`); frontend sanitizes with `DOMPurify` before rendering previews (`client/src/utils/postUtils.js`).
- **Draft Privacy:** Public `GET /api/v1/posts` strictly filters `status: 'PUBLISHED'`. Drafts accessed via `GET /api/v1/posts/:slug` return `404` to guests and non-owner users.
## 8. Advanced Editor, Media Library & Autosave (Phase 7)

- **Advanced TipTap Editor (`AdvancedEditor.jsx`):** Headings 1–4, formatting marks, alignment, lists, blockquote, divider, syntax-highlighted code blocks (`lowlight`), text/highlight colors, sub/sup, custom `FigureImage` node (alt, caption, alignment, width presets), floating `EditorBubbleMenu`, `LinkDialog`, `ImageUploadDialog`, `FullscreenEditor`, and `EditorStatusBar`.
- **Safe Debounced Autosave:** `PostEditorForm.jsx` debounces draft saves by 3 seconds, tracks `postIdRef` to avoid duplicate posts, and uses a monotonic `saveSeqRef` counter so stale responses never overwrite newer content.
- **Media Library (`/api/v1/media`):** Ownership-scoped Multer → Cloudinary uploads (`JPG`/`JPEG`/`PNG`/`WebP`/`GIF`, max 5 MB) with search, type filter, sort, pagination, and safe deletion.
## 9. Blog Feed, Search, Trending & View Tracking (Phase 8)

- **Dynamic Discovery:** `HomePage`, `ExplorePage`, `CategoriesPage`, `CategoryDetailPage`, and `BlogDetailPage` consume live PostgreSQL data via Express APIs (`/posts/featured`, `/posts/trending`, `/posts/popular`, `/posts/search`, `/categories/:slug`, `/users/popular-authors`).
- **Trending Score:** Transparent 30-day engagement formula: `viewsCount + (likes * 3) + (comments * 4) + (bookmarks * 2)`.
- **Deduplicated Views:** `POST /api/v1/posts/:slug/view` uses a 30-minute in-memory TTL cache keyed by `viewerKey:slug` (`user.id` or client IP) to prevent repeat accidental increments.
- **Featured Management:** Only `ADMIN` users can toggle `isFeatured` via `PATCH /api/v1/posts/:id/featured`.
## 10. Comments, Soft-Deletion & Notification Prep (Phase 9)

- **Comment Hierarchy:** One-level nested replies enforced in `commentService.js` (replying to a reply returns `400 NESTED_REPLY_LIMIT`).
- **Soft Deletion:** Deleting a comment sets `status = 'DELETED'` instead of cascading away child replies. Public listings return deleted parent placeholders only when visible replies exist.
- **Safety:** Comment text is stripped of all HTML tags via `sanitize-html` (`allowedTags: []`), capped at `1500` characters, and rate-limited (`25 req / 5 min`).
## 11. Likes, Bookmarks & Following System (Phase 10)

- **Database Uniqueness:** Existing `Like`, `Bookmark`, and `Follow` models enforce `@@unique` constraints at PostgreSQL level (`[userId, postId]` and `[followerId, followingId]`).
- **Self-Follow Prevention:** `followUser` explicitly rejects `targetUserId === currentUser.id` with `400 SELF_FOLLOW_NOT_ALLOWED`.
- **Personalized Following Feed:** `GET /api/v1/posts/following` fetches only `PUBLISHED` posts from followed author IDs with pagination.
- **Optimistic UI with Rollback:** `LikeButton`, `BookmarkButton`, and `FollowButton` update state immediately and automatically revert if the API request fails.
## 12. Real-Time Notifications & Preferences (Phase 11)

- **Socket.IO (`server/src/config/socket.js`):** Authenticates every socket handshake using JWT access tokens and isolates each client strictly to room `user:{userId}`.
- **Centralized Generator (`server/src/services/notificationService.js`):** Enforces user preferences (`NotificationPreference`), prevents self-notifications, deduplicates likes/follows, stores optional `postId`/`commentId` (`onDelete: SetNull` so deleted content never breaks history), and emits `notification:new` & `notification:unread_count`.
## 13. Complete User Dashboard & Analytics (Phase 12)

- **Strictly User-Scoped Aggregation:** Every `/api/v1/dashboard/*` endpoint filters exclusively by `req.user.id` (no cross-user data leaks).
- **Honest Analytics:** Daily/monthly time-series charts (`AnalyticsChart.jsx`, pure Tailwind/HTML with zero extra chart library deps) plot real `Like` and `Comment` timestamps. `Post.viewsCount` is reported accurately as an aggregate total (`hasHistoricalViews: false`) without fabricating daily view data.
- **Collapsible Sidebar Navigation:** `Sidebar.jsx` supports desktop collapse (`72px` icon rail) and mobile slide-over drawer across all 10 writer dashboard sections.

## 14. Admin Dashboard, RBAC & Moderation System (Phase 13)

- **Backend-Enforced RBAC:** Every `/api/v1/admin/*` route chains `authenticateUser`, `verifyAccountStatus`, and `authorizeRole('ADMIN')`. Frontend `AdminRoute` is purely UX; all authorization is enforced server-side.
- **Safety Guards:** `adminService.js` blocks self-suspension, self-demotion, self-deletion, and any action that would remove or deactivate the **final active `ADMIN` account**.
- **Audit Logging:** Sensitive administrative actions (role changes, suspensions, post/comment moderation, category mutations, report reviews, settings updates) are persisted to `AdminAuditLog` via `logAdminAction()`.
- **Content Reporting Workflow:** Verified users can report published posts or comments via `POST /api/v1/reports` (self-reporting and duplicate active reports blocked). Admins review, resolve, or dismiss reports in `/admin/reports`.
- **Distinct Admin Shell:** `AdminLayout.jsx` adds an indigo → violet → fuchsia accent strip, `ADMIN` console badge, and collapsible 9-item sidebar while preserving BlogSphere light/dark theming.
