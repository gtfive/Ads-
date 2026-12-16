# Milestone 54 — Consented learner context API

## API
- `GET /v1/learning/context` returns only the signed-in learner's context, or `null`.
- `PUT /v1/learning/context` requires same-origin write validation, an authenticated session and `consentToContext: true`.
- The server validates the primary goal, current position, interests, skill-level map, optional learning time/budget, currency, device/internet access, languages, constraints, region code and risk comfort.
- Context updates increment `contextVersion` and refresh `consentedAt`; the database owns timestamps.
- Budget and weekly learning hours are optional. A mobile-only device, limited internet or low budget must not be treated as low ambition.
- Values are returned only to the account owner. No public profile fields or employer-facing disclosure are created.

## Privacy and safety
- Context consent is separate from assessment Terms/Privacy acceptance and is not inferred from it.
- Invalid or missing context consent is rejected; sensitive identifiers and free-text notes are not collected by this endpoint.
- Investing/trading risk comfort is context only, not a trading signal or investment recommendation.

## Implementation boundary
This milestone adds a validated, account-private API over the existing learner context schema. It does not yet add the learner-facing context intake screen, activate recommendation ranking, or ingest market data.
