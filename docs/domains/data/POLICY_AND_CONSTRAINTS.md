# Data Domain — Policy and Constraints

## 1. Document Control

| Field | Value |
|-------|-------|
| Project | DP Stock Investment Assistant |
| Document Type | Domain Policy and Constraints |
| Domain | Data |
| Standards Stance | Aligned design practice — ISO/IEC/IEEE 42010 viewpoints, arc42 §8/§10 |
| Technology Stack | MongoDB 5.0+, Redis 6.2+ |
| Date | 2026-12-29 |
| Status | v1.3 — M-002 data policy aligned to [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md): accepted user files retained in bronze GridFS for the life of the linked silver evidence (never displayed as evidence); EODHD data conformed directly to provider silver; non-accepted payloads discarded with outcome + reason only in lightweight ingestion metadata (no heavy audit short-term). Target retention figures are labelled and not yet adopted. |
| Audience | Engineering, architecture, Product Owner, operations |
| Baseline | `features/m002-data-hub-ingestion @ c916b2b` |

### 1.1 Viewpoint and concerns (ISO/IEC/IEEE 42010)

| Aspect | Declaration |
|--------|-------------|
| Viewpoint | arc42 §8 (cross-cutting concepts) + §10 (quality requirements) for the data domain; policy view over the building blocks in [ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md) and [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md). Per [Documentation Methodology](../../system/DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md#21-standards-stance--arc42--c4-mapping) (§2.1, §4). |
| Stakeholders | Product Owner (source/licensing policy), backend engineers (enforcement points), operations (backup/recovery), users (retention/deletion expectations) |
| Concerns addressed | Consistency and durability, retention and expiration, source policy, lineage and lightweight ingestion metadata, backup and recoverability, licensing, checkpoint lifecycle boundaries |
| Owns | Data-domain policy rules and their enforcement points |
| Must not own | Layer boundaries ([ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md)), schema/index realization ([TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md)), runtime sequences ([RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md)), backend service rules ([backend/ARCHITECTURE.md](../backend/ARCHITECTURE.md), [backend/TECHNICAL_DESIGN.md](../backend/TECHNICAL_DESIGN.md)), requirements ([SYSTEM_REQUIREMENTS_SPECIFICATION.md](../../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md)), operational procedures (runbooks) |

Status labels: `[Current]` · `[M-002]` · `[Target: M-nnn]` · `[Future]`. Governing
decision: [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)
(Accepted, amended 2026-12-18, 2026-12-19, 2026-12-29).

## 2. Consistency and Durability Policy

- **Single store, logical layers.** Bronze/silver/gold live in one MongoDB store with
  logical separation ([ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#4-medallion-architecture-target-and-m-002-slice));
  there is no cross-store consistency problem in M-002.
- **Silver is the durable exposed record; accepted bronze is its durable raw source.**
  Accepted evidence, the symbol directory, EOD bars, and `investment_stages` aggregates
  are durable MongoDB records; an accepted file's bronze GridFS file + `raw_file_metadata`
  are durable alongside its silver evidence for lineage/re-extraction, but are never
  exposed as evidence display. Redis live-cache entries are ephemeral and never the record
  of truth ([TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#7-redis-caching-strategy-and-ttl-policy)).
- **Idempotent writes.** Silver upserts on natural keys and the sparse
  `(owner_id, idempotency_key)` unique index make re-submission and re-sync safe
  ([TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#5-repository-pattern-and-data-access-layer)).
- **No silent fallback, no fabrication.** A failed or unapproved source yields an explicit
  unavailable/outcome cue, never substituted or invented data (no `yfinance` fallback on
  governed paths; `null` exchange/bands/dates stay `null`). Degradation is flow-specific:
  the symbol directory may be served stale **labelled** with its retrieval timestamp,
  while governed EOD **fails closed** — past-freshness bars are not presented and the
  response is an explicit unavailable outcome.
- **Append-only history and bronze.** `investment_stages.history`, lightweight ingestion
  metadata, and accepted-file bronze are append-only/immutable; corrections are new
  submissions/records, not edits
  ([TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#38-accepted-file-bronze-gridfs--raw_file_metadata-m-002),
  [§4](./TECHNICAL_DESIGN.md#4-investment_stages--lifecycle-realization-m-002)).
- **Gate atomicity deferred.** Multi-record atomicity for the Decision gate
  ([ADR-SYS-002](../../architecture/DECISIONS/ADR-SYS-002-DECISION-GATE.md), MongoDB
  transactions) must be decided before M-006. The one M-002 multi-record write —
  accepted-file bronze + silver evidence — needs no transaction: the accepted outcome is
  returned only once both persist, and a persistence failure cleans up any orphan bronze
  rather than exposing a half-accepted record
  ([TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#33-evidence--silver-accepted-only-sr-913-sr-444)).

## 3. Retention and Expiration Rules

| Data | Rule | Status |
|------|------|--------|
| Accepted evidence (silver) | Owner-retained until delete; no delete UI in M-002, repository delete + cascade ready for M-000-A/M-003. Cookie expiry ≠ deletion; claim migration rescues ownership. | `[M-002]` |
| Accepted file (bronze) | GridFS `fs.files`/`fs.chunks` + `raw_file_metadata` retained for the life of the linked silver evidence (lineage/re-extraction); evidence deletion cascades to GridFS file + metadata. Never displayed as evidence. No 90-day auto-prune under live evidence (below). | `[M-002]` |
| Non-accepted submissions | Payload discarded, never persisted in bronze or elsewhere; outcome + reason only in lightweight ingestion metadata (§5) | `[M-002]` |
| Symbol directory | Retained; delisted marked, never hard-deleted | `[M-002]` |
| EOD bars | Prune bars older than 400 days | `[M-002]` |
| `investment_stages` | Closed aggregates and history retained; re-attach starts a new cycle/instance | `[M-002]` |
| Provider directory/EOD data | Personal-use licence; purge/replace on licence change; never redistribute (§7) | `[M-002]` |
| Bronze raw landing (other than accepted files) | No bronze quarantine, no `FAILED` bronze, no raw provider-payload bronze in M-002. The ELT proposal's 90-days-online figure is not adopted as an expiry for accepted-file bronze linked to live evidence; any future bronze expiry/pruning needs its own design that preserves or explicitly severs lineage | `[M-002]` / `[Target]` for future expiry design |
| Silver market data / gold snapshots | Indefinite / 365 days (proposal figures) — adopt with the corresponding layers | `[Target]` |

Only **accepted** uploads are stored raw in M-002, in bronze GridFS + `raw_file_metadata`
after machine-readable validation (MIME/magic, parse, schema/header, symbol match —
[TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#6-quality-gates-m-002-instantiation)), with
silver evidence extracted/conformed from bronze
([ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#6-bronze-reconciliation-only-accepted-vs-raw-landing)).
The retention/deletion obligation that creates is the cascade above: bronze lives and dies
with its linked silver evidence, owner-scoped throughout. Manual structured entries
conform directly to silver and link references are never fetched, so neither creates a
bronze record or retention obligation. Any future bronze quarantine of non-accepted
payloads, bronze expiry, or document-pathway bronze requires its own retention/deletion
design before it ships.

## 4. Source Policy

- Automatic ingestion only from the pre-defined Vietnam-first approved list
  ([ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md),
  `SR-4.4.1`). Allowlist seed: **EODHD, Vietstock, HOSE/HNX/SSC**; exact hostnames are
  verified and recorded in Spec 1.
- An off-list source is used only after explicit per-submission user approval, and
  approval is obtained **before** content validation
  ([TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#6-quality-gates-m-002-instantiation)).
  Approval transport is a runtime/backend concern (stateless signed HMAC token).
- Link submissions are stored as validated references with structured metadata; no
  fetching or scraping is performed in M-002 (`ADR-SYS-004` confidence rule), and no
  bronze record is created for them. Manual structured entries likewise conform directly
  to silver with no bronze record required.
- A file is accepted only if it is machine-readable for later processing: MIME/magic,
  successful parse, schema/header, and symbol match are validated before acceptance and
  before any bronze landing
  ([TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#6-quality-gates-m-002-instantiation)), so
  retained bronze is always processable and a non-accepted file leaves no raw trace.
- A self-declared source name on a manual or file submission is provenance attribution,
  not admission: typing an allowlisted name (e.g. "Vietstock") never by itself confers
  `predefined` posture or provider attribution (`SR-4.4.2`). **Open:** the exact posture
  assignment for manual/file declared sources is set in Pitch B Spec 1; the guardrail
  above binds regardless of that assignment.
- Saved custom allowlists are out of M-002 scope; each off-list approval is
  per-submission.
- Confidence is positive-only in Phase 1 and certifies valid ingress, never financial
  accuracy; it must not be presented as a quality or accuracy score.

## 5. Data Lineage and Lightweight Ingestion Metadata

- **Provenance is mandatory** on every silver record: source, posture
  (`predefined` | `user_approved`), `received_at`/`retrieved_at`;
  `observed_at`/`trading_date` when available, never invented (`SR-4.4.2`, `SR-9.1.3`). An
  accepted record without source/`received_at` cannot exist (persist-time gate,
  [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#6-quality-gates-m-002-instantiation)).
- **M-002 lineage** = provenance fields + `file_meta.sha256` + lightweight ingestion
  metadata, plus for file evidence a first-class silver→bronze link:
  `evidence.bronze_raw_file_id` → `raw_file_metadata._id` → GridFS `file_id`
  (`fs.files`/`fs.chunks`), with `evidence.extraction_transform_version` recording the
  versioned transform that extracted/conformed silver from bronze
  ([TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#33-evidence--silver-accepted-only-sr-913-sr-444),
  [§3.8](./TECHNICAL_DESIGN.md#38-accepted-file-bronze-gridfs--raw_file_metadata-m-002)).
  The FK is required iff `mode: file`, `null` for manual (structured directly to silver)
  and link (reference, no fetch). Bronze is lineage/processing storage, **never evidence
  display**; only accepted silver evidence persists/exposes (`SR-4.4.4`).
- **Lightweight ingestion metadata** ([ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)):
  outcome metadata only (`{owner_id, mode, declared_source, outcome, reason_codes,
  payload_sha256, at, evidence_id?, bronze_raw_file_id?}`), no payload. For a non-accepted
  submission it is the only trace — outcome + reason, payload discarded. It is explicitly
  **not a heavy data audit** in the short term: no payload/`error_log` retention, no
  status queue, no DLQ, no audit-trail obligation; a heavier audit design would be a later
  explicit decision. It is operational metadata, not evidence: never listable, never
  presented as an evidence row, and stated as such in Pitch B Spec 1 to remain compatible
  with `SR-4.4.4`. Where the 24 h idempotency outcome replay for a non-accepted submission
  is served from this metadata, the retention period must cover that window. **Open:**
  lightweight-metadata retention period to be set in Pitch B Spec 1.
- **Lifecycle history:** `investment_stages.history` records every stage transition with
  actor and timestamp; evidence joins the gathering lifecycle instance via
  `investment_stage_id`.
- Legacy unsourced rows are never surfaced as evidence; provenance display follows
  `SR-4.4.3` (explicit unavailable cues; no Active/Accepted UI labels,
  [DDR-004](../frontend/design-decisions/DDR-004-b3-d1-evidence-desk.md)).

## 6. Backup and Recoverability

- Backups follow the existing MongoDB backup policy; M-002 collections (evidence, bronze
  `fs.files`/`fs.chunks` + `raw_file_metadata`, directory, EOD, lifecycle, lightweight
  ingestion metadata) are included — evidence and its accepted-file bronze are user data
  and must be recoverable together to the same standard as other owner records, so
  silver→bronze lineage never dangles after a restore.
- Recovery granularity is the store; there is no per-layer restore in M-002 because layers
  are logical, not physical
  ([ARCHITECTURE_DESIGN.md](./ARCHITECTURE_DESIGN.md#4-medallion-architecture-target-and-m-002-slice)).
- Re-extraction-from-bronze recoverability applies to accepted files: silver can be
  re-extracted from retained bronze with a newer transform version without re-upload
  (tooling is later work,
  [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#51-idempotency-deduplication-and-replay-reconciled-elt-extraction)).
  Provider retention is silver-adjacent (conformed `symbols`/`eod_bars` plus sync/quota
  facts), so there is no raw provider payload to replay from, and discarded non-accepted
  user payloads are unrecoverable by design.
- Schema/index changes are rehearsed via `src/data/migration` tooling and never
  hand-edited in production
  ([TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#8-migration-schema-evolution-and-retention-realization));
  a failed migration is rolled back from backup, not patched in place.
- Operational backup/restore procedures themselves belong to runbooks, not this policy.

## 7. Licensing and Redistribution

- Licensing/redistribution terms are **deferred and not an M-002 gate** (`ADR-SYS-004`).
  This does not remove existing legal obligations; M-002 neither blocks on nor designs
  around a future licensing model.
- EODHD Free is personal, single-investor use. Provider data is never redistributed, and
  directory/EOD records are purged or replaced if the licence changes.
- Commercial or multi-user display requires a later licensing-for-persistence ADR; that ADR
  blocks multi-user launch, not M-002.
- User-submitted evidence and its accepted-file bronze remain the owner's data,
  owner-scoped and cascade-deleted together (§3); the non-accepted discard rule means
  unapproved-source or invalid payloads are never retained, limiting licence/PII exposure
  to accepted files the owner submitted.
- The EODHD API key is a secret: never stored in docs, fixtures, bronze metadata, or
  lightweight ingestion metadata.

## 8. Checkpoint Lifecycle Boundaries

- A **checkpoint** here is a durable, resumable state boundary in the data lifecycle:
  accepted bronze + silver evidence pair (file mode) or accepted silver evidence record
  (manual/link), directory sync run record, quota ledger day, and lifecycle stage
  transition are the M-002 checkpoints. The accepted outcome is returned only once bronze
  and silver are both persisted; there is no half-accepted checkpoint.
- Ingestion outcomes are terminal and one-shot: there is no partial-submission checkpoint
  to resume, no retry queue, no `PENDING` bronze status queue, and no dead-letter
  retention in M-002 (`ADR-SYS-004`). Re-submission is a new submission, deduplicated by
  idempotency key where supplied.
- Directory sync is operator-triggered and recorded (`directory_sync`); an interrupted
  sync leaves the previous directory intact and is re-run, not resumed mid-flight.
  Scheduled/cron refresh is out of M-002 scope and requires a new pitch.
- Stage transitions are guarded, append-only history events; the stored `current_stage`
  and `track` are authoritative (never derived from `refs`, evidence, history replay, or
  UI state), and `current_stage` + `version` is the checkpoint later milestones resume
  from ([TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#4-investment_stages--lifecycle-realization-m-002)).
  M-002 checkpoints only the creation event at `insights`.
- Agent checkpoints/memory are owned by the agent domain; gold-exclusion applies — session
  analyses, idea records, and vector memory are not gold marts and never a Working Thesis,
  Position, or Insight (`ADR-SYS-004`).

## 9. Traceability

| Requirement / decision | Policy in |
|------------------------|-----------|
| `SR-4.4.1` (source policy) | §4 |
| `SR-4.4.2` (provenance) | §5 |
| `SR-4.4.3` (display) | §5 |
| `SR-4.4.4` (only-accepted) | §3, §5, §8 |
| `SR-9.1.3` (evidence record) | §5 |
| `SNR-3.2.2` (owner partition) | §3 (owner-retained evidence) |
| [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) | §2–§8 |

Open policy items (not M-002 blockers): lightweight ingestion-metadata retention period
(Pitch B Spec 1); exact allowlist hostnames and manual/file declared-source posture
assignment (Pitch B Spec 1); licensing-for-persistence ADR (blocks multi-user); gold
retention figure adoption with gold and any future bronze-expiry design (§3);
`ADR-DATA-001`..`003` promotion/retirement.

## 10. Revision History

| Version | Date | Author | Notes |
|---------|------|--------|-------|
| 0.0 | 2026-04-03 | GitHub Copilot | Skeleton created |
| 1.0 | 2026-12-28 | Muse (researcher/assistant), PO decisions D1–D9 applied | Skeleton filled per D8 M-002 targeted/scoped promotion: consistency, retention, source policy, lineage/audit, backup, licensing, checkpoint boundaries. |
| 1.1 | 2026-12-29 | Muse (researcher/assistant) | Refinement steps 3–4: absolute-path `/docs/...` § references throughout. Consistency pass same date: directory stale-labelled vs EOD fail-closed (§2), manual/file declared-source guardrail (§4), audit-not-evidence and idempotency-retention floor (§5), stored stage/track authoritative (§8). |
| 1.2 | 2026-12-29 | Muse (researcher/assistant), Emily D1/C5 reconciliation | Accepted-file bronze retention: GridFS + `raw_file_metadata` retained for life of linked silver evidence, cascade delete, never evidence display, 90-day auto-prune not adopted (§2–§3); non-accepted discarded, outcome + reason only; ingestion audit replaced by lightweight ingestion metadata, no heavy data audit short-term (§5, title updated); silver→bronze FK + extraction transform version lineage (§5); machine-readable acceptance before landing, manual/link no bronze (§4); backup/re-extraction (§6), licensing (§7), checkpoint pair (§8) aligned. Supersedes v1.1 never-stored-raw/audit statements. Section numbering preserved. |
| 1.3 | 2026-12-29 | Antigravity | Methodology §9.2/§11.2 refinement: converted `/docs/...` paths to repository-relative Markdown links and replaced internal workshop shorthand in normative prose with ADR/SRS references. |
