#!/usr/bin/env bash
set -Eeuo pipefail
: "${DATABASE_URL:?Set DATABASE_URL to the PostgreSQL database to back up}"
: "${BACKUP_DIR:?Set BACKUP_DIR to a private backup directory}"
for bin in pg_dump pg_restore sha256sum; do command -v "$bin" >/dev/null 2>&1 || { echo "$bin is required" >&2; exit 1; }; done
umask 077
mkdir -p -- "$BACKUP_DIR"
chmod 700 -- "$BACKUP_DIR"
final_file="$BACKUP_DIR/mission-sky-$(date -u +%Y%m%dT%H%M%SZ)-$$.dump"
partial_file="$final_file.partial"
checksum_file="$final_file.sha256"
cleanup() { status=$?; if [[ $status -ne 0 ]]; then rm -f -- "$partial_file" "$final_file" "$checksum_file"; fi; exit "$status"; }
trap cleanup EXIT
pg_dump --no-password --format=custom --no-owner --no-acl --file="$partial_file" "$DATABASE_URL"
pg_restore --list "$partial_file" >/dev/null
mv -- "$partial_file" "$final_file"
chmod 600 -- "$final_file"
(cd -- "$BACKUP_DIR" && sha256sum "$(basename -- "$final_file")" > "$(basename -- "$checksum_file")")
chmod 600 -- "$checksum_file"
trap - EXIT
printf 'Verified backup created: %s\nChecksum file: %s\n' "$final_file" "$checksum_file"
