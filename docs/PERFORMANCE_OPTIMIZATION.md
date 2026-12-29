# BlogSphere — Performance Optimization

## 1. Frontend Optimizations
- **Route-Level Code Splitting:** `React.lazy` + `<Suspense>` applied to:
  - Heavy editor pages (`CreatePostPage`, `EditPostPage`)
  - `AnalyticsPage`
  - All 9 Admin Console pages (`AdminDashboardPage`, `ManageUsersPage`, `ManagePostsPage`, `ManageCommentsPage`, `ManageCategoriesPage`, `AdminReportsPage`, `AdminAnalyticsPage`, `AdminActivityPage`, `AdminSettingsPage`)
- **Manual Vendor Chunks (`client/vite.config.js`):** Isolates `vendor-react`, `vendor-tiptap`, `vendor-highlight`, `vendor-icons`, and `vendor-utils` for optimal browser caching.
- **Error Boundary:** Root `<ErrorBoundary>` prevents blank-screen crashes and provides one-click recovery.
- **SEO & Discovery:** Open Graph & Twitter Card metadata in `client/index.html`, `theme-color`, and `client/public/robots.txt` disallowing `/dashboard`, `/admin`, and `/api/`.
- **Image Loading:** Cover/card images use lazy loading and fallback handling.
- **Debounced Inputs:** Search fields and TipTap draft autosave (`3s` debounce + monotonic sequence counter) avoid redundant API traffic.

## 2. Backend & Database Optimizations
- **Centralized Prisma Client:** Single pooled instance stored on `globalThis` in development.
- **Supabase Pooler Safety:** Interactive transactions use `{ timeout: 15000, maxWait: 10000 }`, and multi-query dashboard aggregations are batched to avoid exhausting connection pools.
- **Pagination Caps:** API validators enforce bounded `limit` parameters (max `50` on admin/list endpoints).
- **View Deduplication:** `POST /api/v1/posts/:slug/view` uses a 30-minute in-memory TTL cache keyed by `viewerKey:slug`.
- **Private Cache Prevention:** Sensitive user/admin endpoints return `Cache-Control: no-store` to prevent accidental proxy caching.
- **Graceful Shutdown & Process Safety:** Handlers for `SIGINT`, `SIGTERM`, `unhandledRejection`, and `uncaughtException`.
