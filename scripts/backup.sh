#!/usr/bin/env bash
set -euo pipefail

# ETC Production Encrypted Backup Script
# Archives persistent DATA_DIR + UPLOAD_DIR (owner auth hash, client requests,
# email logs, CMS content, uploaded documents), writes a SHA-256 checksum manifest,
# encrypts with AES-256-CBC (PBKDF2), optionally exports Firestore, and prunes
# backups older than BACKUP_RETENTION_DAYS.
#
# Required env:
#   BACKUP_PASSPHRASE   Strong passphrase for AES-256 encryption (never commit!)
# Optional env:
#   DATA_DIR                  Default: /data/logs
#   UPLOAD_DIR                Default: /data/uploads
#   BACKUP_DIR                Default: /backups/etc
#   BACKUP_RETENTION_DAYS     Default: 30
#   FIRESTORE_PROJECT_ID      Optional GCP project ID for Firestore export
#   FIRESTORE_BACKUP_BUCKET   Optional gs://bucket for Firestore export
#   BACKUP_OFFHOST_CMD        Optional shell hook receiving "$ENCRYPTED_ARCHIVE" and "$CHECKSUM_FILE"

DATA_DIR="${DATA_DIR:-/data/logs}"
UPLOAD_DIR="${UPLOAD_DIR:-/data/uploads}"
BACKUP_DIR="${BACKUP_DIR:-/backups/etc}"
BACKUP_RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-30}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"

if [[ -z "${BACKUP_PASSPHRASE:-}" ]]; then
  echo "ERROR: BACKUP_PASSPHRASE environment variable is required." >&2
  exit 1
fi

if [[ ! -d "$DATA_DIR" ]]; then
  echo "ERROR: DATA_DIR does not exist: $DATA_DIR" >&2
  exit 1
fi

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

ARCHIVE_NAME="etc-backup-${STAMP}.tar.gz"
ENCRYPTED_PATH="${BACKUP_DIR}/${ARCHIVE_NAME}.enc"
CHECKSUM_PATH="${ENCRYPTED_PATH}.sha256"

# Stage consistent copy preserving permissions
mkdir -p "$WORK_DIR/stage/data" "$WORK_DIR/stage/uploads"
cp -a "$DATA_DIR/." "$WORK_DIR/stage/data/"
if [[ -d "$UPLOAD_DIR" ]]; then
  cp -a "$UPLOAD_DIR/." "$WORK_DIR/stage/uploads/"
fi

# Generate internal file manifest outside stage so it never hashes itself
(cd "$WORK_DIR/stage" && find . -type f | sort | xargs -r sha256sum > "$WORK_DIR/MANIFEST.sha256")
mv "$WORK_DIR/MANIFEST.sha256" "$WORK_DIR/stage/MANIFEST.sha256"

# Pack and encrypt with OpenSSL AES-256-CBC + PBKDF2
tar -czf "$WORK_DIR/$ARCHIVE_NAME" -C "$WORK_DIR/stage" .
openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt \
  -in "$WORK_DIR/$ARCHIVE_NAME" \
  -out "$ENCRYPTED_PATH" \
  -pass env:BACKUP_PASSPHRASE

chmod 600 "$ENCRYPTED_PATH"
sha256sum "$ENCRYPTED_PATH" > "$CHECKSUM_PATH"
chmod 600 "$CHECKSUM_PATH"

echo "OK: Encrypted backup written to $ENCRYPTED_PATH"

# Optional Firestore managed export (requires gcloud auth & IAM permission)
if [[ -n "${FIRESTORE_BACKUP_BUCKET:-}" && -n "${FIRESTORE_PROJECT_ID:-}" ]]; then
  if command -v gcloud >/dev/null 2>&1; then
    EXPORT_DEST="${FIRESTORE_BACKUP_BUCKET%/}/etc-firestore-${STAMP}"
    gcloud firestore export "$EXPORT_DEST" --project="$FIRESTORE_PROJECT_ID"
    echo "OK: Firestore export triggered to $EXPORT_DEST"
  else
    echo "WARN: gcloud not installed; skipped Firestore export." >&2
  fi
fi

# Optional off-host upload hook (e.g. s3/rclone/scp)
if [[ -n "${BACKUP_OFFHOST_CMD:-}" ]]; then
  "$BACKUP_OFFHOST_CMD" "$ENCRYPTED_PATH" "$CHECKSUM_PATH"
  echo "OK: Off-host backup upload hook completed."
fi

# Retention pruning
if [[ "$BACKUP_RETENTION_DAYS" =~ ^[0-9]+$ ]]; then
  find "$BACKUP_DIR" -maxdepth 1 -type f \( -name 'etc-backup-*.enc' -o -name 'etc-backup-*.sha256' \) \
    -mtime "+${BACKUP_RETENTION_DAYS}" -delete
fi
