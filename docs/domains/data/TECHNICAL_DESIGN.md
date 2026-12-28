# Data Domain — Technical Design

## 1. Document Control

| Field | Value |
|-------|-------|
| Project | DP Stock Investment Assistant |
| Document Type | Domain Technical Design |
| Domain | Data |
| Standards Stance | Aligned design practice — ISO/IEC/IEEE 42010 viewpoints, arc42 structure, C4 model |
| Technology Stack | MongoDB 5.0+, Redis 6.2+ |
| Date | 2026-12-28 |
| Status | v1.0 — M-002 targeted/scoped fill of the 2026-04-03 skeleton (PO decision D8, 2026-12-28). Only the M-002 model (§3–§4) is normative for current delivery; target/future items are labelled. |
| Audience | Engineering, architecture, and technical documentation maintainers |
| Baseline | `features/m002-data-hub-ingestion @ c916b2b` |

### 1.1 Viewpoint and concerns (ISO/IEC/IEEE 42010)

| Aspect | Declaration |
|--------|-------------|
| Viewpoint | arc42 §5 (building blocks, domain level) + §8 (cross-cutting: provenance, validation); C4 Level 3 (components) with entity/data-model views. Methodology §5.5, §9.3, §11.4.4. |
| Stakeholders | Backend engineers (repositories, services), frontend engineers (provenance display), M-003/M-014 implementers (schema stability), Product Owner (scope) |
| Concerns addressed | Collection/schema/index design, repository data-access realization, caching and TTL, quality gates, migration and schema evolution, integrity constraints |
| Owns | Field-level data model, indexes, data-access patterns, validation realization |
| Must not own | Layer boundaries and evolution staging ([Architecture Design](./ARCHITECTURE_DESIGN.md)), retention/licensing/lineage policy ([Policy and Constraints](./POLICY_AND_CONSTRAINTS.md)), runtime sequences ([Runtime and Integration Flows](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md)), backend layering and service rules ([Backend Architecture](../backend/ARCHITECTURE.md), [Backend Technical Design](../backend/TECHNICAL_DESIGN.md)), API schema shape (OpenAPI executable contract), requirements (system SRS) |

Status labels: `[Current]` · `[M-002]` · `[Target: M-nnn]` · `[Future]` ·
`[PO-DECIDED: Dn]` (Product Owner decisions D1–D9, 2026-12-28). Governing decision:
[ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)
(Accepted, amended 2026-12-18/19). The ELT research proposal is non-authoritative input.

## 2. Domain Scope and Boundaries

The data domain realizes allocated system requirements for persistence: schema, indexing,
caching, provenance storage, and migration. Layer allocation (bronze/silver/gold/live
cache) and mutation ownership are defined in the
[Architecture Design](./ARCHITECTURE_DESIGN.md) §4; this document realizes the M-002
silver slice of that design.

Allocated requirements realized here: SR-4.1.1 (EOD), SR-4.2.1 (directory), SR-4.4.1–
SR-4.4.4 (source policy, provenance, display data, only-accepted), SR-9.1.3 (evidence
record), SNR-3.2.2 (owner partition), SNR-3.3.1 / SNR-4.1.1 (validation). Full
traceability: §10.

## 3. MongoDB Schema and Collection Design `[M-002]`

All M-002 collections are silver (conformed) unless noted. Every record carries
`schema_version` so later milestones evolve without schema break.

### 3.1 `symbols` — silver directory (SR-4.2.1)

```
_id, ticker (canonical, e.g. VCB / VNINDEX), provider_code (e.g. VCB.VN / VNI.VN),
name_vi, name_en?, asset_type: equity|etf|index, exchange|null,
status: active|delisted, source: "EODHD", synced_at, aliases[]
```

- Unique index on `ticker`; secondary indexes on `name_vi`, `aliases` (typeahead).
- Delisted symbols are marked `status: delisted`, never hard-deleted — historical
  evidence and lifecycle aggregates keep resolving.
- `exchange` is nullable and never invented when the provider does not supply it
  (no-fabrication rule, Architecture Design §3 rule 7).

### 3.2 `eod_bars`, `provider_quota`, `directory_sync` (SR-4.1.1)

- **`eod_bars`** (silver cache): `{ticker, date, o, h, l, c, volume, source,
  retrieved_at}`; unique `(ticker, date)`; bars older than 400 days are pruned.
  Price bands are stored null in M-002; `previousClose` is derived and labelled, bands
  shown unavailable `[PO-DECIDED: D6]`. Index EOD is in scope `[PO-DECIDED: D7]`; the
  live EODHD gate closed 2026-12-28 (PO-verified REST API-key call), with exact
  HOSE/HNX/UPCoM coverage and index codes to be recorded as Spec 1 evidence.
- **`provider_quota`**: `{provider, day_utc, calls, budget}` — quota ledger checked
  before provider calls; directory sync and on-demand EOD both debit it.
- **`directory_sync`**: run record `{started_at, finished_at, counts, provider,
  quota_remaining?}` — the silver-adjacent retention of provider-sync facts under the
  D1 bronze reconciliation (Architecture Design §6).

### 3.3 `evidence` — silver, accepted-only (SR-9.1.3, SR-4.4.4)

Only accepted submissions persist as evidence. Non-accepted payloads are discarded;
a metadata-only audit record is kept instead (§3.5, `[PO-DECIDED: D1]`).

```
_id (stable, M-003-safe), owner_id, symbol, mode: manual|file|link,
declared_source, source_posture: predefined|user_approved, source_host?,
received_at (mandatory), observed_at|null, confidence: "positive",
investment_stage_id, payload_preview {bounded}, payload (normalized, size-capped),
file_meta? {filename, format, bytes, sha256},
link? {url, title, publisher?, published_at?},
schema_version: 1, created_via: "m002-b", idempotency_key?
```

- Indexes: `(owner_id, symbol, received_at desc)` for the evidence desk; sparse unique
  `(owner_id, idempotency_key)` so a retried submission cannot duplicate evidence.
- Owner partition (SNR-3.2.2): every query is owner-scoped; `owner_id` is part of the
  record, never inferred from session state at read time.
- `investment_stage_id` joins provenance to the lifecycle instance that gathered the
  evidence (§4), in addition to `(owner_id, symbol)`.
- Required fields `[PO-DECIDED: D5]`: manual = title + ≥1 metric/note; link = url +
  title + declared_source; observed/published dates optional-null, never invented.
- File cap 5 MB `[PO-DECIDED: D5]`; accepted formats `.json`/`.csv`/`.xlsx`.
- `confidence` is positive-only in Phase 1 (ADR-SYS-004): it certifies valid ingress,
  never financial accuracy.

### 3.4 Entity relationships

The diagram below shows the M-002 silver entities and their relationships only;
Investment Core objects (Case/Thesis/Decision/Position) are referenced, not modelled
here.

```mermaid
erDiagram
    symbols ||--o{ eod_bars : "ticker"
    symbols ||--o{ investment_stages : "symbol"
    investment_stages ||--o{ evidence : "investment_stage_id"
    symbols ||--o{ evidence : "symbol"
```

### 3.5 Ingestion audit `[PO-DECIDED: D1]`

Metadata-only audit record per submission attempt:
`{owner_id, mode, declared_source, outcome, reason_codes, payload_sha256, at}` — no
payload. Spec 1 must state this explicitly as operational logging, not evidence, to stay
compatible with "only accepted persisted" (SR-4.4.4). Retention period: Policy §5.

## 4. `investment_stages` — Lifecycle Realization `[PO-DECIDED: D2]`

This collection *realizes the investment lifecycle*; the name is intentional, not an
ontology collision (PO clarification, 2026-12-28). One aggregate per owner+symbol
lifecycle instance:

```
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

Service-enforced, explicit user command; AI drafts, user promotes. Sequence detail is
owned by Runtime Flows; the data contract is the guarded history append above.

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
seam later milestones extend (each transition ships with its milestone's spec, tests, and
OpenAPI). Dual-Track invariant: Track A writes never mutate Track B risk; only the
Decision-gate Pass transition flips `track: A→B` and creates a Position. Gate atomicity
(ADR-SYS-002, MongoDB transactions) remains open and must be decided before M-006, not
pre-built in M-002.

## 5. Repository Pattern and Data Access Layer

- All data access goes through repositories under `src/data/repositories/`; services
  depend on repository protocols, routes never touch the database (layering owned by the
  backend domain documents).
- Silver writes are upserts on natural keys (`symbols.ticker`, `eod_bars (ticker, date)`,
  sparse `(owner_id, idempotency_key)` for evidence) — ingestion is idempotent and
  replayable where a source payload exists.
- Mutation ownership per layer (Architecture Design §4): ingestion adapters write
  bronze/provider records; ELT services write silver via repositories; backend services
  write gold `[Target]`; the agent never writes data directly.
- Owner-scoped reads: evidence and lifecycle queries always filter by `owner_id`
  (SNR-3.2.2); there is no unscoped evidence read path.

## 6. Quality Gates (M-002 instantiation)

| Gate | Checks | Governing |
|------|--------|-----------|
| Edge | Size cap 5 MB `[PO-DECIDED: D5]`, content-type + magic sniff, symbol resolvable, declared source present | Pitch M-002-B2 |
| Policy | Allowlist `[PO-DECIDED: D9 seed: EODHD, Vietstock, HOSE/HNX/SSC; exact hostnames verified in Spec 1]` or explicit user approval, **before** content validation | SR-4.4.1 |
| Schema | Mode validators + persistence schema (`$jsonSchema`); numeric sanity on EOD/file rows (`High ≥ Low ≥ 0`, `Volume ≥ 0`, ISO dates) | SNR-3.3.1, SNR-4.1.1 |
| Provenance | Source, posture, and `received_at` completeness checked before persist — an accepted record without them cannot exist | SR-4.4.2, SR-9.1.3 |

Outcomes are terminal and one-shot (accepted / needs_attention / rejected); there are no
retry queues in M-002. Approval transport and CSRF mechanics are runtime/backend
concerns (`[PO-DECIDED: D3]` stateless HMAC token, `[PO-DECIDED: D4]` double-submit
CSRF) — see Runtime Flows and the backend documents.

## 7. Redis Caching Strategy and TTL Policy

- Redis is the live cache path (Architecture Design §4): interactive quote/tool reads
  bypass ELT; cached values are labelled stale when served past freshness.
- M-002 EOD reads are cache-first against silver `eod_bars` in MongoDB (durable), not
  Redis; Redis holds only ephemeral live-path entries `[Current]`.
- Cache entries never become evidence: only silver records with provenance are exposed
  as evidence (SR-4.4.4). Legacy unsourced rows are never surfaced as evidence.
- TTL values for live-path keys are an operations/backend setting; the data-domain rule
  is that expiry degrades to a labelled-stale or unavailable cue, never to fabricated
  values.

## 8. Migration and Schema Evolution

- `schema_version` on every M-002 record; readers tolerate the previous version during
  rollout.
- Collection/index changes go through `src/data/migration` tooling, rehearsed before
  production; never hand-edited in production.
- Delisted symbols and closed lifecycle aggregates are retained (marked, not deleted) so
  provenance joins never dangle; deletion rules are in Policy §3.
- Owner re-keying (visitor → authenticated subject) is `[Target: M-000-A]`; `owner_id`
  is already the partition key so the re-key is a value migration, not a schema change.

## 9. Data Integrity and Consistency Constraints

- Unique constraints are enforced by indexes (§3, §4), not application checks alone.
- Provenance completeness is a persist-time invariant (§6): no source/`received_at`, no
  record.
- `observed_at`/`trading_date` are nullable and never invented; `exchange` and price
  bands likewise null rather than fabricated.
- Optimistic concurrency (`version`) guards `investment_stages` updates; history is
  append-only.
- Consistency/durability expectations and checkpoint boundaries: Policy §2, §8.

## 10. Traceability

| Requirement / decision | Realized in |
|------------------------|-------------|
| SR-4.1.1 (EOD) | §3.2 |
| SR-4.2.1 (directory) | §3.1 |
| SR-4.4.1 (source policy) | §6 policy gate; Policy §4 |
| SR-4.4.2 (provenance) | §3.3, §6 provenance gate |
| SR-4.4.3 (display data) | §3.2 (bands null, labelled `previousClose`), §7 |
| SR-4.4.4 (only-accepted) | §3.3, §3.5 |
| SR-9.1.3 (evidence record) | §3.3 |
| SNR-3.2.2 (owner partition) | §3.3, §5 |
| SNR-3.3.1 / SNR-4.1.1 (validation) | §6 |
| ADR-SYS-004 | §1, §3.3 confidence, Architecture Design §3 |
| PO D1 (discard + audit) | §3.5 |
| PO D2 (`investment_stages`) | §4 |
| PO D5 (5 MB, drafted fields) | §3.3, §6 |
| PO D6 / D7 (`previousClose`, index EOD, gate closed) | §3.2 |
| PO D8 (scoped fill) | §1 |
| PO D9 (allowlist seed) | §6 |

## 11. Revision History

| Version | Date | Author | Notes |
|---------|------|--------|-------|
| 0.0 | 2026-04-03 | GitHub Copilot | Skeleton created |
| 1.0 | 2026-12-28 | Muse (researcher/assistant), PO decisions D1–D9 applied | Skeleton filled per D8 M-002 targeted/scoped promotion: M-002 silver model, `investment_stages` lifecycle aggregate, quality gates, caching, migration. |
