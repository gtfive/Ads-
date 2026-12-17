# Mission Agni Ads Management Platform — Architecture & Database Blueprint

**Status:** Proposed target architecture; documentation only. No database migration or live Ads API is created by this document.
**Product focus:** Client-facing performance marketing services supported by an internal Ads Management workspace.
**Principle:** AI is optional assistance. Core delivery must work through platform APIs, clear workflows, human review and auditable reporting.

## 1. Product modules

1. **Ads Management** — campaign inventory, account health, budget pacing, campaign status and platform sync.
2. **Ad Accounts & Integrations** — Google Ads and Meta Ads OAuth, account selection, permissions and sync status.
3. **Campaign Operations** — briefs, launch checklists, approvals, change history and optimization tasks.
4. **Analytics** — normalized daily metrics, attribution caveats, channel comparisons and date filters.
5. **Reports** — reusable report definitions, generated snapshots, PDF/CSV exports and delivery history.
6. **Client Services** — service catalogue, discovery/audit intake, client onboarding and engagement scope.
7. **Operations** — task queues, approvals, alerts, ownership and audit history.
8. **AI Tools (optional)** — assist with summaries or draft recommendations only; never auto-publish or change budgets without explicit approval.
9. **Learning Discovery** — retained as a separate secondary product; its routes, tables and API contracts must remain intact.

## 2. Application structure

Use a modular monolith initially. Keep one deployable Next.js application and a PostgreSQL database, with clear module boundaries.

```text
src/
  app/
    ads/                 # Ads Management hub
    accounts/            # platform account status and setup
    campaigns/           # campaign inventory and workflow
    analytics/           # normalized performance views
    reports/             # report builder and history
    services/            # public-facing service catalogue
    clients/             # client workspace and onboarding
    operations/          # tasks, approvals and delivery
    api/v1/              # versioned server route handlers (future)
  components/
    ads/                 # campaign and performance components
    clients/             # client and onboarding components
    reports/             # report components
    ui/                  # shared design system
  lib/
    auth/                # server-side identity and authorization
    db/                  # PostgreSQL connection and repositories
    integrations/
      google-ads/        # OAuth, API adapter and sync mapping
      meta-ads/          # OAuth, API adapter and sync mapping
    services/            # business logic
    validation/          # Zod input schemas
    reporting/           # metric normalization and report generation
migrations/
  001_initial.sql        # existing baseline; preserve
  002_ads_clients.sql    # proposed additive migration, not yet applied
docs/
  mission-agni-ads-platform-architecture.md
```

Keep route handlers thin: authenticate, validate input, authorize organization scope, call a service, and return a stable response. Put business rules and SQL in server-only service/repository modules. Never put platform secrets or database credentials in client components.

## 3. Existing database baseline — preserve

The current `migrations/001_initial.sql` defines:
- `organizations`
- `organization_members`
- `campaigns`
- `campaign_metrics`

Do not drop, rename, truncate or repurpose these tables. The Learning Discovery tables and APIs elsewhere in the repository are also out of scope for this Ads module.

## 4. Proposed additive PostgreSQL model

All new business records should carry an organization/client ownership path. Use UUID primary keys, UTC `TIMESTAMPTZ` audit columns, explicit status checks, foreign keys and indexes. Store money as `NUMERIC(18,2)` plus ISO currency code; never use floating point for persisted financial amounts.

| Table | Purpose | Important fields / constraints |
|---|---|---|
| `clients` | Agency's client directory | `id`, `agency_organization_id`, `name`, `website`, `industry`, `status`, timestamps; index by agency and status |
| `client_contacts` | Client business contacts | `client_id`, name, work email, role, preferred contact channel; restrict personal data |
| `service_catalogue` | Services the agency offers | `code` unique, name, description, billing model, active flag; price can be quoted per engagement |
| `client_engagements` | Agreed scope of work | `client_id`, `service_id`, scope, fee, currency, billing cadence, start/end dates, status |
| `ad_platform_connections` | OAuth connection per client/platform | `client_id`, provider (google/meta), status, scopes, external manager ID, encrypted token reference, expiry, connected_by, last_sync_at; unique active connection policy |
| `ad_accounts` | Ad accounts discovered from a platform | `connection_id`, external account ID, display name, currency, timezone, status; unique provider + external account ID per connection |
| `campaign_platform_links` | Map internal campaigns to external platform campaigns | `campaign_id`, `ad_account_id`, external campaign ID, provider status, last synced time; unique account + external campaign |
| `ad_metric_snapshots` | Daily normalized platform metrics | `campaign_platform_link_id`, metric_date, spend, impressions, clicks, conversions, conversion_value, currency, source_payload_hash; unique link + date |
| `client_onboarding_requests` | Discovery/audit requests and intake | organization/client reference when known, requested service, goal, monthly media budget range, status, assigned owner |
| `report_definitions` | Saved report configuration | client, name, date window, metrics, breakdowns, format, created_by |
| `report_runs` | Immutable generated report history | definition, client, status, storage key, period, generated_at, error code |
| `delivery_tasks` | Human-owned campaign work | client, engagement, campaign, title, owner, due date, status, priority |
| `approval_requests` | Client/manager approval gate | task/campaign reference, requested action, payload hash, requested_by, decided_by, decision, timestamps |
| `integration_sync_jobs` | Track imports and retries | connection, job type, status, started/finished time, attempt count, safe error code |
| `audit_events` | Security and business activity trail | organization, actor, action, resource type/id, timestamp, request ID, redacted metadata |

### Relationships

- One agency organization owns many clients.
- One client can have multiple contacts, service engagements and platform connections.
- One platform connection discovers multiple ad accounts.
- One ad account contains many external campaigns.
- Internal `campaigns` link to external campaigns through `campaign_platform_links`.
- Each external campaign produces daily rows in `ad_metric_snapshots`.
- Reports, tasks, approvals and sync jobs are scoped to a client and its owning agency organization.

### Token and account security

- OAuth client secrets stay in server-side environment variables or a managed secret store.
- Access and refresh tokens must be envelope-encrypted at rest; database rows should store ciphertext/key version or a secret-manager reference, never plaintext tokens.
- Never expose tokens to the browser, logs, analytics, error messages or Git.
- Request only minimum platform scopes; support disconnect/revoke and token rotation.
- Enforce tenant authorization in every server query. A client ID supplied by a browser is not proof of access.
- Record campaign publish, pause, budget and approval actions in `audit_events`.
- Require explicit approval before any write action that changes live campaigns, budgets or delivery.

## 5. API contract map — proposed, not implemented

| Endpoint | Responsibility |
|---|---|
| `POST /api/v1/client-onboarding-requests` | Validate and save a service/audit enquiry |
| `GET/POST /api/v1/clients` | List/create clients within the signed-in agency |
| `GET /api/v1/clients/:clientId` | Client workspace summary |
| `GET /api/v1/integrations` | Connection status without exposing credentials |
| `GET /api/v1/integrations/google-ads/connect` | Start Google OAuth |
| `GET /api/v1/integrations/google-ads/callback` | Validate state and store encrypted tokens |
| `GET /api/v1/integrations/meta-ads/connect` | Start Meta OAuth |
| `GET /api/v1/integrations/meta-ads/callback` | Validate state and store encrypted tokens |
| `POST /api/v1/integrations/:connectionId/sync` | Enqueue an idempotent sync job |
| `GET /api/v1/campaigns` | List campaigns scoped to accessible clients |
| `GET /api/v1/analytics/summary` | Return aggregated metrics for a date range |
| `POST /api/v1/reports` | Validate and enqueue report generation |
| `GET /api/v1/reports/:reportId` | Read report status and authorized download metadata |
| `GET/POST /api/v1/operations/tasks` | List/create delivery tasks |
| `POST /api/v1/operations/approvals/:id/decision` | Record an authorized approval decision |

Use consistent JSON envelopes, Zod validation, pagination, rate limits and correlation IDs. OAuth callbacks must validate one-time state and PKCE where supported. Webhooks and sync workers must be idempotent.

## 6. Metrics definitions

Normalize platform data before aggregating:
- CTR = clicks / impressions
- CPC = spend / clicks
- CPM = spend / impressions × 1,000
- CPA = spend / conversions
- ROAS = conversion value / spend

Return null when a denominator is zero or the platform does not provide the required value. Keep attribution windows, timezone, currency and data freshness visible. Do not add metrics from different currencies without a documented FX conversion source.

## 7. Delivery roadmap

### Phase 1 — client-ready service presence
- Premium Ads Management dashboard and service catalogue.
- Honest sample-data labels and disconnected integration states.
- A clear audit/onboarding workflow and a shareable service proposition.
- Manual client outreach and human-delivered audit/reporting while automation is being built.

### Phase 2 — secure foundation
- Authentication, organization membership, roles and tenant isolation.
- Additive client, engagement and onboarding migrations.
- Server-side API contracts and audit logging.

### Phase 3 — live platform data
- Google Ads and Meta OAuth, encrypted token storage, account discovery and scheduled sync.
- Idempotent background jobs and normalized daily metrics.
- Read-only analytics before any campaign write permissions.

### Phase 4 — delivery and monetization
- Client approvals, report generation, export and engagement tracking.
- Invoices/subscription billing only after service delivery and payment terms are confirmed.
- Optional AI summaries behind human review; no automatic budget or campaign changes.

## 8. First-client commercial model

Start by selling a clearly scoped service, not an unfinished self-serve SaaS subscription:
1. Paid account audit and tracking review.
2. Campaign setup and launch readiness.
3. Monthly campaign management and optimization.
4. Client reporting and review meetings.

Agree the service fee after understanding the account scope. The client should pay Google/Meta media spend directly to the platform. Never promise guaranteed leads, sales, ROAS or revenue. The platform can support delivery; it does not create customers automatically.

## 9. Definition of production-ready

- Real authentication and tenant-level authorization.
- Google/Meta OAuth verified with test accounts and least-privilege scopes.
- No sample metrics presented as live values.
- Daily sync is idempotent, observable and retry-safe.
- Report exports are stored and access-controlled.
- Live campaign changes require explicit approval and an audit record.
- Backups, restore test, retention policy, secret rotation and incident logging are documented.
- Existing Learning Discovery APIs, data and routes remain unchanged.
