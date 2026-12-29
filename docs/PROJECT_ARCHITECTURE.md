# BlogSphere — Final Project Architecture

```text
Browser (React 18 + Vite + Tailwind + Socket.IO Client)
   │  HTTPS REST (/api/v1) + WebSocket (JWT handshake)
   ▼
Express 4 API Server (server/src/app.js + server.js)
   ├── requestIdMiddleware (X-Request-Id)
   ├── helmet (hardened headers) + disabled X-Powered-By
   ├── cors (strict CLIENT_URL origins + credentials)
   ├── express-rate-limit (global + strict auth/comment/engagement limiters)
   ├── Cache-Control: no-store on private prefixes
   ├── Routes → Validators → Auth/RBAC Middleware → Controllers → Services
   ├── Multer + magic-byte fileSignature.js → Cloudinary
   ├── Nodemailer SMTP (verification & password reset)
   ├── Socket.IO (user:{userId} private notification rooms)
   └── Centralized errorMiddleware (safe prod messages + requestId)
   │
   ▼
Prisma ORM 5.22 (singleton client, transactions with tuned pooler timeouts)
   │
   ▼
PostgreSQL (Neon / Supabase / Local)
```

## Key Data Models
`User`, `Session`, `EmailVerificationToken`, `PasswordResetToken`, `Post`, `Category`, `Tag`, `PostCategory`, `PostTag`, `Media`, `Comment` (`CommentStatus`: `VISIBLE` | `HIDDEN` | `DELETED`), `Like`, `Bookmark`, `Follow`, `Notification`, `NotificationPreference`, `Report`, `AdminAuditLog`, `PlatformSetting`.

## Related Documents
- [System Architecture](./SYSTEM_ARCHITECTURE.md)
- [Database Design](./DATABASE_DESIGN.md)
- [API Documentation](./API_DOCUMENTATION.md)
- [Security Architecture](./SECURITY.md)
- [Performance Optimization](./PERFORMANCE_OPTIMIZATION.md)
