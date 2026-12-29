# BlogSphere — Test Accounts Policy

> **Security Rule:** Never store real passwords, API keys, or production credentials in this document.

## Automated Smoke Test Accounts
All automated suites in `server/tests/` dynamically generate isolated timestamped accounts (e.g. `smoke_admin_<timestamp>@example.com`, `cmu1_<timestamp>@example.com`) and **automatically delete them** (along with posts, comments, likes, bookmarks, follows, notifications, reports, and audit logs) inside `finally` blocks.

## Promoting a Local Admin Account
Public registration always assigns `role = 'USER'`. For manual local QA of `/admin`, promote a dedicated local test account directly in PostgreSQL / Prisma Studio:

```sql
UPDATE users SET role = 'ADMIN', "isVerified" = true WHERE email = 'your-local-test-admin@example.com';
```

Never use a real user's production email or weak password.
