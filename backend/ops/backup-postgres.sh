#!/usr/bin/env bash
set -Eeuo pipefail

: "${DATABASE_URL:?Set DATABASE_URL to the PostgreSQL database to back up}"
: "${BACKUP_DIR:?Set BACKUP_DIR to a private backup directory}"
command -v pg_dump >/dev/null 2>&1 || { echo "pg_dump is required" >&2; exit 1; }
command -v pg_restore >/dev/null 2>&1 || { echo "pg_restore is required" >&2; exit 1; }
command -v sha256sum >/dev/null 2>&1 || { echo "sha256sum is required" >&2; exit 1; }

umask 077
mkdir -p -- "$BACKUP_DIR"
backup_file="$BACKUP_DIR/mission-sky-postgres-$(date -u +%Y%m%dT%H%M%SZ)-$$.dump"
checksum_file="$backup_file.sha256"

cleanup() {
  status=$?
  if [[ $status -ne 0 ]]; then
    rm -f -- "$backup_file" "$checksum_file"
  fi
  exit "$status"
}
trap cleanup EXIT

pg_dump --format=custom --no-owner --no-acl --file="$backup_file" "$DATABASE_URL"
pg_restore --list "$backup_file" >/dev/null
(
  cd -- "$BACKUP_DIR"
  sha256sum "$(basename -- "$backup_file")" > "$(basename -- "$checksum_file")"
)

trap - EXIT
printf 'Backup created and verified: %s\n' "$backup_file"
printf 'Checksum: %s\n' "$checksum_file"
