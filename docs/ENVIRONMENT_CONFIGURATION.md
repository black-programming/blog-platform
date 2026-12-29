# BlogSphere — Environment Configuration

> Never commit real `.env` files to source control. Both `client/.env.example` and `server/.env.example` contain placeholders only.

## Backend (`server/.env`)

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | Yes | `development` or `production` |
| `PORT` | No | Express HTTP port (default `5000`) |
| `CLIENT_URL` | Yes | Allowed frontend origin(s), comma-separated |
| `DATABASE_URL` | Yes | Pooled PostgreSQL connection string (e.g., Supabase port `6543` with `?pgbouncer=true`) |
| `DIRECT_URL` | Migrations | Direct/session PostgreSQL connection string (e.g., Supabase port `5432`) |
| `JWT_SECRET` | Yes | Signing secret for `15m` access tokens |
| `JWT_REFRESH_SECRET` | Recommended | Separate signing secret for `7d` refresh tokens |
| `JWT_ACCESS_EXPIRES_IN` | No | Default `15m` |
| `JWT_REFRESH_EXPIRES_IN` | No | Default `7d` |
| `COOKIE_SAME_SITE` | Prod cross-origin | `lax` (dev), `strict` (same-domain prod), or `none` (Vercel + Render over HTTPS) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Optional (dev) / Required (prod) | Nodemailer SMTP delivery for verification & password reset |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Optional (dev) / Required (prod) | Cloudinary credentials (backend only — never expose to client) |

## Frontend (`client/.env`)

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | Yes | Base URL of the Express API (e.g., `http://localhost:5000/api/v1`) |

> **Rule:** Never place secrets, API keys, or database URLs in `VITE_*` variables — Vite bundles them publicly into the browser build.
