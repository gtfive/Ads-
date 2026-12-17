# Mission Agni

**Mission Agni is a client-ready Ads Management platform and performance marketing service workspace.** The current development priority is Google Ads and Meta Ads account management, campaign operations, analytics, reporting and a clear service delivery experience.

## Product priorities

1. Ads Management Hub — the default workspace for campaign delivery and account performance.
2. Campaigns and Ad Accounts — campaign inventory, setup workflow and platform connection status.
3. Data Analytics and Reports — normalized performance views and client-ready reporting.
4. Client Services and Operations — service scope, onboarding, approvals and delivery tasks.
5. AI Tools — optional support for drafts and analysis; no core workflow depends on AI.
6. Learning Discovery — retained as a secondary/in-development product. Preserve its routes, APIs, data and existing contracts.

## Current technical foundation

- Next.js App Router, React, TypeScript and Tailwind CSS
- Zod validation library
- PostgreSQL migration assets and Docker Compose for local development
- Vitest and React Testing Library
- GitHub Actions frontend checks

## Current implementation boundaries

- Ads dashboard and campaign pages include sample/demo values. These are not live advertising metrics.
- Google Ads and Meta Ads OAuth, token storage, account sync and reporting APIs are not yet implemented or verified.
- Campaign creation currently validates and previews form data; it does not publish campaigns or spend advertising budget.
- Analytics, reporting, client onboarding, approvals and operations require server APIs, database persistence and background jobs before they are production workflows.
- AI workspaces are optional previews. No live model inference or automatic campaign optimization is implied.
- Learning Discovery backend structures, database tables and API contracts must remain preserved.

## Architecture and database

See [Mission Agni Ads Platform Architecture](docs/mission-agni-ads-platform-architecture.md) for the modular application structure, proposed additive PostgreSQL schema, API contract map, security controls and staged delivery roadmap.

The existing `migrations/001_initial.sql` is the baseline. The new Ads/client schema is documented as a proposal only; do not apply it until it has been reviewed and implemented as a separately tested additive migration.

## Development principles

1. Work only in `gtfive/Ads-` on `feature/global-digital-studio-frontend` unless the founder explicitly authorizes a different branch.
2. Preserve Learning Discovery tables, API endpoints and routes.
3. Keep all client and campaign data tenant-scoped; enforce authorization on the server.
4. Keep OAuth tokens encrypted and server-only; never commit secrets or expose them to browser code.
5. Label sample data and unfinished integrations honestly.
6. Require explicit human approval for live campaign publishing, budget changes and other write actions.
7. Do not promise campaign outcomes or guaranteed revenue.
8. Do not merge to `main`, change production settings or activate paid services without explicit approval.

## Development setup

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Quality commands:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run check
```

The app runs locally at `http://localhost:3000`.
