# BlogSphere — Production Deployment Checklist

## Security & Secrets
- [ ] Set `NODE_ENV=production`.
- [ ] Generate strong random `JWT_SECRET` and `JWT_REFRESH_SECRET` (≥ 64 hex bytes).
- [ ] Configure `CLIENT_URL` to exact HTTPS production domain(s) (no wildcards).
- [ ] Set `COOKIE_SAME_SITE=none` when frontend (Vercel) and backend (Render) run on different HTTPS domains.
- [ ] Confirm `server/.env` and `client/.env` are never committed to Git.
- [ ] Configure real `SMTP_*` credentials for live email verification & password resets.
- [ ] Configure real `CLOUDINARY_*` credentials for live avatar, cover & media uploads.
- [ ] Verify HTTPS termination so `Secure` cookies transmit cleanly.
- [ ] Schedule a dedicated upgrade branch for `react-router-dom@7.x` (breaking major version).

## Database
- [ ] Run `npx prisma migrate deploy` (never `migrate dev` or `migrate reset`) in production.
- [ ] Confirm `DATABASE_URL` uses pooled connections and `DIRECT_URL` is configured for migrations.
- [ ] Enable automated daily PostgreSQL backups in Supabase / cloud provider.
- [ ] Promote the initial real administrator account directly in PostgreSQL (`role = 'ADMIN'`).

## Verification
- [ ] Verify `GET /api/v1/health` returns `200` with `"database": "connected"`.
- [ ] Confirm `X-Request-Id`, `X-Content-Type-Options`, and `Cache-Control: no-store` headers on private endpoints.
- [ ] Confirm 5xx errors return generic messages with `requestId` and no stack trace.
- [ ] Run `npm run lint` and `npm run build` in `client/`.
