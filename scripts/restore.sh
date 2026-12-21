#!/usr/bin/env bash
set -euo pipefail

# ETC Production Encrypted Restore Script
# Verifies SHA-256 checksum, decrypts AES-256-CBC (PBKDF2) archive, verifies internal
# file manifest, and restores data + uploads into target directories.
#
# Usage:
#   BACKUP_PASSPHRASE="..." ./scripts/restore.sh /path/to/etc-backup-YYYYMMDDTHHMMSSZ.tar.gz.enc [DATA_TARGET] [UPLOAD_TARGET]

ENCRYPTED_PATH="${1:-}"
TARGET_DATA_DIR="${2:-${DATA_DIR:-/data/logs}}"
TARGET_UPLOAD_DIR="${3:-${UPLOAD_DIR:-/data/uploads}}"

if [[ -z "$ENCRYPTED_PATH" || ! -f "$ENCRYPTED_PATH" ]]; then
  echo "Usage: BACKUP_PASSPHRASE=... $0 <encrypted-archive.enc> [DATA_TARGET] [UPLOAD_TARGET]" >&2
  exit 1
fi

if [[ -z "${BACKUP_PASSPHRASE:-}" ]]; then
  echo "ERROR: BACKUP_PASSPHRASE environment variable is required." >&2
  exit 1
fi

CHECKSUM_PATH="${ENCRYPTED_PATH}.sha256"
if [[ -f "$CHECKSUM_PATH" ]]; then
  (cd "$(dirname "$ENCRYPTED_PATH")" && sha256sum -c "$(basename "$CHECKSUM_PATH")")
fi

WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 \
  -in "$ENCRYPTED_PATH" \
  -out "$WORK_DIR/archive.tar.gz" \
  -pass env:BACKUP_PASSPHRASE

mkdir -p "$WORK_DIR/extract"
tar -xzf "$WORK_DIR/archive.tar.gz" -C "$WORK_DIR/extract"

if [[ -f "$WORK_DIR/extract/MANIFEST.sha256" ]]; then
  (cd "$WORK_DIR/extract" && sha256sum -c MANIFEST.sha256 >/dev/null)
fi

mkdir -p "$TARGET_DATA_DIR" "$TARGET_UPLOAD_DIR"
chmod 700 "$TARGET_DATA_DIR" "$TARGET_UPLOAD_DIR"

if [[ -d "$WORK_DIR/extract/data" ]]; then
  cp -a "$WORK_DIR/extract/data/." "$TARGET_DATA_DIR/"
fi
if [[ -d "$WORK_DIR/extract/uploads" ]]; then
  cp -a "$WORK_DIR/extract/uploads/." "$TARGET_UPLOAD_DIR/"
fi

echo "OK: Restored and verified backup into $TARGET_DATA_DIR and $TARGET_UPLOAD_DIR"
