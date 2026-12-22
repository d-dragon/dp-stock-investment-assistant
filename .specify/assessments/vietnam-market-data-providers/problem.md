# Problem Definition: On-Demand Vietnam EOD Market Context for Personal Research

- **Slug**: vietnam-market-data-providers
- **Created**: 2026-12-22
- **Inputs used**: research.md (2026-12-22) | user clarifications (2026-12-22); intake.md not present

## Problem Statement

A solo investor researching a single Vietnam-listed symbol across `HOSE`, `HNX`, or `UPCoM` inside a personal, local Insights workspace cannot view dependable, attributable end-of-day (EOD) price history and latest daily close context without leaving the workspace or encountering mock/unattributed data. Under the current \$0 personal-use constraint, the absence of sourced EOD context with clear freshness and provenance undermines single-workspace research trust.

## Affected Users & Stakeholders

- **Users**: Solo retail investor (personal, single-investor local MVP) — researches one attached Vietnam-listed symbol at a time in Insights and needs on-demand EOD history and latest daily close context with clear source and date attribution.
- **Stakeholders**: Product Owner — sets scope (`C1` EOD/daily-close only), cost ceiling (\$0 recurring, personal non-commercial use first), freshness expectation (next trading day), and Milestone pitch boundaries.
- **Stakeholders**: Workspace maintainer / operator — accountable for ensuring unattributed fallback data is never surfaced as sourced research evidence and that upstream usage remains within personal-use terms. `[NEEDS CLARIFICATION: Confirm whether a separate ongoing operations role is expected beyond the solo Product Owner/maintainer.]`

## Goals

- Give a solo investor researching one attached `HOSE`, `HNX`, or `UPCoM` symbol on-demand access to up to 1 year of EOD price history and the latest daily close inside the workspace.
- Ensure every displayed EOD research record clearly identifies its source, retrieval time, and trading/observation date, and explicitly indicates when optional fields—such as exchange-published reference, ceiling, and floor bands—are unavailable rather than obscuring or fabricating them.
- Deliver EOD freshness by the next trading day without requiring intraday/live quote updates or unattended background refreshes.
- Stay strictly within a \$0 recurring access cost and personal, non-commercial single-investor usage terms.
- Eliminate silent substitution of unattributed legacy fallback data where sourced research context is expected.

## Non-Goals

- Company fundamentals and financial ratios (`C2`) in the initial scope.
- Intraday, delayed live-quote, or sub-second streaming SLAs, trade execution, and automated background or bulk-market refresh schedules.
- Multi-user, shared, or public SaaS display and commercial redistribution (deferred until commercial rights and multi-user authentication apply).
- Exchange-published daily price bands (`tham chiếu`, `trần`, `sàn`) as a mandatory gate when an otherwise valid EOD source omits them.
- Multi-year (>1 year) EOD history as a requirement for the initial personal MVP.
- Choosing a specific provider, defining ingestion/caching/storage architecture, specifying APIs/schemas, or designing UI layouts and implementation tasks.
- Symbol-directory resolution/attachment (`M-002-A` scope) and general user-submitted file/evidence intake (`M-002-B` scope).

## Success Metrics

- **EOD freshness**: on-demand EOD bars and latest daily close reflect the prior completed trading session by the next trading day (baseline: not met for live symbols; verified workspace serves 13 dev-only mock fixtures).
- **EOD history depth**: supported symbols expose up to 1 year of EOD history for on-demand research (baseline: unknown for live Vietnam symbols).
- **Provenance completeness**: 100% of displayed EOD research records show source, retrieval timestamp, and trading/observation date, with absent price bands explicitly shown as unavailable (baseline: legacy fallback path stores 0% provenance).
- **Unattributed-fallback leakage**: 0% of displayed research context originates from unattributed fallback data (baseline: legacy fallback code path exists in the repository without attribution).
- **Recurring cost & license posture**: \$0 recurring access cost, complying strictly with personal, non-commercial single-investor usage terms (baseline: \$0; multi-user redistribution prohibited under free/personal terms).
- **Target-board symbol coverage**: share of the project's curated `HOSE`, `HNX`, and `UPCoM` symbol list returning valid EOD history and latest daily close (target: `[NEEDS CLARIFICATION]`; baseline: unknown).
- **On-demand lookup reliability & daily headroom**: share of single-symbol research requests returning valid EOD context within free personal-tier daily allowances (target: `[NEEDS CLARIFICATION]`; baseline: unknown — daily lookup volume unmeasured).
- **Qualitative — workflow continuity**: investor no longer needs to switch to external portals (`finance.vietstock.vn`, broker boards) solely to inspect basic EOD history and latest daily close while researching a symbol in Insights (baseline: external check required for any non-mock symbol).

## Cost of Inaction

Based on `research.md`, the current verified workspace (`spec 006`) serves only 13 dev-only mock price fixtures (`source: "mock"`) with no production EOD data path, while the legacy fallback path fetches unattributed OHLCV rows without provenance or Vietnam band semantics. If nothing is built, researching any real Vietnam-listed symbol forces the investor to leave the workspace for external portals, leaving the primary single-workspace research journey (`J-TFI-1.1`) incomplete and unmeasured. Actual frequency and severity of user drop-off remain unquantified due to missing usage telemetry.

## Open Questions

- [NEEDS CLARIFICATION: Across the project's curated `HOSE`, `HNX`, and `UPCoM` symbol list (especially smaller or newer `UPCoM` tickers), what empirical percentage actually returns valid 1-year EOD history on candidate free sources?]
- [NEEDS CLARIFICATION: What minimum acceptable thresholds (percentages) apply for symbol coverage, field completeness, and retrieval reliability in this initial personal MVP?]
- [NEEDS CLARIFICATION: What is the measured or expected daily uncached symbol-lookup volume and time cost of switching to external portals, to establish baseline impact and confirm free-tier daily headroom?]
- [NEEDS CLARIFICATION: Where exchange-published daily price bands (`tham chiếu`, `trần`, `sàn`) are absent and marked unavailable, should the investor still see a separately labeled previous-close value in daily-change context, or leave comparison cues unavailable too?]
- [NEEDS CLARIFICATION: How should ownership of this `C1` EOD scope reconcile with existing Milestone M-002 pitch boundaries (keeping `C1` in a narrowed `M-002-C` vs moving `C1` into `M-002-A` while deferring `C2`)?]
- [NEEDS CLARIFICATION: What level of manual investor effort (e.g., occasional file export/import) is acceptable in the workflow versus automatic on-demand retrieval, and where is the boundary with `M-002-B`'s user-submission flow?]
