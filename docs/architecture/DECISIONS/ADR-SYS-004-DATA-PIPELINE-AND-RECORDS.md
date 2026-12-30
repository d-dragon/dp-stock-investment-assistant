# ADR-SYS-004: Data pipeline and kept versus new records

| Field | Value |
|---|---|
| Status | Accepted; amended 2026-12-19 and 2026-12-29 (accepted-upload bronze raw landing with silver extraction; direct EODHD provider silver in M-002; non-accepted user payloads discarded with short-term lightweight outcome metadata only) |
| Date | 2026-10-12; accepted 2026-10-13; Phase 1 provider and confidence scope amended 2026-12-18, refined 2026-12-19; M-002 bronze/silver landing and non-accepted discard rule amended 2026-12-29 |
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
- **Accepted user uploads land in bronze; silver evidence is extracted from bronze (amended 2026-12-29):** machine-readable validation of an uploaded file (accepted format, parseability, required fields, ingress safety) runs **before** acceptance and before extraction. Only an **accepted** upload file is landed, as the original file, in **bronze raw source storage** (realized in `docs/domains/data/TECHNICAL_DESIGN.md`); conformed **silver** evidence is then **extracted from that bronze artifact** and persisted with provenance linking back to it. The bronze file is an owner-scoped source artifact for lineage and future re-extraction; it is not itself evidence and is not exposed through the evidence read. Accepted manual entries and validated link references have no file to land, so they conform directly to silver evidence. Only accepted evidence persists or is exposed as evidence.
- **M-002 provider ingestion conforms directly to provider silver (amended 2026-12-29):** in M-002, admitted Vietnam market-data provider feeds (EODHD symbol directory and EOD bars) conform directly to **provider silver** alongside operational sync and quota metadata, with **no raw provider-payload bronze store** in M-002. Bronze raw landing in M-002 is strictly for accepted user-uploaded files. Provider silver is governed reference data with its own provenance and does not become a user evidence row by being read.
- **Non-accepted user submissions (amended 2026-12-29):** a user submission that is not accepted (`needs_attention`, `rejected`, or source-rejected) has its payload **discarded** — it is not landed in bronze, never extracted, and never persisted or exposed as evidence. The submitter receives the terminal outcome and reason codes, and only **short-term lightweight outcome metadata** is retained (no payload, no heavy audit trail in the short term). That metadata is operational only, is not evidence, and must never be shown, curated, or cited as evidence.
- **Licensing posture:** licensing and redistribution terms are not a delivery gate in this phase and are deferred to a later decision. This does not remove existing legal obligations; it means M-002 shall not block or design around a future licensing model.

## Follow-ups

- Maintain the pre-defined provider list and the user-approval rule as source policy.
- Revisit provider licensing and licence-for-persistence rules in a later architecture decision.
- Realize the storage mechanism, schemas, and retention rules in `docs/domains/data/TECHNICAL_DESIGN.md` and `docs/domains/data/POLICY_AND_CONSTRAINTS.md`.
- Keep the bronze/silver and discard boundary testable: an accepted upload file exists in bronze with silver evidence extracted from it and provenance-linked to it; a non-accepted user submission leaves no payload anywhere (neither bronze nor silver), only its outcome, reason codes, and short-term lightweight outcome metadata; EODHD directory and EOD feeds conform directly to provider silver.

## Revision history

| Date | Change |
|---|---|
| 2026-12-29 | D1 amendment: non-accepted user-submission payloads discarded with metadata audit only (audit ≠ evidence); EODHD live-access gate recorded closed (PO-verified 2026-12-28). Earlier amendments are dated in the header above. |
| 2026-12-29 | C5 clarification of D1 (Emily): accepted user upload files land in bronze after machine-readable validation and before extraction; silver evidence is extracted from bronze, alongside EODHD provider silver; non-accepted submissions are discarded with outcome and reason codes returned and only short-term lightweight outcome metadata retained — no heavy audit trail in the short term. Only accepted evidence persists or is exposed as evidence. |
| 2026-12-29 | Methodology §9.2 refinement & factual reconciliation (Product Owner approved): confirmed EODHD provider feeds conform directly to provider silver with no raw provider-payload bronze in M-002; abstracted storage-engine mechanics (`GridFS`) to `docs/domains/data/TECHNICAL_DESIGN.md` and removed internal workshop shorthand from normative decision bullets. |
