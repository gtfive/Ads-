# Mission Sky application PostgreSQL backup and recovery

These scripts operate on the same PostgreSQL database used by the Mission Sky Next.js application (DATABASE_URL). They do not create a second backend or database architecture.

## Current scope

- Create and verify a PostgreSQL custom-format dump; restore only into an empty database.
- No PostgreSQL provisioning, scheduling, encryption, off-site upload, or production secret configuration is included.
- Never use a live application database as the initial restore target.

## Create a backup

Use PostgreSQL client tools compatible with the server major version. Supply DATABASE_URL and BACKUP_DIR through a protected environment or secret manager:

```bash
bash backend/ops/backup-postgres.sh
```

The script uses restrictive permissions, writes a partial file first, validates the archive with pg_restore --list, then renames it and writes a SHA-256 checksum. A checksum detects accidental corruption; it is not encryption or proof of origin.

## Restore into a new empty database

1. Create a separate, empty PostgreSQL database on a private network.
2. Place the dump and its .sha256 file in a restricted directory.
3. Set DATABASE_URL to the new database and BACKUP_FILE to the dump.
4. Confirm the target deliberately:

```bash
CONFIRM_RESTORE=RESTORE_TO_EMPTY_DATABASE bash backend/ops/restore-postgres-to-empty-db.sh
```

The restore script checks the checksum and archive, refuses targets with user-created schemas, relations, or routines, and restores in one transaction. It never drops existing objects.

## Required recovery validation

Before routing traffic to a restored database:
- Run the repository migration/schema verifier.
- Run the application test suite against the restored database.
- Verify registration/login/logout and session revocation with a designated test account.
- Verify published catalogue visibility, learner-owned enrollment, progress idempotency, cross-user denial, and admin-only publishing.
- Record backup timestamp, restore duration, validation result, and any data gap.

## Production requirements not yet provisioned

- Encrypted off-site storage with keys kept separately.
- Automated schedule, monitoring, alerting, and retention policy.
- Approved RPO/RTO and recovery owner.
- TLS, private networking, least-privilege DB roles, and secret management.
- Periodic restore drills on an isolated database.
- Retention and account-deletion policy reconciled with backup retention.

No production database is provisioned or touched by these scripts. Never commit connection strings, credentials, dumps, or encryption keys.
