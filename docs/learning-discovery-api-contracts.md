# Mission Sky Learning Discovery — Implemented API Contract

**Status:** This document describes the learner-facing routes currently implemented in `backend/src/server.js`. The Next.js same-origin proxy exposes them to the browser under `/api/v1`; the backend receives `/v1`.

## Shared rules

- Learner identity is derived from the server-managed session cookie. Never send or trust a client-supplied `userId`.
- Cookie-authenticated writes require same-origin validation.
- Private learner routes require a valid session.
- The API returns JSON and uses `Cache-Control: no-store` for API responses.
- Public catalogue routes return published content only.
- Enrollment and progress ownership are checked by the backend.

## Public catalogue

### GET `/api/v1/learning/tracks`

No login required. Returns `{ "tracks": [...] }` with published tracks. Current fields include `id`, `slug`, `title`, `summary`, `description`, `level`, `category`, `estimatedMinutes`, `publishedAt` and `lessonCount`.

### GET `/api/v1/learning/tracks/{slug}`

No login required for a published track. Returns `{ "track": { ... , "modules": [...] } }`. Modules contain ordered published lessons. Track/module/lesson summary fields are named `summary` in the API response.

## Enrollment

### POST `/api/v1/learning/enrollments`

Login required. Same-origin write required.

Request:

```json
{ "trackId": "published-track-uuid" }
```

Returns `{ "enrollment": { "id", "trackId", "status", "enrolledAt" } }`. Repeating the request for the same learner and track returns the existing enrollment; it does not create a duplicate.

### GET `/api/v1/learning/enrollments`

Login required. Returns only the current learner's enrollments, including track title/slug and lesson progress counts.

## Lesson access and progress

### GET `/api/v1/learning/lessons/{lessonId}`

Login and an active/completed enrollment in the lesson's published track are required. Returns the lesson and its published learning resources.

### PUT `/api/v1/learning/enrollments/{enrollmentId}/lessons/{lessonId}/progress`

Login and same-origin write required. The enrollment must belong to the current learner, must not be paused, and the lesson must belong to that enrollment's published track.

Request:

```json
{ "status": "in_progress" }
```

Allowed statuses are `in_progress` and `completed`. Completion timestamps are assigned by the server.

### GET `/api/v1/learning/enrollments/{enrollmentId}/progress`

Login required. Returns progress only when the enrollment belongs to the current learner.

## Admin authoring

Admin authoring routes are under `/api/v1/admin/learning`. They require a verified platform-admin role. Draft tracks, modules, lessons and resources can be authored and published through the protected routes implemented in `backend/src/server.js`. Public catalogue queries never expose draft content.

## Known integration contract

- Catalogue level values are lowercase API enums (for example, `beginner`); the UI maps them to display labels.
- Catalogue counts use `lessonCount`, not `modulesCount`.
- Progress writes require both `enrollmentId` and `lessonId` in the URL. A lesson ID alone is insufficient.
- Track, module and lesson text may use `summary`; clients should normalize it for display rather than assuming a `description` property.
- Phone OTP delivery, payment, certificates and production hosting are separate integrations and are not implied by these learning endpoints.

## Verification

The PostgreSQL integration suite in `backend/src/learning.integration.test.js` covers publishing, public catalogue visibility, enrollment, lesson access, progress saving, learner ownership, admin authorization and authentication rate limiting. It also verifies idempotent enrollment and rejects cross-user progress writes.
