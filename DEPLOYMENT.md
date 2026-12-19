# ETC — Deployment & Operations Guide

## Environment Variables
Configure in Cloud Run (or `.env` locally without committing secrets):
- `PORT`: HTTP port (default `3000`).
- `NODE_ENV`: `production` in deployed containers.
- `MAX_UPLOAD_BYTES`: Optional max attachment size in bytes (default `10485760` = 10 MB).
- `APP_URL`: Canonical HTTPS URL for the deployment.

## Build & Run
```bash
npm ci
npm run build
NODE_ENV=production npx tsx server.ts
```

## Google Cloud Run Deployment
```bash
gcloud run deploy etc \
  --source . \
  --region europe-west2 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production,MAX_UPLOAD_BYTES=10485760
```

## Rollback
List revisions with `gcloud run revisions list --service etc --region europe-west2` and shift 100% traffic to the previous healthy revision via:
```bash
gcloud run services update-traffic etc \
  --to-revisions <REVISION_NAME>=100 \
  --region europe-west2
```

## Operations Checklist
- **Health Check**: `/api/health` returns `200 OK`.
- **Private Uploads**: In multi-instance production Cloud Run, attach Google Cloud Storage (private bucket, signed URLs for authenticated admins) instead of ephemeral local `.private_uploads/`.
- **Firestore Rules**: Deploy rules after any edit and test in the Firebase Rules Simulator.
- **Backups**: Enable scheduled Cloud Firestore exports to a restricted Cloud Storage bucket and test quarterly restores.
- **Custom Domain & HTTPS**: Map custom domain in Cloud Run Domain Mappings; managed TLS certificates provision automatically.
- **Monitoring & Alerting**: Configure Cloud Monitoring uptime checks against `/api/health` and alerts for elevated 5xx error rates or Firestore quota spikes.
