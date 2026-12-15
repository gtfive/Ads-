# Mission Sky

**Mission Sky is an AI-powered Learning Discovery Platform.** The first launch focus is a useful, accessible learning discovery experience. The wider AI ecosystem is being developed in stages.

## Product status

- **Learning Discovery:** primary launch product; current catalogue and learning-path UI include sample/preview content. Do not treat sample tracks as a production course library.
- **AI Assistant, AI Studio, Knowledge Engine, AI Agent System, Model Studio, Memory Workspace, API & Integrations, Marketplace and Developer Center:** roadmap products; capabilities must be labelled as in development or coming soon until implemented and verified.
- **Marketing Analytics Intelligence:** a separate read-oriented product workspace for cross-platform paid-media measurement and reporting. Campaign creation, editing, launching, pausing and budget changes are explicitly out of scope. Live ad-platform connectors and analytics ingestion are not yet active.

## Current technical foundation

- Next.js App Router, React, TypeScript and Tailwind CSS
- Zod validation library
- PostgreSQL migration assets and Docker Compose for local development
- Vitest and React Testing Library
- GitHub Actions frontend checks

## Current implementation boundaries

- The Learning Discovery UI currently contains sample learning tracks and path previews. Real lesson delivery, enrollment, durable learner progress and production learning APIs are not yet confirmed implemented.
- Sign-in and sign-up screens are UI only until a real authentication provider and server-side session flow are connected.
- AI Assistant interactions and inference adapter are local/mock previews; no live model inference is implied.
- AI architecture and GPU hosting pages are proposals, not deployed infrastructure.
- No external model provider, paid GPU, or production integration should be activated without founder approval.

## Development principles

1. Work only in the existing repository and the approved feature branch.
2. Prefer a modular monolith and serverless/on-demand infrastructure while usage is small.
3. Keep static learning content and browser-side discovery fast; use server APIs only for durable accounts, sync and feedback.
4. Validate every input, enforce authorization on the server, and minimize personal data collection.
5. Label sample data and unfinished capabilities honestly.
6. Do not merge to `main`, deploy, spend money, or delete project resources without explicit approval.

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

The application runs locally at `http://localhost:3000`.

## Release roadmap

1. Stabilize the existing frontend and CI.
2. Complete the first real Learning Discovery learning journey and content.
3. Add minimum secure backend capabilities for accounts and synced progress where needed.
4. Add feedback, privacy documentation, security checks and production monitoring.
5. Build read-only Marketing Analytics connectors, normalized metrics, reporting and evidence-backed insights after the Learning Discovery foundation is stable.\n6. Expand the own-AI, Knowledge Engine and Agent capabilities after the learning product is validated.
