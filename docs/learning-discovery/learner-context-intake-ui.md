# Milestone 55 — Learner context intake UI

## Learner flow
- A dedicated mobile-friendly page lets a learner set one primary goal from employment, entrepreneurship, freelancing, creator/digital business, investing/trading education, research/innovation, public service, skilled trade/services, social impact or exploring.
- The goal must be explicitly selected; the page does not default everyone to employment.
- Optional fields capture interests, current position, education, weekly learning time, monthly budget, device/internet access, preferred languages, region and learning constraints.
- Context consent is separate, unchecked by default and required before saving.
- The page reads the signed-in learner's saved context and sends updates through the validated account-private API from Milestone 54.

## Product guardrails
- Low budget, mobile-only access and limited time are constraints for planning, not signals of low ambition.
- Optional fields may be left blank.
- Context is private account data and is not automatically shared to public learner profiles or employers.
