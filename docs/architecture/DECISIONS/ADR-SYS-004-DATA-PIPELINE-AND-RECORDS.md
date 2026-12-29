# ADR-SYS-004: Data pipeline and kept versus new records

| Field | Value |
|---|---|
| Status | Accepted; amended 2026-12-19 and 2026-12-29 (D1 non-accepted user submissions, clarified by C5 on 2026-12-29: accepted upload files land in bronze GridFS, silver evidence is extracted from bronze, non-accepted submissions leave only short-term lightweight outcome metadata; EODHD live-access gate closed) |
| Date | 2026-10-12; accepted 2026-10-13; Phase 1 provider and confidence scope amended 2026-12-18, refined 2026-12-19; D1 raw-landing exception amended 2026-12-29 and clarified by C5 (Emily, 2026-12-29) |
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
- **Accepted user uploads land in bronze; silver evidence is extracted from bronze (D1 as clarified by C5, Emily, 2026-12-29):** machine-readable validation of an uploaded file (accepted format, parseability, required fields, ingress safety) runs **before** acceptance and before extraction. Only an **accepted** upload file is landed, as the original file, in **bronze GridFS** (MongoDB); silver evidence is then **extracted from that bronze object** and persisted with provenance linking back to it. The bronze file is the retained source artifact, owner-scoped like the evidence it produced; it is not itself evidence and is not exposed through the evidence read. Accepted manual entries and validated link references have no file to land, so they persist directly as silver evidence. Alongside extracted user evidence, EODHD provider data is conformed to **provider silver** (the symbol directory and EOD bars); provider silver is governed reference data with its own provenance and does not become a user evidence row by being read. Only accepted evidence persists or is exposed as evidence.
- **Non-accepted user submissions (D1, amended 2026-12-29; C5 clarification, Emily, 2026-12-29):** a user submission that is not accepted (`needs_attention`, `rejected`, or source-rejected) has its payload **discarded** — it is not landed in bronze GridFS, never extracted, and never persisted or exposed as evidence. The submitter receives the outcome and reason codes, and only **short-term lightweight outcome metadata** is retained (for example owner, mode, declared source, outcome, reason codes, timestamp): no heavy audit trail is built for this in the short term, and the exact retention period is set in Spec 1. That metadata is not evidence and must never be shown, curated or cited as evidence. This exception is scoped to user submissions: **provider raw responses are retained in bronze** as adopted above, and EODHD provider silver is unaffected.
- **EODHD live-access gate (recorded 2026-12-29):** closed — Product-Owner-verified REST API-key call on 2026-12-28. This closes live-access verification only; the provider rule and licensing posture below are unchanged.
- **Licensing posture:** licensing and redistribution terms are not a delivery gate in this phase and are deferred to a later decision. This does not remove existing legal obligations; it means M-002 shall not block or design around a future licensing model.

## Follow-ups

- Maintain the pre-defined provider list and the user-approval rule as source policy.
- Revisit provider licensing and licence-for-persistence rules in a later architecture decision.
- The information model for the Phase 1 identities goes in `docs/domains/data/TECHNICAL_DESIGN.md`.
- Keep the D1/C5 boundary testable: an accepted upload file exists in bronze GridFS with silver evidence extracted from it and provenance-linked to it; a non-accepted user submission leaves no payload anywhere (bronze GridFS and silver included), only its outcome, reason codes, and short-term lightweight outcome metadata; provider bronze retention and EODHD provider silver are unaffected.

## Revision history

| Date | Change |
|---|---|
| 2026-12-29 | D1 amendment: non-accepted user-submission payloads discarded with metadata audit only (audit ≠ evidence); provider raw responses retained in bronze. EODHD live-access gate recorded closed (PO-verified 2026-12-28). Earlier amendments are dated in the header above. |
| 2026-12-29 | C5 clarification of D1 (Emily): accepted user upload files land in bronze GridFS after machine-readable validation and before extraction; silver evidence is extracted from bronze, alongside EODHD provider silver; non-accepted submissions are discarded with outcome and reason codes returned and only short-term lightweight outcome metadata retained — no heavy audit trail in the short term, superseding the "metadata audit" wording above. Only accepted evidence persists or is exposed as evidence. |
