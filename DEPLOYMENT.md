# ETC — Standalone Deployment, Docker & Domain Guide

This website runs as a **standalone Node.js + Express + React (Vite)** application. It has **no runtime dependency on Gemini or Google AI Studio**, requires **no Gemini API key**, and preserves **Firebase Authentication**, **Cloud Firestore**, and **Resend** transactional email delivery.

---

## 1. Architecture Summary

| Layer | Technology | Notes |
| --- | --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS | Built to `dist/` |
| Backend | Node.js 22, Express 4 | Bundled to `dist-server/server.mjs` in Docker |
| Auth & Database | Owner-only Username/Password (`moezat11`) + Cloud Firestore | No Google Sign-In; Firestore config in `firebase-applet-config.json` |
| Email Delivery | Resend (server-side API) | Sends RFP & contact notifications to `etc@etc-et.com` |
| Private Storage | Local persistent volume (`/data/uploads`, `/data/logs`) | Outside static root; downloaded only via expiring HMAC links |

---

## 2. Environment Variables

Copy `.env.example` to `.env` and configure values on your hosting provider. Never commit real secrets to Git.

| Variable | Purpose | Recommended Production Value |
| --- | --- | --- |
| `PORT` | HTTP listen port (`0.0.0.0`) | `3000` (or provider-assigned port) |
| `NODE_ENV` | Runtime mode | `production` |
| `PUBLIC_SITE_URL` | Base URL for email file links & CORS | `https://etc-et.com` |
| `VITE_PUBLIC_SITE_URL` | Build-time canonical URL for `<link rel="canonical">` and `og:url` | `https://etc-et.com` |
| `CANONICAL_HOST` | Canonical hostname without protocol | `etc-et.com` |
| `ENABLE_CANONICAL_REDIRECT` | Redirect `www.etc-et.com` → `https://etc-et.com` (`301`) | `true` in production behind HTTPS |
| `ENABLE_FRAME_GUARD` | Send `X-Frame-Options: SAMEORIGIN` | `true` on standalone production hosting |
| `ALLOWED_ORIGINS` | Comma-separated allowed CORS origins (never `*`) | `https://etc-et.com,https://www.etc-et.com` |
| `DATA_DIR` | Persistent directory for email notification logs | `/data/logs` |
| `UPLOAD_DIR` | Persistent directory for private uploaded documents | `/data/uploads` |
| `MAX_UPLOAD_BYTES` | Max upload size per attachment (bytes) | `10485760` (10 MB) |
| `RESEND_API_KEY` | Resend API key (server-side only) | From Resend dashboard |
| `ETC_NOTIFICATION_EMAIL` | Primary recipient for RFP/contact emails | `etc@etc-et.com` |
| `ETC_EMAIL_FROM` | Verified sender address in Resend | e.g. `noreply@etc-et.com` |
| `ETC_EMAIL_REPLY_TO` | Optional reply-to override | Leave blank to reply to customer email |
| `RESEND_WEBHOOK_SECRET` | Optional Svix signing secret for delivery webhooks | From Resend webhooks |
| `FILE_LINK_SECRET` | 64-char random hex secret for signed download links | Generate with `openssl rand -hex 32` |
| `ETC_OWNER_PASSWORD_HASH` | Optional `scrypt$<saltHex>$<hashHex>` override for `moezat11` | Recommended for locked-down production deploys |
| `SESSION_SECRET` | Secret signing key for owner session bearer tokens | Generate with `openssl rand -hex 32` |

---

## 3. Local Build & Run (Without Docker)

```bash
npm ci
npm run build
npx esbuild server.ts --bundle --platform=node --format=esm --packages=external --outfile=dist-server/server.mjs
NODE_ENV=production PORT=3000 node dist-server/server.mjs
```

Verify health:
```bash
curl http://localhost:3000/health
curl http://localhost:3000/api/health
```

---

## 4. Docker & Docker Compose (VPS / Self-Hosted)

```bash
cp .env.example .env
# Edit .env with real production values (do NOT commit .env)

docker compose up -d --build
docker compose logs -f etc-web
```

- Persistent data is stored in the named Docker volume `etc_data` mounted at `/data` (`/data/uploads` and `/data/logs`).
- The container runs as the non-root `node` user with a built-in `HEALTHCHECK` against `/api/health`.
- Put **Caddy**, **Nginx**, or **Traefik** in front of port `3000` to terminate TLS (Let's Encrypt) and pass `X-Forwarded-Proto: https` and `X-Forwarded-Host`.

Example **Caddyfile** for automatic HTTPS:
```caddyfile
etc-et.com, www.etc-et.com {
    reverse_proxy 127.0.0.1:3000
}
```

---

## 5. Managed Docker Hosting Options

### Render
1. Create a **New Web Service** connected to your Git repository.
2. Select **Docker** runtime (uses `/Dockerfile`).
3. Add a **Persistent Disk** mounted at `/data` (e.g., 5–10 GB).
4. Set all environment variables from Section 2 (`DATA_DIR=/data/logs`, `UPLOAD_DIR=/data/uploads`, `ENABLE_CANONICAL_REDIRECT=true`, `ENABLE_FRAME_GUARD=true`).
5. Set **Health Check Path** to `/health`.
6. Under **Custom Domains**, add `etc-et.com` and `www.etc-et.com` and copy the exact DNS target Render displays.

### Railway
1. Create a new project from your Git repository (auto-detects `/Dockerfile`).
2. Attach a **Volume** mounted at `/data`.
3. Configure environment variables (`PORT`, `PUBLIC_SITE_URL`, `DATA_DIR=/data/logs`, `UPLOAD_DIR=/data/uploads`, Resend vars, `FILE_LINK_SECRET`).
4. Set **Healthcheck Path** to `/health`.
5. Add custom domains `etc-et.com` and `www.etc-et.com` in service settings and copy Railway's exact CNAME/A targets.

### DigitalOcean App Platform
1. Create an App from your repository selecting **Dockerfile**.
2. Configure environment variables and mark secrets (`RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET`, `FILE_LINK_SECRET`) as encrypted.
3. Configure Health Check path `/health`.
4. Note: App Platform containers are ephemeral — for multi-instance or persistent attachment storage on DigitalOcean, either deploy via Docker Compose on a **Droplet with a Block Storage Volume** mounted at `/data`, or add S3-compatible object storage (DigitalOcean Spaces) before scaling horizontally.
5. Add `etc-et.com` and `www.etc-et.com` under **Domains** and copy the exact DNS records shown.

---

## 6. Misk.com DNS Configuration (`etc-et.com`)

Your domain `etc-et.com` is registered with **Misk.com**.

> **CRITICAL — PROTECT CORPORATE EMAIL (`etc@etc-et.com` & `mohamed@etc-et.com`)**
> Before modifying DNS records in Misk.com, export or screenshot **every existing DNS record**.
> **DO NOT delete, replace, or alter** existing **MX**, **SPF (`TXT`)**, **DKIM (`TXT`/`CNAME`)**, or **DMARC (`TXT`)** records unless specifically adding Resend's verification records alongside them.

1. Log in to your **Misk.com** DNS Management panel (or **Cloudflare** if nameservers are delegated) for `etc-et.com`.
2. Add the **exact** web records provided by your chosen hosting provider (do not guess IP addresses):
   - **Root domain (`@` / `etc-et.com`)**: Set the exact `A` record IP (for a VPS/Droplet) or `ALIAS`/`ANAME` target (for Render/Railway/DigitalOcean) supplied by your host.
   - **`www` subdomain (`www.etc-et.com`)**: Set the exact `CNAME` target supplied by your host (or `A` record pointing to the same VPS IP).
   - If using **Cloudflare**, set **SSL/TLS mode to Full (strict)** and leave mail/DKIM/Resend records **DNS only (grey cloud)**.
3. Keep all existing mail records (`MX`, SPF `TXT`, DKIM, DMARC) untouched.
4. For **Resend** email sending from `@etc-et.com`, add only the **additional** DKIM/SPF `TXT`/`CNAME` records requested in the Resend dashboard (never remove your mailbox provider's existing MX/SPF records; merge SPF values if both are on `@`).
5. Wait for DNS propagation (usually 15 minutes to 24 hours), then confirm HTTPS certificates issue automatically on both `https://etc-et.com` and `https://www.etc-et.com`.

---

## 7. Owner Authentication & Firestore Setup

Administration uses strict **owner-only username and password authentication** (`moezat11` / `WEBSITE_OWNER`) backed by server-side `scrypt` password hashing and optional TOTP 2FA. Google Sign-In, public registration, and secondary accounts are permanently disabled.

- On first run (when `ETC_OWNER_PASSWORD_HASH` is unset and no hash is stored yet), open the hidden login modal by clicking/tapping the ETC logo **3 consecutive times within 2 seconds** to complete the one-time owner password setup.
- For locked-down production deployments, pre-configure `ETC_OWNER_PASSWORD_HASH` and `SESSION_SECRET` in your hosting provider's server environment.
- Optionally add `etc-et.com` and `www.etc-et.com` in **Firebase Console → Authentication → Settings → Authorized domains** if using client-side Firebase Console sessions.
- Keep `firestore.rules` deployed and map your owner UID in `admin_config/owner` directly in the Firebase Console if granting direct client-side Firestore admin access.

---

## 8. Automated Encrypted Backups & Recovery

Use the included `scripts/backup.sh` and `scripts/restore.sh` scripts (AES-256-CBC with PBKDF2, SHA-256 manifest verification, and retention pruning):

1. **Daily Encrypted Volume + Optional Firestore Backup (cron example at 02:00 UTC)**:
   ```bash
   chmod +x scripts/backup.sh scripts/restore.sh
   0 2 * * * BACKUP_PASSPHRASE="<secret-from-env>" DATA_DIR=/data/logs UPLOAD_DIR=/data/uploads BACKUP_DIR=/backups/etc BACKUP_RETENTION_DAYS=30 /app/scripts/backup.sh >> /var/log/etc-backup.log 2>&1
   ```
2. **Off-Host Storage**: Pass `BACKUP_OFFHOST_CMD` (e.g., an `rclone` or `aws s3 cp` wrapper) so encrypted `.enc` and `.sha256` files leave the web server immediately.
3. **Firestore Database**: Set `FIRESTORE_PROJECT_ID` and `FIRESTORE_BACKUP_BUCKET` (a private GCS bucket) or enable scheduled exports in Google Cloud Console.
4. **Test Restoration (quarterly)**:
   ```bash
   BACKUP_PASSPHRASE="<secret-from-env>" ./scripts/restore.sh /backups/etc/etc-backup-<STAMP>.tar.gz.enc /tmp/restore-test/data /tmp/restore-test/uploads
   ```
   Verify all JSON files (including `owner_auth.json` and `client_requests.json`) and uploaded attachments match their checksums, then remove `/tmp/restore-test`.

---

## 9. Rollback Procedure

- **Docker Compose / VPS**: Re-tag the previous known-good image before deploying, then roll back via:
  ```bash
  docker compose stop etc-web
  docker tag etc-corporate-website:previous etc-corporate-website:latest
  docker compose up -d etc-web
  ```
- **Render / Railway / DigitalOcean**: Use the platform's **Deployments → Redeploy / Rollback** button to restore the previous healthy build revision.
- Verify `/health` returns HTTP `200` with `"status": "ok"` and both `storage.uploadsWritable` and `storage.dataWritable` equal to `true`.

---

## 10. Production Security Checklist

- [ ] Strong random `FILE_LINK_SECRET` and `SESSION_SECRET` configured (64-char hex).
- [ ] `ETC_OWNER_PASSWORD_HASH` configured (or one-time setup completed and verified locked).
- [ ] `ALLOWED_ORIGINS` restricted to `https://etc-et.com,https://www.etc-et.com`.
- [ ] `ENABLE_CANONICAL_REDIRECT=true` and `ENABLE_FRAME_GUARD=true` set on standalone host.
- [ ] `RESEND_API_KEY`, `ETC_EMAIL_FROM`, and `RESEND_WEBHOOK_SECRET` configured in server env only.
- [ ] Firestore security rules verified and deployed.
- [ ] `/api/health` monitored by uptime alerts.
