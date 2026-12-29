# BlogSphere — Deployment Guide

> **Note:** This guide uses **Vercel** (frontend), **Render** (backend + Socket.IO), and **Neon or Supabase** (PostgreSQL). No live deployment URLs have been created yet — substitute your real provider URLs after deploying.

## 1. Production PostgreSQL (Neon or Supabase)
1. Create a new production PostgreSQL project/database (never reuse dev/test DBs).
2. Copy:
   - **`DATABASE_URL`**: pooled connection string (e.g., `?pgbouncer=true` or Neon pooler URL).
   - **`DIRECT_URL`**: direct/session connection string for running Prisma migrations.
3. Keep credentials strictly in hosting dashboards — never commit them.

## 2. Backend Deployment (Render)
A blueprint is pre-configured at [`render.yaml`](../render.yaml).
1. Push your repository to GitHub/GitLab.
2. In Render, click **New → Blueprint** (or **Web Service**) pointing to `server/`:
   - **Build Command:** `npm install && npx prisma generate`
   - **Start Command:** `npx prisma migrate deploy && npm start`
   - **Health Check Path:** `/api/v1/health`
3. Set all required environment variables in Render Dashboard:
   - `NODE_ENV=production`
   - `COOKIE_SAME_SITE=none` *(required when Vercel and Render use different domains over HTTPS)*
   - `CLIENT_URL=https://<your-vercel-app>.vercel.app`
   - `DATABASE_URL`, `DIRECT_URL`
   - `JWT_SECRET`, `JWT_REFRESH_SECRET` *(generate strong 64+ hex secrets)*
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`
4. Confirm `https://<your-render-service>.onrender.com/api/v1/health` returns `200` with `"database": "connected"`.

> **Free-tier Note:** Render Free web services spin down after inactivity; first HTTP/Socket.IO connection may take ~30–60s to wake up.

## 3. Frontend Deployment (Vercel)
SPA rewrites and security headers are pre-configured at [`client/vercel.json`](../client/vercel.json).
1. In Vercel, import the repository and set **Root Directory** to `client`.
2. Framework preset: **Vite** (`npm run build`, output `dist`).
3. Add environment variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api/v1`
4. Deploy and copy your real HTTPS Vercel URL.
5. **Update Render's `CLIENT_URL`** to match the exact Vercel URL (no trailing slash) so CORS, Socket.IO, and email links work.

## 4. Cloudinary & SMTP Setup
- **Cloudinary:** Copy Cloud Name, API Key, and API Secret into Render env vars. Never expose them in Vercel `VITE_*`.
- **SMTP (Nodemailer):** Use a transactional SMTP provider (Resend SMTP, Brevo, SendGrid, or Gmail App Password). Verify sender domain before going live.

## 5. Promote First Real Admin Account
Public registration always assigns `role = 'USER'`. After registering your admin account on the live app, run in your production DB console:

```sql
UPDATE users SET role = 'ADMIN', "isVerified" = true WHERE email = '<your-admin-email>';
```

## 6. Post-Deployment Verification & Troubleshooting
- Refresh `/blog/:slug`, `/dashboard`, and `/admin` directly — `client/vercel.json` prevents 404s.
- Verify login persists across page refresh — if not, check `COOKIE_SAME_SITE=none`, `HTTPS`, and exact `CLIENT_URL` match.
- Verify real-time notifications connect — check browser DevTools WS tab and Render CORS origin matching.
- Never run `prisma migrate reset` on production.
