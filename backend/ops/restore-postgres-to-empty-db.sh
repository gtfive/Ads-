#!/usr/bin/env bash
set -Eeuo pipefail

: "${DATABASE_URL:?Set DATABASE_URL to a NEW, EMPTY PostgreSQL database}"
: "${BACKUP_FILE:?Set BACKUP_FILE to a verified .dump backup}"
if [[ "${CONFIRM_RESTORE:-}" != "RESTORE_TO_EMPTY_DATABASE" ]]; then
  echo "Refusing restore. Set CONFIRM_RESTORE=RESTORE_TO_EMPTY_DATABASE after verifying the target." >&2
  exit 1
fi
[[ -f "$BACKUP_FILE" ]] || { echo "Backup file not found" >&2; exit 1; }
[[ -f "$BACKUP_FILE.sha256" ]] || { echo "Backup checksum file not found" >&2; exit 1; }
command -v psql >/dev/null 2>&1 || { echo "psql is required" >&2; exit 1; }
command -v pg_restore >/dev/null 2>&1 || { echo "pg_restore is required" >&2; exit 1; }
command -v sha256sum >/dev/null 2>&1 || { echo "sha256sum is required" >&2; exit 1; }

backup_dir="$(cd -- "$(dirname -- "$BACKUP_FILE")" && pwd)"
backup_name="$(basename -- "$BACKUP_FILE")"
(
  cd -- "$backup_dir"
  sha256sum --check --status "$backup_name.sha256"
) || { echo "Backup checksum verification failed" >&2; exit 1; }
pg_restore --list "$BACKUP_FILE" >/dev/null

existing_objects="$(psql "$DATABASE_URL" -AtX -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname NOT IN ('pg_catalog','information_schema') AND c.relkind IN ('r','p','v','m','S','f')")"
if [[ ! "$existing_objects" =~ ^0$ ]]; then
  echo "Refusing restore: target database contains $existing_objects user objects. Use a newly created empty database." >&2
  exit 1
fi

pg_restore --exit-on-error --single-transaction --no-owner --no-acl --dbname="$DATABASE_URL" "$BACKUP_FILE"
echo "Restore completed. Run application health checks and verify critical records before routing traffic."
