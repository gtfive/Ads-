# Mission Sky Resource Engine

## Product contract
The learner-facing catalogue has exactly two types:
- `free_resource`: free-to-access learning material.
- `enrollable_course`: a structured course with an enrollment action.

The first catalogue target is **at least 1,000 distinct, quality-reviewed records**. The count must exclude duplicates, placeholders, broken URLs, unverified claims and records without a real provider/source. A record is not publishable merely because it was imported.

## Provider integration truth
A learner may leave Mission Sky only for the provider's enrollment/authorization step. Returning to Mission Sky can show provider-hosted lessons, live sessions, notes and progress only when the provider's official API, LTI, OAuth/SSO, webhook or permitted embed supports that capability. Each provider capability is tracked independently in `learning_resource_provider_capabilities` and must be marked verified with evidence before being advertised. Link-only providers remain clearly labelled external; no scraping, credential sharing, browser automation or fabricated progress.

## Learner flow
1. Discover and compare resources on Mission Sky.
2. For an enrollable course, open the provider's official enrollment flow.
3. Return to Mission Sky and connect the account only through an approved provider authorization flow.
4. Display only verified lesson/progress data, with last-sync time and stale/error state.
5. Provide learner-owned notes and platform-generated study notes where permitted.
6. Launch embedded/native learning or live class only when the provider capability is approved and implemented.

## Resource governance
Every record carries provider, canonical HTTPS URL, language, tags, goals, difficulty, cost model, certificate availability, content permission, freshness, verification date and source/license evidence. Keep third-party course content on its original provider unless a licence or written permission permits hosting/embedding. Imported records are drafts until human review.

## Advertising rules
Ads may appear before a learning session or after a lesson/session ends. Never interrupt a lesson, video, reading passage, quiz, live class or assessment. Do not use sensitive learner data for ad targeting. Contextual ads are the default; personalized ads require a separate opt-in. Ad events are limited to delivery measurement, not covert learner surveillance. Keep ad placements clearly separated from learning controls.

## R2 implementation status

The admin resource manager is available at `/admin/learning/resources` for authenticated platform administrators:
- Import JSON arrays or CSV files in batches of up to 500 records.
- Validate HTTPS resource/provider/source URLs, required metadata, supported resource types and language tags.
- Reject duplicate canonical URLs within the batch and against the existing catalogue.
- Store accepted records as unpublished `pending_review` drafts and record import-batch counts.
- Review each record and approve or reject it with an optional note.
- Approval requires a source-evidence URL and records the reviewer, review time and 90-day recheck date. The database constraint prevents publishing without verified review metadata.
- All import, listing and review endpoints check the `platform_admins` allow-list on the server. Hiding the page in the UI is not treated as authorization.

CSV headers: `providerKey,providerName,providerWebsite,resourceType,title,summary,url,languageCodes,topicTags,goalTypes,skillTags,difficulty,costModel,sourceRecordUrl,sourceLicense`. Use `|` or `;` to separate list values in CSV cells.

Importing a record is not proof that it is accurate or licensed. Admins must inspect the real provider page and source evidence before approving. The manager never copies third-party lesson content.

## R3 implementation status

The learner-facing catalogue is available at `/learning/resources` and is linked from the Learning Discovery page and contextual learning navigation.
- Public API: `GET /v1/learning/resources`.
- Returns only published, approved, verified records with a verification timestamp, source evidence and a review date that has not expired.
- Supports search across title, summary, provider, topic and skill tags; filters for the two resource types, language, learner goal and cost.
- Limits results to 100 per response and returns the matching total.
- Free resources open the original provider page. Enrollable courses open the provider's official enrollment page; the learner returns to Mission Sky after provider enrollment.
- Draft, rejected, stale and overdue records are excluded. No sample records are seeded or shown as real resources.

The current catalogue may be empty until genuine resources are imported and approved. That is intentional: an empty verified catalogue is safer than fabricated links.

## Initial delivery sequence
- R1: provider/resource schema, capability registry, progress/notes/live-session data model, ad-safety boundaries.
- R2: admin resource manager, CSV/JSON import, URL/duplicate validation, review/publish workflow.
- R3: learner catalogue with two-type filters, search, language, goal and cost filters.
- R4: enrollment return flow, provider adapters, capability-based progress sync, notes and live-session launch.
- R5: quality-reviewed catalogue expansion to 1,000+ unique records and ongoing freshness checks.

## Definition of 1,000
A published-resource count query must count distinct resource IDs only where `is_published=true`, `freshness_status='verified'`, the canonical URL is HTTPS, and the source/provider has passed review. The first schema migration does not claim the 1,000-record target is already met.
