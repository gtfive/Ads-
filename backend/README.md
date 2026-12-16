# ADS self-hosted backend

This backend is designed for infrastructure controlled by the project owner. PostgreSQL is self-hosted; no managed database provider is required.

## Included foundation
- PostgreSQL migrations and a migration runner with an advisory lock.
- Node.js HTTP API with bounded request bodies, request IDs, health checks, and graceful shutdown.
- Password hashing with Node.js scrypt and random salts.
- Opaque random session tokens; only SHA-256 token hashes are stored.
- HTTP-only, SameSite=Lax session cookies.
- Organization membership and role checks, campaign endpoints, and audit events.
- Expanded PostgreSQL domain schema for invitations, ad-platform accounts, ad groups, creatives, ads, granular metrics, sync jobs, report jobs, and hashed organization API keys.
- Ad-platform credential columns are reserved for authenticated encryption; credential encryption/decryption and provider OAuth flows are not implemented yet.
- Bounded database pool, query timeouts, transaction rollback, strict origin checks, date validation, and optimistic campaign version checks.
- Organization-scoped overview aggregates, campaign detail, and campaign metric history read endpoints.
- GitHub Actions workflow runs migrations on a clean PostgreSQL 18 service, verifies required tables, executes unit/API integration tests, and builds the Docker image.

## Routes
GET /health/live; GET /health/ready; POST /v1/auth/register; POST /v1/auth/login; POST /v1/auth/logout; GET /v1/auth/me; POST /v1/auth/phone/send-otp; POST /v1/auth/phone/verify-otp; POST /v1/auth/phone/link; POST /v1/organizations/:id/invitations; GET /v1/organizations/:id/invitations; POST /v1/organizations/:id/invitations/:invitationId/revoke; POST /v1/invitations/accept; GET /v1/overview?organizationId=...; GET /v1/campaigns?organizationId=...; GET /v1/campaigns/:id?organizationId=...; GET /v1/campaigns/:id/metrics?organizationId=...; POST /v1/campaigns; PATCH /v1/campaigns/:id.

Registration creates the first user and a personal owner workspace. Passwords must be at least 12 characters. The frontend must retain the returned organization ID and use it for scoped campaign requests. Invitation create/list/revoke APIs exist; invitation acceptance is deliberately blocked until email verification is implemented. Ad-account, ad-group, creative, ad, sync-job, report-job, and API-key tables are schema foundations only; matching API workflows and workers remain to be implemented.

## Deployment boundary
Vercel can host the frontend, but it is not the PostgreSQL server. Run PostgreSQL and this API on a VPS/server controlled by the owner. Keep the database private; expose only the HTTPS API through a reverse proxy. Do not commit secrets or put DATABASE_URL in browser code.

Production rollout is blocked until a VPS, firewall, TLS domain, secret values, backup destination, and recovery process are configured and verified. Compose is for local development, not an internet-exposed production deployment.

## Mission Sky Learning Discovery API

Authentication registration and login attempts are rate-limited in PostgreSQL using hashed IP/email keys with a 15-minute window; raw IP/email values are not stored in the rate-limit table.\n\nThe Learning Discovery domain reuses the shared `users` and `auth_sessions` identity tables; it does not create a second learner login system. Migration `006_learning_discovery.sql` adds tracks, modules, lessons, HTTPS learning resources, enrollments, and lesson progress.

Routes:
- Public catalogue: `GET /v1/learning/tracks`; `GET /v1/learning/tracks/:slug`.
- Learner: `POST /v1/learning/enrollments`; `GET /v1/learning/enrollments`; `GET /v1/learning/enrollments/:id/progress`; `GET /v1/learning/lessons/:lessonId`; `PUT /v1/learning/enrollments/:id/lessons/:lessonId/progress`.
- Platform admin: `POST /v1/admin/learning/tracks`; `PATCH /v1/admin/learning/tracks/:id`; `POST /v1/admin/learning/tracks/:id/modules`; `POST /v1/admin/learning/modules/:id/lessons`; `PATCH /v1/admin/learning/lessons/:id`; `POST /v1/admin/learning/lessons/:id/resources`.

Admin access is deliberately explicit and separate from ordinary workspace ownership. After registering the designated owner/admin account in a trusted local or server environment, grant access using a database operator session:

```sql
INSERT INTO platform_admins(user_id)
SELECT id FROM users WHERE email_normalized = lower(trim('OWNER_EMAIL'))
ON CONFLICT (user_id) DO NOTHING;
```

Replace `OWNER_EMAIL` with the intended account email in the trusted database console; never expose database credentials in the browser or commit them. No course seed data is included. Only publish genuine, reviewed learning content with appropriate attribution and licensing. A course can be published only after it has at least one module and one published lesson.

The integration test `backend/src/learning.integration.test.js` covers admin publishing, public catalogue visibility, enrollment, protected lesson reading, progress persistence, dashboard aggregation, and learner/admin authorization. These tests require the CI PostgreSQL service or a local test database and must pass before merge. The migration has not been applied to any owner production database.


## Career Discovery assessment API
- `POST /v1/career-discovery/assessments`: create or resume the signed-in user's one active draft assessment.
- `GET /v1/career-discovery/assessments/current`: retrieve the latest assessment and its saved answers for that user only.
- `PUT /v1/career-discovery/assessments/:assessmentId/answers/:questionId`: save or update an answer; use `{ "answer": ..., "isSkipped": false }` or `{ "isSkipped": true }`.
- `POST /v1/career-discovery/assessments/:assessmentId/submit`: submit only after at least 80 answers and no more than 40 skipped questions.
- The schema fixes the assessment length at 120 questions, stores answers as private JSONB records, permits one draft per user, and locks edits after submission. Submission stores a versioned, server-computed category score and top-three career matches. The current scoring model is exploratory guidance, not a validated psychometric assessment or guaranteed job outcome.


## Phone OTP authentication
- `POST /v1/auth/phone/send-otp` sends a six-digit code to an E.164 phone number. Codes expire after five minutes, are stored only as HMAC-SHA256 digests, and resend requests are rate-limited.
- `POST /v1/auth/phone/verify-otp` consumes a valid code once and creates the same HTTP-only session used by email/password login. The phone must already be verified and linked to an active account.
- `POST /v1/auth/phone/link` lets an authenticated account link a phone after proving control of that number. A phone number can belong to only one account.
- Configure `PHONE_OTP_PEPPER` with a unique random secret of at least 32 characters and configure `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM_NUMBER` in the private server environment. These values are never stored in source control.
- Codes are limited to five verification attempts, have a 60-second resend cooldown, and authentication routes use hashed persistent rate-limit keys. Test mode uses a fixed test-only code and never sends SMS; production does not return OTP values.
- Production SMS delivery is not active until the owner configures valid Twilio credentials and tests delivery from the deployed API.


## Google and Facebook sign-in
- The browser starts OAuth through `GET /v1/auth/oauth/google` or `GET /v1/auth/oauth/facebook`; callbacks return to `/api/v1/auth/oauth/{provider}/callback` on the frontend origin and are forwarded to the API.
- Google uses authorization code flow, PKCE S256, a one-time state, nonce validation, and Google JWKS signature verification. Facebook uses authorization code flow and one-time state before fetching the minimal profile fields needed for account sign-in.
- Provider identities are stored as provider subject IDs; access tokens are not persisted. Existing email/password accounts are not silently linked by matching email. Sign in to the existing account and explicitly link the provider from the account dashboard.
- Linking is bound to the initiating account session and OAuth state is one-time and expires after ten minutes. The state verifier is encrypted with AES-256-GCM at rest.
- Configure `APP_BASE_URL`, `OAUTH_STATE_ENCRYPTION_KEY` (base64-encoded 32 random bytes), `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `FACEBOOK_OAUTH_APP_ID`, and `FACEBOOK_OAUTH_APP_SECRET` in the private API environment. Register these exact redirect URIs with the providers: `APP_BASE_URL/api/v1/auth/oauth/google/callback` and `APP_BASE_URL/api/v1/auth/oauth/facebook/callback`.
- Facebook API version is configurable with `FACEBOOK_GRAPH_VERSION`. No provider credentials or secrets are included in source control. Social sign-in is unavailable until real provider credentials and exact redirect URLs are configured.


## Google and Facebook sign-in
- Login entry points are `GET /v1/auth/oauth/google` and `GET /v1/auth/oauth/facebook`; callbacks return through the frontend same-origin proxy at `/api/v1/auth/oauth/{provider}/callback`.
- Google uses authorization code flow with PKCE S256, one-time state, nonce validation and JWKS signature verification. Facebook uses authorization code flow with one-time state and requests only the email and public profile fields needed for sign-in.
- Provider subject IDs are stored in `oauth_accounts`; provider access tokens are not persisted. Existing email/password accounts are never silently linked by email matching. Sign in to the existing account and explicitly link the provider from the learner dashboard.
- Account linking is bound to the initiating user and session ID. OAuth state expires after ten minutes, can be consumed once, and its PKCE verifier is encrypted with AES-256-GCM.
- Configure `APP_BASE_URL`, `OAUTH_STATE_ENCRYPTION_KEY` (base64-encoded 32 random bytes), `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `FACEBOOK_OAUTH_APP_ID`, and `FACEBOOK_OAUTH_APP_SECRET` in the private API environment. Register these exact provider redirect URIs: `APP_BASE_URL/api/v1/auth/oauth/google/callback` and `APP_BASE_URL/api/v1/auth/oauth/facebook/callback`.
- Set `FACEBOOK_GRAPH_VERSION` to a version currently enabled for the Meta app. Social sign-in remains unavailable until valid provider credentials and matching redirect URLs are configured; no secrets are committed.
