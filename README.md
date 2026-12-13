# ADS Campaign Management

ADS is a new ad campaign management dashboard. The repository now includes an
initial Next.js frontend, campaign validation, local PostgreSQL migration assets,
and quality tooling. Authentication, persisted campaign APIs, and external integrations
remain to be implemented.

## Repository audit

### Current status

- **Branch:** `main`
- **Worktree:** feature implementation in progress
- **Source code:** Next.js dashboard and validation foundation
- **Framework:** Next.js, React, and TypeScript
- **Database:** PostgreSQL migration asset; local service can be run with Docker
- **Authentication:** not configured
- **Tests:** none
- **CI/CD:** none
- **Deployment configuration:** none
- **External integrations:** none

The initial commit added only this README. The implementation is now based on that
minimal starting point and does not overwrite existing product work.

### Initial MVP

The selected product direction is an **ad campaign management dashboard**.

The first implementation will include:

- responsive dashboard overview
- campaign list and filtering
- campaign detail view
- create and edit campaign workflows
- campaign status management
- typed API boundaries
- PostgreSQL persistence
- authentication and role-based authorization
- validation, logging, rate limiting, and tests
- deployment and environment documentation

## Recommended architecture

Use a modular monolith initially:

- **Frontend:** Next.js with React and TypeScript
- **Backend:** Next.js Route Handlers
- **Database:** PostgreSQL
- **ORM/migrations:** Prisma
- **Authentication:** Auth.js
- **Validation:** Zod
- **Testing:** Vitest and React Testing Library
- **Styling:** Tailwind CSS
- **Observability:** structured application logging, with an external provider added later

This stack keeps frontend and backend responsibilities clear while avoiding separate
deployment infrastructure until the product has enough load or domain complexity to
justify service extraction.

## Database design

Initial entities:

- `User`
- `Account` and `Session` for authentication
- `Organization`
- `OrganizationMember`
- `Campaign`
- `CampaignMetric`
- `AuditLog`

Campaigns should track name, status, objective, budget, currency, start date, end date,
owner, and organization. Metrics should be time-bucketed and provider-agnostic so that
future advertising-network adapters can populate them without coupling core models to a
specific platform.

## Frontend structure

- `/` - dashboard overview
- `/campaigns` - campaign list and filters
- `/campaigns/new` - create campaign
- `/campaigns/[id]` - campaign detail
- `/campaigns/[id]/edit` - edit campaign
- `/settings` - organization settings
- `/sign-in` - authentication

Core states must include loading, empty, error, unauthorized, and form validation.

## Integration policy

External integrations will be introduced as opt-in adapters. No paid service or external
account may be activated without authorization.

Near-term evaluation candidates:

- GitHub for source and workflow automation
- Google Analytics for optional first-party analytics
- Meta Ads and Google Ads for future campaign import and publishing
- AI model providers for optional copy and optimization assistance
- Email/notification providers for alerts

Credentials must come from environment variables. Each adapter will require purpose
documentation, scoped permissions, retry limits, rate limiting, error translation, and
test coverage. No credentials or successful external integrations are assumed.

## AI agent architecture

AI features are deferred until core campaign management is implemented and approved.
If introduced, the first agent should be an isolated `Campaign Copy Assistant` that only
drafts copy for explicitly selected campaigns. It will require human approval before
publishing, have campaign/organization-scoped access, use structured input/output schemas,
and log actions without storing secrets or unrestricted data.

## Delivery roadmap

1. Repository audit and implementation plan
2. Next.js, TypeScript, Tailwind, and quality-tooling foundation
3. PostgreSQL, Prisma, authentication, and authorization foundation
4. Campaign API and management workflows
5. Testing, security review, and performance checks
6. Optional integrations behind feature flags
7. Deployment, monitoring, and operations documentation

## Major risks

- Product scope is still light: the MVP is based on the chosen campaign-dashboard direction.
- Advertising APIs are heterogeneous and usually require account approval.
- PostgreSQL lifecycle and migrations require a production database decision.
- AI and analytics integrations can introduce privacy, cost, and authorization risks.
- Complexity is moderate due to a full-stack product with authentication and persistence.

## Development setup

Requirements:

- Node.js 20 or newer
- npm
- Docker with Compose for local PostgreSQL

Install and run:

```bash
npm install
npm run dev
```

The application is available at `http://localhost:3000`.

Start the local database with:

```bash
cp .env.example .env
docker compose up -d postgres
```

Quality checks:

```bash
npm run check
```

The UI is implemented. PostgreSQL migrations and authentication are the next backend
foundation tasks; the campaign data currently shown in the interface is illustrative
and must not be treated as persisted production data.

## Frontend architecture

- App Router pages are separated from reusable shell and UI components.
- `src/lib/api-client.ts` is the centralized browser API client.
- API requests use secure browser credentials via `credentials: "include"`; the project
  does not store session tokens in browser storage.
- `src/mocks/demo-enterprise.ts` is development-only and disabled in production builds.
- `src/types/frontend.ts` contains shared frontend data contracts.
- Campaign, account, analytics, report, team and activity surfaces are not real writes
  until a backend API contract exists.

## Frontend pages

- `/sign-in` and `/sign-up`
- `/` campaign overview
- `/campaigns`, `/campaigns/new`, `/campaigns/[id]` and `/campaigns/[id]/edit`
- `/accounts`
- `/analytics`
- `/reports`
- `/organization`
- `/notifications`
- `/profile`

## Missing backend API contracts

The repository has no existing API routes or authentication implementation. The backend
team must provide, document and test:

- Session login, registration, logout and current-user endpoints
- Organization/workspace list and active-workspace selection
- Campaign list, detail, create, update and status-change endpoints
- Campaign metrics and time-series analytics endpoints
- Platform OAuth and account-sync endpoints for Meta, Google, TikTok and LinkedIn
- Report creation, export and report-history endpoints
- Organization member and invitation management endpoints
- Profile update, notification and audit activity endpoints

These surfaces display backend requirements explicitly and do not claim real success
for unsupported operations.
