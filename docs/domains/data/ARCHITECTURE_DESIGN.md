# Data Domain — Architecture Design

## 1. Document Control

| Field | Value |
|-------|-------|
| Project | DP Stock Investment Assistant |
| Document Type | Domain Architecture Design |
| Domain | Data |
| Standards Stance | Aligned design practice — ISO/IEC/IEEE 42010 viewpoints, arc42 structure, C4 model |
| Technology Stack | MongoDB 5.0+, Redis 6.2+ |
| Date | 2026-12-29 |
| Status | v1.1 — generic project scope/purpose added as target-labelled direction (§2.1); M-002 coverage remains the authoritative, normative slice (§2.2, §5; PO decision D8, 2026-12-28). ELT research extracted and reconciled (§4, §9.1). Nothing labelled `[Target]`/`[Future]` is normative for current delivery. |
| Audience | Engineering, architecture, Product Owner, technical documentation maintainers |
| Baseline | `features/m002-data-hub-ingestion @ c916b2b` |
| Reference format | Absolute repo-root paths with section/item, e.g. `/docs/domains/data/TECHNICAL_DESIGN.md` §3.3. Internal references use this document's absolute path the same way. |

### 1.1 Viewpoint and concerns (ISO/IEC/IEEE 42010)

| Aspect | Declaration |
|--------|-------------|
| Viewpoint | arc42 §5 (building-block view, domain level) + §8 (cross-cutting concepts: lineage/provenance); C4 Level 3 (components) with entity/data-model views. `/docs/study-hub/project-documentation-and-specification-methodology.md` §5.5, §9.3, §11.4.4. |
| Stakeholders | Product Owner (scope, source policy), backend engineers (mutation ownership), frontend engineers (provenance display contract), future M-003/M-014 implementers (schema stability) |
| Concerns addressed | Project-wide data-platform purpose and milestone staging; medallion layer boundaries and mutation ownership; ingestion/ELT design; provenance, lineage, and confidence realization; quality-gate placement; domain-model-to-data-model mapping; evolution path from M-002 to the target |
| Owns | Layer definitions, layer-to-collection allocation, ingestion pathways, bronze reconciliation, domain-to-data mapping (architecture level), evolution staging |
| Must not own | Requirements (`/docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md`), product/roadmap meaning (`/docs/system/PRODUCT_SPECIFICATION.md`), API schemas (OpenAPI), runtime sequences (`/docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md`), backend layering (`/docs/domains/backend/ARCHITECTURE.md`, `/docs/domains/backend/TECHNICAL_DESIGN.md`), Insight/Thesis/Position meaning (Investment Core documents), field-level schema and indexes (`/docs/domains/data/TECHNICAL_DESIGN.md`), retention/licensing rules (`/docs/domains/data/POLICY_AND_CONSTRAINTS.md`) |

### 1.2 Status labels

`[Current]` implemented today · `[M-002]` normative initial pipeline · `[Target: M-nnn]`
planned at that milestone · `[Future]` directional, unscheduled · `[PO-DECIDED: Dn]`
Product Owner decision D1–D9 of 2026-12-28. A generic-scope statement without an
`[M-002]` label is target direction only and creates no delivery obligation; where a
generic statement and the M-002 slice differ, the M-002 slice governs current delivery
and the difference is named as a reconciliation (§6, §9.1).

### 1.3 Authority note

`/docs/research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md` is **research,
non-authoritative** despite its "Approved Proposal" self-label; its ADR-DATA-001..003
(§13 of that document) are Proposed. What binds is
`/docs/architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md`
(Accepted, amended 2026-12-18/19): raw/conformed/curated layers on one store plus a cached
live path, with the gold-naming exclusion, the Phase-1 source-approval rule, and the
positive-confidence rule (§3 of this document). Extracted research content (§4, §9.1)
is adopted only as reconciled there; where this document and ADR-SYS-004 disagree, the
ADR wins and this document is corrected. PO decisions D1–D9 (2026-12-28) bind the M-002
instantiation over both the research proposal and the generic target.

## 2. Purpose and scope

### 2.1 Generic project scope and purpose `[Target]`

The Data domain is the project's **data platform**: it acquires external and
user-provided facts about Vietnam-first instruments, admits them only through governed
ingress (approved source or explicit per-submission approval), conforms them into
typed, provenance-carrying records, curates analytical products from them, and serves
interactive reads through a cached live path — so every Investment Core object
(Insights, Thesis, Decision, Portfolio, Monitoring, Journal;
`/docs/system/PRODUCT_SPECIFICATION.md` §4.3, §4.5) can cite where its facts came from,
when they were observed and received, and how far they may be trusted. The platform
enables the Investment Core; it never replaces Core objects
(`/docs/system/PRODUCT_SPECIFICATION.md` §4.1, §4.6).

Project-wide, the data platform is expected to grow with the roadmap
(`/docs/system/PRODUCT_SPECIFICATION.md` §5.3) as follows. Every row except M-002 is
`[Target]`/`[Future]` direction, not a commitment; each milestone's own pitch/spec
decides what actually ships, and no row authorizes building ahead of its milestone.

| Milestone | Data-platform concern `[Target]` unless noted |
|-----------|------------------------------------------------|
| M-002 | `[M-002]` Authoritative slice, §2.2/§5: symbol directory, on-demand EOD, one-shot sourced evidence with provenance, lifecycle aggregate creation |
| M-000-A | Owner re-key visitor→authenticated subject; authenticated isolation of owner-scoped records (SNR-3.2.1) |
| M-003 | Accepted evidence matured into curated Insights with AI attribution (SR-9.1.1, SR-9.1.2); possible accepted-raw bronze (option C, §6) |
| M-005–M-007 | Thesis/Decision/Position records referenced by `investment_stages.refs`; Decision-gate atomicity decided before M-006 |
| M-010–M-012 | Monitoring drift inputs, event briefings, Journal records as data consumers/producers |
| M-013/M-023 | AI memory records — explicitly **not** gold marts (§3 rule 2) |
| M-014 | Fundamentals/company 360° (SR-4.1.2): silver `fundamental_analysis`, gold scoring begins |
| M-015/M-019/M-021 | Industry 360°, macro drivers, micro-to-macro continuum inputs |
| M-020/M-022 | Drift/invalidation signals; custom multi-factor scoring (gold) |
| M-024 | Global data extensibility beyond the Vietnam-first universe |
| `[Future]` | PDF/document pathway + embeddings (subject to gold exclusion), scheduled/bulk refresh (new pitch required), agent-triggered ELT, streaming/feature store, S3/MinIO bronze above 50 GB/month, commercial licensing |

Generic-purpose invariants that hold at every stage, not only in M-002: governed
ingress before validation for off-list sources; provenance mandatory and observation
time never invented; only accepted data persists/exposes as evidence; no silent
fallback and no fabricated values; the agent never writes data directly; session
analyses, idea records, and vector memory are never gold marts or Core objects (§3).

### 2.2 M-002 authoritative coverage `[M-002]`

The full medallion pipeline (§4) is the target architecture. **M-002 is its first
functioning slice, covered authoritatively and at full quality in §5** — not a
prototype to be discarded: every M-002 entity, provenance field, and quality gate is
designed to survive into M-003 curation and M-014 fundamentals without schema break
(§5, `/docs/domains/data/TECHNICAL_DESIGN.md` §3). Where §2.1/§4 describe more than
§5 delivers, §5 is what is built and tested; the remainder stays labelled target.

M-002 explicitly does **not** build: PDF/OCR document pathway, scraping, cron/bulk
refresh, agent-triggered ingestion, retry queues, column-mapping wizards, saved custom
allowlists, or fundamentals (M-002-C cut, deferred to M-014).

## 3. Governing rules (ADR-SYS-004 + SRS)

1. **Layers:** raw (bronze) → conformed (silver) → curated (gold) on one MongoDB store,
   logical separation by collection namespace, mutation boundary, indexes/TTL; plus a
   cached live path for interactive reads.
   (`/docs/architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md` Decision)
2. **Gold exclusion:** session analyses, idea records, and vector memory are **not** gold
   marts and never a Working Thesis, Position, or Insight (ADR-SYS-004 amendment).
3. **Source policy:** automatic ingestion only from the pre-defined Vietnam-first approved
   list; an off-list source only after explicit per-submission user approval, before
   validation (`/docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md` §5 SR-4.4.1;
   allowlist seed `[PO-DECIDED: D9]`, `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §4).
4. **Confidence:** positive only for a valid machine-readable provider payload, structured
   manual entry, or accepted-format file; or a URL-validated link plus structured metadata
   stored as a reference with **no fetching/scraping** (M-002). Confidence means valid
   ingress, never financial accuracy. (ADR-SYS-004 confidence rule;
   `/docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md` §5 SR-4.4.2)
5. **Only accepted persists/exposes** as evidence with provenance (SR-4.4.4); non-accepted
   shows outcome and reason only (SR-4.4.3). See §6 for the bronze reconciliation.
6. **Provenance mandatory:** source, posture (`predefined` | `user_approved`),
   `received_at`; `observed_at` when available, never invented (SR-4.4.2, SR-9.1.3).
7. **No silent fallback, no fabrication:** no yfinance fallback on governed paths, no
   invented exchange/board labels or price bands, legacy unsourced rows never surfaced as
   evidence.
8. **Licensing/redistribution deferred** (not an M-002 gate); EODHD Free is personal
   single-investor use; commercial/multi-user display needs a later licensing ADR. See
   `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §7.

## 4. Medallion target design

Extracted from `/docs/research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md`
§4–§10 and reconciled to ADR-SYS-004 and D1–D9; the extraction trace and every
reconciliation are recorded in §9.1. Research wording that conflicts with §3 or §5/§6
was not adopted.

### 4.1 Principles (research §4, reconciled)

- **ELT over ETL `[Target]`:** land raw first, transform in-store, so transform logic
  can re-run over retained raw input instead of re-obtaining it (research §4.1).
  **Reconciled:** in M-002 this holds only for provider directory/EOD records retained
  silver-adjacent; user submissions follow D1 discard + metadata audit, so there is no
  user-file bronze to re-run over (§6). ELT replay is a target property, not an M-002 one.
- **One store, logical layers:** bronze/silver/gold on a single MongoDB instance,
  separated by collection namespace, mutation ownership, and per-tier indexes/TTL
  (research §4.2; ADR-SYS-004). Standard collections, not native time-series
  (research §6.3 rationale: `distinct` penalties, rigidity).
- **Reactive ingestion, no agent-inline ELT:** ingestion is triggered by operator sync,
  on-demand provider fetch, or user submission — never inline inside an agent chat turn,
  avoiding lock contention and conversational latency (research §4.3, ADR-DATA-002
  Proposed). **Reconciled:** scheduled/cron bulk refresh (research §4.3 item 2) is
  `[Future]` and needs a new pitch; M-002 triggers are operator sync and one-shot
  user submission only (§5.1). The agent never writes data directly (§4.3).
- **Decoupled live path:** interactive market reads bypass the ELT pipeline through
  backend services + Redis cache, labelled stale past freshness (research §4.4).
  **Reconciled:** governed reads use admitted providers only — the research's
  Yahoo Finance/yfinance examples are not admitted on governed paths (§3 rule 7);
  M-002 EOD is cache-first against silver, not Redis, and fails closed past
  freshness rather than serving stale bars (`/docs/domains/data/TECHNICAL_DESIGN.md`
  §3.2, §7); the directory is the stale-labelled exception.

### 4.2 Layers, pathways, and trust boundaries (research §5–§6, reconciled)

| Layer | Definition | Target contents | Mutation owner |
|-------|------------|-----------------|----------------|
| Bronze — raw landing | Append-only, exact fidelity, replayable | GridFS `fs.files`/`fs.chunks` + `raw_file_metadata` (checksum, uploader, status, schema_version) `[Future for user files, §6]`; provider directory/EOD facts retained silver-adjacent in M-002 — no separate raw-payload bronze collection, and failed provider responses leave only sync-run metadata (§6) | Ingestion adapters only |
| Silver — conformed | Parsed, typed, schema-validated, deduped, normalized | `symbols`, `eod_bars`, `evidence`, `investment_stages` `[M-002]`; `fundamental_analysis`, `technical_indicators` `[Target: M-014+]` | ELT services via repositories (upserts) |
| Gold — curated | Aggregated/scored analytical products | `market_snapshots`, derived KPI/scoring `[Target]`; **not** analyses/ideas/vectors as marts (rule 2, §3). W2g KPI cards in M-002 are presentation derivations over accepted evidence, not gold records; persisted/curated KPI is M-003-owned | Backend services; AI enriches, never owns Core meaning |
| Live cache path | Interactive reads bypass ELT | Redis quote/tool caches, labelled stale | Market/agent services |

Ingestion pathways (research §5.2, reconciled to §5.1 for M-002): batch-file and
document/report pathways land in bronze `[Target]`; the interactive API pathway serves
from Redis/silver. In M-002 the batch-file pathway is one-shot and in-memory (no bronze
landing, D1) and the document pathway does not exist. Trust boundaries (research §5.3):
user files are untrusted input (MIME + magic sniff, SHA-256, header/schema check, size
cap — 5 MB `[PO-DECIDED: D5]`, not the research's <50 MB GridFS figure); provider APIs
are admitted-source input (JSON structure, numeric range assertions); corporate
disclosures are semi-trusted `[Future]`. Source admission (§3 rule 3) is checked
**before** content validation on every pathway — a gate the research does not have and
ADR-SYS-004/SR-4.4.1 require.

The diagram below shows the target layer topology and M-002 landing paths only;
sequences are owned by `/docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` §6–§7.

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

- Single MongoDB + Redis; standard collections, not native time-series.
- GridFS accepted over MinIO/S3 until batch volume exceeds 50 GB/month, which triggers
  object-store migration `[Future]` (research §8.4, ADR-DATA-003 Proposed) — deferred
  with bronze user-file landing itself (§6); trade-off recorded in
  `/docs/domains/data/TECHNICAL_DESIGN.md` §3.8.
- No named orchestrator (no Airflow/Dagster): Flask services, operator-triggered sync,
  and (later) scheduled jobs. The agent never writes data directly.
- Quality gates per tier: bronze MIME + SHA-256; silver `$jsonSchema` validation,
  `High ≥ Low ≥ 0`, `Volume ≥ 0`, ISO dates; gold score ranges/freshness (research
  §10.3). M-002 instantiation: `/docs/domains/data/TECHNICAL_DESIGN.md` §6.
- Idempotency: SHA-256 file identity, silver upserts on natural keys, replay-from-bronze
  where bronze exists (research §10.1); M-002 realization
  `/docs/domains/data/TECHNICAL_DESIGN.md` §5.1. Dead-letter queues, partial success,
  and replay of failed user submissions (research §10.2) are **rejected for M-002**:
  outcomes are terminal and one-shot (§6).

The ELT proposal's weak point — **no lineage entity, posture, confidence, or observation
time** — is supplied by §7 and `/docs/domains/data/TECHNICAL_DESIGN.md` from the SRS
and ADR-SYS-004, not from the proposal.

### 4.3 Service and agent integration (research §9, reconciled)

- All data access goes through repositories (`src/data/repositories/`) behind backend
  services; routes and the agent never touch collections directly (research §9.1;
  layering owned by `/docs/domains/backend/ARCHITECTURE.md` §5,
  `/docs/domains/backend/TECHNICAL_DESIGN.md` §6).
- Agent tools execute read-only queries against silver repositories or pre-computed
  gold `[Target]`, through the tool gateway; ingestion receipts and tool context are
  backend/agent-domain contracts (research §9.2), not data-domain schema.
- Vector embeddings and the agent refinement loop (research §9.3: chunking, embedding,
  `memory_vectors`, write-back to `analyses`) are `[Future]` and, per §3 rule 2, are
  never gold marts and never a Working Thesis, Position, or Insight; AI-assisted
  attribution (SR-9.1.2, M-003) tags provenance, it does not promote agent output into
  Core meaning.

### 4.4 Domain model → data model

Domain concepts are owned by `/docs/system/PRODUCT_SPECIFICATION.md` §4.2–§4.6; this
diagram is the architecture-level mapping to data records. Field-level mapping:
`/docs/domains/data/TECHNICAL_DESIGN.md` §2.1. Referenced Core objects (Case, Thesis,
Decision, Position) are not modelled or owned here; `investment_stages.refs` points at
them (`/docs/domains/data/TECHNICAL_DESIGN.md` §4).

```mermaid
flowchart LR
    subgraph Domain["Domain model (Product §4)"]
        SYM[Instrument / Symbol]
        MKT[Market data<br/>EOD bars]
        EV[Evidence]
        PROV[Provenance<br/>source · posture · times · confidence]
        STAGE[Investment lifecycle<br/>Insights to Journal, Dual-Track]
        CORE[Investment Core objects<br/>Case · Thesis · Decision · Position]
        INS[Insight / curated analysis]
        FUND[Fundamentals / indicators]
        SNAP[Market snapshot / scoring]
    end
    subgraph Data["Data model (this domain)"]
        C_SYM[(symbols<br/>silver, M-002)]
        C_EOD[(eod_bars<br/>silver, M-002)]
        C_EV[(evidence<br/>silver accepted-only, M-002)]
        C_AUD[(ingestion audit<br/>metadata only, M-002)]
        C_STG[(investment_stages<br/>silver aggregate, M-002)]
        C_OPS[(provider_quota · directory_sync<br/>silver-adjacent, M-002)]
        C_FUND[(fundamental_analysis ·<br/>technical_indicators, Target M-014+)]
        C_GOLD[(market_snapshots · derived KPI<br/>gold, Target)]
        C_BRONZE[(GridFS + raw_file_metadata<br/>bronze, Future)]
    end
    SYM --> C_SYM
    MKT --> C_EOD
    EV --> C_EV
    PROV -.->|embedded fields on every<br/>silver record, §7| C_EV
    PROV -.-> C_EOD
    PROV -.-> C_SYM
    EV -.->|non-accepted: payload discarded,<br/>metadata only, D1| C_AUD
    STAGE --> C_STG
    C_STG -.->|refs.* reference only,<br/>never replace| CORE
    C_EV -.->|investment_stage_id| C_STG
    INS -.->|M-003 curation consumes<br/>evidence _id, no schema break| C_EV
    FUND --> C_FUND
    SNAP --> C_GOLD
    C_BRONZE -.->|replay when bronze exists| C_EV
    C_OPS -.->|quota / sync facts| C_SYM
```


## 5. M-002 initial pipeline (the functioning slice) `[M-002]`

This section is the authoritative M-002 data coverage. Sequences:
`/docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` §6.2 (directory sync), §6.3
(search/resolve/attach), §6.4 (on-demand EOD), §7 (evidence ingestion), §8 (lifecycle);
journey frames `/docs/system/USER_JOURNEYS_WITH_WIREFRAMES.md` §3.4.1 W2c, §3.4.2 W2d,
§3.4.3 W2e, §3.4.4 W2f, §3.4.5 W2g. Field-level realization:
`/docs/domains/data/TECHNICAL_DESIGN.md` §3–§4; policy:
`/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §2–§8.

### 5.1 Sources and pathways

| Source | Pathway | Layer landing | Governing |
|--------|---------|---------------|-----------|
| EODHD directory `exchange-symbol-list/VN` (+`INDX`) | Operator sync, 1–2 calls, quota-ledgered | Silver `symbols` (+ sync/quota records) | SR-4.2.1, pitch M-002-A1 |
| EODHD EOD, ≤1 year | On-demand, cache-first, quota-checked | Silver `eod_bars` + provenance | SR-4.1.1, pitch M-002-A2 |
| Manual structured entry | One-shot submission, source-policy gate (declared-source posture per `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §4) | Silver `evidence` if accepted | SR-4.4.4, pitch M-002-B2 |
| File `.json`/`.csv`/`.xlsx` (incl. Vietstock exports) | One-shot, in-memory parse | Silver `evidence` if accepted | Pitch M-002-B2 |
| Link `https://` + metadata | One-shot, never fetched | Silver `evidence` reference if accepted | SR-4.4.2, ADR-SYS-004 |

Step-by-step sequences for these pathways are owned by
`/docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` §6–§7;
component responsibilities by `/docs/domains/backend/ARCHITECTURE.md` §7 and
`/docs/domains/backend/TECHNICAL_DESIGN.md` §10. This document owns only where
the data lands and under which layer rules.

Transforms: directory normalization (canonical ticker, provider code, `asset_type`,
`exchange|null`, aliases); EOD conformance (bars + source/retrieved/trading dates, bands
null, `previousClose` labelled `[PO-DECIDED: D6 show labelled, bands unavailable]`);
evidence validation/classification (accepted / needs_attention / rejected; outcome
semantics in `/docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` §7). Outcomes are
terminal and one-shot. Approval transport `[PO-DECIDED: D3]` stateless HMAC and CSRF
`[PO-DECIDED: D4]` double-submit are runtime/backend mechanics
(`/docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` §5.3, §7), not data schema.

### 5.2 Lifecycle aggregate

`investment_stages` realizes the investment lifecycle — one aggregate per owner+symbol
lifecycle instance carrying current stage, stage history, Dual-Track assignment, and
references to Investment Core objects `[PO-DECIDED: D2, clarified 2026-12-28]`. M-002
creates the aggregate at the `insights` stage and links evidence to it; transitions ship
with later milestones. The stored `current_stage` and `track` are authoritative and
are never derived at read time from `refs`, evidence presence, history replay, or UI
state; only guarded transitions change them. Schema, glossary, and transition rules:
`/docs/domains/data/TECHNICAL_DESIGN.md` §4–§4.2. Thesis ≠ Position ≠ Case is preserved:
they are referenced Core objects, never fields that replace them
(`/docs/system/PRODUCT_SPECIFICATION.md` §4.6).

### 5.3 Live EODHD gate

The live EODHD gate is **CLOSED** (2026-12-28, PO-verified REST API-key call;
`[PO-DECIDED: D7]` index EOD included). Exact HOSE/HNX/UPCoM coverage, index codes,
asset-type values, and delisted-symbol behaviour remain to be recorded as Spec 1
fixtures/evidence; they are no longer a blocker. The API key is never stored in docs or
fixtures.

### 5.4 M-002 coverage checklist

Authoritative M-002 data coverage, each item realized in
`/docs/domains/data/TECHNICAL_DESIGN.md` at the section named:

- Directory: `symbols` silver registry, delisted marked never deleted, `exchange`
  nullable never invented (§3.1); operator sync + `directory_sync` run record (§3.2).
- EOD: `eod_bars` cache-first silver, unique `(ticker, date)`, 400-day prune, bands
  null, labelled `previousClose` D6, index EOD D7 (§3.2); `provider_quota` ledger (§3.2).
- Evidence: accepted-only `evidence` with stable `_id`, owner partition, provenance,
  positive-only confidence, 5 MB cap and drafted required fields D5, idempotency key
  (§3.3); non-accepted discarded with metadata-only audit D1 (§3.5).
- Lifecycle: `investment_stages` created at `insights`, current-focus pointer,
  append-only history, optimistic concurrency (§4).
- Gates: edge/policy/schema/provenance quality gates, allowlist seed D9, approval
  before validation (§6); observability (§6.1).
- Integrity: index-enforced uniqueness, persist-time provenance invariant, null-never-
  invented fields (§9); retention/backup/licensing policy in
  `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §3, §6, §7.

## 6. Bronze reconciliation: only-accepted vs raw landing

`[PO-DECIDED: D1 discard + metadata audit]`

The ELT proposal's bronze appends everything (research §4.1, §6.2, §10.2: raw file to
GridFS first, failures marked `FAILED`, bad rows to a dead-letter queue, partial
success, replay). M-002 requirements forbid persisting non-accepted user submissions
as evidence and mandate one-shot terminal outcomes (SR-4.4.4). Implementing bronze
literally in M-002 would retain unapproved-source, corrupt, or oversized payloads,
contradict SR-4.4.4, and create PII/licence retention and deletion obligations.
GridFS raw-everything is therefore **rejected for M-002 user submissions** and deferred
as a target mechanism, not silently dropped:

- **A. Discard + metadata audit `[PO-DECIDED: D1]`:** non-accepted user payloads are
  never persisted. Provider data is the only M-002 bronze-adjacent retention, and it
  is silver-adjacent only: conformed `symbols`/`eod_bars` plus `directory_sync` and
  quota facts — no separate raw provider-payload collection exists in M-002, and a
  failed provider response leaves only sync-run metadata, never evidence. The
  metadata audit is operational logging, not evidence, and is never listable or
  presented as an evidence row. Honors the SRS literally; smallest security
  surface. Bronze for user files arrives later only with a retention/deletion
  design.
- **B. Bronze quarantine (30-day TTL):** rejected by D1 for M-002.
- **C. Accepted-raw + normalized:** not chosen in M-002 (D1 = A); deferred — M-002 keeps
  `sha256` + normalized payload so C can be added compatibly for M-003 re-parse.

Consequences recorded so the target stays reachable: no GridFS collections, no
`raw_file_metadata`, no DLQ, and no replay of user submissions exist in M-002
(`/docs/domains/data/TECHNICAL_DESIGN.md` §3.8, §5.1); research retention figures for
bronze (90 days) and gold snapshots (365 days) are `[Target]`, adopted only with those
layers (`/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §3). Decided 2026-12-28. The
medallion target (§4) is unchanged; only its M-002 instantiation is scoped.
Audit-metadata retention period is still to be set in Spec 1
(`/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §5).

## 7. Provenance, lineage, and confidence (architecture level)

Every silver record carries: `source`, `source_posture`, `received_at`/`retrieved_at`,
`observed_at`/`trading_date` (nullable, never invented), `confidence` (positive-only in
Phase 1), `schema_version`, and owner scope where user-owned. Lineage in M-002 is
provenance fields + `file_meta.sha256` + the metadata audit record; a first-class lineage
entity (silver→bronze foreign key, transform version) is `[Target]` when bronze user-file
landing is designed. Display uses vi-VN formatting with explicit unavailable cues
(SR-4.4.3); no Active/Accepted labels in the UI (DDR-004) — outcome language lives in
banners, provenance in rows. Field-level realization:
`/docs/domains/data/TECHNICAL_DESIGN.md` §3, §6; policy:
`/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §5.

## 8. Evolution path

| Stage | Pipeline growth |
|-------|-----------------|
| M-002 (now) | §5: directory + EOD + one-shot evidence; quota ledger; provenance; metadata audit |
| M-003 | Evidence → curated Insights (SR-9.1.1), AI attribution (SR-9.1.2); stable `_id` consumed, no schema break; possible accepted-raw (option C, §6) |
| M-000-A | Owner re-key visitor→subject; authenticated isolation (SNR-3.2.1) |
| M-014 | Fundamentals/company 360° (SR-4.1.2): silver `fundamental_analysis`, gold scoring begins; reuse adapter/quota/provenance |
| Phase 2–3 | Monitoring drift inputs, industry 360°, macro drivers; scheduled refresh only via a new pitch (M-002 no-cron stands until then) |
| Future | PDF/document pathway + embeddings (subject to gold exclusion), full HNX/UPCoM coverage, commercial licensing, S3/MinIO bronze above 50 GB/month, agent-triggered ELT, streaming/feature store |

Milestone meanings: `/docs/system/PRODUCT_SPECIFICATION.md` §5.3. This table stages
data growth only; it does not re-scope any milestone.

## 9. Traceability

| Requirement / decision | Realized in |
|------------------------|-------------|
| SR-4.1.1 (EOD) | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §5.1; `/docs/domains/data/TECHNICAL_DESIGN.md` §3.2 |
| SR-4.2.1 (directory) | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §5.1; `/docs/domains/data/TECHNICAL_DESIGN.md` §3.1 |
| SR-4.4.1 (source policy) | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §3 rule 3; `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §4 |
| SR-4.4.2 (provenance) | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §7; `/docs/domains/data/TECHNICAL_DESIGN.md` §3.3 |
| SR-4.4.3 (display) | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §7 |
| SR-4.4.4 (outcomes / only-accepted) | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §3 rule 5, §6 |
| SR-9.1.3 (evidence record) | `/docs/domains/data/TECHNICAL_DESIGN.md` §3.3 |
| SNR-3.2.2 (owner partition) | `/docs/domains/data/TECHNICAL_DESIGN.md` §3.3, §5 |
| SNR-3.3.1 / SNR-4.1.1 (validation gates) | `/docs/domains/data/TECHNICAL_DESIGN.md` §6 |
| ADR-SYS-004 | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §3 (governing) |
| PO D1 (discard + audit) | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §6 |
| PO D2 (`investment_stages` lifecycle) | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §5.2; `/docs/domains/data/TECHNICAL_DESIGN.md` §4 |
| PO D3/D4 (HMAC approval, CSRF) | Runtime/backend mechanics: `/docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` §5.3, §7 |
| PO D5 (5 MB cap, drafted fields) | `/docs/domains/data/TECHNICAL_DESIGN.md` §3.3, §6 |
| PO D6 (`previousClose` labelled) | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §5.1 |
| PO D7 (index EOD; gate closed) | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §5.3 |
| PO D8 (M-002 targeted/scoped docs) | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §1, §2.2 |
| PO D9 (allowlist seed) | `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §4; `/docs/domains/data/TECHNICAL_DESIGN.md` §6 |
| Pitch slices M-002-A1/A2/B1/B2 | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §5.1 |

Requirement text: `/docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md` §5 (SR-4, SR-9),
§6 (SNR-3, SNR-4).

### 9.1 ELT research extraction trace

Source: `/docs/research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md`
(non-authoritative, §1.3). "Adopted" means restated here as reconciled; the research
document itself is unchanged and remains citable only as input.

| Research section | Extracted to | Disposition / reconciliation |
|------------------|--------------|------------------------------|
| §4 principles (ELT, one store, reactive, live path) | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §4.1 | Adopted `[Target]`; replay, cron, and provider examples reconciled to D1, M-002 no-cron, §3 rule 7 |
| §5 boundary, pathways, trust | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §4.2 | Adopted; source-admission gate added before validation (SR-4.4.1); 50 MB figure replaced by D5 5 MB |
| §6 medallion layers | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §4.2, §4.4 | Adopted; gold analyses/ideas/vectors excluded per ADR-SYS-004 (§3 rule 2) |
| §7 runtime flows | Not extracted | Sequences owned by `/docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` §6–§9; async worker/202-queue flow rejected for M-002 one-shot outcomes |
| §8 storage, schema, index, retention | `/docs/domains/data/TECHNICAL_DESIGN.md` §3.6–§3.8, §8 | Adopted as reconciled there; `market_data` realized as `eod_bars`; `raw_file_metadata` deferred (D1) |
| §9 repository/agent/vector | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §4.3 | Adopted; agent write-back to gold/Core rejected (§3 rule 2, §4.3) |
| §10 idempotency, DLQ, observability | `/docs/domains/data/TECHNICAL_DESIGN.md` §5.1, §6–§6.1 | Idempotency/gates adopted; DLQ/partial-success/replay rejected for M-002 (§6) |
| §11 option analysis | §4.1–§4.2 (rationale only) | Lakehouse deferred, ad-hoc polling rejected — recorded as rationale, not decision |
| §13 ADR-DATA-001..003 | `/docs/domains/data/ARCHITECTURE_DESIGN.md` §4, §6 | Remain Proposed; ADR-SYS-004 + D1–D9 bind instead; promotion/retirement still open |

Open items (not M-002 blockers): record EODHD coverage/index-code/type/delisted evidence
in Pitch A Spec 1 (gate itself closed, §5.3); exact D9 allowlist hostnames;
manual/file declared-source posture assignment (Pitch B Spec 1; a typed allowlisted
name never confers `predefined` posture); audit-metadata retention period (D1);
licensing-for-persistence ADR (blocks multi-user, not M-002); ADR-DATA-001..003
promotion/retirement.

## 10. Revision History

| Version | Date | Author | Notes |
|---------|------|--------|-------|
| 1.0 | 2026-12-28 | Muse (researcher/assistant), PO decisions D1–D9 applied | Created per D8 M-002 targeted/scoped promotion: medallion target + M-002 initial pipeline. Supersedes the non-authoritative research draft of the same date. |
| 1.1 | 2026-12-29 | Muse (researcher/assistant) | Refinement steps 3–4: generic project scope/purpose target-labelled (§2.1), M-002 authoritative coverage (§2.2, §5.4), ELT research extraction reconciled to ADR-SYS-004/D1–D9 (§4, §6, §9.1), domain-model→data-model diagram (§4.4), absolute-path section references throughout. Section numbering preserved.
Consistency pass same date: stored stage/track authoritative (§5.2), provider
bronze silver-adjacent only and audit-not-evidence (§4.2, §6), W2g KPI not gold
(§4.2), `INDX` unqualified (§5.1). |
