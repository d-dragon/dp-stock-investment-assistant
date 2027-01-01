# Data Domain — Technical Design

## 1. Document Control

| Field | Value |
|-------|-------|
| Project | DP Stock Investment Assistant |
| Document Type | Domain Technical Design |
| Domain | Data |
| Standards Stance | Aligned design practice — ISO/IEC/IEEE 42010 viewpoints, arc42 §5 L2, C4 Level 3 |
| Technology Stack | MongoDB 5.0+, Redis 6.2+ |
| Date | 2026-12-29 |
| Status | v1.3 — M-002 persistence realization (accepted upload files land in bronze GridFS `fs.files`/`fs.chunks` + `raw_file_metadata`, silver `evidence` extracted from bronze, EODHD data conformed directly to provider silver, non-accepted payloads discarded with lightweight outcome metadata only; [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)). Target/future items are labelled and create no delivery obligation. |
| Audience | Engineering, architecture, and technical documentation maintainers |
| Baseline | `features/m002-data-hub-ingestion @ c916b2b` |
| Reference format | Repository-relative Markdown links with section anchors (e.g., [ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#4-medallion-architecture-target-and-m-002-slice)) |

### 1.1 Viewpoint and concerns (ISO/IEC/IEEE 42010)

| Aspect | Declaration |
|--------|-------------|
| Viewpoint | arc42 §5 (building blocks, domain level) + §8 (cross-cutting: provenance, validation); C4 Level 3 (components) with entity/data-model views. Per [Documentation Methodology](../../system/DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md#21-standards-stance--arc42--c4-mapping) (§2.1, §4–§5). |
| Stakeholders | Backend engineers (repositories, services), frontend engineers (provenance display), M-003/M-014 implementers (schema stability), Product Owner (scope) |
| Concerns addressed | Domain-to-data mapping, collection/schema/index design, schema validation, repository data-access realization, idempotency/dedup, caching and TTL, quality gates and observability, retention realization, migration and schema evolution, integrity constraints |
| Owns | Field-level data model, domain-to-data mapping table, indexes, validation realization, data-access patterns |
| Must not own | Layer boundaries and evolution staging ([ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md)), retention/licensing/lineage policy ([POLICY_AND_CONSTRAINTS.md](./POLICY_AND_CONSTRAINTS.md)), runtime sequences ([RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md)), backend layering and service rules ([backend/ARCHITECTURE.md](../backend/ARCHITECTURE.md), [backend/TECHNICAL_DESIGN.md](../backend/TECHNICAL_DESIGN.md)), API schema shape ([docs/openapi.yaml](../../openapi.yaml)), requirements ([SYSTEM_REQUIREMENTS_SPECIFICATION.md](../../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md)) |

Status labels: `[Current]` · `[M-002]` · `[Target: M-nnn]` · `[Future]`. Governing
decision: [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)
(Accepted, amended 2026-12-18, 2026-12-19, 2026-12-29). The
[ELT research proposal](../../research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md)
is non-authoritative input; reconciliation trace lives in
[ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#91-elt-research-extraction-trace).

## 2. Domain Scope and Boundaries

The data domain realizes allocated system requirements for persistence: schema, indexing,
caching, provenance storage, and migration. Conceptual platform scope and layer
allocation (bronze/silver/gold/live cache, mutation ownership) are owned by
[ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md); this document realizes the M-002
bronze (accepted files) + silver slice authoritatively (§3–§4) and records the reconciled
ELT technical target around it.

Allocated requirements realized here: `SR-4.1.1` (EOD), `SR-4.2.1` (directory),
`SR-4.4.1`–`SR-4.4.4` (source policy, provenance, display data, only-accepted), `SR-9.1.3`
(evidence record), `SNR-3.2.2` (owner partition), `SNR-3.3.1` / `SNR-4.1.1` (validation).
Requirement text: [SYSTEM_REQUIREMENTS_SPECIFICATION.md](../../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md)
§5–§6. Full traceability: §10 below.

### 2.1 Domain model → data model mapping

Conceptual architecture mapping: [ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#44-conceptual-domain-to-data-boundary-map).
Domain concepts: [PRODUCT_SPECIFICATION.md](../../system/PRODUCT_SPECIFICATION.md)
§4.2–§4.6. Referenced Core objects are pointed at, never replaced
([PRODUCT_SPECIFICATION.md](../../system/PRODUCT_SPECIFICATION.md#46-decision-gate-and-object-ontology-normative)).

| Domain concept | Data record | Layer / status | Key / join | Realized in |
|----------------|-------------|----------------|------------|-------------|
| Instrument / Symbol | `symbols` | Silver `[M-002]` | Unique `ticker`; `provider_code` | §3.1 |
| Market data (EOD bars) | `eod_bars` | Silver `[M-002]` | Unique `(ticker, date)` → `symbols.ticker` | §3.2 |
| Provider quota / sync facts | `provider_quota`, `directory_sync` | Silver-adjacent `[M-002]` | `(provider, day_utc)`; run record | §3.2 |
| Evidence (accepted) | `evidence` | Silver, accepted-only `[M-002]` — file evidence extracted/conformed from bronze; manual/link conformed directly | Stable `_id`; `(owner_id, symbol, received_at)`; `investment_stage_id`; `bronze_raw_file_id` FK (file mode) | §3.3 |
| Evidence (non-accepted) | Lightweight ingestion metadata (outcome + reason only, no payload) | Operational metadata, not evidence, not a heavy audit `[M-002]` | `payload_sha256` | §3.5 |
| Provenance | Embedded fields (`source`, `source_posture`, `received_at`/`retrieved_at`, `observed_at`, `confidence`, `schema_version`) | On every silver record `[M-002]` | Persist-time invariant | §3.3, §6, §9 |
| Investment lifecycle instance | `investment_stages` aggregate + embedded append-only `history` | Silver `[M-002]` | Unique partial `(owner_id, symbol)` where active | §4 |
| Case / Thesis / Decision / Position | Referenced only via `investment_stages.refs.*` | Core-owned `[Target]` | `case_id`/`thesis_id`/`decision_id`/`position_id` | §4–§4.2 |
| Insight (curated) | Consumes `evidence._id`; own record M-003 | `[Target: M-003]` | Evidence `_id`, no schema break | [ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#8-evolution-path) |
| Fundamentals / technical indicators | `fundamental_analysis`, `technical_indicators` | Silver `[Target: M-014+]` | `(symbol, fiscal_year, fiscal_quarter)`; `(symbol, as_of)` | §3.7 |
| Market snapshot / derived KPI / scoring | `market_snapshots`, derived KPI | Gold `[Target]` | `(as_of)` descending | §3.7, §6 |
| Raw user file (accepted only) | GridFS `fs.files`/`fs.chunks` + `raw_file_metadata` | Bronze `[M-002]` — never evidence display | `raw_file_metadata._id` ← `evidence.bronze_raw_file_id`; `file_id` → `fs.files`; `(owner_id, checksum_sha256)` indexed | §3.8 |
| Session analysis / idea / vector memory | Agent-domain records; **not** gold marts, never Core objects | `[Future]`, gold-excluded | — | [ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#3-governing-rules-adr-sys-004--srs) |
| Live quote / tool result | Redis cache entries, labelled stale | Live path `[Current]` | `mkt:quote:<symbol>`-style keys | §7 |

## 3. MongoDB Schema and Collection Design `[M-002]`

M-002 collections are silver (conformed) plus bronze for accepted user files
(GridFS `fs.files`/`fs.chunks` + `raw_file_metadata`, §3.8) unless noted. Every
record carries `schema_version` so later milestones evolve without schema break.

### 3.1 `symbols` — silver directory (`SR-4.2.1`)

```text
_id, ticker (canonical, e.g. VCB / VNINDEX), provider_code (e.g. VCB.VN / VNI.VN),
name_vi, name_en?, asset_type: equity|etf|index, exchange|null,
status: active|delisted, source: "EODHD", synced_at, aliases[]
```

- Populated by operator-triggered sync calling EODHD `exchange-symbol-list/VN` (+`INDX`
  for indices, 1–2 API calls); interactive search reads locally with zero external quota.
- Unique index on `ticker`; secondary indexes on `name_vi`, `aliases` (typeahead).
- Delisted symbols are marked `status: delisted`, never hard-deleted — historical
  evidence and lifecycle aggregates keep resolving.
- `exchange` is nullable and never invented when the provider does not supply it
  (no-fabrication rule, [ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#3-governing-rules-adr-sys-004--srs)).

### 3.2 `eod_bars`, `provider_quota`, `directory_sync` (`SR-4.1.1`)

- **`eod_bars`** (provider silver cache): `{ticker, date, o, h, l, c, volume, source,
  retrieved_at}`; unique `(ticker, date)`; fresh until the next Vietnam trading day
  15:30 ICT + jitter; bars older than 400 days are pruned. Price bands
  (`reference`/`ceiling`/`floor`) are stored `null` in M-002; `previousClose` is derived
  and labelled separately while bands remain explicitly unavailable. Index EOD is in
  scope; the live EODHD gate is closed (PO-verified 2026-12-28), with exact
  HOSE/HNX/UPCoM coverage and index codes recorded as Pitch A Spec 1 evidence. EOD reads
  **fail closed**: only bars inside the freshness window are served; quota/provider
  failure past freshness returns an unavailable outcome, never past-freshness bars
  presented as current. Directory freshness uses the inverse rule: search/resolve carry
  `as_of` (last successful `directory_sync`) and a stale flag, serving a stale directory
  labelled.
- **`provider_quota`**: `{provider, day_utc, calls, budget}` — quota ledger checked and
  incremented before provider calls (default 18/20 budget, reserve 2); directory sync and
  on-demand EOD both debit it.
- **`directory_sync`**: run record `{started_at, finished_at, counts, provider,
  quota_remaining?}` — the silver-adjacent retention of provider-sync facts; EODHD
  directory/EOD is provider silver with no raw provider-payload bronze in M-002
  ([ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#6-bronze-reconciliation-only-accepted-vs-raw-landing)).

### 3.3 `evidence` — silver, accepted-only (`SR-9.1.3`, `SR-4.4.4`)

Only accepted submissions persist/expose as evidence. An accepted **file** first lands in
bronze GridFS + `raw_file_metadata` (§3.8) and this silver record is extracted/conformed
from that bronze record; manual structured entries conform directly to silver and link
references are stored with no fetching, so neither requires a bronze record. Non-accepted
payloads are discarded; outcome + reason only are kept in lightweight ingestion metadata
(§3.5, [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)).
Bronze raw bytes are never displayed as evidence — this silver record is the exposed
evidence.

```text
_id (stable, M-003-safe), owner_id, symbol, mode: manual|file|link,
declared_source, source_posture: predefined|user_approved, source_host?,
received_at (mandatory), observed_at|null, confidence: "positive",
investment_stage_id, payload_preview {bounded}, payload (extracted/conformed, size-capped),
bronze_raw_file_id? (FK -> raw_file_metadata._id; required iff mode=file, else null),
extraction_transform_version? (required iff mode=file),
file_meta? {filename, format, bytes, sha256},
link? {url, title, publisher?, published_at?},
schema_version: 1, created_via: "m002-b", idempotency_key?
```

- Indexes: `(owner_id, symbol, received_at desc)` for the evidence desk; sparse unique
  `(owner_id, idempotency_key)` so a retried submission cannot duplicate evidence (or
  duplicate its bronze landing); sparse `(bronze_raw_file_id)` for lineage lookup.
- Lineage FK: `bronze_raw_file_id` → `raw_file_metadata._id` → `file_id` → `fs.files`
  (§3.8). Required iff `mode: file`; `null` for manual/link. A file-mode silver record
  without a resolvable bronze record is an integrity defect (§9), never a displayable
  evidence row. `extraction_transform_version` names the versioned transform that
  produced `payload`/`payload_preview` from bronze, enabling later re-extraction from
  retained bronze and stale-transform detection.
- Acceptance precedes landing: the machine-readable gate (§6 — MIME/magic, parse,
  schema/header, symbol match) runs before acceptance, so bronze only ever holds
  processable accepted files; the accepted outcome is returned only once bronze and silver
  are both persisted (a persistence failure cleans up any orphan bronze and is a
  defect/unavailable outcome, never a half-accepted evidence row).
- Owner partition (`SNR-3.2.2`): every query is owner-scoped; `owner_id` is part of the
  record, never inferred from session state at read time.
- `investment_stage_id` joins provenance to the lifecycle instance that gathered the
  evidence (§4), in addition to `(owner_id, symbol)`.
- Required fields: manual = `title` + ≥1 metric/note; link = `url` + `title` +
  `declared_source`; observed/published dates optional-null, never invented.
- File cap 5 MB; accepted formats `.json`/`.csv`/`.xlsx`.
- `confidence` is positive-only in Phase 1 (`ADR-SYS-004`): it certifies valid ingress,
  never financial accuracy.

### 3.4 Entity relationships `[M-002]`

Scope: M-002 bronze and silver MongoDB entities and their foreign-key joins (referenced
Investment Core objects — Case, Thesis, Decision, Position — are omitted here and mapped
in §2.1). `fs_chunks` stands for GridFS `fs.chunks` (255 KB chunks keyed by `files_id`);
manual/link evidence has no bronze row.

```mermaid
erDiagram
    symbols ||--o{ eod_bars : "ticker"
    symbols ||--o{ investment_stages : "symbol"
    investment_stages ||--o{ evidence : "investment_stage_id"
    symbols ||--o{ evidence : "symbol"
    raw_file_metadata ||--|| fs_files : "file_id"
    fs_files ||--o{ fs_chunks : "files_id"
    raw_file_metadata |o--o| evidence : "bronze_raw_file_id (file mode)"
    symbols ||--o{ raw_file_metadata : "symbol"
```

### 3.5 Lightweight ingestion metadata `[M-002]`

Lightweight outcome metadata per terminal submission outcome (`accepted`,
`needs_attention`, `rejected` — including source-rejected; `awaiting_approval` is not
terminal and persists nothing):
`{owner_id, mode, declared_source, outcome, reason_codes, payload_sha256, at,
evidence_id?, bronze_raw_file_id?}` — no payload, ever. For a non-accepted submission this
is the **only** trace: outcome + reason, with the payload discarded (never landed in
bronze, never `FAILED`-marked, never dead-lettered). For an accepted file it points at the
silver evidence and its bronze record; the bronze/silver records themselves carry the
substantive provenance (§3.3, §3.8).

This is deliberately **not a heavy data audit** in the short term: no payload or
`error_log` retention, no status queue, no DLQ, no audit-trail obligation. It is
operational outcome metadata, not evidence — never listable, never an evidence row — and
Pitch B Spec 1 states it as such to remain compatible with `SR-4.4.4`. Retention policy:
[POLICY_AND_CONSTRAINTS.md](./POLICY_AND_CONSTRAINTS.md#5-data-lineage-and-lightweight-ingestion-metadata)
(must cover the 24 h idempotency replay window where replay is served from this metadata).

### 3.6 Schema validation strategy (reconciled ELT extraction)

Reconciled from [ELT research proposal](../../research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md)
§8.2 to the decided M-002 model; research schemas are **not** copied raw.

- **Two enforcement points** (`SNR-3.3.1`, `SNR-4.1.1`): ingress validators at the API
  boundary (mode validators; for files the machine-readable gate — MIME/magic sniff,
  successful parse, schema/header, symbol match, numeric sanity — §6) and persistence
  `$jsonSchema` validators on each bronze-metadata/silver collection, registered centrally
  (`src/data/schema/`) so schema, index, and `schema_version` evolve together through
  migration tooling (§8).
- **Silver market schema:** the research `market_data` OHLCV schema (`symbol`,
  `timestamp`, `open/high/low/close` double, `volume` long, `adj_close`) is realized in
  M-002 as `eod_bars` (§3.2: `ticker`, `date`, `o/h/l/c`, `volume`, plus mandatory
  `source`/`retrieved_at` provenance). Chart-engine typing is a presentation contract
  served from these fields, not a separate stored shape. `adj_close` is not stored in
  M-002; adding it is a `schema_version` evolution (§8).
- **Bronze metadata schema:** the research `raw_file_metadata` `$jsonSchema` (`file_id`,
  `file_name`, `checksum_sha256` pattern, `schema_version`) is adopted as reconciled for
  **accepted files only** (§3.8): owner/symbol/source-posture/`received_at` provenance
  fields are added, while the research `ingestion_status` `PENDING`/`PROCESSING`/`PROCESSED`/`FAILED`
  queue and `error_log` are **not** adopted — landing happens after acceptance within the
  one-shot submission, so there is no worker queue to poll, no `FAILED` bronze, and no
  heavy-audit burden (`ADR-SYS-004`). Lightweight ingestion metadata (§3.5) is a separate
  outcome record with no payload.
- **Validation failure semantics:** a persistence-validator failure is a defect, not a
  user outcome — ingress gates (§6) must classify submissions before persist, so an
  accepted record failing `$jsonSchema` indicates a gate bug and surfaces in observability
  (§6.1), never stored partially or downgraded silently.
- **Evolution:** validators accept the current and previous `schema_version` during
  rollout (§8); tightening a validator is a rehearsed migration.

### 3.7 Indexing strategy (reconciled ELT extraction)

Reconciled from [ELT research proposal](../../research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md)
§8.3 to decided collection/field names. Index coverage requirement: `SNR-4.1.2` (P1).
Uniqueness is index-enforced (§9), never application-check-only.

| Layer | Collection | Index | Type | Query pattern / status |
|-------|------------|-------|------|------------------------|
| Silver | `symbols` | `{ticker: 1}` | Unique | Symbol resolution `[M-002]` (§3.1) |
| Silver | `symbols` | `{name_vi: 1}`, `{aliases: 1}` | Secondary | Typeahead `[M-002]`; text index `[Target]` if fuzzy search needed |
| Silver | `eod_bars` | `{ticker: 1, date: -1}` | Compound unique | OHLCV range for charts `[M-002]` |
| Silver | `evidence` | `{owner_id: 1, symbol: 1, received_at: -1}` | Compound | Evidence desk `[M-002]` (§3.3) |
| Silver | `evidence` | `{owner_id: 1, idempotency_key: 1}` | Sparse unique | Dedup (§5.1) `[M-002]` |
| Silver | `evidence` | `{bronze_raw_file_id: 1}` | Sparse | Silver→bronze lineage lookup `[M-002]` (§3.3) |
| Silver | `investment_stages` | `{owner_id: 1, symbol: 1}` partial `status=active`; `{owner_id: 1, current_stage: 1}`; `{owner_id: 1, is_current_focus: 1}` | Partial unique + secondary | Lifecycle lookup/focus `[M-002]` (§4) |
| Silver | `fundamental_analysis` | `{symbol: 1, fiscal_year: -1, fiscal_quarter: -1}` | Compound unique | Quarterly statements `[Target: M-014]` |
| Silver | `technical_indicators` | `{symbol: 1, as_of: -1}` | Compound | Latest indicator `[Target: M-014+]` |
| Gold | `market_snapshots` | `{as_of: -1}` | Descending | Latest dashboard `[Target]` |
| Bronze | `raw_file_metadata` | `{file_id: 1}` unique; `{owner_id: 1, checksum_sha256: 1}`; `{owner_id: 1, symbol: 1, received_at: -1}` | Unique + compound | GridFS join; owner-scoped checksum lookup (§5.1); lineage by owner/symbol `[M-002]` (§3.8). No `ingestion_status` polling index |
| Agent | `memory_vectors` | `{symbol: 1, category: 1}` + vector index | Vector search | Semantic/RAG `[Future]`, gold-excluded (§2.1) |

Standard collections with compound indexes, not native time-series collections
([ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#41-principles-reconciled)).

### 3.8 Accepted-file bronze: GridFS + `raw_file_metadata` `[M-002]`

Per [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)
and `SR-4.4.4`: a user file that passes source-policy admission and the machine-readable
validation gate (§6) and is **accepted** lands exact-fidelity in bronze — binary in GridFS
`fs.files`/`fs.chunks` (255 KB chunks), catalogued by `raw_file_metadata`. Non-accepted
files never land here. Silver `evidence` is then extracted/conformed from this bronze
record (§3.3); bronze itself is a processing/lineage record and is **never displayed as
evidence** (no list/row/preview/download surface in M-002).

```text
raw_file_metadata {
  _id, file_id (-> fs.files._id), owner_id, symbol,
  file_name, file_type: json|csv|xlsx, file_size_bytes,
  checksum_sha256 (^[a-fA-F0-9]{64}$), declared_source,
  source_posture: predefined|user_approved, received_at,
  schema_version: 1
}   // accepted files only; no ingestion_status queue, no error_log
```

- Indexes: unique `{file_id: 1}`; `{owner_id: 1, checksum_sha256: 1}` (owner-scoped lookup
  — checksum identity never dedups across owners or suppresses a deliberate re-submission,
  §5.1); `{owner_id: 1, symbol: 1, received_at: -1}` (§3.7). `$jsonSchema` validation per
  §3.6. `fs.files`/`fs.chunks` use GridFS's own indexes; all access is owner-scoped
  through repositories (§5) — there is no unscoped bronze read path.
- Lifecycle: created only on acceptance, immutable thereafter (append-only raw landing; a
  corrected file is a new submission with its own bronze + silver). Retained for the life
  of the linked silver evidence; deleting the evidence cascades to the GridFS file and
  this record ([POLICY_AND_CONSTRAINTS.md](./POLICY_AND_CONSTRAINTS.md#3-retention-and-expiration-rules)).
  The research 90-day bronze figure is not an auto-prune under live evidence (§8).
- Manual structured entries and link references create **no** bronze record: manual data
  is already structured and conforms directly to silver; a link is never fetched, so there
  is nothing to land. Their `bronze_raw_file_id` is `null` (§3.3). Provider directory/EOD
  facts are provider silver (§3.1–§3.2), not GridFS.
- Trade-off: GridFS avoids a separate MinIO/S3 cluster and keeps one backup boundary, at
  the cost of MongoDB buffer-pool and I/O contention between ingestion and low-latency
  queries; migration to S3/MinIO is triggered above 50 GB/month batch volume `[Future]`.
  The 5 MB cap bounds M-002 file size; the research `<50 MB` figure is not adopted.

## 4. `investment_stages` — Lifecycle Realization `[M-002]`

This collection *realizes the investment lifecycle* (Product Owner decision, 2026-12-28).
One aggregate per owner+symbol lifecycle instance:

```text
investment_stages {
  _id, owner_id, symbol,
  current_stage: insights|thesis|decision|portfolio|monitoring|journal,
  track: A|B,                       // A Research Sandbox, B Execution Portfolio
  status: active|closed, cycle: 1,  // re-entry after close starts a new cycle/instance
  is_current_focus: bool,           // Z2/Z3 restore hint; at most one per owner
  stage_entered_at, created_at, updated_at, schema_version: 1,
  version,                          // optimistic concurrency
  refs: { case_id?|null, thesis_id?|null, decision_id?|null, position_id?|null },
  history: [ { from|null, to, event, at, actor: user|system, reason?, refs? } ]
}                                   // history append-only
```

- Unique partial index `(owner_id, symbol)` where `status = active`; indexes
  `(owner_id, current_stage)`, `(owner_id, is_current_focus)`.
- Stored `current_stage` and `track` are authoritative: readers never derive stage or
  track from `refs`, evidence presence, history replay, the URL, or UI state. History
  explains how the stored values were reached; only guarded transitions (§4.2) change
  them.
- History is embedded in M-002 (bounded, few transitions). If Journal/Monitoring event
  volume grows, transitions split to an append-only `investment_stage_transitions`
  collection keyed by `investment_stage_id` without changing the aggregate contract
  `[Target]`.

### 4.1 Glossary (normative for Spec 1)

- **Stage** — a lifecycle stage (Insights → Thesis → Decision → Portfolio → Monitoring →
  Journal).
- **Investment stage / `investment_stages` aggregate** — the persisted realization of one
  owner+symbol's progress through those stages (current stage + history + track +
  Core-object refs).
- **Stage transition** — one guarded history event.
- **Current focus** — which aggregate Z2/Z3 restores on load (a pointer, not a stage).

Thesis ≠ Position ≠ Case is preserved: they are referenced Core objects (`refs.*`), never
fields that replace them. Living Thesis remains a capability, not a stage value.
Investment Case remains an optional binder (`refs.case_id`, any time, never required).

### 4.2 Transition rules

Service-enforced, explicit user command; AI drafts, user promotes. Runtime state view is
owned by [RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md#8-investment-lifecycle-runtime);
the data contract is the guarded history append above.

| From → To | Event / guard | Track | Milestone |
|-----------|---------------|-------|-----------|
| ∅ → insights | Attach resolved symbol; create aggregate + focus | A | M-002 |
| insights → thesis | User promotes curated Insight to Working Thesis | A | M-003/M-005 |
| thesis → decision | User opens Decision gate (pre-mortem checklist) | A | M-006 |
| decision → portfolio | Gate **Pass**: create Position + Decision record, attach Thesis as "why we hold" | A→B | M-006/M-007 |
| decision → thesis | Gate **Fail** (outcome; Revise is the action): keep Decision record, no Position, Portfolio risk untouched; no Fail button | A | M-006 |
| portfolio → monitoring | Position held; drift/signals watch begins | B | M-007/M-010 |
| monitoring → journal | Close/review; Journal user-owned, AI-assisted tagged | B (A if never passed) | M-012 |
| any → closed | User abandons/closes; history retained, new cycle on re-attach | — | Future |

M-002 scope is deliberately narrow: create/get the aggregate at `insights`, set current
focus, append the creation history event, link evidence. No transition endpoint is
exposed in M-002; `InvestmentStageService.transition()` exists as the guarded internal
seam later milestones extend. Dual-Track invariant: Track A writes never mutate Track B
risk; only the Decision-gate Pass transition flips `track: A→B` and creates a Position.
Gate atomicity ([ADR-SYS-002](../../architecture/DECISIONS/ADR-SYS-002-DECISION-GATE.md),
MongoDB transactions) remains open and must be decided before M-006, not pre-built in
M-002.

## 5. Repository Pattern and Data Access Layer

- All data access goes through repositories under `src/data/repositories/`; services
  depend on repository protocols, routes never touch the database (layering owned by
  [backend/ARCHITECTURE.md](../backend/ARCHITECTURE.md#4-c4-level-3--conceptual-building-blocks-and-dependency-rules),
  [backend/TECHNICAL_DESIGN.md](../backend/TECHNICAL_DESIGN.md#6-repository-layer)).
- Silver writes are upserts on natural keys (`symbols.ticker`, `eod_bars (ticker, date)`,
  sparse `(owner_id, idempotency_key)` for evidence) — ingestion is idempotent (§5.1).
- Mutation ownership per layer ([ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#42-layers-pathways-and-trust-boundaries)):
  ingestion adapters write accepted-file bronze (`fs.*`/`raw_file_metadata`) and provider
  records; ELT services extract/conform silver from bronze (and conform
  manual/link/provider data directly) via repositories; backend services write gold
  `[Target]`; the agent never writes data directly.
- Owner-scoped reads: evidence, bronze-metadata, and lifecycle queries always filter by
  `owner_id` (`SNR-3.2.2`); there is no unscoped evidence or bronze read path, and bronze
  is never served as evidence display.

### 5.1 Idempotency, deduplication, and replay (reconciled ELT extraction)

Reconciled from [ELT research proposal](../../research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md)
§10.1–§10.2 to [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)
and one-shot outcomes:

- **Provider/silver upsert idempotency `[M-002]`:** directory sync and EOD fetch upsert on
  natural keys (§3.7), so re-sync/re-fetch converges to the same silver state;
  `provider_quota` debiting is the only non-idempotent side effect and is ledgered before
  the provider call (§3.2).
- **Submission dedup `[M-002]`:** sparse unique `(owner_id, idempotency_key)` (§3.3) makes
  a retried accepted submission return the existing evidence (and its existing bronze
  record) instead of duplicating either. SHA-256 identity (`file_meta.sha256`,
  `raw_file_metadata.checksum_sha256`, lightweight-metadata `payload_sha256`) identifies
  payloads; it does **not** dedup across owners or suppress a deliberate re-submission
  without an idempotency key.
- **Bronze file identity `[M-002]`:** the research checksum-returns-existing-`file_id`
  rule is reconciled to owner scope and idempotency: an idempotent retry returns the
  existing evidence + `bronze_raw_file_id`; a new accepted submission of identical bytes
  without an idempotency key lands its own bronze record. Checksum lookup is
  `(owner_id, checksum_sha256)` (§3.7), never global.
- **Re-extraction / replay:** accepted-file bronze is retained (§3.8), so silver can be
  re-extracted from bronze with a newer `extraction_transform_version` without re-upload;
  the recorded transform version (§3.3) makes stale silver detectable. Re-extraction
  tooling/CLI is later work (M-003 onwards), not an M-002 user flow. Provider records are
  silver-adjacent with no raw payload to replay; non-accepted user payloads are discarded
  and unrecoverable by design
  ([POLICY_AND_CONSTRAINTS.md](./POLICY_AND_CONSTRAINTS.md#6-backup-and-recoverability)).
- **DLQ / partial success — rejected for M-002:** research `silver_transform_failures`
  dead-letter rows, `FAILED` bronze status, and valid-rows-upserted partial success
  contradict terminal one-shot outcomes and only-accepted persistence/exposure
  (`SR-4.4.4`); a non-accepted file is discarded whole, outcome + reason only (§3.5). A
  submission is accepted, needs_attention, or rejected as a whole; re-submission is a new
  submission ([POLICY_AND_CONSTRAINTS.md](./POLICY_AND_CONSTRAINTS.md#8-checkpoint-lifecycle-boundaries)).

## 6. Quality Gates (M-002 instantiation)

Per-tier gates reconciled from [ELT research proposal](../../research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md)
§10.3; the bronze row is `[M-002]` for accepted files, gold stays `[Target]`. For files,
acceptance requires machine-readability for later processing: every check below runs
**before** acceptance and therefore before bronze landing, so retained bronze is always
parseable, schema-conforming, and symbol-matched.

| Gate | Checks | Governing |
|------|--------|-----------|
| Edge | Size cap 5 MB, MIME/content-type + magic-byte sniff against declared format (`.json`/`.csv`/`.xlsx`), symbol resolvable, declared source present | `SNR-3.3.1` |
| Policy | Allowlist (seeded with EODHD, Vietstock, HOSE/HNX/SSC; exact hostnames verified in Pitch B Spec 1) or explicit user approval, **before** content validation. A typed declared-source name on manual/file submissions never by itself confers `predefined` posture; exact manual/file posture assignment is a Pitch B Spec 1 decision | `SR-4.4.1`, `ADR-SYS-004` |
| Schema / machine-readable | File payload parses successfully; schema/header validation (required fields/columns, types); **symbol match** — payload symbol, where present, equals the resolved symbol the evidence attaches to; numeric sanity on EOD/file rows (`High ≥ Low ≥ 0`, `Volume ≥ 0`, ISO dates); mode validators + persistence schema (`$jsonSchema`, §3.6). Any failure = non-accepted, payload discarded, outcome + reason only | `SNR-3.3.1`, `SNR-4.1.1`, `ADR-SYS-004` |
| Provenance | Source, posture, and `received_at` completeness checked before persist — an accepted record without them cannot exist | `SR-4.4.2`, `SR-9.1.3` |
| Bronze `[M-002, accepted files only]` | SHA-256 generated and recorded; GridFS `fs.files`/`fs.chunks` written + `raw_file_metadata` catalogued **after** acceptance; versioned extraction transform produces silver with `bronze_raw_file_id` FK + `extraction_transform_version` (§3.3, §3.8). No `PENDING`/`FAILED` status, no DLQ | `ADR-SYS-004` |
| Gold `[Target]` | Score ranges (e.g. `[0, 100]`), snapshot freshness bound; vector-dimension checks belong to the agent domain, gold-excluded | [ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#3-governing-rules-adr-sys-004--srs) |

Outcomes are terminal and one-shot (`accepted` / `needs_attention` / `rejected`); there
are no retry queues in M-002. Approval transport (stateless HMAC token) and CSRF
(double-submit) mechanics are runtime/backend concerns — see
[RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md#53-csrf-protection-m-002)
and [backend/TECHNICAL_DESIGN.md](../backend/TECHNICAL_DESIGN.md#102-identity-csrf-and-owner-scoping-b1).

### 6.1 Observability (reconciled ELT extraction)

Reconciled from [ELT research proposal](../../research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md)
§10.3; runtime health/failure behaviour is owned by
[RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md#10-health-observability-and-failure-runtime).

- **Ingestion outcomes are observable from data, not logs alone:** every terminal
  submission leaves lightweight ingestion metadata with outcome + `reason_codes` (§3.5) —
  deliberately not a heavy audit trail; accepted evidence carries full provenance (§3.3)
  and accepted files a bronze lineage record (§3.8). Outcome/reason-code rates are the
  M-002 data-quality signal; payloads of non-accepted submissions are never logged or
  landed.
- **Provider operations:** `directory_sync` run records (counts, quota remaining) and the
  `provider_quota` ledger (§3.2) make sync freshness and quota exhaustion inspectable; a
  stale directory degrades to a stale-labelled cue (`as_of`), while governed EOD fails
  closed to an unavailable cue — never fabricated or past-freshness values presented as
  current (§7).
- **Gate failures:** persistence-validator failures and provenance-invariant violations
  are defects (§3.6, §9) and must alert as such; they are never counted as user
  rejections.
- **Lineage observability `[M-002]`:** file-evidence lineage is inspectable from data —
  `evidence.bronze_raw_file_id` → `raw_file_metadata` → GridFS `file_id`, plus
  `extraction_transform_version` and checksums (§3.3, §3.8;
  [ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#7-provenance-lineage-and-confidence-conceptual));
  manual/link lineage is provenance fields + lightweight metadata (§3.5). Gold
  freshness/score-range monitoring arrives with gold `[Target]`.

## 7. Redis Caching Strategy and TTL Policy

- Redis is the live cache path
  ([ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#42-layers-pathways-and-trust-boundaries)):
  interactive quote/tool reads bypass ELT; cached values are labelled stale when served
  past freshness. Key families (`mkt:quote:*` TTL 30–60 s, `tool:cache:*` TTL 300 s) are
  `[Current]`-path conventions owned operationally by backend services; ingest locks
  (`lock:ingest:*`) are not used in M-002 because ingestion is one-shot and synchronous,
  with no worker queue to lock (§5.1).
- M-002 EOD reads are cache-first against silver `eod_bars` in MongoDB (durable), not
  Redis; Redis holds only ephemeral live-path entries `[Current]`.
- Cache entries never become evidence: only silver records with provenance are exposed as
  evidence (`SR-4.4.4`). Legacy unsourced rows are never surfaced as evidence.
- TTL values for live-path keys are an operations/backend setting; the data-domain rule is
  that expiry degrades to a labelled-stale cue on the legacy live path, while governed EOD
  (silver `eod_bars`, not Redis) fails closed past freshness (§3.2) — never to fabricated
  values.

## 8. Migration, Schema Evolution, and Retention Realization

- `schema_version` on every M-002 record; readers tolerate the previous version during
  rollout.
- Collection/index/validator changes go through `src/data/migration` tooling, rehearsed
  before production; never hand-edited in production (§3.6).
- Delisted symbols and closed lifecycle aggregates are retained (marked, not deleted) so
  provenance joins never dangle; deletion rules live in
  [POLICY_AND_CONSTRAINTS.md](./POLICY_AND_CONSTRAINTS.md#3-retention-and-expiration-rules).
- Owner re-keying (visitor → authenticated Auth0 account) is `[Target: M-000-A]`;
  `owner_id` is already the partition key so the re-key is a value migration, not a schema
  change. Merge-conflict rules (one active aggregate per subject+symbol, single current
  focus, history never rewritten), re-keying `owner_id` on `raw_file_metadata` alongside
  its evidence, and whether lightweight-metadata `owner_id` values re-key or expire under
  retention are designed in M-000-A.
- **Retention realization** (policy owned by
  [POLICY_AND_CONSTRAINTS.md](./POLICY_AND_CONSTRAINTS.md#3-retention-and-expiration-rules)):
  M-002 mechanisms are the 400-day `eod_bars` prune (§3.2), mark-not-delete for
  symbols/aggregates, accepted-file bronze retained for the life of its linked silver
  evidence with cascade delete of GridFS file + `raw_file_metadata` on evidence deletion
  (§3.8), non-accepted payload discard (no retention at all), and lightweight-metadata
  retention once Spec 1 sets the period (§3.5). The research 90-day bronze figure is
  **not** implemented as a TTL/auto-prune under live evidence — it would break
  silver→bronze lineage; silver-market indefinite and gold-snapshot 365-day figures stay
  `[Target]` with those layers. No TTL index is created in M-002 for data that does not
  exist, and none prunes bronze.

## 9. Data Integrity and Consistency Constraints

- Unique constraints are enforced by indexes (§3, §3.7, §4), not application checks alone.
- Provenance completeness is a persist-time invariant (§6): no source/`received_at`, no
  record.
- File-evidence lineage is a persist-time invariant: `mode: file` ⇒ `bronze_raw_file_id`
  resolves to a same-owner `raw_file_metadata` whose `file_id` resolves in `fs.files`,
  checksum matches `file_meta.sha256`, and `extraction_transform_version` is present;
  manual/link ⇒ `bronze_raw_file_id` `null`. Bronze/silver owner and symbol must agree.
- `observed_at`/`trading_date` are nullable and never invented; `exchange` and price bands
  likewise `null` rather than fabricated.
- Optimistic concurrency (`version`) guards `investment_stages` updates; history is
  append-only.
- Consistency/durability expectations and checkpoint boundaries:
  [POLICY_AND_CONSTRAINTS.md](./POLICY_AND_CONSTRAINTS.md#2-consistency-and-durability-policy)
  and [§8](./POLICY_AND_CONSTRAINTS.md#8-checkpoint-lifecycle-boundaries).

## 10. Traceability

| Requirement / decision | Realized in |
|------------------------|-------------|
| `SR-4.1.1` (EOD) | §3.2 |
| `SR-4.2.1` (directory) | §3.1 |
| `SR-4.4.1` (source policy) | §6 policy gate; [POLICY_AND_CONSTRAINTS.md](./POLICY_AND_CONSTRAINTS.md#4-source-policy) |
| `SR-4.4.2` (provenance) | §3.3, §6 provenance gate |
| `SR-4.4.3` (display data) | §3.2 (bands null, labelled `previousClose`), §7 |
| `SR-4.4.4` (only-accepted persists/exposes; bronze not display) | §3.3, §3.5, §3.8 |
| `SR-9.1.3` (evidence record) | §3.3 |
| `SNR-3.2.2` (owner partition) | §3.3, §5 |
| `SNR-3.3.1` / `SNR-4.1.1` (validation) | §3.6, §6 |
| `SNR-4.1.2` (index coverage) | §3.7 |
| [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) | §1, §3.3, §3.5, §3.8, §5.1, §6; [ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#3-governing-rules-adr-sys-004--srs) |
| Lifecycle aggregate (`investment_stages`) | §4 |
| ELT research §8/§10 reconciliation | §3.6–§3.8, §5.1, §6–§6.1, §8; trace [ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#91-elt-research-extraction-trace) |

## 11. Revision History

| Version | Date | Author | Notes |
|---------|------|--------|-------|
| 0.0 | 2026-04-03 | GitHub Copilot | Skeleton created |
| 1.0 | 2026-12-28 | Muse (researcher/assistant), PO decisions D1–D9 applied | Skeleton filled per D8 M-002 targeted/scoped promotion: M-002 silver model, `investment_stages` lifecycle aggregate, quality gates, caching, migration. |
| 1.1 | 2026-12-29 | Muse (researcher/assistant) | Refinement steps 3–4: domain→data mapping table (§2.1), ELT technical extraction reconciled to ADR-SYS-004/D1–D9 — schema validation (§3.6), indexing (§3.7), GridFS trade-off rejected/deferred (§3.8), idempotency/dedup/replay/DLQ (§5.1), observability (§6.1), retention realization (§8); absolute-path section references throughout. Section numbering preserved. Consistency pass same date: EOD fail-closed vs directory stale-labelled (§3.2, §6.1, §7), audit terminal-outcome scope and not-evidence (§3.5), stored stage/track authoritative (§4), manual/file posture guardrail (§6), claim-migration open rules (§8). |
| 1.2 | 2026-12-29 | Muse (researcher/assistant), Emily D1/C5 reconciliation | Accepted-file bronze realized: GridFS `fs.files`/`fs.chunks` + `raw_file_metadata` schema/indexes (§3.6–§3.8, §2.1, ER §3.4); silver `evidence` extracted/conformed from bronze with `bronze_raw_file_id` FK + `extraction_transform_version` (§3.3, §9); machine-readable acceptance gate — MIME/magic, parse, schema/header, symbol match before acceptance/landing (§6); ingestion audit replaced by lightweight ingestion metadata, outcome + reason only for non-accepted, no heavy audit/status queue/DLQ (§3.5, §5.1, §6.1); manual/link conform directly to silver, no bronze, link no fetch; EODHD `symbols`/`eod_bars` provider silver; bronze retained for life of linked evidence with cascade delete, 90-day auto-prune not adopted (§8). Supersedes v1.1 GridFS-rejected/deferred statements. Section numbering preserved. |
| 1.3 | 2026-12-29 | Antigravity | Methodology §9.2/§11.2 refinement: converted `/docs/...` paths to repository-relative Markdown links, added EOD freshness window and EODHD sync endpoint details relocated from architecture/runtime docs (§3.1–§3.2), and replaced internal workshop shorthand in normative prose with ADR/SRS references. |
