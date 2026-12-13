# ADS self-hosted backend

This backend is designed for infrastructure controlled by the project owner. PostgreSQL is self-hosted; no managed database provider is required.

## Included foundation
- PostgreSQL migrations and a migration runner with an advisory lock.
- Node.js HTTP API with bounded request bodies, request IDs, health checks, and graceful shutdown.
- Password hashing with Node.js scrypt and random salts.
- Opaque random session tokens; only SHA-256 token hashes are stored.
- HTTP-only, SameSite=Lax session cookies.
- Organization membership and role checks, campaign endpoints, and audit events.
- Bounded database pool, query timeouts, transaction rollback, strict origin checks, date validation, and optimistic campaign version checks.
- Organization-scoped overview aggregates, campaign detail, and campaign metric history read endpoints.
- GitHub Actions workflow for backend syntax checks and unit tests.

## Routes
GET /health/live; GET /health/ready; POST /v1/auth/register; POST /v1/auth/login; POST /v1/auth/logout; GET /v1/auth/me; GET /v1/auth/me; GET /v1/overview?organizationId=...; GET /v1/campaigns?organizationId=...; GET /v1/campaigns/:id?organizationId=...; GET /v1/campaigns/:id/metrics?organizationId=...; POST /v1/campaigns; PATCH /v1/campaigns/:id.

Registration creates the first user and a personal owner workspace. Passwords must be at least 12 characters. The frontend must retain the returned organization ID and use it for scoped campaign requests.

## Deployment boundary
Vercel can host the frontend, but it is not the PostgreSQL server. Run PostgreSQL and this API on a VPS/server controlled by the owner. Keep the database private; expose only the HTTPS API through a reverse proxy. Do not commit secrets or put DATABASE_URL in browser code.

Production rollout is blocked until a VPS, firewall, TLS domain, secret values, backup destination, and recovery process are configured and verified. Compose is for local development, not an internet-exposed production deployment.
