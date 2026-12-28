# Data Domain — Architecture Design

## 1. Document Control

| Field | Value |
|-------|-------|
| Project | DP Stock Investment Assistant |
| Document Type | Domain Architecture Design |
| Domain | Data |
| Standards Stance | Aligned design practice — ISO/IEC/IEEE 42010 viewpoints, arc42 structure, C4 model |
| Technology Stack | MongoDB 5.0+, Redis 6.2+ |
| Date | 2026-12-28 |
| Status | v1.0 — M-002 targeted/scoped promotion (PO decision D8, 2026-12-28). The medallion target (§4) is directional; only the M-002 initial pipeline (§5) is normative for current delivery. |
| Audience | Engineering, architecture, Product Owner, technical documentation maintainers |
| Baseline | `features/m002-data-hub-ingestion @ c916b2b` |

### 1.1 Viewpoint and concerns (ISO/IEC/IEEE 42010)

| Aspect | Declaration |
|--------|-------------|
| Viewpoint | arc42 §5 (building-block view, domain level) + §8 (cross-cutting concepts: lineage/provenance); C4 Level 3 (components) with entity/data-model views. Methodology §5.5, §9.3, §11.4.4. |
| Stakeholders | Product Owner (scope, source policy), backend engineers (mutation ownership), frontend engineers (provenance display contract), future M-003/M-014 implementers (schema stability) |
| Concerns addressed | Medallion layer boundaries and mutation ownership; ingestion/ELT design; provenance, lineage, and confidence realization; quality-gate placement; evolution path from M-002 to the target |
| Owns | Layer definitions, layer-to-collection allocation, ingestion pathways, bronze reconciliation, evolution staging |
| Must not own | Requirements (system SRS), API schemas (OpenAPI), runtime sequences ([Runtime and Integration Flows](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md)), backend layering ([Backend Architecture](../backend/ARCHITECTURE.md), [Backend Technical Design](../backend/TECHNICAL_DESIGN.md)), Insight/Thesis/Position meaning (Investment Core documents), field-level schema and indexes ([Data Technical Design](./TECHNICAL_DESIGN.md)), retention/licensing rules ([Data Policy and Constraints](./POLICY_AND_CONSTRAINTS.md)) |

### 1.2 Status labels

`[Current]` implemented today · `[M-002]` normative initial pipeline · `[Target: M-nnn]`
planned at that milestone · `[Future]` directional, unscheduled · `[PO-DECIDED: Dn]`
Product Owner decision D1–D9 of 2026-12-28.

### 1.3 Authority note

`docs/research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md` is **research,
non-authoritative** despite its "Approved Proposal" self-label; its ADR-DATA-001..003 are
Proposed. What binds is
[ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)
(Accepted, amended 2026-12-18/19): raw/conformed/curated layers on one store plus a cached
live path, with the gold-naming exclusion, the Phase-1 source-approval rule, and the
positive-confidence rule (§3). Where this document and ADR-SYS-004 disagree, the ADR wins
and this document is corrected.

## 2. Purpose: M-002 establishes the initial ELT pipeline

The full medallion pipeline (§4) is the target architecture. **M-002 is its first
functioning slice** and a contributor, not a throwaway: every M-002 entity, provenance
field, and quality gate is designed to survive into M-003 curation and M-014 fundamentals
without schema break (§5, [Technical Design](./TECHNICAL_DESIGN.md) §3).

M-002 explicitly does **not** build: PDF/OCR document pathway, scraping, cron/bulk
refresh, agent-triggered ingestion, retry queues, column-mapping wizards, saved custom
allowlists, or fundamentals (M-002-C cut, deferred to M-014).

## 3. Governing rules (ADR-SYS-004 + SRS)

1. **Layers:** raw (bronze) → conformed (silver) → curated (gold) on one MongoDB store,
   logical separation by collection namespace, mutation boundary, indexes/TTL; plus a
   cached live path for interactive reads.
2. **Gold exclusion:** session analyses, idea records, and vector memory are **not** gold
   marts and never a Working Thesis, Position, or Insight (ADR-SYS-004 amendment).
3. **Source policy:** automatic ingestion only from the pre-defined Vietnam-first approved
   list; an off-list source only after explicit per-submission user approval, before
   validation (SR-4.4.1).
4. **Confidence:** positive only for a valid machine-readable provider payload, structured
   manual entry, or accepted-format file; or a URL-validated link plus structured metadata
   stored as a reference with **no fetching/scraping** (M-002). Confidence means valid
   ingress, never financial accuracy.
5. **Only accepted persists/exposes** as evidence with provenance (SR-4.4.4); non-accepted
   shows outcome and reason only (SR-4.4.3). See §6 for the bronze reconciliation.
6. **Provenance mandatory:** source, posture (`predefined` | `user_approved`),
   `received_at`; `observed_at` when available, never invented (SR-4.4.2, SR-9.1.3).
7. **No silent fallback, no fabrication:** no yfinance fallback on governed paths, no
   invented exchange/board labels or price bands, legacy unsourced rows never surfaced as
   evidence.
8. **Licensing/redistribution deferred** (not an M-002 gate); EODHD Free is personal
   single-investor use; commercial/multi-user display needs a later licensing ADR. See
   [Policy and Constraints](./POLICY_AND_CONSTRAINTS.md) §7.

## 4. Medallion target design

| Layer | Definition | Target contents | Mutation owner |
|-------|------------|-----------------|----------------|
| Bronze — raw landing | Append-only, exact fidelity, replayable | GridFS `fs.files`/`fs.chunks` + `raw_file_metadata` (checksum, uploader, status, schema_version) `[Future for user files, §6]`; provider raw responses `[M-002 partial]` | Ingestion adapters only |
| Silver — conformed | Parsed, typed, schema-validated, deduped, normalized | `symbols`, `eod_bars`, `evidence`, `investment_stages` `[M-002]`; `fundamental_analysis`, `technical_indicators` `[Target: M-014+]` | ELT services via repositories (upserts) |
| Gold — curated | Aggregated/scored analytical products | `market_snapshots`, derived KPI/scoring `[Target]`; **not** analyses/ideas/vectors as marts (rule 2, §3) | Backend services; AI enriches, never owns Core meaning |
| Live cache path | Interactive reads bypass ELT | Redis quote/tool caches, labelled stale | Market/agent services |

The diagram below shows the target layer topology and M-002 landing paths only;
sequences are owned by Runtime Flows.

```mermaid
graph LR
    subgraph Sources
        EODHD[EODHD provider]
        USER[User submissions<br/>manual / file / link]
    end
    subgraph MongoDB["MongoDB — one store, logical layers"]
        BRONZE[(Bronze<br/>raw landing)]
        SILVER[(Silver<br/>conformed)]
        GOLD[(Gold<br/>curated)]
    end
    REDIS[(Redis<br/>live cache path)]
    EODHD -->|operator sync, on-demand EOD| SILVER
    USER -->|one-shot, approval-gated| SILVER
    BRONZE -.->|replay, when bronze exists| SILVER
    SILVER --> GOLD
    SILVER --> REDIS
```

Storage and platform decisions:

- Single MongoDB + Redis; standard collections, not native time-series (proposal
  rationale: `distinct` penalties, rigidity).
- GridFS accepted over MinIO/S3 until batch volume exceeds 50 GB/month, which triggers
  object-store migration `[Future]`.
- No named orchestrator (no Airflow/Dagster): Flask services, operator-triggered sync,
  and (later) scheduled jobs. The agent never writes data directly.
- Quality gates per tier: bronze MIME + SHA-256; silver `$jsonSchema` validation,
  `High ≥ Low ≥ 0`, `Volume ≥ 0`, ISO dates; gold score ranges/freshness. M-002
  instantiation: [Technical Design](./TECHNICAL_DESIGN.md) §6.
- Idempotency: SHA-256 file identity, silver upserts on natural keys, replay-from-bronze
  where bronze exists.

The ELT proposal's weak point — **no lineage entity, posture, confidence, or observation
time** — is supplied by §7 and the [Technical Design](./TECHNICAL_DESIGN.md) from the SRS
and ADR-SYS-004, not from the proposal.

## 5. M-002 initial pipeline (the functioning slice)

### 5.1 Sources and pathways

| Source | Pathway | Layer landing | Governing |
|--------|---------|---------------|-----------|
| EODHD directory `exchange-symbol-list/VN` (+`INDX`?) | Operator sync, 1–2 calls, quota-ledgered | Silver `symbols` (+ sync/quota records) | SR-4.2.1, pitch M-002-A1 |
| EODHD EOD, ≤1 year | On-demand, cache-first, quota-checked | Silver `eod_bars` + provenance | SR-4.1.1, pitch M-002-A2 |
| Manual structured entry | One-shot submission, approval gate | Silver `evidence` if accepted | SR-4.4.4, pitch M-002-B2 |
| File `.json`/`.csv`/`.xlsx` (incl. Vietstock exports) | One-shot, in-memory parse | Silver `evidence` if accepted | Pitch M-002-B2 |
| Link `https://` + metadata | One-shot, never fetched | Silver `evidence` reference if accepted | SR-4.4.2, ADR-SYS-004 |

Step-by-step sequences for these pathways are owned by
[Runtime and Integration Flows](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md);
component responsibilities by the backend domain documents. This document owns only where
the data lands and under which layer rules.

Transforms: directory normalization (canonical ticker, provider code, `asset_type`,
`exchange|null`, aliases); EOD conformance (bars + source/retrieved/trading dates, bands
null, `previousClose` labelled `[PO-DECIDED: D6 show labelled, bands unavailable]`);
evidence validation/classification (accepted / needs_attention / rejected; outcome
semantics in Runtime Flows). Outcomes are terminal and one-shot.

### 5.2 Lifecycle aggregate

`investment_stages` realizes the investment lifecycle — one aggregate per owner+symbol
lifecycle instance carrying current stage, stage history, Dual-Track assignment, and
references to Investment Core objects `[PO-DECIDED: D2, clarified 2026-12-28]`. M-002
creates the aggregate at the `insights` stage and links evidence to it; transitions ship
with later milestones. Schema, glossary, and transition rules:
[Technical Design](./TECHNICAL_DESIGN.md) §4. Thesis ≠ Position ≠ Case is preserved: they
are referenced Core objects, never fields that replace them.

### 5.3 Live EODHD gate

The live EODHD gate is **CLOSED** (2026-12-28, PO-verified REST API-key call;
`[PO-DECIDED: D7]` index EOD included). Exact HOSE/HNX/UPCoM coverage, index codes,
asset-type values, and delisted-symbol behaviour remain to be recorded as Spec 1
fixtures/evidence; they are no longer a blocker. The API key is never stored in docs or
fixtures.

## 6. Bronze reconciliation: only-accepted vs raw landing

`[PO-DECIDED: D1 discard + metadata audit]`

The ELT proposal's bronze appends everything (failures marked `FAILED`, bad rows to a
dead-letter queue, partial success, replay). M-002 requirements forbid persisting
non-accepted user submissions as evidence and mandate one-shot terminal outcomes.
Implementing bronze literally in M-002 would retain unapproved-source, corrupt, or
oversized payloads, contradict SR-4.4.4, and create PII/licence retention and deletion
obligations.

- **A. Discard + metadata audit `[PO-DECIDED: D1]`:** non-accepted payloads are never
  persisted; M-002 bronze is limited to provider directory/EOD raw responses retained
  silver-adjacent (cache/sync records), not user uploads. Honors the SRS literally;
  smallest security surface. Bronze for user files arrives later only with a
  retention/deletion design.
- **B. Bronze quarantine (30-day TTL):** rejected by D1 for M-002.
- **C. Accepted-raw + normalized:** not chosen in M-002 (D1 = A); deferred — M-002 keeps
  `sha256` + normalized payload so C can be added compatibly for M-003 re-parse.

Decided 2026-12-28. The medallion target (§4) is unchanged; only its M-002 instantiation
is scoped. Audit-metadata retention period is still to be set in Spec 1
([Policy and Constraints](./POLICY_AND_CONSTRAINTS.md) §5).

## 7. Provenance, lineage, and confidence (architecture level)

Every silver record carries: `source`, `source_posture`, `received_at`/`retrieved_at`,
`observed_at`/`trading_date` (nullable, never invented), `confidence` (positive-only in
Phase 1), `schema_version`, and owner scope where user-owned. Lineage in M-002 is
provenance fields + `file_meta.sha256` + the metadata audit record; a first-class lineage
entity (silver→bronze foreign key, transform version) is `[Target]` when bronze user-file
landing is designed. Display uses vi-VN formatting with explicit unavailable cues
(SR-4.4.3); no Active/Accepted labels in the UI (DDR-004) — outcome language lives in
banners, provenance in rows. Field-level realization:
[Technical Design](./TECHNICAL_DESIGN.md) §3, §6; policy:
[Policy and Constraints](./POLICY_AND_CONSTRAINTS.md) §6.

## 8. Evolution path

| Stage | Pipeline growth |
|-------|-----------------|
| M-002 (now) | §5: directory + EOD + one-shot evidence; quota ledger; provenance; metadata audit |
| M-003 | Evidence → curated Insights (SR-9.1.1), AI attribution (SR-9.1.2); stable `_id` consumed, no schema break; possible accepted-raw (option C, §6) |
| M-000-A | Owner re-key visitor→subject; authenticated isolation (SNR-3.2.1) |
| M-014 | Fundamentals/company 360° (SR-4.1.2): silver `fundamental_analysis`, gold scoring begins; reuse adapter/quota/provenance |
| Phase 2–3 | Monitoring drift inputs, industry 360°, macro drivers; scheduled refresh only via a new pitch (M-002 no-cron stands until then) |
| Future | PDF/document pathway + embeddings (subject to gold exclusion), full HNX/UPCoM coverage, commercial licensing, S3/MinIO bronze above 50 GB/month, agent-triggered ELT, streaming/feature store |

## 9. Traceability

| Requirement / decision | Realized in |
|------------------------|-------------|
| SR-4.1.1 (EOD) | §5.1; Technical Design §3.2 |
| SR-4.2.1 (directory) | §5.1; Technical Design §3.1 |
| SR-4.4.1 (source policy) | §3 rule 3; Policy §4 |
| SR-4.4.2 (provenance) | §7; Technical Design §3.3 |
| SR-4.4.3 (display) | §7 |
| SR-4.4.4 (outcomes / only-accepted) | §3 rule 5, §6 |
| SR-9.1.3 (evidence record) | Technical Design §3.3 |
| SNR-3.2.2 (owner partition) | Technical Design §3.3, §7 |
| SNR-3.3.1 / SNR-4.1.1 (validation gates) | Technical Design §6 |
| ADR-SYS-004 | §3 (governing) |
| PO D1 (discard + audit) | §6 |
| PO D2 (`investment_stages` lifecycle) | §5.2; Technical Design §4 |
| PO D5 (5 MB cap, drafted fields) | Technical Design §3.3, §6 |
| PO D6 (`previousClose` labelled) | §5.1 |
| PO D7 (index EOD; gate closed) | §5.3 |
| PO D8 (M-002 targeted/scoped docs) | §1 Document Control |
| PO D9 (allowlist seed) | Policy §4; Technical Design §6 |
| Pitch slices M-002-A1/A2/B1/B2 | §5.1 |

Open items (not M-002 blockers): record EODHD coverage/index-code/type/delisted evidence
in Spec 1; exact D9 allowlist hostnames; audit-metadata retention period (D1);
licensing-for-persistence ADR (blocks multi-user, not M-002); ADR-DATA-001..003
promotion/retirement.

## 10. Revision History

| Version | Date | Author | Notes |
|---------|------|--------|-------|
| 1.0 | 2026-12-28 | Muse (researcher/assistant), PO decisions D1–D9 applied | Created per D8 M-002 targeted/scoped promotion: medallion target + M-002 initial pipeline. Supersedes the non-authoritative research draft of the same date. |
