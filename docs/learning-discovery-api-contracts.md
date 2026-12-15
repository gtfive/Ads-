# Learning Discovery — API Contracts

**Status:** Proposed contracts only. These endpoints are not claimed to exist.  
**Scope:** Minimum API surface for the first Learning Discovery release.

## 1. Conventions

- Base path: `/api/v1`
- Content type: `application/json`
- IDs: UUID strings unless a public slug is used.
- Authentication: secure server-managed session cookie for learner-specific endpoints.
- User identity: derived from the verified session; never trusted from request payload.
- Validation: Zod schemas at the server boundary.
- Responses must not expose database internals, password hashes, session token hashes or private learner data.
- Pagination: cursor-based for growing collections; bounded page size (default 20, maximum 50).
- All state-changing endpoints require CSRF protection when cookie-authenticated.

## 2. Standard error response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request could not be processed.",
    "requestId": "req_example"
  }
}
```

Recommended codes:
- `VALIDATION_ERROR` — 400
- `UNAUTHENTICATED` — 401
- `FORBIDDEN` — 403
- `NOT_FOUND` — 404
- `CONFLICT` — 409
- `RATE_LIMITED` — 429
- `INTERNAL_ERROR` — 500

Do not return stack traces or raw database errors to clients.

## 3. Public catalogue

### GET `/learning/tracks`

Authentication: not required. Return published tracks only.

Query:
- `q`: optional search text, trimmed, maximum 100 characters.
- `level`: optional enum `beginner | intermediate | founder`.
- `cursor`: optional opaque cursor.
- `limit`: optional integer 1–50, default 20.

Example response:

```json
{
  "data": [
    {
      "id": "00000000-0000-4000-8000-000000000001",
      "slug": "ai-foundations",
      "title": "AI & Automation Foundations",
      "summary": "A practical introduction to AI and automation.",
      "level": "beginner",
      "publishedAt": "2026-01-01T00:00:00.000Z"
    }
  ],
  "page": { "nextCursor": null }
}
```

The example is illustrative, not live data.

### GET `/learning/tracks/{trackIdOrSlug}`

Authentication: not required for published tracks.

Returns track metadata and ordered modules. Do not include unpublished lessons or private editor metadata.

## 4. Lesson delivery

### GET `/learning/lessons/{lessonId}`

Authentication: public lesson only if the product policy explicitly allows it; otherwise require an active enrollment.

Returns:
- lesson id, title, content type and safe content representation
- parent module and track identifiers
- previous/next lesson references only when published and accessible

Do not render arbitrary HTML from untrusted sources. Prefer structured content blocks or sanitized Markdown.

## 5. Enrollment

### POST `/learning/enrollments`

Authentication: required.

Request:

```json
{
  "trackId": "00000000-0000-4000-8000-000000000001"
}
```

The server derives `userId` from the session. The operation must be idempotent for an existing enrollment. Only published tracks may be enrolled in.

Response (201 for new enrollment; 200 for existing enrollment):

```json
{
  "data": {
    "id": "00000000-0000-4000-8000-000000000010",
    "trackId": "00000000-0000-4000-8000-000000000001",
    "status": "active",
    "enrolledAt": "2026-01-01T00:00:00.000Z"
  }
}
```

### GET `/learning/enrollments`

Authentication: required.

Returns only the current learner's enrollments with summary progress. Pagination required.

## 6. Progress

### PUT `/learning/enrollments/{enrollmentId}/lessons/{lessonId}/progress`

Authentication: required; enrollment must belong to the current learner.

Request:

```json
{
  "status": "in_progress"
}
```

Allowed initial states: `not_started | in_progress | completed`. Server verifies lesson membership in the enrolled track. Repeated completion requests are idempotent. Completion timestamps are assigned server-side.

Response:

```json
{
  "data": {
    "lessonId": "00000000-0000-4000-8000-000000000020",
    "status": "completed",
    "completedAt": "2026-01-01T00:10:00.000Z"
  }
}
```

### GET `/learning/enrollments/{enrollmentId}/progress`

Authentication: required; enrollment ownership enforced.

Returns per-module and per-lesson progress for the current learner only.

## 7. Learner profile (minimal)

### GET `/me`

Authentication: required.

Returns only the current user's public learner profile fields needed by the product.

### PATCH `/me`

Authentication: required.

Allowlist editable fields such as display name only. Reject unknown properties. Email changes, if supported, require a separate verified workflow.

## 8. Zod validation requirements

- Trim and bound all strings.
- Validate UUID/slug formats.
- Use enums for level and progress status.
- Reject unknown properties on write schemas.
- Bound pagination and search parameters.
- Validate all timestamps server-side; clients must not set authoritative completion timestamps.
- Validate content block types and lengths.
- Never accept `userId`, `role`, `isAdmin` or ownership fields from learner write payloads.

## 9. Security and abuse controls

- Authentication middleware must validate the session on every private request.
- Ownership checks must happen server-side for every enrollment/progress/profile operation.
- Rate-limit authentication and write endpoints.
- Use CSRF protection for cookie-authenticated writes.
- Set secure cookie flags in production.
- Use request IDs and structured logs without secrets or session tokens.
- Return generic authentication failures where detailed errors would enable account enumeration.
- Add tests for cross-user access, invalid IDs, duplicate enrollment, replayed completion and rate-limit behavior.

## 10. Not in first-release API scope

- Certificates and certificate verification.
- Payments/subscriptions.
- AI tutor, AI agents or model inference.
- Campaign management, ad platform OAuth or analytics.
- Third-party course-provider integrations unless separately approved.
- Admin publishing APIs until editor roles and content workflow are designed.

## 11. Implementation gate

These contracts are a review artifact, not authorization to implement. Before coding, confirm identity provider, content storage strategy, enrollment rules, progress semantics, retention/deletion policy and production hosting. Then create additive migrations and implementation tasks in a separate reviewed milestone.
