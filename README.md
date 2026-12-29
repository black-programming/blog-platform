# BlogSphere

BlogSphere is a full-stack editorial blogging platform built with React, Vite, Tailwind CSS, Node.js, Express, Prisma ORM, PostgreSQL, Socket.IO, and TipTap.

> **Status:** Development complete (Phases 1–15). Production deployment configs (`client/vercel.json`, `render.yaml`) are ready; live hosting URLs pending user deployment.

## Key Features
- **Authentication & Sessions:** Registration, email verification, login (email/username), short-lived JWT access tokens (in-memory), rotating HttpOnly refresh cookies with reuse detection, forgot/reset password, and logout-all.
- **Profiles:** Private settings, public author profiles (`/author/:username`), username availability check, avatar upload/delete (Cloudinary), and social links.
- **Rich Text Publishing:** TipTap v3 editor with headings 1–4, syntax-highlighted code blocks, alignment, links, custom figure images (caption/alt/resize), fullscreen writing mode, Media Library, and safe debounced draft autosave.
- **Discovery & Feed:** Dynamic homepage feed, featured/trending/popular sections, Explore page with URL-synced filters, advanced search & suggestions, categories, and deduplicated view tracking.
- **Engagement:** Comments & 1-level replies (with soft deletion), idempotent likes & bookmarks, author follows, personalized Following feed, and content reporting (`POST` & `COMMENT`).
- **Real-Time Notifications:** JWT-authenticated Socket.IO notifications isolated in per-user rooms (`user:{userId}`), unread badge, notification center, and granular user preferences.
- **User Dashboard:** Overview stats, My Posts, Bookmarks, Personal Analytics charts (date-ranged, honest aggregate views), Followers/Following management, Notifications, Profile & Settings.
- **Admin Console:** Visually distinct RBAC-protected console (`/admin`) with platform stats, user suspension/role management (final-admin & self-demotion guards), post/comment moderation, category CRUD, report review, analytics, audit logs, and platform settings.
- **Security & Performance:** Helmet headers, `X-Request-Id` tracing, strict CORS, layered rate limiting, `Cache-Control: no-store` on private APIs, image magic-byte verification, dual-layer XSS sanitization (`sanitize-html` + `DOMPurify`), route-level code splitting, and ErrorBoundary.

## Technology Stack
- **Frontend (`client/`):** React 18, Vite 5, Tailwind CSS 3, React Router 6, Axios, TipTap 3, DOMPurify, Socket.IO Client, Lucide React
- **Backend (`server/`):** Node.js (ESM), Express 4, Prisma 5.22, PostgreSQL, bcrypt, JWT, Multer, Cloudinary, Nodemailer, sanitize-html, Socket.IO, Helmet, express-rate-limit

## Prerequisites
- Node.js 18+ (tested on Node v26.15.1)
- PostgreSQL database (local, Neon, or Supabase)
- Optional in dev / required in prod: Cloudinary account & SMTP credentials

## Local Setup

```bash
# 1. Configure environment files (never commit .env files)
cp server/.env.example server/.env
cp client/.env.example client/.env

# 2. Install & migrate backend
cd server
npm install
npx prisma generate
npx prisma migrate deploy
npm run dev

# 3. Install & run frontend (new terminal)
cd ../client
npm install
npm run dev
```

## Verification Commands
```bash
# Backend integration & security regression suite (11 suites / 145 assertions)
cd server && npm test

# Prisma schema validation
cd server && npx prisma validate

# Frontend lint & production build
cd client && npm run lint && npm run build
```

## Deployment Links
- **Frontend (Vercel):** *Not deployed yet — see [docs/DEPLOYMENT_GUIDE.md](./docs/DEPLOYMENT_GUIDE.md)*
- **Backend (Render):** *Not deployed yet — see [docs/DEPLOYMENT_GUIDE.md](./docs/DEPLOYMENT_GUIDE.md)*
- **Database (PostgreSQL):** *Neon / Supabase ready — see [docs/DATABASE_BACKUP_AND_RECOVERY.md](./docs/DATABASE_BACKUP_AND_RECOVERY.md)*

## Documentation
- [Deployment Guide](./docs/DEPLOYMENT_GUIDE.md)
- [Environment Configuration](./docs/ENVIRONMENT_CONFIGURATION.md)
- [Database Backup & Recovery](./docs/DATABASE_BACKUP_AND_RECOVERY.md)
- [Production Checklist](./docs/PRODUCTION_CHECKLIST.md)
- [Project Architecture](./docs/PROJECT_ARCHITECTURE.md)
- [API Documentation](./docs/API_DOCUMENTATION.md)
- [Security Architecture](./docs/SECURITY.md)
- [Performance Optimization](./docs/PERFORMANCE_OPTIMIZATION.md)
- [Testing Guide](./docs/TESTING.md)
- [Final Project Report](./docs/FINAL_PROJECT_REPORT.md)

## Contributing
1. Create a feature branch from `main`.
2. Keep frontend and backend changes modular and documented.
3. Run `npm run lint`, `npm run build`, `npx prisma validate`, and `npm test` before opening a PR.

## License
No license selected yet (TBD).
