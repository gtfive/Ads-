# Milestone 50 — Course and resource freshness

## Purpose
Keep the Learning Discovery catalogue honest about whether a learning track is current and whether an external resource is still reachable, relevant and permitted for the intended use.

## Data controls
- Learning tracks carry a content version, freshness status, last review and next review date.
- External lesson resources separately record URL verification, source publication date, next verification and terms/permission review.
- A working URL is not proof of content quality or permission to reuse it. Terms status is independent of link status.
- Every review is recorded in `learning_freshness_reviews` with scope, outcome, method, evidence, reviewer and notes.
- Stale, broken, restricted and unreviewed resources must remain distinguishable; they must not be presented as verified.

## Automation and safety
This migration does not enable scraping or background fetching. Any automated check must use a provider API or another method explicitly permitted by the source's terms, with rate limits and attribution recorded. A public URL alone is not permission to scrape, store or redistribute.

## Learner experience requirements
Show last checked/reviewed date, source attribution, known costs and access requirements. If a resource is stale or broken, warn the learner and offer a reviewed alternative where available. Do not silently replace a course or rewrite an in-progress learner's history.

## Implementation status
This milestone adds schema and audit history only. A scheduled verifier, admin review UI and learner-facing freshness labels still require implementation and tests. No resource is marked verified by this migration.
