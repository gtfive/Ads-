# Mission Agni — Platform Architecture & Delivery Plan

**Status:** Architecture baseline (living document)  
**Repository:** `gtfive/Ads-`  
**Branch:** `feat/frontend-2-responsive-business-first`  
**Scope:** Existing platform only. This document does not authorize production deployment, paid services, destructive changes, or production database migrations.

## 1. Product and engineering direction

Mission Agni is a modular AI technology platform. Its first active commercial capability is **Ads Management & Campaign Management**, supported by lead/client operations, campaign delivery, reporting, and follow-up workflows. Other platform services remain discoverable, but their availability must reflect verified implementation status.

The platform should be built as a **modular monolith with explicit domain boundaries**, not as a collection of independently deployed microservices at the current stage. This keeps operations and cost manageable while preserving the option to extract services later.

## 2. Verified current foundation

The inspected feature branch contains:

- Next.js App Router, React, TypeScript, Zod, Vitest and frontend quality scripts.
- A self-hosted Node.js API in `backend/`, using PostgreSQL through `pg`.
- Docker Compose configuration for PostgreSQL and the API.
- Backend migration runner with an advisory lock, migration checksums and transactional application.
- Backend session/authentication foundation, organization membership and role checks, campaign endpoints, audit events, campaign overview/detail/metric read APIs, and additional learning/career domains.
- Backend CI workflow that provisions PostgreSQL 18, runs migrations, verifies schema, executes backend tests, validates production Compose configuration and builds the backend container.
- A separate Next.js API layer using Supabase Auth and Hub REST APIs, plus an optional proxy to `MISSION_SKY_API_URL`.

**Important integration gap:** the Next.js proxy handles Supabase identity and Hub APIs locally, but forwards other API paths only when `MISSION_SKY_API_URL` is configured. The repository's self-hosted API is a separate service. The inspected configuration does not prove that this API is currently deployed, reachable from the frontend, or connected to the active website. Do not label it live until the connection and health checks are verified.

**Important product-documentation gap:** the current root README still describes Learning Discovery as the primary launch product and says campaign routes are legacy. That conflicts with the current Mission Agni product direction and must be corrected in a separately reviewed documentation change.

## 3. Logical service boundaries

These are domain boundaries first; they do not imply separate deployables today.

| Module | Responsibility | Initial priority |
|---|---|---|
| Identity & Access | Accounts, sessions, organization membership, RBAC, invitations | Critical |
| CRM & Sales | Leads, prospects, clients, contact history, follow-ups, pipeline | Critical |
| Campaign Operations | Campaign planning, campaign records, status, budgets, delivery checklist | Critical |
| Creative Workflow | Creative briefs, assets, versions, client approvals and revision history | High |
| Reporting & Analytics | Verified metrics, snapshots, report generation and client-facing summaries | High |
| Billing & Finance | Proposals, quotations, invoices, payment status and reconciliation | High |
| Workflow & Notifications | Tasks, reminders, event-driven notifications and retryable jobs | Medium |
| AI Gateway | Provider adapters, model routing, prompt registry, usage controls | Medium |
| Platform Administration | Service catalogue, configuration, audit, support and operational health | High |

The first commercial workflow should be usable end-to-end: lead → qualification → proposal → client onboarding → campaign setup → delivery → verified report → invoice/payment follow-up.

## 4. API contract conventions

- Keep versioned HTTP endpoints under `/v1`.
- Define request/response schemas with Zod at the boundary; reject unknown or malformed input where practical.
- Use consistent error envelopes: `{ error: { code, message, requestId } }`.
- Require authentication for private business records; enforce organization scope and role permissions on every server-side operation.
- Use pagination for collection endpoints, stable sorting, bounded page sizes and explicit filters.
- Use idempotency keys for retryable create/payment/job operations.
- Use optimistic concurrency or explicit version fields for records edited by multiple operators.
- Generate and maintain an OpenAPI contract from the implemented routes; do not publish speculative endpoints as available.
- Never trust organization IDs, user IDs, role names or ownership claims supplied by the browser without server-side verification.

Initial API groups (implementation to be audited before declaring complete):

- `/v1/auth/*`
- `/v1/organizations/*`
- `/v1/leads/*`
- `/v1/clients/*`
- `/v1/proposals/*`
- `/v1/campaigns/*`
- `/v1/creatives/*`
- `/v1/reports/*`
- `/v1/invoices/*`
- `/v1/tasks/*`
- `/v1/admin/*`
- `/health/live` and `/health/ready`

## 5. Data model direction

Use PostgreSQL as the durable system of record for business operations. Preserve the existing database and migration history; add forward-only migrations and avoid destructive rewrites.

Core entities to implement or map to existing tables:

- Identity: users, auth_sessions, organizations, organization_members, invitations, platform_admins.
- CRM: leads, lead_sources, contacts, clients, client_notes, activities, follow_up_tasks.
- Commercial: service_catalogue, proposals, proposal_items, contracts/engagements, invoices, invoice_items, payments.
- Campaigns: campaigns, ad_platform_accounts, ad_groups, creatives, ads, campaign_events, metric_snapshots.
- Operations: tasks, approvals, notifications, audit_events, integration_jobs, report_jobs.
- AI governance: ai_providers, model_routes, prompt_templates, prompt_versions, prompt_evaluations, ai_usage_events.

Every tenant-owned business table should carry an organization scope and have database constraints/indexes appropriate to its access pattern. Sensitive integration credentials must be encrypted server-side using a managed secret or authenticated-encryption key; never store plaintext tokens or expose secrets to the browser. Audit important role, billing, campaign, approval and integration changes.

For any Supabase-exposed schema, enable RLS on every exposed table. Policies must combine authenticated role with ownership/organization predicates. Never use user-editable `user_metadata` for authorization. Keep service-role/secret keys server-only. For views, use security-invoker behavior where supported or keep them outside exposed schemas.

## 6. Authentication and authorization

- Choose and document one canonical identity/session path for each application surface. Avoid silently creating two unrelated account systems.
- Before connecting the self-hosted API to the Next.js app, decide whether the API will own sessions or validate a trusted Supabase-issued identity. Implement one explicit trust boundary; do not forward arbitrary browser-provided bearer tokens as proof of identity.
- Roles should be scoped and checked server-side: platform Owner, platform Manager, organization Owner/Admin, Campaign Manager, Analyst, Client and Member as appropriate.
- Platform Owner verification remains separate from ordinary signup and organization ownership.
- Enforce secure HTTP-only cookies, SameSite, Secure in production, CSRF/origin protections for state-changing browser requests, rate limits, password hashing, session revocation and audit logging.
- Do not grant elevated roles through signup metadata or user-editable profile fields.

## 7. AI engine and inference pipeline

Build an internal AI Gateway interface before committing to a provider:

1. Provider adapter interface: generate, stream (when supported), embeddings (only when required), health/capability metadata.
2. Model router: task-based routing, explicit fallback rules, timeout and retry budgets.
3. Prompt registry: named prompts, immutable versions, variables/schema, owner, status and change history.
4. Evaluation: representative test cases, quality/safety checks and regression comparisons before promotion.
5. Usage governance: per-organization quotas, token/cost accounting, request IDs, retention controls and rate limits.
6. Security: redact secrets and unnecessary personal data; treat user content and retrieved documents as untrusted input; never expose provider credentials to clients.

No paid model provider, GPU host, or third-party API should be activated without founder approval. Keep the adapter provider-neutral so self-hosted models can be added later. Do not claim an AI feature is live until a real inference request, failure path, usage record and safety boundary have been tested.

## 8. Real-time synchronization and background work

Use real-time delivery only where it materially improves collaboration (for example campaign status, creative approvals, task updates and notifications). PostgreSQL remains the source of truth.

- Persist the business change first; publish a durable outbox/event record in the same transaction.
- Process background work through retryable jobs with idempotency, bounded retries, dead-letter visibility and operator replay.
- Authorize each subscription by organization and record scope; do not broadcast private client data globally.
- Use polling or refresh for low-frequency screens until realtime is required and verified.
- Track job state, last attempt, error class and correlation/request ID.

## 9. Deployment topology

Current repository evidence supports two distinct runtime components:

- **Web:** Next.js application, suitable for Vercel hosting.
- **Business API + database:** self-hosted Node.js API and PostgreSQL, intended for owner-controlled server/VPS deployment.

The production topology should be: browser → HTTPS web app → authenticated API boundary → private API service → private PostgreSQL. External ad/AI providers are reached only from server-side workers. PostgreSQL must not be publicly exposed.

Before production rollout, verify DNS/TLS, firewall rules, secrets, database backups and restore drills, monitoring/alerts, migrations, health checks, resource limits, rate limits and rollback procedures. Docker Compose in the repository is not by itself proof of a hardened production deployment.

## 10. Frontend control center

The admin control center should prioritize operational work rather than decorative metrics:

- Business overview: leads, active clients, follow-ups due, proposals, revenue and pending payments.
- CRM pipeline and client workspace.
- Campaign operations and campaign detail.
- Creative review and client approval.
- Reporting with source and date range visible.
- Proposals, invoices and payment tracking.
- Tasks, notifications and audit history.
- Integrations and AI settings with explicit connection/health state.

Use responsive layouts, accessible forms, clear empty/error/loading states and role-aware navigation. Display only verified metrics; mark sample/demo values clearly. Browsing public services should not force signup; authentication should be required when a user attempts a protected action.

## 11. Delivery sequence and acceptance gates

### Phase A — Architecture and inventory
- Map all existing backend routes, migrations, tests and deployment files.
- Reconcile the root README with the current Ads Management-first product direction.
- Decide and document the canonical frontend-to-API authentication boundary.
- Produce OpenAPI contracts for implemented routes.

**Gate:** no duplicate identity system or undocumented production dependency.

### Phase B — First business vertical
- Verify and connect CRM, client and campaign workflows to the existing API.
- Add missing lead/client/proposal/task/invoice APIs and database migrations incrementally.
- Add organization-scoped authorization and integration tests.
- Keep ad-platform integrations manual until OAuth, credential encryption, token refresh, permissions and sync workers are complete.

**Gate:** an organization-scoped lead-to-campaign workflow passes integration tests with unauthorized cross-organization access denied.

### Phase C — AI Gateway
- Implement provider-neutral adapter and prompt version registry.
- Add mock/test adapter for CI and a real provider only after explicit approval.
- Add evaluations, quotas, usage tracking and safety checks.

**Gate:** no secret leakage, prompt regression checks pass, usage is attributable, failures are handled.

### Phase D — Control Center and realtime
- Connect admin panels to real APIs.
- Add event/outbox processing and scoped realtime subscriptions only for workflows that need it.
- Add operational health and audit views.

**Gate:** UI state reflects persisted server data; reconnect/retry does not duplicate actions.

### Phase E — Security, release and operations
- Run lint, typecheck, unit, integration and build checks.
- Add dependency/security scanning and API authorization tests.
- Perform backup restore test and deployment rollback rehearsal.
- Deploy to a staging environment first; production requires separate explicit approval.

**Gate:** all checks pass, secrets are externalized, database is private, monitoring and recovery are verified.

## 12. Current known risks and open verification items

1. The frontend has a Supabase-backed API path and a separate self-hosted API. Their identity/session interoperability is not yet proven.
2. `MISSION_SKY_API_URL` controls the frontend proxy to the self-hosted API; current environment configuration and live reachability must be checked in the hosting dashboard.
3. Backend README describes some schema foundations whose matching workflows/workers remain future work.
4. Root README is stale relative to the current Ads Management-first direction.
5. No evidence in this inspection establishes that production VPS deployment, ad-platform OAuth, credential encryption, background workers, realtime sync or a live AI provider are active.

## 13. Non-negotiable change controls

- Work on the approved feature branch only.
- Preserve existing code, data and migrations; use additive changes.
- Do not merge to the production branch, deploy to production, apply production migrations, activate paid services, rotate secrets, delete resources or change Owner access without explicit approval.
- A feature is complete only when its code, data model, authorization, tests and real runtime behavior have been verified.
