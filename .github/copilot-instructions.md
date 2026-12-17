# Mission Agni — Copilot Instructions

## Project lock
- Existing repository: `gtfive/Ads-`.
- Work only on `feature/global-digital-studio-frontend` unless the founder explicitly authorizes another branch.
- Never create a replacement app, repository, duplicate project folder or new scaffold.
- Inspect current files and preserve existing user work before editing.

## Product identity
- Mission Agni's current flagship is the Ads Management platform and service workspace.
- Prioritize Ads Management, Google Ads/Meta Ads account setup, campaign operations, data analytics, reporting, client services and onboarding.
- AI tools are optional supporting utilities, not a required dependency or the main product promise.
- Learning Discovery is a retained secondary/in-development product. Preserve all its routes, backend structure, database tables, API endpoints and contracts. Do not delete or rewrite them.
- Do not invent live ad metrics, connected accounts, customer results, testimonials, pricing or production integrations.

## Safety and authorization
- Do not merge to main, change production settings, activate paid services/GPU, or delete files/resources without explicit founder approval.
- Keep database changes additive and independently reviewable.
- Never store plaintext OAuth tokens or expose credentials to client components.
- Require explicit approval before publishing campaigns, changing live budgets or making other irreversible platform writes.
- Keep sample data clearly labelled and distinguish UI preview from real backend functionality.

## Architecture principles
- Prefer a modular monolith with Next.js App Router, TypeScript and PostgreSQL while usage is small.
- Enforce organization/client tenant boundaries on every server-side query.
- Keep route handlers thin; put validation, authorization and business logic in server-only modules.
- Use Zod for request validation, idempotent sync jobs, audit events and UTC timestamps.
- Store money as NUMERIC plus ISO currency; never aggregate unlike currencies without a documented FX source.
- AI may draft summaries or recommendations, but humans review and approve all execution decisions.

## Active implementation order
1. Make the Ads Management Hub and client-facing service catalogue premium, responsive and accessible.
2. Keep Google Ads and Meta Ads connection states honest until OAuth, encrypted token storage and sync are verified.
3. Define and review additive client, engagement, ad account, platform campaign link, daily metric, report, task, approval, sync and audit tables.
4. Implement authentication, organization roles and tenant authorization before exposing client data.
5. Implement read-only platform sync and normalized analytics before any campaign write operations.
6. Add client onboarding, reporting, approvals and operational workflows with persistence and tests.
7. Keep Learning Discovery secondary and preserve its backend/data/API contracts.
8. Validate lint, typecheck, tests and production build. Report exact results and known limitations.

## Required reporting
For each task, state the repository and branch, exact files changed, commit SHA, checks actually run and their exact result, which features are functional versus sample/proposed, and remaining backend/security risks. Never claim a check, deployment, integration or revenue result unless verified.
