# Mission Sky — Copilot Instructions

## Project lock
- This is the existing Mission Sky repository: `gtfive/Ads-`.
- For this task, work only on `fix/mission-sky-brand-navigation`; do not write to `feature/global-digital-studio-frontend`.
- Never create a replacement app, repository, duplicate project folder, or new Next.js scaffold.
- Never switch repositories or branches silently. If repository or branch identity differs, stop and report it.
- Reuse existing routes, components, types and utilities. Inspect before creating or replacing files.

## Product identity
- Mission Sky is the Global AI Technology Ecosystem. Learning Discovery is its first launch product.
- Learning Discovery is the only initial launch product.
- AI Assistant, AI Studio, Knowledge Engine, AI Agent System, Model Studio, Memory Workspace, API & Integrations, Marketplace and Developer Center are roadmap products until their functionality is actually implemented and verified.
- Do not position Mission Sky as an advertising agency or campaign-management product.
- Legacy Ads routes/data may remain during migration, but must not be presented as the flagship product.

## Marketing Analytics Intelligence boundary\n- The old Ads Campaign Management module is retired from the product UI. Use the Marketing & Campaign Analytics workspace as its replacement.\n- This workspace is read-only: do not build campaign creation, edit, launch, pause, delete, budget or bid mutation workflows.\n- Prefer read-only ad-platform OAuth scopes. Never claim a platform is connected until OAuth, encrypted server-side token storage and a successful sync are verified.\n- Do not display fabricated campaign metrics. Use explicit empty states until verified source data is ingested.\n- Keep legacy campaign data non-destructively until a reviewed migration maps it into the analytics data model.\n\n## Safety and authorization
- Do not merge, deploy, change production settings, activate paid services/GPU, or delete files/resources without explicit founder approval.
- Do not modify backend, database or authentication when a task is explicitly frontend-only.
- Preserve existing user work; inspect diffs before overwriting.
- Do not fabricate data, integrations, tests, preview URLs or successful deployments.

## Task discipline
- Complete only the assigned task. Do not start unrelated tasks.
- Keep changes small and reviewable.
- Run relevant lint, typecheck, tests and build when available.
- Report repository, branch, changed files, commit, commands actually run, exact results, and remaining risks.
- Never claim a check passed unless it was executed and passed.

## Active implementation order — follow this sequence
1. Inspect the current Learning Discovery implementation and all related routes/components before coding.
2. Make Learning Discovery the only launch-ready product. Prioritize a real learner journey: catalogue, track detail, lesson/content delivery, progress model, and clear empty/loading/error states. Do not label sample-only features as production-ready.
3. Define the smallest backend contract and PostgreSQL schema required for Learning Discovery only. Keep migrations additive and document rollback. Do not build campaign-management APIs.
4. Implement authentication/session requirements only when they are necessary for learner progress persistence; never use fake login success or local-only data as production persistence.
5. Add focused tests for validation, learning catalogue/detail, progress rules and API error states. Run `npm ci` and `npm run check`; fix failures before reporting completion.
6. Keep future ecosystem workspaces visible but mark them `In Development` or `Coming Soon`. Their preview pages must clearly distinguish proposal/demo content from working features.
7. Remove campaign-management promotion from Mission Sky's primary navigation and launch messaging. Preserve legacy files/routes unless the founder explicitly approves removal.
8. Do not invent course content, learner metrics, testimonials, certifications, AI capabilities or live integrations. Label all seeded content as sample content.
9. Do not deploy or merge. Work only on the authorized feature branch and report exact files, commit SHA, checks and known gaps.

## Required response to every assigned task
Before editing, state the exact scope and files to inspect. After editing, provide: what changed, what is genuinely functional, what remains sample/proposed, tests actually run and their exact result. If a task cannot be completed safely, stop and explain the blocker instead of creating a parallel implementation.
