# Mission Sky portable VPS deployment

This stack keeps PostgreSQL private, runs the Node API on an internal Docker network, and exposes only Caddy over HTTPS. It is portable across ordinary Linux VPS providers; it does not depend on Vercel hosting the database or API.

## Required before deployment
- A Linux VPS with Docker Engine and the Docker Compose plugin.
- A DNS A record for `API_DOMAIN` pointing to the VPS public IPv4 address.
- Firewall inbound rules allowing TCP 80/443 (and UDP 443 for HTTP/3) plus restricted SSH. Do not open PostgreSQL 5432 or API 8080 to the internet.
- A stable frontend origin for `APP_BASE_URL` and `ALLOWED_ORIGINS`.
- Private secrets in the root `.env` file. Never commit it.

## Prepare secrets
Copy `deploy/.env.production.example` to the repository root as `.env`. Generate a 64-character hex database password and a separate OTP pepper with `openssl rand -hex 32`. Generate the OAuth encryption key with `openssl rand -base64 32`. Use different values for every environment.

Twilio and Google/Facebook credentials are optional for booting the API. Their features remain unavailable until valid credentials and provider callback URLs are configured.

## First deployment — deliberate migration gate
1. Review the exact Git commit and confirm the target VPS and database are correct.
2. Start only PostgreSQL: `docker compose -f docker-compose.production.yml up -d postgres`.
3. Verify the database is healthy and create a tested backup before any schema change. The PostgreSQL port is bound to loopback only so the existing backup script can run from the VPS host.
4. **Do not run migrations without explicit owner approval.** After approval and backup verification, run: `docker compose -f docker-compose.production.yml --profile migration run --rm migrate`.
5. Start API and HTTPS proxy: `docker compose -f docker-compose.production.yml up -d api caddy`.
6. Verify `https://API_DOMAIN/health/live` and `https://API_DOMAIN/health/ready`.
7. In Vercel, add `MISSION_SKY_API_URL=https://API_DOMAIN` to the frontend project's Production environment, then redeploy the frontend. Preview environments should receive their own explicit value only when a reachable preview API exists.

The API container does not run migrations automatically. The migration service is isolated behind the `migration` Compose profile so an ordinary restart cannot silently alter the production database.

## OAuth callback URLs
After the frontend domain is final, register:
- `APP_BASE_URL/api/v1/auth/oauth/google/callback`
- `APP_BASE_URL/api/v1/auth/oauth/facebook/callback`

The backend receives those callbacks through the frontend same-origin API proxy. Keep `APP_BASE_URL` equal to the exact public frontend origin.

## Backups and recovery
Use `backend/ops/backup-postgres.sh` with a private `BACKUP_DIR` and a host-side `DATABASE_URL` pointing to `127.0.0.1:5432`. Store backups off the VPS as well, restrict access, and test restores against a new empty database with `backend/ops/restore-postgres-to-empty-db.sh`. A backup is not proven until a restore has been tested.

## Current boundary
Creating this deployment template does not provision a VPS, configure DNS/TLS, create provider credentials, run migrations, or deploy anything. Those are separate owner-approved operational steps.
