# BlogSphere — Regression Testing Checklist

Run after every major backend, schema, security, or frontend change:

- [ ] `cd server && npx prisma validate`
- [ ] `cd server && npm test` *(runs all 11 live integration suites via `server/tests/runAll.mjs`)*
  - Note: if running multiple times inside 15 minutes from `127.0.0.1`, wait for `loginLimiter` (`10/15m`) or `apiLimiter` (`200/15m`) window reset.
- [ ] `cd client && npm run lint` *(expect `0` errors, `0` warnings)*
- [ ] `cd client && npm run build` *(expect clean Vite production build with zero warnings)*
- [ ] Verify `GET /api/v1/health` returns `200` with `"database": "connected"` and `X-Request-Id` header.
- [ ] Spot-check private endpoints (`GET /api/v1/admin/overview`) return `401` and `Cache-Control: no-store`.
- [ ] Spot-check light/dark theme toggle and mobile layout (`375px`, `768px`, `1440px`).
