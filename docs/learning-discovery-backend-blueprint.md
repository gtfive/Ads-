# Learning Discovery — Backend Blueprint

**Repository:** `gtfive/Ads-`  
**Branch:** `feature/global-digital-studio-frontend`  
**Status:** Proposed architecture only. No backend implementation or database migration is authorized by this document.

## 1. Design goals

- Deliver the smallest secure backend needed for the first Learning Discovery release.
- Preserve the existing Mission Agni repository and current database assets.
- Keep the application and database portable between hosting providers.
- Keep the future own-AI/LLM runtime independent from core learner records.
- Minimize personal data and do not collect behavioral data without a clear product purpose.
- Do not build campaign-management functionality as part of this milestone.

## 2. Recommended architecture

Start with a modular monolith in the existing Next.js application unless runtime constraints require a separately deployed API. Keep domain logic independent of Next.js route handlers so it can be extracted later.

```text
Web client (Next.js)
  ├── Public learning catalogue
  ├── Learner account and dashboard
  └── Lesson experience
          |
          v
Next.js server route handlers
  ├── Identity/session boundary
  ├── Learning catalogue service
  ├── Enrollment service
  ├── Progress service
  └── Validation + authorization
          |
          v
PostgreSQL
  ├── users / sessions
  ├── learning_tracks / modules / lessons
  ├── enrollments
  └── lesson_progress
```

The browser must never connect directly to PostgreSQL. Database access, secrets and authorization remain server-side.

## 3. Domain boundaries

### Identity
Owns user identity, credential verification or external identity-provider integration, sessions, expiry, revocation and account lifecycle.

### Learning catalogue
Owns published tracks, modules, lessons, ordering, visibility and content metadata. Public catalogue reads may be anonymous. Draft content must not be publicly readable.

### Enrollment
Owns the relationship between a learner and a published track. A learner can enroll only for themselves. Enforce uniqueness at the database level.

### Progress
Owns per-learner lesson state and completion timestamps. The server derives learner identity from the authenticated session, not from a request body.

### Feedback (optional first-release slice)
May accept learner feedback with strict validation and rate limits. Do not require extra profile data to submit feedback.

## 4. Proposed PostgreSQL model

This is a logical proposal, not an executable migration. Confirm identity strategy and existing schema conventions before creating SQL.

| Table | Purpose | Important fields / constraints |
|---|---|---|
| `users` | Minimal learner identity | UUID PK, normalized email or provider subject, display name optional, status, created_at, updated_at |
| `sessions` | Server-managed sessions | UUID/token hash PK, user_id FK, expires_at, revoked_at, created_at; never store raw bearer tokens |
| `learning_tracks` | Published learning paths | UUID PK, slug unique, title, summary, level, status (draft/published/archived), published_at |
| `learning_modules` | Ordered modules in a track | UUID PK, track_id FK, title, position; unique(track_id, position) |
| `learning_lessons` | Ordered lessons in a module | UUID PK, module_id FK, slug, title, content reference/body, content_type, position, status; unique(module_id, position) |
| `enrollments` | Learner-track relationship | UUID PK, user_id FK, track_id FK, status, enrolled_at, completed_at; unique(user_id, track_id) |
| `lesson_progress` | Learner state per lesson | UUID PK, enrollment_id FK, lesson_id FK, status, started_at, completed_at, updated_at; unique(enrollment_id, lesson_id) |

### Schema decisions requiring confirmation

- Whether user identity is managed locally or by an external identity provider.
- Whether lesson bodies are stored in PostgreSQL or versioned object/content storage.
- Whether progress is binary completion or supports percentage/bookmark state.
- Whether tracks are free, paid, or mixed. Do not add payment tables until the business rules are approved.
- Whether certificates are in scope. Recommended: exclude certificates from the first release.

### Data integrity

- Use UUID primary keys and foreign keys.
- Add uniqueness constraints for slugs, ordering and enrollment relationships.
- Use check constraints for enumerated states.
- Use transactions for enrollment/progress updates.
- Add indexes for public catalogue filtering and learner dashboard queries.
- Use soft archive/status fields for published learning content; do not cascade-delete learner history when a track is archived.
- Define deletion/anonymization behavior for user account deletion before launch.

## 5. Identity and session strategy

Do not build custom password authentication casually. First inspect existing sign-in/sign-up UI and decide whether a reputable identity provider or a maintained authentication library is appropriate.

Required properties:
- Server-verified identity.
- Secure, HttpOnly, SameSite cookies.
- TLS-only production cookies.
- Session rotation on login and privilege change.
- Expiry and revocation.
- Password reset and email verification if password-based accounts are selected.
- Rate limiting and abuse detection.
- No secrets in client bundles or repository history.

The exact provider, pricing and deployment configuration require founder review before activation. Do not activate a paid service.

## 6. Authorization rules

- Anonymous visitors: read only published catalogue content.
- Authenticated learner: read/update only their own profile, enrollments and progress.
- Content editor/admin: manage catalogue content only with an explicit server-side role.
- Never accept a client-supplied user_id as proof of ownership.
- Return 401 for missing/invalid session, 403 for authenticated but unauthorized access, and 404 where resource-existence disclosure should be avoided.
- Enforce rules in service/route code and, where suitable, database constraints or row-level security.

## 7. Progress behavior

Suggested initial rules:
1. Enrollment must reference a published track.
2. A lesson must belong to the enrolled track.
3. The authenticated session determines the learner.
4. Repeated completion requests are idempotent.
5. Completion timestamps are assigned by the server.
6. Progress cannot be written for another learner.
7. Track completion is derived from required published lessons, not trusted from a client-supplied percentage.
8. Content edits must not silently erase historical progress.

## 8. Hosting and operations

- Keep Next.js app hosting separate from PostgreSQL service.
- Use managed PostgreSQL initially if cost and region are acceptable; retain standard PostgreSQL compatibility for portability.
- Store secrets in the hosting provider's server-side secret manager.
- Use TLS for database connections and least-privilege database credentials.
- Establish automated backups, restore drills, migration tracking and basic monitoring before production accounts.
- Do not activate paid infrastructure or GPU services without founder approval.
- Keep AI inference out of the critical path for catalogue, enrollment and progress. Future own-model services should use a separate internal API boundary.

## 9. Implementation sequence (after review)

1. Confirm identity approach, data policy and first-release learning scope.
2. Inspect the full existing repository and current database/runtime setup.
3. Add database access layer and migration runner only if absent and approved.
4. Implement additive identity/session schema and server-side session boundary.
5. Implement catalogue read service and publication rules.
6. Implement enrollment service with ownership checks.
7. Implement progress service with idempotency and transaction rules.
8. Add API validation, rate limits, structured errors and audit-safe logging.
9. Add integration tests using an isolated test database.
10. Add backup/restore and deployment runbook.
11. Complete security review and founder acceptance before production rollout.

## 10. Rollback and migration policy

- Never edit or rewrite `migrations/001_initial.sql` after it has been applied in an environment.
- Add a new numbered migration only after schema review.
- Each migration must have a documented rollback or forward-repair plan.
- Back up production data before applying migrations.
- Apply migrations through a controlled release step, never automatically on every application request.
- Test migrations against a disposable database first.
- Preserve organization and campaign tables during the Learning Discovery rollout.

## 11. Explicitly out of scope

- Campaign management and advertising integrations.
- Payment processing until pricing and refund policy are approved.
- Certificate issuance.
- AI tutor/agent features and external model calls.
- Paid GPU provisioning.
- Production deployment or database changes without explicit approval.
