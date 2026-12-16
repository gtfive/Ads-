# Situation-aware personalized learning

## Product rule
Mission Sky does not publish a universal "top courses" list as the default answer. It first learns the person's goal, interests, current position, education/skills, available time, budget, device/internet access, language, region where supported, constraints and risk comfort. It then ranks feasible pathways and learning resources for that person.

## Context dimensions
- **Goal and pathway:** employment, entrepreneurship, freelancing, creator/digital business, investing/trading education, research/innovation, public service, skilled trades/services, social impact, or exploring.
- **Interests and current position:** learner-selected interest areas, student/working/business owner/career changer and current skill evidence.
- **Financial reality:** optional monthly learning budget and transparent resource cost. Never equate low budget with low ambition; prioritize free/low-cost routes and staged progression.
- **Time and access:** weekly available hours, mobile/computer access, internet reliability and preferred languages.
- **Personal constraints:** optional learner-provided constraints. Ask only what changes the recommendation; allow skip/unknown.
- **Risk comfort:** especially important for entrepreneurship and investing education. Explain downside and uncertainty; never provide trading signals or guaranteed income.

## Ranking principles
1. Hard constraints first: exclude resources that require unavailable equipment, unaffordable fees, unsupported language or unrealistic time commitment unless a clear alternative is offered.
2. Goal alignment: a learner who selected entrepreneurship must see business-building pathways first, not be silently rerouted to jobs. Employment-first learners must not be pushed into startups.
3. Interest and skill fit: match chosen interests and starting level; include bridge resources where prerequisites are missing.
4. Feasibility and affordability: show free alternatives, total/recurring costs where known, data requirements and expected weekly effort.
5. Evidence and freshness: distinguish verified regional evidence from global/dated/weak evidence; expose source date and confidence. Salary/popularity can be supporting context, never the sole rank.
6. Choice and agency: present a small set of explainable options with tradeoffs, let learners correct their context and regenerate.

## Explainability contract
Every recommendation should explain: why it matches the goal, which learner constraints it respects, what prerequisites remain, cost/time/access needs, evidence confidence and what could make it a poor fit. Do not fabricate salaries, job guarantees, startup success probabilities or local demand.

## Privacy and fairness
Collect the minimum necessary, explain why each question is asked, allow "prefer not to say"/unknown, obtain consent, provide correction/deletion workflows, restrict access, and avoid sensitive inferences. Financial context is optional and must not be used to shame, gate ambition or expose personal details. Retain past recommendation snapshots with version identifiers so later changes do not rewrite a learner's history.

## Implementation status
This milestone establishes the PostgreSQL data model and product policy. It does not yet implement the live intake UI, ranking service, automatic market ingestion or course catalogue matching. Those require subsequent milestones and tests.
