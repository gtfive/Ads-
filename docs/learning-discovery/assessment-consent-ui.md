# Milestone 53 — Learner-facing assessment consent gate

## What changed
- Career Discovery now checks the authenticated server consent status before restoring or creating an assessment.
- Unauthenticated visitors see sign-in/create-account actions; they are not silently switched into an unconsented device-only assessment.
- Learners without current acceptance see the Terms and Privacy Notice links and an unchecked acknowledgement checkbox.
- The acceptance button remains disabled until the learner actively checks the box.
- Acceptance is posted with the exact server-issued terms, privacy and acknowledgement versions. The page reloads only after the server confirms it was saved.
- The two documents are available as readable mobile-friendly pages.

## Security boundary
The frontend gate is a usability layer, not the security boundary. The backend continues to require current, affirmative, version-specific consent before assessment creation, answer access, answer writes or submission. Direct API calls without consent remain blocked.

## Limitations before public launch
The displayed documents remain implementation drafts dated 2026-12-16-v1. Qualified legal review, jurisdiction-specific rights/contact information, a final retention schedule, subprocessors and a data-request process are still required. The checkbox records acknowledgement; it cannot prove comprehension or waive platform responsibilities.

## Verification
CI must run frontend lint, typecheck, tests and production build. Review the consent flow in an authenticated browser session, including first visit, already-accepted return visit, sign-out/expired session, and failed consent submission.
