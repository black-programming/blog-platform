# BlogSphere — Database Backup & Recovery

## 1. Automated Provider Backups
- **Neon / Supabase:** Enable automated daily backups and Point-in-Time Recovery (PITR) on your production tier inside the provider dashboard.
- Verify retention windows match your recovery objectives (RPO/RTO).

## 2. Manual Logical Backups (`pg_dump`)
Run against your **direct** (non-pooled) PostgreSQL URL (`DIRECT_URL`):

```bash
pg_dump "$DIRECT_URL" --format=custom --no-owner --no-acl -f "blogsphere_backup_$(date +%Y%m%d_%H%M%S).dump"
```

Store backups encrypted outside the git repository (e.g., private S3/GCS bucket). **Never commit `.dump` or `.sql` backups to Git.**

## 3. Restoring a Backup
Test restores on a **staging / temporary database first** — never blindly overwrite live production data:

```bash
pg_restore --clean --if-exists --no-owner --no-acl --dbname="$STAGING_DIRECT_URL" blogsphere_backup_YYYYMMDD_HHMMSS.dump
```

After verifying row counts and app health on staging, swap traffic or perform a scheduled maintenance restore.

## 4. Safe Migration Rule
- Use **`npx prisma migrate deploy`** in production.
- Never run `prisma migrate dev` or `prisma migrate reset` against production.
- Always take a manual backup before applying schema migrations that drop or alter existing columns.
