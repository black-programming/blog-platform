# BlogSphere — Security Architecture

> **Phase 14 Status:** Hardened against common web/API threats. Not a substitute for an external penetration test before public production launch.

## 1. Authentication & Session Security
- **Password Hashing:** `bcrypt` with per-user salt; password hashes are never returned in any API response.
- **Access Tokens:** Short-lived JWT (`15m`), held strictly in frontend **memory** (`client/src/services/api.js`).
- **Refresh Tokens:** Long-lived JWT (`7d`), stored in an **HttpOnly, SameSite** cookie scoped to `/api/v1/auth` (`Secure` in production). Only SHA-256 hashes are persisted in PostgreSQL (`sessions`).
- **Rotation & Reuse Detection:** Every `/auth/refresh` atomically revokes the previous session and issues a new token; presenting a revoked token revokes all user sessions.
- **Verification & Reset Tokens:** Single-use cryptographically random tokens stored strictly as SHA-256 hashes with TTL expiration (24h verify / 1h reset).

## 2. Authorization & RBAC
- Backend middleware chain: `authenticateUser`, `verifyAccountStatus`, `authorizeRole('ADMIN')`.
- Frontend route guards (`ProtectedRoute`, `AdminRoute`) are UX only — all ownership and role checks are enforced server-side.
- Admin safety guards prevent self-suspension, self-demotion, and disabling/demoting the **final active `ADMIN`**.
- Sensitive admin mutations write immutable entries to `AdminAuditLog`.

## 3. API & Transport Hardening
- **Headers:** `helmet()` with `crossOriginResourcePolicy: 'cross-origin'`, `referrerPolicy: 'strict-origin-when-cross-origin'`, and `x-powered-by` disabled.
- **Request Tracing:** Every request receives a validated or freshly generated `X-Request-Id` (`crypto.randomUUID()`), logged on requests and 5xx errors.
- **CORS:** Strictly limited to configured `CLIENT_URL` origins (plus `localhost`/`127.0.0.1:5173` in development).
- **Rate Limiting:**
  - Global `/api`: `200 req / 15m`
  - Registration: `15 req / 1h`
  - Login: `10 req / 15m`
  - Verification & Password Reset: `6 req / 15m`
  - Comments: `25 req / 5m`
  - Engagement & Reports: `60 req / 5m`
- **Cache Control:** `Cache-Control: no-store, no-cache, must-revalidate, private` applied to `/auth`, `/dashboard`, `/admin`, `/notifications`, and `/media`.
- **Body Limits:** `1mb` JSON/urlencoded body cap; malformed JSON returns `400 INVALID_JSON`; oversized bodies return `413 PAYLOAD_TOO_LARGE`.
- **Production Errors:** Stack traces and internal error details are suppressed when `NODE_ENV=production`.
- **Trust Proxy:** Enabled (`trust proxy = 1`) in production so rate limiting uses accurate client IPs behind reverse proxies.

## 4. Content & File Upload Security
- **TipTap Rich Text:** Dual-layer sanitization (`sanitize-html` on server before DB write, `DOMPurify` on client before HTML render).
- **Comments:** All HTML tags stripped via `sanitize-html` (`allowedTags: []`).
- **Uploads:** Multer enforces MIME allowlist, `5 MB` max size, randomized filenames, and **actual file magic-byte signature verification** (`server/src/utils/fileSignature.js`) for JPEG, PNG, WebP, and GIF before uploading to Cloudinary. Temporary files are always deleted after upload or rejection.

## 5. Known Dependency Advisories (Audited, Not Force-Upgraded)
- **Client:** `react-router` / `react-router-dom` (v6): npm audit flags open-redirect/ReDoS/SSR advisories fixed only in `react-router-dom@7.x` (breaking major upgrade). Mitigated partially by SPA-only rendering (no SSR `deserializeErrors`) and internal route usage. Plan a dedicated v7 upgrade branch after Phase 14.
- **Server:** `tar <=8.0.1` (transitive build-time dependency via `@mapbox/node-pre-gyp` for `bcrypt`): flagged by `npm audit --omit=dev` (2 vulnerabilities: 1 high, 1 critical). Not invoked at runtime during normal HTTP request handling; fixable via `npm audit fix` (review before running in production).
