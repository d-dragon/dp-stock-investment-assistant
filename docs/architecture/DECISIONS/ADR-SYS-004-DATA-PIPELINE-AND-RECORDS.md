# ADR-SYS-004: Data pipeline and kept versus new records

| Field | Value |
|---|---|
| Status | Accepted; amended 2026-12-19 and 2026-12-29 (D1 non-accepted user submissions; EODHD live-access gate closed) |
| Date | 2026-10-12; accepted 2026-10-13; Phase 1 provider and confidence scope amended 2026-12-18, refined 2026-12-19; D1 raw-landing exception amended 2026-12-29 |
| Owner | Software Architect Assistant; decision and amendment by Phan Duy |
| Blocks | Information model in the data technical design; market data neighbour in the overview |
| Depends on | ADR-SYS-001 identity (record ownership) |

## Context

The ELT research proposal says "selected"; this decision adopts it while excluding its gold-layer naming conflict with the Phase 1 identities. The live market read currently uses yfinance, but provider selection for M-002 follows the pre-defined list and explicit user approval rule below.

## Decision to make

Whether to adopt the ELT/medallion pipeline, which records are kept and which are new, how providers are admitted in Phase 1, and how non-list sources receive approval. Provider licensing and redistribution terms are deferred and are not a delivery gate in this phase.

## Options considered

- Adopt, adapt, or reject the ELT proposal.
- Use a pre-defined Vietnam-first provider list automatically, versus require approval for every external source.
- Permit sources outside the list only after explicit user approval, versus allow all sources freely.

## Decision

Accepted, 2026-10-13 (Phan Duy). Adopt the [ELT data-pipeline proposal](../../research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md): raw, conformed and curated layers (bronze, silver, gold) on one store, with a cached live path for market queries.

- **Excluded:** the proposal's gold-layer naming of session analyses, idea records and vector memory as marts. Those records are not a Working Thesis, Position or Insight.
- **Phase 1 provider rule:** use a pre-defined list of approved Vietnam-first data providers for automatic ingestion. A source outside the pre-defined list may be used only after explicit user approval for that source or submission.
- **Confidence rule:** for M-002 / Phase 1 ingress, confidence is positive when (a) a provider payload, structured manual entry, or uploaded file is valid and machine-readable in an accepted format (such as JSON or Excel/spreadsheet formats), or (b) a submitted web link passes URL validation and is accompanied by required user-supplied structured metadata (stored as a validated link reference with metadata; no remote page fetching or scraping is performed during M-002 ingress). Confidence does not mean financial accuracy or an investment recommendation.
- **Non-accepted user submissions (D1, amended 2026-12-29):** a user submission that is not accepted has its payload **discarded** — it is not landed in bronze and never persisted or exposed as evidence — and only a **metadata audit** record is retained. The audit record is not evidence and must never be shown, curated or cited as evidence. This exception is scoped to user submissions: **provider raw responses are retained in bronze** as adopted above.
- **EODHD live-access gate (recorded 2026-12-29):** closed — Product-Owner-verified REST API-key call on 2026-12-28. This closes live-access verification only; the provider rule and licensing posture below are unchanged.
- **Licensing posture:** licensing and redistribution terms are not a delivery gate in this phase and are deferred to a later decision. This does not remove existing legal obligations; it means M-002 shall not block or design around a future licensing model.

## Follow-ups

- Maintain the pre-defined provider list and the user-approval rule as source policy.
- Revisit provider licensing and licence-for-persistence rules in a later architecture decision.
- The information model for the Phase 1 identities goes in `docs/domains/data/TECHNICAL_DESIGN.md`.
- Keep the D1 boundary testable: a non-accepted user submission leaves no payload anywhere (bronze included) and only its metadata audit record; provider bronze retention is unaffected.

## Revision history

| Date | Change |
|---|---|
| 2026-12-29 | D1 amendment: non-accepted user-submission payloads discarded with metadata audit only (audit ≠ evidence); provider raw responses retained in bronze. EODHD live-access gate recorded closed (PO-verified 2026-12-28). Earlier amendments are dated in the header above. |
