# Milestone 51 — Personalized multi-pathway recommendation policy

## Product contract
Recommendations start with the learner's declared goal. The system must not assume every learner wants a job:
- Employment-first: prioritize suitable employment pathways.
- Entrepreneurship-first: prioritize business-building pathways, not default job listings.
- Freelancing, creator/digital business, skilled services, research, public service, social impact and investing/trading education remain distinct pathways.
- Exploring learners can receive a balanced discovery set with clear explanations.

## Ranking dimensions
1. Goal alignment and explicit reviewed pathway eligibility.
2. Feasibility against learner-provided time, device, internet, language, budget and current skills.
3. Interest and skill fit, including prerequisite gaps and bridge learning.
4. Evidence quality, geography and freshness; insufficient evidence must lower confidence or produce no market claim.
5. Risk fit and transparent downside/tradeoffs.
6. Learner agency: show why an option fits, why it may not fit, and allow correction/regeneration.

## Policy governance
- Each recommendation policy is versioned and starts as draft.
- Only reviewed/approved policies can become active.
- Each recommendation run stores the policy/version and learner goal snapshot used at generation time.
- Each item can retain separate goal-alignment, feasibility, evidence-quality, freshness and risk-fit scores plus prerequisite gaps and evidence provenance.
- Approved goal-to-pathway mappings require a reviewer and a written rationale.
- Salary, popularity, registration counts or one market signal must never dominate the ranking or guarantee outcomes.

## Financial and privacy safeguards
Low budget must not imply low ambition: prioritize free/low-cost bridge steps and explain staged costs. Financial context remains optional. Investing/trading is education-only with risk-first framing, no trading signals, no guaranteed returns and no personalized investment recommendations. Ask only for details that materially improve suitability; allow skip/unknown and avoid sensitive inferences.

## Implementation status
This migration establishes versioned policy and audit-friendly snapshots only. It does not yet implement the scoring service, learner-facing recommendation UI, live market ingestion or automated pathway mapping. No policy is activated or pathway mapping seeded by this migration.
