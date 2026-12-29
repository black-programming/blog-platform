# BlogSphere — API Documentation

> **Base URL (Development):** `http://localhost:5000/api/v1`  
> **Phase 4 Status:** `/health` and the complete **`/auth`** module are **live** and connected to PostgreSQL via Prisma ORM.

## Response Envelope

**Success:**
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [{ "field": "email", "message": "Please provide a valid email address." }]
}
```

## 1. Health

| Method | Endpoint | Access | Status Codes |
|---|---|---|---|
| `GET` | `/health` | Public | `200`, `503` |

## 2. Authentication (`/auth`)

| Method | Endpoint | Access | Description | Status Codes |
|---|---|---|---|---|
| `POST` | `/auth/register` | Public (rate-limited) | Register `USER`, hash password, create hashed verification token & send email | `201`, `409`, `422`, `429` |
| `POST` | `/auth/verify-email` | Public (rate-limited) | Verify email with token (single-use, 24h TTL) | `200`, `400`, `422`, `429` |
| `POST` | `/auth/resend-verification` | Public (rate-limited) | Resend verification link (generic response) | `200`, `422`, `429` |
| `POST` | `/auth/login` | Public (rate-limited) | Login by email/username; issues `15m` access token + `7d` HttpOnly refresh cookie | `200`, `401`, `403`, `422`, `429` |
| `POST` | `/auth/refresh` | HttpOnly Cookie | Rotate refresh token & issue new access token; detects reuse & revokes all sessions | `200`, `401`, `403` |
| `POST` | `/auth/logout` | Cookie | Revoke current session & clear refresh cookie | `200` |
| `POST` | `/auth/logout-all` | Bearer JWT (Verified) | Revoke all active sessions for current user | `200`, `401`, `403` |
| `GET` | `/auth/me` | Bearer JWT (Verified) | Return authenticated user profile (no password hash) | `200`, `401`, `403` |
| `POST` | `/auth/forgot-password` | Public (rate-limited) | Create hashed 1h reset token & send email (generic response) | `200`, `422`, `429` |
| `POST` | `/auth/reset-password` | Public (rate-limited) | Reset password, invalidate token, revoke all sessions | `200`, `400`, `422`, `429` |

### Key Request Bodies
- **Register:** `{ name, username, email, password, confirmPassword }`
- **Login:** `{ identifier, password }`
- **Verify Email:** `{ token }`
- **Resend Verification / Forgot Password:** `{ email }`
- **Reset Password:** `{ token, password, confirmPassword }`

## 3. User Profiles (`/users`) — Phase 5 (Live)

| Method | Endpoint | Access | Description | Status Codes |
|---|---|---|---|---|
| `GET` | `/users/me` | Bearer JWT (Verified) | Get current authenticated user's profile (no password hash) | `200`, `401`, `403`, `404` |
| `PATCH` | `/users/me` | Bearer JWT (Verified) | Update `name`, `username`, `bio`, `website`, `location`, `socialLinks` (blocks `role`, `isVerified`, `isActive`, `password`, `email`, `id`) | `200`, `401`, `403`, `409`, `422` |
| `POST` | `/users/me/avatar` | Bearer JWT (Verified) | Upload avatar (`JPG`/`JPEG`/`PNG`/`WebP`, max 5 MB) via Multer → Cloudinary | `200`, `400`, `401`, `403`, `503` |
| `DELETE` | `/users/me/avatar` | Bearer JWT (Verified) | Remove avatar reference and delete Cloudinary asset when safe | `200`, `401`, `403` |
| `GET` | `/users/check-username/:username` | Public (optional JWT) | Check username availability (excludes current user when authenticated) | `200`, `422` |
| `GET` | `/users/:username` | Public | Get public author profile, post/follower/following counts & published posts (no email/private flags) | `200`, `404`, `422` |

## 4. Blog Posts, Categories & Tags (`/posts`, `/categories`, `/tags`) — Phase 6 (Live)

| Method | Endpoint | Access | Description | Status Codes |
|---|---|---|---|---|
| `GET` | `/posts/featured` | Public | Admin-curated featured published posts (falls back to latest published) | `200` |
| `GET` | `/posts/trending` | Public | Trending published posts (30-day window; `views + likes*3 + comments*4 + bookmarks*2`) | `200` |
| `GET` | `/posts/popular` | Public | Popular published posts ordered by likes & views | `200` |
| `GET` | `/posts/search` | Public | Deep case-insensitive search (`?q=`, `?suggest=true`, `?page=`, `?limit=`) across title, excerpt, content, author, category & tags | `200` |
| `POST` | `/posts/:slug/view` | Public (optional JWT) | Lightweight deduplicated view count increment (30 min window per viewer+slug) | `200`, `404` |
| `PATCH` | `/posts/:id/featured` | `ADMIN` | Toggle `isFeatured` flag on a post | `200`, `401`, `403`, `404` |
| `GET` | `/categories/:slug` | Public | Category metadata + paginated published posts | `200`, `404` |
| `GET` | `/users/popular-authors` | Public | Public authors ordered by published post count & followers | `200` |
| `GET` | `/posts` | Public | List published posts (`?page=`, `?limit=`, `?search=`, `?category=`, `?tag=`, `?sort=latest\|oldest\|popular\|most-viewed\|reading-time`) | `200`, `422` |
| `GET` | `/posts/my-posts` | Bearer JWT (Verified) | List current user's drafts & published posts + counts | `200`, `401`, `403` |
| `GET` | `/posts/id/:id` | Owner / `ADMIN` | Load single post by ID for editor | `200`, `401`, `403`, `404` |
| `GET` | `/posts/:slug` | Public (published) / Owner or `ADMIN` (draft) | Get single post by slug | `200`, `404` |
| `POST` | `/posts` | Bearer JWT (Verified) | Create draft or published post (sanitizes HTML, unique slug, reading time) | `201`, `400`, `401`, `403`, `422` |
| `PATCH` | `/posts/:id` | Owner / `ADMIN` | Update post, slug (if title changes), categories/tags, reading time | `200`, `400`, `401`, `403`, `404`, `422` |
| `PATCH` | `/posts/:id/publish` | Owner / `ADMIN` | Publish a draft & set `publishedAt` | `200`, `401`, `403`, `404` |
| `PATCH` | `/posts/:id/unpublish` | Owner / `ADMIN` | Unpublish a post (set `DRAFT`, clear `publishedAt`) | `200`, `401`, `403`, `404` |
| `DELETE` | `/posts/:id` | Owner / `ADMIN` | Delete post & clean up Cloudinary cover asset | `200`, `401`, `403`, `404` |
| `POST` | `/posts/upload-cover` | Bearer JWT (Verified) | Upload cover image (`JPG`/`JPEG`/`PNG`/`WebP`, max 5 MB) via Multer → Cloudinary | `200`, `400`, `401`, `403`, `503` |
| `GET` | `/categories` | Public | List categories with published post counts | `200` |
| `GET` | `/tags` | Public | List tags (`?search=`) | `200` |

## 5. Media Library (`/media`) — Phase 7 (Live)

All `/media` endpoints require Bearer JWT + verified account. Users can only list, view, or delete their own uploaded media.

| Method | Endpoint | Access | Description | Status Codes |
|---|---|---|---|---|
| `GET` | `/media` | Bearer JWT (Verified) | List user's uploaded media (`?page=`, `?limit=`, `?search=`, `?type=all\|jpeg\|png\|webp\|gif`, `?sort=newest\|oldest\|largest\|name`) | `200`, `401`, `403`, `422` |
| `POST` | `/media/upload` | Bearer JWT (Verified) | Upload image (`JPG`/`JPEG`/`PNG`/`WebP`/`GIF`, max 5 MB, field `file`) via Multer → Cloudinary & persist metadata | `201`, `400`, `401`, `403`, `503` |
| `GET` | `/media/:id` | Owner | Retrieve single media metadata | `200`, `401`, `403`, `404` |
| `DELETE` | `/media/:id` | Owner / `ADMIN` | Delete media record & Cloudinary asset | `200`, `401`, `403`, `404` |

## 6. Comments & Replies (`/posts/:postId/comments`, `/comments`) — Phase 9 (Live)

| Method | Endpoint | Access | Description | Status Codes |
|---|---|---|---|---|
| `GET` | `/posts/:postId/comments` | Public | Paginated top-level comments with nested replies (`?page=`, `?limit=`, `?sort=newest\|oldest`); deleted parents with visible replies show placeholder | `200`, `404`, `422` |
| `POST` | `/posts/:postId/comments` | Bearer JWT (Verified, rate-limited) | Create comment (max 1500 chars, stripped HTML/XSS, prepares `COMMENT` notification) | `201`, `401`, `403`, `404`, `422`, `429` |
| `POST` | `/comments/:commentId/replies` | Bearer JWT (Verified, rate-limited) | Create reply (1 nesting level enforced, prepares `REPLY` notification) | `201`, `400`, `401`, `403`, `404`, `422`, `429` |
| `PATCH` | `/comments/:commentId` | Owner / `ADMIN` | Edit non-deleted comment (sets `isEdited = true`, sanitizes content) | `200`, `400`, `401`, `403`, `404`, `422` |
| `DELETE` | `/comments/:commentId` | Owner / `ADMIN` | Soft delete (`status = DELETED`, preserves existing replies) | `200`, `401`, `403`, `404` |

## 7. Likes, Bookmarks, Follows & Following Feed — Phase 10 (Live)

| Method | Endpoint | Access | Description | Status Codes |
|---|---|---|---|---|
| `POST` / `DELETE` | `/posts/:postId/like` | Bearer JWT (Verified, rate-limited) | Like or unlike a published post (idempotent, prepares `LIKE` notification) | `200`, `401`, `403`, `404`, `429` |
| `GET` | `/posts/:postId/likes` | Public | Total likes count for a post | `200`, `404` |
| `GET` | `/posts/:postId/like-status` | Public (optional JWT) | `{ liked, likesCount }` | `200`, `404` |
| `POST` / `DELETE` | `/posts/:postId/bookmark` | Bearer JWT (Verified, rate-limited) | Bookmark or remove bookmark on a published post | `200`, `401`, `403`, `404`, `429` |
| `GET` | `/posts/:postId/bookmark-status` | Public (optional JWT) | `{ bookmarked, bookmarksCount }` | `200`, `404` |
| `GET` | `/users/me/bookmarks` | Bearer JWT (Verified) | Current user's saved posts (`?search=`, `?sort=newest\|oldest`, `?page=`, `?limit=`) | `200`, `401`, `403` |
| `POST` / `DELETE` | `/users/:userId/follow` | Bearer JWT (Verified, rate-limited) | Follow or unfollow an active author (blocks self-follow `400`, prepares `FOLLOW` notification) | `200`, `400`, `401`, `403`, `404`, `429` |
| `GET` | `/users/:userId/follow-status` | Public (optional JWT) | `{ following, followersCount, followingCount }` | `200` |
| `GET` | `/users/:userId/followers` | Public | Paginated followers list (no private info) | `200` |
| `GET` | `/users/:userId/following` | Public | Paginated following list (no private info) | `200` |
| `GET` | `/posts/following` | Bearer JWT (Verified) | Paginated published posts from followed authors | `200`, `401`, `403` |

## 8. Notifications & Preferences (`/notifications`) — Phase 11 (Live)

All `/notifications` endpoints require Bearer JWT + verified account and strictly scope access to the authenticated recipient.

| Method | Endpoint | Access | Description | Status Codes |
|---|---|---|---|---|
| `GET` | `/notifications` | Bearer JWT (Verified) | List notifications (`?page=`, `?limit=`, `?filter=all\|unread\|read`) with actor, post & comment refs | `200`, `401`, `403`, `422` |
| `GET` | `/notifications/unread-count` | Bearer JWT (Verified) | Unread notification count | `200`, `401`, `403` |
| `PATCH` | `/notifications/:id/read` | Recipient | Mark single notification as read (sets `readAt`) | `200`, `401`, `403`, `404` |
| `PATCH` | `/notifications/read-all` | Bearer JWT (Verified) | Mark all user notifications as read | `200`, `401`, `403` |
| `DELETE` | `/notifications/:id` | Recipient | Delete single notification | `200`, `401`, `403`, `404` |
| `DELETE` | `/notifications` | Bearer JWT (Verified) | Clear all notifications for current user | `200`, `401`, `403` |
| `GET` / `PATCH` | `/notifications/preferences` | Bearer JWT (Verified) | Read or update `likes`, `comments`, `replies`, `follows`, `emailEnabled` | `200`, `401`, `403` |

### Real-Time Socket.IO Events
- Handshake auth via `auth.token` (JWT access token).
- Auto-joins private room `user:{userId}`.
- Server emits: `notification:new` and `notification:unread_count`.

## 9. User Dashboard & Analytics (`/dashboard`) — Phase 12 (Live)

All `/dashboard` endpoints require Bearer JWT + verified account and strictly aggregate only the authenticated user's own content.

| Method | Endpoint | Access | Description | Status Codes |
|---|---|---|---|---|
| `GET` | `/dashboard/overview` | Bearer JWT (Verified) | Summary stats (`publishedPosts`, `draftPosts`, `totalViews`, `totalLikes`, `totalComments`, `totalBookmarksReceived`, `followersCount`, `followingCount`, `savedBookmarksCount`) + recent posts, comments, notifications, followers | `200`, `401`, `403` |
| `GET` | `/dashboard/recent-activity` | Bearer JWT (Verified) | Paginated merged activity stream (`?page=`, `?limit=`) | `200`, `401`, `403`, `422` |
| `GET` | `/dashboard/analytics` | Bearer JWT (Verified) | Date-ranged engagement metrics & daily/monthly timelines (`?range=7d\|30d\|90d\|all`) | `200`, `401`, `403`, `422` |
| `GET` | `/dashboard/top-posts` | Bearer JWT (Verified) | Top published posts ranked by engagement score (`?limit=`) | `200`, `401`, `403`, `422` |
| `GET` | `/dashboard/engagement` | Bearer JWT (Verified) | Aggregate views, likes, comments, bookmarks, engagement rate & avg views/post | `200`, `401`, `403` |

## 10. Admin Management & Reports (`/admin`, `/reports`) — Phase 13 (Live)

All `/admin/*` endpoints strictly require Bearer JWT, active/verified account, and `ADMIN` role (`authorizeRole('ADMIN')`).

| Method | Endpoint | Access | Description | Status Codes |
|---|---|---|---|---|
| `POST` | `/reports` | Bearer JWT (Verified) | Submit a moderation report for a `POST` or `COMMENT` (blocks self-report & duplicates) | `201`, `400`, `401`, `403`, `404`, `409`, `422` |
| `GET` | `/admin/overview` | `ADMIN` | Platform-wide user, post, comment, like, follow, view, and pending report stats + recent activity | `200`, `401`, `403` |
| `GET` | `/admin/users` | `ADMIN` | Paginated user list (`?search=`, `?role=`, `?status=`, `?sort=`) | `200`, `401`, `403` |
| `GET` | `/admin/users/:id` | `ADMIN` | Get user detail with posts/comments counts | `200`, `401`, `403`, `404` |
| `PATCH` | `/admin/users/:id/status` | `ADMIN` | Activate or suspend user account (blocks self-suspend & final active admin) | `200`, `400`, `401`, `403`, `404` |
| `PATCH` | `/admin/users/:id/role` | `ADMIN` | Change user role `USER` ↔ `ADMIN` (blocks self-demotion & final active admin) | `200`, `400`, `401`, `403`, `404` |
| `GET` | `/admin/posts` | `ADMIN` | List all posts (including drafts) with search, status & category filters | `200`, `401`, `403` |
| `PATCH` | `/admin/posts/:id/moderate` | `ADMIN` | Moderate post (`PUBLISH`, `UNPUBLISH`, `FEATURE`, `UNFEATURE`, `DELETE`) | `200`, `400`, `401`, `403`, `404` |
| `GET` | `/admin/comments` | `ADMIN` | List comments with status, post, author & search filters | `200`, `401`, `403` |
| `PATCH` | `/admin/comments/:id/moderate` | `ADMIN` | Moderate comment (`HIDE`, `RESTORE`, `DELETE`) preserving replies | `200`, `400`, `401`, `403`, `404` |
| `GET` | `/admin/categories` | `ADMIN` | List all categories with post counts | `200`, `401`, `403` |
| `POST` | `/admin/categories` | `ADMIN` | Create category (duplicate name/slug prevented) | `201`, `409`, `422` |
| `PATCH` | `/admin/categories/:id` | `ADMIN` | Update category name, slug, or description | `200`, `404`, `409`, `422` |
| `DELETE` | `/admin/categories/:id` | `ADMIN` | Delete category safely | `200`, `404` |
| `GET` | `/admin/reports` | `ADMIN` | List moderation reports (`?status=`, `?targetType=`) | `200`, `401`, `403` |
| `PATCH` | `/admin/reports/:id` | `ADMIN` | Review/resolve/dismiss report with optional moderation notes | `200`, `400`, `401`, `403`, `404` |
| `GET` | `/admin/analytics` | `ADMIN` | Platform-wide growth & engagement metrics (`?range=7d\|30d\|90d\|all`) | `200`, `401`, `403` |
| `GET` | `/admin/activity` | `ADMIN` | Paginated `AdminAuditLog` trail | `200`, `401`, `403` |
| `GET` / `PATCH` | `/admin/settings` | `ADMIN` | Read or update `PlatformSetting` key-value configuration | `200`, `401`, `403`, `422` |
