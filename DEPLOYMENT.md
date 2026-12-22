# ETC — Standalone Deployment, PostgreSQL Migration & Domain Guide

This website for **Egyptian Tax for Consultation (ETC)** / **المصرية للاستشارات الضريبية (ETC)** runs as a portable, **Google-independent** **Node.js 22 + Express + React (Vite)** application. It contains **zero Gemini or AI Studio runtime dependencies**, supports **PostgreSQL 16**, private local volume or **S3-compatible** file storage, and **Resend** dual-email delivery (`etc@etc-et.com` and `mohamed@etc-et.com`).

---

## 1. Architecture Summary

| Layer | Technology | Notes |
| --- | --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS | Built to `dist/`; `VITE_STANDALONE_MODE=true` skips client Firebase network calls |
| Backend | Node.js 22, Express 4 | Bundled to `dist-server/server.mjs`; `DISABLE_GOOGLE_AUTH_CHECK=true` skips Google token lookup |
| Database | PostgreSQL 16 (`db/migrations/001_initial_schema.sql`) | Falls back safely to local persistent-volume file store when `DATABASE_URL` is unset |
| Email Delivery | Resend (server-side API) | Sends notifications to both `etc@etc-et.com` and `mohamed@etc-et.com` |
| Private Storage | Local volume (`/data/uploads`, `/data/logs`) or S3-compatible config | Outside static root; downloaded only via expiring HMAC links |

---

## 2. Environment Variables

Copy `.env.example` to `.env` and populate values on your hosting provider. Never commit real secrets to Git.

| Variable | Purpose | Recommended Production Value |
| --- | --- | --- |
| `PORT` | HTTP listen port (`0.0.0.0`) | `3000` (or host-assigned) |
| `NODE_ENV` | Runtime mode | `production` |
| `VITE_STANDALONE_MODE` | Build-time flag disabling client Firebase calls | `true` |
| `DISABLE_GOOGLE_AUTH_CHECK` | Disables Google Identity Toolkit lookup on server | `true` |
| `PUBLIC_SITE_URL` | Canonical base URL for links & CORS | `https://etc-et.com` |
| `VITE_PUBLIC_SITE_URL` | Build-time canonical URL for SEO metadata | `https://etc-et.com` |
| `CANONICAL_HOST` | Apex domain without protocol | `etc-et.com` |
| `ENABLE_CANONICAL_REDIRECT` | Redirect `www.etc-et.com` → `https://etc-et.com` | `true` behind HTTPS |
| `ENABLE_FRAME_GUARD` | Send `X-Frame-Options: SAMEORIGIN` | `true` on standalone host |
| `ALLOWED_ORIGINS` | Allowed CORS origins (never `*`) | `https://etc-et.com,https://www.etc-et.com` |
| `DATABASE_URL` | PostgreSQL 16 connection string | `postgres://etc_app:<password>@postgres:5432/etc_production` |
| `POSTGRES_DB` / `POSTGRES_USER` / `POSTGRES_PASSWORD` | Docker Compose PostgreSQL settings | Strong generated password |
| `STORAGE_BACKEND` | Private attachment storage mode | `local` (or `s3`) |
| `DATA_DIR` / `UPLOAD_DIR` | Persistent volume directories | `/data/logs`, `/data/uploads` |
| `S3_ENDPOINT` / `S3_BUCKET` / `S3_REGION` / `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | Optional S3-compatible storage (R2, Spaces, MinIO, AWS S3) | Required only if `STORAGE_BACKEND=s3` |
| `RESEND_API_KEY` | Resend API key (server-side only) | From Resend dashboard |
| `ETC_NOTIFICATION_EMAIL` | Notification recipients | `etc@etc-et.com,mohamed@etc-et.com` |
| `ETC_EMAIL_FROM` | Verified sender address in Resend | e.g. `noreply@etc-et.com` |
| `RESEND_WEBHOOK_SECRET` | Optional Svix webhook signing secret | From Resend webhooks |
| `FILE_LINK_SECRET` / `SESSION_SECRET` | 64-char random hex secrets | `openssl rand -hex 32` |

> **Note**: To enable live PostgreSQL health probing in `/api/health` and `--apply` in the migration script, install the optional `pg` package in your standalone deployment environment (`npm install pg`).

---

## 3. Docker & Docker Compose (Node 22 + PostgreSQL 16)

```bash
cp .env.example .env
# Edit .env with strong passwords and production secrets (never commit .env)

docker compose up -d --build
docker compose ps
docker compose logs -f etc-web
```

- `postgres` uses `postgres:16-alpine` with persistent named volume `etc_pgdata` and automatically runs `db/migrations/001_initial_schema.sql` on first initialization.
- `etc-web` waits for `postgres` healthcheck, runs as non-root `node`, persists uploads/logs in `etc_data` mounted at `/data`, and checks `/api/health`.
- Put **Caddy**, **Nginx**, or **Traefik** in front of port `3000` for TLS termination (Let's Encrypt) forwarding `X-Forwarded-Proto: https` and `X-Forwarded-Host`.

Example **Caddyfile**:
```caddyfile
etc-et.com, www.etc-et.com {
    reverse_proxy 127.0.0.1:3000
}
```

---

## 4. Managed Hosting Options

### Render
1. Provision a **PostgreSQL 16** database service.
2. Create a **New Web Service** using **Docker** runtime (`/Dockerfile`), passing build arg `VITE_STANDALONE_MODE=true`.
3. Attach a **Persistent Disk** at `/data` for private uploads/logs.
4. Configure environment variables (`DATABASE_URL`, `DISABLE_GOOGLE_AUTH_CHECK=true`, `STORAGE_BACKEND=local`, Resend variables, secrets).
5. Set Health Check Path to `/health`.
6. Add custom domains `etc-et.com` and `www.etc-et.com`.

### Railway
1. Add a **PostgreSQL** plugin service.
2. Deploy the repository using `/Dockerfile` with `VITE_STANDALONE_MODE=true`.
3. Attach a **Volume** at `/data`.
4. Link `DATABASE_URL` and configure Resend/security env vars.
5. Set Healthcheck Path to `/health` and attach `etc-et.com` / `www.etc-et.com`.

### DigitalOcean (App Platform or Droplet)
1. **Droplet (recommended for single-host persistent storage)**: Run Docker Compose from Section 3 on an Ubuntu Droplet with a Block Storage volume backing Docker volumes.
2. **App Platform**: Pair with DigitalOcean Managed PostgreSQL 16, deploy `/Dockerfile`, and configure DigitalOcean Spaces (`STORAGE_BACKEND=s3`) for durable attachments before horizontal scaling.

---

## 5. Firestore → PostgreSQL Migration & Verification

Existing Firebase/Firestore collections are **never deleted or modified** automatically. Follow this controlled procedure when ready to migrate live data:

1. **Authorized Export**: Using authorized operator credentials outside this runtime, export existing Firestore collections into a portable JSON snapshot containing `{ "exportedAt": "...", "collections": { ... } }` (`site_settings`, `services`, `articles`, `site_content`, `job_openings`, `client_requests`, `contact_messages`, `request_notes`, `file_attachments`, `email_notifications`, `cms_audit_logs`).
2. **Schema Initialization**:
   ```bash
   psql "$DATABASE_URL" -f db/migrations/001_initial_schema.sql
   ```
3. **Dry-Run Integrity Check** (validates IDs, duplicates, and foreign keys without writing):
   ```bash
   npx tsx scripts/migrate-firestore-to-pg.ts --input ./backup/firestore-export.json --dry-run
   ```
4. **Transactional Import** (preserves original string IDs and timestamps, safe to re-run):
   ```bash
   DATABASE_URL="postgres://..." npx tsx scripts/migrate-firestore-to-pg.ts --input ./backup/firestore-export.json --apply
   ```
5. **Post-Migration Verification**: Compare source JSON record counts against PostgreSQL row counts (`SELECT table_name, ...`) and keep Firestore untouched as read-only backup until production cutover is signed off.

---

## 6. Misk.com DNS & Email Preservation (`etc-et.com`)

> **CRITICAL — DO NOT BREAK `etc@etc-et.com` OR `mohamed@etc-et.com`**
> Before changing any DNS record in **Misk.com**, export or screenshot **every existing DNS record**.
> **DO NOT delete, replace, or alter** existing **MX**, **SPF (`TXT`)**, **DKIM (`TXT`/`CNAME`)**, or **DMARC (`TXT`)** records hosted on Misk.

1. Update only web routing records to point to your chosen host:
   - **Apex (`@` / `etc-et.com`)**: Exact `A` IP (VPS) or `ALIAS`/`ANAME` target supplied by your host.
   - **`www` (`www.etc-et.com`)**: Exact `CNAME` target supplied by your host (or `A` record to the same VPS IP).
2. For **Resend**, add only the additional domain verification records shown in the Resend dashboard (never delete Misk MX records; merge SPF strings cleanly if both target `@`).
3. Confirm HTTPS certificates issue cleanly on both `https://etc-et.com` and `https://www.etc-et.com`.

---

## 7. Automated Backups & Rollback

### Database Backups (`scripts/backup-db.sh` & `scripts/rollback-db.sh`)
```bash
chmod +x scripts/backup-db.sh scripts/rollback-db.sh

# Create checksum-verified, optionally AES-256 encrypted pg_dump
DATABASE_URL="postgres://..." BACKUP_PASSPHRASE="<secret>" BACKUP_DIR=/backups/etc-pg ./scripts/backup-db.sh

# Roll back / restore into PostgreSQL
DATABASE_URL="postgres://..." BACKUP_PASSPHRASE="<secret>" ./scripts/rollback-db.sh /backups/etc-pg/etc-pg-<STAMP>.dump.enc
```

### Schema Migration Rollback
Only after taking a verified backup:
```bash
psql "$DATABASE_URL" -f db/migrations/001_initial_schema.down.sql
```

### Volume Backups (`scripts/backup.sh` & `scripts/restore.sh`)
Use `scripts/backup.sh` / `scripts/restore.sh` to archive and restore `/data/uploads` and `/data/logs` with AES-256-CBC encryption and SHA-256 verification.

### Application Container Rollback
```bash
docker compose stop etc-web
docker tag etc-corporate-website:previous etc-corporate-website:latest
docker compose up -d etc-web
```

---

## 8. Pre-Cutover Checklist

- [ ] `etc-et.com` Misk MX, SPF, DKIM, and DMARC records exported and verified unchanged.
- [ ] Strong `POSTGRES_PASSWORD`, `FILE_LINK_SECRET`, and `SESSION_SECRET` generated.
- [ ] `RESEND_API_KEY` and `ETC_EMAIL_FROM` verified with test delivery to both `etc@etc-et.com` and `mohamed@etc-et.com`.
- [ ] Migration dry-run and `--apply` report `totalErrors: 0` against target PostgreSQL 16 database.
- [ ] `/health` and `/api/health` return HTTP `200` with `"status": "ok"`.
- [ ] Automated daily backups (`backup-db.sh` + `backup.sh`) scheduled and tested off-host.
