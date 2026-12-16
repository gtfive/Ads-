# Mission Sky PostgreSQL backup and recovery runbook

This runbook is an operational foundation only. It does not provision a server, create a production database, schedule backups, or upload data to a storage provider.

## Safety rules

- Never run a restore against the live application database as a first recovery step.
- Restore only into a newly created, empty database. The restore script refuses databases that already contain user tables, views, sequences, materialized views, or foreign tables.
- Keep `DATABASE_URL`, backup files, encryption keys, and database passwords out of Git, chat messages, screenshots, shell history, and CI logs.
- Use a dedicated least-privilege database role for backup/restore operations.
- Do not store unencrypted backups in public buckets or a public repository.
- Keep the PostgreSQL network private. Do not expose port 5432 to the public internet.

## Create a backup

Requirements: PostgreSQL client tools (`pg_dump`, `pg_restore`, `sha256sum`) compatible with the server major version, and a private directory with restricted access.

Provide `DATABASE_URL` and `BACKUP_DIR` through your deployment secret manager or protected shell environment, then run:

```bash
bash backend/ops/backup-postgres.sh
```

The script:
1. Creates a custom-format PostgreSQL dump with owner/ACL metadata excluded.
2. Checks that PostgreSQL can read the dump archive.
3. Writes a SHA-256 sidecar checksum.
4. Uses restrictive file permissions (`umask 077`) and removes incomplete output on failure.

A checksum detects accidental corruption; it does not encrypt the backup or prove who created it.

## Encrypt and store off-site

Before copying a backup away from its private host:
1. Encrypt it with an organization-controlled tool and key-management process (for example, age or GPG with a key stored separately from the backup).
2. Verify the encrypted file can be decrypted in a controlled recovery environment.
3. Upload only the encrypted backup and its checksum to access-controlled off-site storage.
4. Keep encryption keys separate, restrict access, and document a key-recovery owner/process.
5. Apply a retention schedule only after legal, privacy, and account-deletion requirements are approved.

No encryption provider, off-site storage destination, or automated retention policy is configured by this change.

## Restore into a new empty database

1. Provision a separate, empty PostgreSQL database on a private network.
2. Make sure the backup file and its `.sha256` sidecar are available in a restricted directory. Decrypt the backup first if it was encrypted.
3. Provide `DATABASE_URL` pointing to the new empty database and `BACKUP_FILE` pointing to the dump.
4. Explicitly confirm the target by setting `CONFIRM_RESTORE=RESTORE_TO_EMPTY_DATABASE`.
5. Run:

```bash
bash backend/ops/restore-postgres-to-empty-db.sh
```

The script verifies the checksum and archive, checks that the target has no user data objects, and restores in a single transaction. It intentionally does not drop or overwrite existing objects.

## Recovery verification

After restore, before directing any application traffic:
- Run the migration/schema verifier against the restored database.
- Start the API in an isolated environment and check `/health/live` and `/health/ready`.
- Verify login/session behavior using a designated test account.
- Verify learning catalogue, enrollment ownership, lesson progress, and admin authorization.
- Compare expected record counts and key business invariants against the recovery point.
- Record restore duration, backup timestamp, validation result, and any data gap.

## Operational requirements before production

- Select and document RPO (maximum acceptable data loss) and RTO (maximum recovery time).
- Schedule backups and monitor failures; this repository change does not create a scheduler.
- Keep encrypted off-site copies and periodically test recovery on a separate database.
- Decide retention, deletion, and legal-hold rules before enabling long-term backups.
- Configure alerting, access reviews, TLS, firewall restrictions, and incident ownership.
- Run a restore drill before production launch and after material database/backup changes.

**Current status:** no owner-controlled production PostgreSQL server, backup destination, schedule, encryption key, or restore drill is provisioned or verified.
