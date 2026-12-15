# Mission Sky — Marketing Analytics Intelligence

## Product decision

The former Ads Campaign Management workspace is retired as a campaign-execution product. Its replacement is **Marketing & Campaign Analytics**, a read-oriented intelligence workspace.

## In scope

- Cross-platform paid-media reporting and metric normalization.
- Spend, impressions, reach, clicks, CTR, CPC, conversions, conversion value, CPA and ROAS.
- Date-range comparisons, trends and anomaly detection.
- Funnel and attribution analysis with explicit model limitations.
- Creative, audience, placement, device and geographic breakdowns where source APIs expose them.
- Evidence-linked AI analyst explanations and testable recommendations.
- Exportable executive, channel, funnel and creative reports.
- Multi-account and multi-organization isolation, source freshness, provenance and audit logs.

## Explicitly out of scope

- Creating, editing, launching, pausing or deleting campaigns.
- Changing budgets, bids, audiences, placements or creatives.
- Any write scope to advertising platforms in the analytics connectors.
- Treating demo/sample values as customer performance.

Legacy /campaigns routes now redirect to /analytics. Campaign creation, edit and detail screens, their forms, tables and demo campaign dataset have been removed from the frontend branch.

## Data-source principles

1. Prefer OAuth read-only scopes.
2. Store platform tokens only on the server, encrypted at rest.
3. Enforce organization and account ownership on every query.
4. Keep source platform IDs, timestamps, currency and timezone for traceability.
5. Normalize currencies only with a documented exchange-rate source and conversion timestamp.
6. Show missing/unsupported metrics as unavailable, never as zero.
7. Show last successful sync and stale-data warnings.
8. Make AI findings cite the exact metric window and source rows; label hypotheses separately from facts.

## Current implementation boundary

The current frontend is an analytics-first product structure and honest no-data state. It does not claim that any advertising platform is connected. OAuth connectors, ingestion workers, normalized metric storage, analytics APIs, scheduled sync, report generation and AI analysis remain backend integration work.
