# Learning Discovery — Implementation Audit

**Repository:** `gtfive/Ads-`  
**Audited branch:** `feature/global-digital-studio-frontend`  
**Baseline commit inspected:** `50abdbec216b280577a528afea72ff43bbf6f7c7`  
**Status:** Initial source-backed audit. This document does not claim that a full local runtime, database, or browser QA session has been executed.

## 1. Executive summary

Learning Discovery is currently a frontend catalogue preview. The inspected `src/app/learning/page.tsx` contains six in-memory sample tracks, client-side text search, level filtering, reset behavior, selectable path summaries, and sample curriculum stages. The page explicitly labels its content as a demo/sample preview.

The inspected sources do not establish a production learning backend, learner identity/session flow, enrollment persistence, lesson delivery service, durable progress tracking, completion records, or certificate issuance. Those capabilities must remain marked as unavailable until implemented and tested.

The first release should focus only on Learning Discovery. Other Mission Agni workspaces remain roadmap items. Legacy campaign files and database tables are not to be deleted as part of this milestone.

## 2. Evidence reviewed

| Source | What it establishes |
|---|---|
| `src/app/learning/page.tsx` | Six in-memory sample tracks; client-side search/filter; sample stage overview; explicit demo/sample labels |
| `src/lib/api-client.ts` | Generic fetch wrapper; uses cookies; requires `NEXT_PUBLIC_API_URL`; returns a configuration error if base URL is absent |
| `src/lib/api-client.test.ts` | API-client test file exists; exact coverage must be checked by running the suite |
| `migrations/001_initial.sql` | Existing organization/member and campaign/metrics tables; no learner/course/progress tables in this migration |
| `package.json` | Next.js/React/TypeScript project scripts: lint, typecheck, test, build, check |
| `README.md` | Documents current learning content as sample preview; sign-in/sign-up UI-only; durable progress and real learning APIs not confirmed |
| `.github/copilot-instructions.md` | Repository guardrails, Learning Discovery launch priority, and no-deploy/no-merge restrictions |

The route tree also contains sign-in and sign-up route folders. Their presence alone is not evidence of working authentication.

## 3. Feature status matrix

| Capability | Evidence-based status | Notes / acceptance evidence still needed |
|---|---|---|
| Learning catalogue | Working frontend preview | Six hard-coded sample tracks |
| Search | Working frontend interaction | Searches name/category/description/outcome in memory |
| Level filter | Working frontend interaction | Beginner, Intermediate, Founder and All levels |
| Reset filters | Working frontend interaction | Clears search/filter/selection |
| Path detail panel | Working frontend interaction | Shows in-memory sample stages |
| Course/module records | Sample-only | Stages are embedded in a local TypeScript array |
| Lesson content delivery | Missing / unverified | No lesson route or content API established by inspected page |
| Learner onboarding | Missing / unverified | No persisted learner onboarding flow established |
| Authentication/session | Not verified; README describes UI-only screens | Must inspect sign-in/sign-up implementation and server session handling before release |
| Enrollment | Missing / unverified | No enrollment persistence established |
| Progress persistence | Missing / unverified | No learner progress schema or API established |
| Completion tracking | Missing / unverified | No completion record/rules established |
| Certificates | Missing / unverified | Do not advertise issuance |
| Learning API | Not configured in inspected API client | Client is generic; no learning endpoints were established |
| PostgreSQL learning schema | Missing in inspected initial migration | Existing migration contains organization/campaign tables only |
| Authorization | Missing / unverified | Must be enforced server-side before exposing learner records |
| Accessibility/mobile | Not runtime-audited | Perform keyboard, screen-reader and narrow viewport QA |

## 4. Current learner journey

1. User opens `/learning`.
2. User sees the sample catalogue and a demo/sample content label.
3. User searches by text or filters by level.
4. User opens a path detail panel.
5. User reads a list of sample stages and sees a notice that accounts, saved progress, lesson delivery and certificates are not connected.

This is a useful discovery preview, not yet a complete learning journey. There is no verified path from registration to enrollment, lesson completion, persisted progress, or certificate.

## 5. Existing technical foundation and dependencies

- Next.js App Router with React and TypeScript.
- Tailwind CSS for UI styling.
- Zod is installed as a validation dependency.
- PostgreSQL migration assets and Docker Compose are present in the repository.
- Vitest and React Testing Library are configured in the project.
- `src/lib/api-client.ts` is a shared browser-compatible API wrapper using cookie credentials.
- Existing organization and campaign data structures must be preserved during the Learning Discovery rollout.

### Current dependency map

```text
Learning page
  ├── local Track[] sample data
  ├── React state (search, level, selected path)
  └── Next.js Link navigation

Future persisted learning journey (not yet verified as implemented)
  ├── Identity/session
  ├── Learning catalogue and content
  ├── Enrollment
  ├── Progress events / lesson completion
  └── Learner dashboard
        └── PostgreSQL
```

## 6. Security and privacy risks to address

1. **Authentication:** Do not treat a visible sign-in form as proof of authenticated identity.
2. **Authorization:** Every learner-specific read/write must verify the session and ownership on the server.
3. **IDOR:** Never trust a client-supplied learner ID to access another learner's enrollment or progress.
4. **Input validation:** Validate path IDs, pagination, progress payloads and all writes server-side with schemas.
5. **Session security:** Use secure, HttpOnly, SameSite cookies; rotate session identifiers on authentication; support expiry and revocation.
6. **CSRF:** Protect cookie-authenticated state-changing requests with an appropriate same-site and CSRF strategy.
7. **Rate limiting:** Protect sign-in, enrollment, progress and feedback endpoints from abuse.
8. **Data minimization:** Store only information necessary for learning delivery and progress.
9. **Secrets:** Keep database credentials and signing secrets server-only; never expose them through `NEXT_PUBLIC_*`.
10. **Content safety:** Treat external learning resources as untrusted links/content; validate URLs and avoid unsafe HTML rendering.
11. **Auditability:** Record security-relevant account and progress changes without logging sensitive session tokens.
12. **Certificates:** Do not issue or imply verified certificates until identity, completion criteria, verification and revocation are designed.

## 7. Test and QA gaps

Test files and scripts exist, but test execution has not been performed as part of this repository-source inspection. No pass/fail claim is made.

Required tests:
- Catalogue rendering and sample-content disclosure.
- Search matching, case handling, whitespace and empty results.
- Level filter and reset behavior.
- Path detail selection and close behavior.
- Unknown path IDs and invalid API inputs.
- Unauthenticated access to learner-specific routes.
- Cross-user access denial.
- Enrollment uniqueness and idempotency.
- Progress monotonicity/valid transitions and duplicate event handling.
- Completion rules and boundary conditions.
- API error/loading/empty states.
- Mobile viewport, keyboard navigation and accessible labels.

## 8. Prioritized gaps

**P0 — before any production learner accounts**
- Choose and implement a real identity/session strategy.
- Define course/track/lesson content ownership and publication states.
- Define enrollment and progress persistence.
- Add server-side authorization and validation.
- Add privacy notice, account deletion/export policy and operational error handling.

**P1 — first usable learning release**
- Catalogue and detail APIs or a deliberately versioned static content source.
- Real lesson/module pages with accessible content.
- Enrollment and durable progress.
- Learner dashboard with loading, empty and error states.
- Admin/editor workflow for publishing learning content, if content is managed internally.

**P2 — later**
- Completion certificates with verifiable IDs and revocation.
- Recommendations and personalization.
- AI tutoring or AI-generated learning support only after the own-AI architecture and quality controls are ready.

## 9. Audit limitations and next action

This is an initial audit grounded in the files listed above and the observed route tree. It is not a substitute for running the app, enumerating every route/component, reviewing every authentication-related file, inspecting all tests, or checking deployment configuration.

Next: use the Codespaces terminal to run the repository checks and complete a route-by-route source review. Update this audit with exact command output and any additional evidence. Do not start backend implementation until the blueprint and API contract are reviewed.
