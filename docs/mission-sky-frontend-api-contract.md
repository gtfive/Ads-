# Mission Sky frontend API contract

This document is the integration contract for the Mission Sky Learning Discovery frontend. The application and API are served from the same origin. Do not introduce a second API service or require a public API base URL.

## Authentication

- `POST /api/v1/auth/register`
  - Request: `{ "name": string, "email": string, "password": string }`
  - Success: `201` with a safe account summary and optional verification-required message. Never return password hashes or session tokens in JSON.
- `POST /api/v1/auth/login`
  - Request: `{ "email": string, "password": string }`
  - Success: `200` with safe account summary. Set the opaque session cookie server-side (HttpOnly, Secure in production, SameSite=Lax).
- `POST /api/v1/auth/verify-email` — request: `{ "token": string }`; consume a single-use, expiring verification token.
- `POST /api/v1/auth/password-reset/request` — request: `{ "email": string }`; always return a neutral response that does not reveal whether the email exists.
- `POST /api/v1/auth/password-reset/confirm` — request: `{ "token": string, "password": string }`; consume a single-use, expiring token and revoke existing sessions.
- `POST /api/v1/auth/logout`
  - Success: `204`; revoke the current server-side session and clear its cookie.
- `GET /api/v1/profile`
  - Return the authenticated user's safe profile or `401`.

## Learner catalogue and progress

- `GET /api/v1/learning/tracks`
  - Return published tracks only. Each track: `id, slug, title, description, level, category, modulesCount`.
- `GET /api/v1/learning/tracks/:trackIdOrSlug`
  - Return a published track with ordered modules, lessons and resource metadata.
- `POST /api/v1/learning/enrollments`
  - Request: `{ "trackId": string }`. Idempotent for the authenticated learner.
- `GET /api/v1/learning/enrollments`
  - Return only the current learner's enrollments and progress summary.
- `PUT /api/v1/learning/lessons/:lessonId/progress`
  - Request: `{ "status": "not_started" | "in_progress" | "completed" }`. Must enforce learner ownership and be idempotent.

## Admin learning management

Every admin endpoint must enforce the admin role on the server. Hiding a link in the UI is not authorization.

- `GET /api/v1/admin/learning/tracks` — list tracks, including draft and archived.
- `POST /api/v1/admin/learning/tracks` — create a draft from `{ title, slug, description, level }`.
- `PATCH /api/v1/admin/learning/tracks/:trackId` — update draft metadata.
- `GET /api/v1/admin/learning/tracks/:trackId` — load a track with ordered modules and lessons for authoring.
- `POST /api/v1/admin/learning/tracks/:trackId/modules` — create a module from `{ title, description }`.
- `POST /api/v1/admin/learning/modules/:moduleId/lessons` — create a lesson from `{ title, description, contentUrl }`.
- `POST /api/v1/admin/learning/tracks/:trackId/publish` — validate and publish.
- `POST /api/v1/admin/learning/tracks/:trackId/archive` — archive without deleting learner history.

Admin responses may be returned directly or inside a `data` envelope. Collection responses may be an array or `{ tracks: [] }`.

## Error shape and browser security

- Error JSON should include a safe `message` and optional stable `code`; never include secrets, token values, SQL details or stack traces.
- Use same-origin requests with credentials included. Mutating routes must enforce Origin/CSRF checks server-side.
- The browser must never receive a session token, password hash, database URL or privileged secret.
- The frontend must render honest empty/loading/error states. It must not substitute fabricated learner progress or advertising metrics for missing API data.

## Implementation note

If backend route names or response envelopes change, update this contract and the frontend adapter together in the same review. Do not create duplicate API routes just to satisfy a stale UI assumption.
