#!/usr/bin/env bash
# ETC — Automated PostgreSQL Database Backup Script
# Creates a compressed pg_dump backup with SHA-256 checksum, optional AES-256-CBC
# encryption (when BACKUP_PASSPHRASE is set), and retention pruning.
#
# Required env: DATABASE_URL
# Optional env: BACKUP_DIR (/backups/etc-pg), BACKUP_RETENTION_DAYS (30),
#               BACKUP_PASSPHRASE (encrypts output with openssl), BACKUP_OFFHOST_CMD

set -euo pipefail

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "ERROR: DATABASE_URL is required." >&2
  exit 1
fi

BACKUP_DIR="${BACKUP_DIR:-/backups/etc-pg}"
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-30}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

BASE_FILE="${BACKUP_DIR}/etc-pg-${STAMP}.dump"

echo "[backup-db] Running pg_dump to ${BASE_FILE}..."
pg_dump --format=custom --no-owner --no-acl "${DATABASE_URL}" --file="${BASE_FILE}"

OUTPUT_FILE="${BASE_FILE}"
if [[ -n "${BACKUP_PASSPHRASE:-}" ]]; then
  echo "[backup-db] Encrypting dump with AES-256-CBC (PBKDF2)..."
  openssl enc -aes-256-cbc -salt -pbkdf2 -iter 200000 \
    -pass env:BACKUP_PASSPHRASE \
    -in "${BASE_FILE}" \
    -out "${BASE_FILE}.enc"
  rm -f "${BASE_FILE}"
  OUTPUT_FILE="${BASE_FILE}.enc"
fi

chmod 600 "${OUTPUT_FILE}"
sha256sum "${OUTPUT_FILE}" > "${OUTPUT_FILE}.sha256"
chmod 600 "${OUTPUT_FILE}.sha256"

if [[ -n "${BACKUP_OFFHOST_CMD:-}" ]]; then
  echo "[backup-db] Uploading backup via BACKUP_OFFHOST_CMD..."
  ${BACKUP_OFFHOST_CMD} "${OUTPUT_FILE}" "${OUTPUT_FILE}.sha256"
fi

echo "[backup-db] Pruning backups older than ${RETENTION_DAYS} days..."
find "${BACKUP_DIR}" -type f \( -name 'etc-pg-*.dump' -o -name 'etc-pg-*.dump.enc' -o -name 'etc-pg-*.sha256' \) \
  -mtime +"${RETENTION_DAYS}" -delete

echo "[backup-db] Completed successfully: ${OUTPUT_FILE}"
