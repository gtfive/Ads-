#!/usr/bin/env bash
set -Eeuo pipefail
: "${DATABASE_URL:?Set DATABASE_URL to a NEW, EMPTY PostgreSQL database}"
: "${BACKUP_FILE:?Set BACKUP_FILE to a verified custom-format dump}"
if [[ "${CONFIRM_RESTORE:-}" != "RESTORE_TO_EMPTY_DATABASE" ]]; then echo "Refusing restore: set CONFIRM_RESTORE=RESTORE_TO_EMPTY_DATABASE only after verifying the target." >&2; exit 1; fi
[[ -f "$BACKUP_FILE" && ! -L "$BACKUP_FILE" ]] || { echo "Backup file must exist and must not be a symlink" >&2; exit 1; }
[[ -f "$BACKUP_FILE.sha256" && ! -L "$BACKUP_FILE.sha256" ]] || { echo "Checksum file must exist and must not be a symlink" >&2; exit 1; }
for bin in psql pg_restore sha256sum; do command -v "$bin" >/dev/null 2>&1 || { echo "$bin is required" >&2; exit 1; }; done
backup_dir="$(cd -- "$(dirname -- "$BACKUP_FILE")" && pwd)"
backup_name="$(basename -- "$BACKUP_FILE")"
(cd -- "$backup_dir" && sha256sum --check --status "$backup_name.sha256") || { echo "Backup checksum verification failed" >&2; exit 1; }
pg_restore --list "$BACKUP_FILE" >/dev/null
target_state="$(psql --no-password --no-psqlrc --set=ON_ERROR_STOP=1 --tuples-only --no-align "$DATABASE_URL" <<'SQL'
SELECT
 (SELECT count(*) FROM pg_namespace WHERE nspname NOT IN ('pg_catalog','information_schema','public') AND nspname NOT LIKE 'pg_toast%')
 + (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname NOT IN ('pg_catalog','information_schema') AND c.relkind IN ('r','p','v','m','S','f'))
 + (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname NOT IN ('pg_catalog','information_schema'));
SQL
)"
if [[ ! "$target_state" =~ ^0$ ]]; then echo "Refusing restore: target contains $target_state user-defined database objects. Use a newly created empty database." >&2; exit 1; fi
pg_restore --no-password --exit-on-error --single-transaction --no-owner --no-acl --dbname="$DATABASE_URL" "$BACKUP_FILE"
echo "Restore completed. Keep traffic disabled until schema, auth, ownership, and progress checks pass."
