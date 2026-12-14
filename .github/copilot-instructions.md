# Mission Agni — Copilot Instructions

## Project lock
- This is the existing Mission Agni repository: `gtfive/Ads-`.
- Work only on `feature/global-digital-studio-frontend` unless the founder explicitly authorizes another branch.
- Never create a replacement app, repository, duplicate project folder, or new Next.js scaffold.
- Never switch repositories or branches silently. If repository or branch identity differs, stop and report it.
- Reuse existing routes, components, types and utilities. Inspect before creating or replacing files.

## Product identity
- Mission Agni is an AI-powered Learning Discovery Platform.
- Learning Discovery is the only initial launch product.
- AI Assistant, AI Studio, Knowledge Engine, AI Agent System, Model Studio, Memory Workspace, API & Integrations, Marketplace and Developer Center are roadmap products until their functionality is actually implemented and verified.
- Do not position Mission Agni as an advertising agency or campaign-management product.
- Legacy Ads routes/data may remain during migration, but must not be presented as the flagship product.

## Safety and authorization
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
