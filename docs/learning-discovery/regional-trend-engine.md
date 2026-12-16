# Milestone 48 — Regional Career & Business Trend Engine

## Purpose
Use source-linked evidence to describe how occupations, skills, learning topics, industries and business pathways vary by region. This supports career discovery without treating one national ranking as suitable for everyone.

## Data model
- `career_regions` stores a maintainable country/state/district/city hierarchy.
- `career_regional_trend_snapshots` stores observations with source, period, evidence URL, confidence, review status and limitations.
- `career_regional_trend_summaries` stores versioned summaries that require review before publication.

## Interpretation safeguards
- A rising signal is not a promise of a job, salary, customer demand or business profit.
- Counts of registrations, job posts or training enrolments are not proof of survival, quality or income.
- Show geography, observation period, source date, confidence and limitations with every public trend.
- If evidence is stale, weak, contradictory or unavailable, say so explicitly.
- Never use a regional average to imply that an individual learner will achieve the same outcome.
- Source terms and permissions must be reviewed before ingestion or redistribution.

## Current implementation boundary
This milestone adds the database foundation only. It does not claim automated source ingestion, verified live regional datasets, trend calculations, admin review screens or learner-facing trend cards are live.
