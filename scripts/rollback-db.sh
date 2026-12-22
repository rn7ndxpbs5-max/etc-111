#!/usr/bin/env bash
# ETC — PostgreSQL Database Rollback / Restore Script
# Verifies SHA-256 checksum, optionally decrypts AES-256-CBC backup, and restores
# using pg_restore into the target DATABASE_URL.
#
# Usage:
#   DATABASE_URL=postgres://... ./scripts/rollback-db.sh /backups/etc-pg/etc-pg-YYYYMMDDTHHMMSSZ.dump[.enc]

set -euo pipefail

DUMP_FILE="${1:-}"
if [[ -z "${DUMP_FILE}" || ! -f "${DUMP_FILE}" ]]; then
  echo "Usage: DATABASE_URL=postgres://... $0 <path-to-dump-or-enc-file>" >&2
  exit 1
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "ERROR: DATABASE_URL is required." >&2
  exit 1
fi

CHECKSUM_FILE="${DUMP_FILE}.sha256"
if [[ -f "${CHECKSUM_FILE}" ]]; then
  echo "[rollback-db] Verifying SHA-256 checksum..."
  sha256sum -c "${CHECKSUM_FILE}"
else
  echo "[rollback-db] WARNING: Checksum file not found (${CHECKSUM_FILE}); proceeding without checksum check." >&2
fi

TEMP_DUMP=""
RESTORE_TARGET="${DUMP_FILE}"

cleanup() {
  if [[ -n "${TEMP_DUMP}" && -f "${TEMP_DUMP}" ]]; then
    rm -f "${TEMP_DUMP}"
  fi
}
trap cleanup EXIT

if [[ "${DUMP_FILE}" == *.enc ]]; then
  if [[ -z "${BACKUP_PASSPHRASE:-}" ]]; then
    echo "ERROR: BACKUP_PASSPHRASE is required to decrypt ${DUMP_FILE}." >&2
    exit 1
  fi
  TEMP_DUMP="$(mktemp /tmp/etc-pg-restore-XXXXXX.dump)"
  chmod 600 "${TEMP_DUMP}"
  echo "[rollback-db] Decrypting backup..."
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 \
    -pass env:BACKUP_PASSPHRASE \
    -in "${DUMP_FILE}" \
    -out "${TEMP_DUMP}"
  RESTORE_TARGET="${TEMP_DUMP}"
fi

echo "[rollback-db] Restoring database from ${DUMP_FILE}..."
pg_restore --clean --if-exists --no-owner --no-acl --single-transaction \
  -d "${DATABASE_URL}" "${RESTORE_TARGET}"

echo "[rollback-db] Restore completed successfully."
