# Data Domain — Policy and Constraints

## 1. Document Control

| Field | Value |
|-------|-------|
| Project | DP Stock Investment Assistant |
| Document Type | Domain Policy and Constraints |
| Domain | Data |
| Standards Stance | Aligned design practice — ISO/IEC/IEEE 42010 viewpoints, arc42 structure, C4 model |
| Technology Stack | MongoDB 5.0+, Redis 6.2+ |
| Date | 2026-12-29 |
| Status | v1.1 — reference-format alignment plus consistency pass (2026-12-29): directory stale-labelled vs EOD fail-closed, manual declared-source guardrail, audit-not-evidence, stored stage/track authoritative. v1.0 — M-002 targeted/scoped fill of the 2026-04-03 skeleton (PO decision D8, 2026-12-28). M-002 rules are normative; target retention figures are labelled and not yet adopted. |
| Audience | Engineering, architecture, Product Owner, operations |
| Baseline | `features/m002-data-hub-ingestion @ c916b2b` |

### 1.1 Viewpoint and concerns (ISO/IEC/IEEE 42010)

| Aspect | Declaration |
|--------|-------------|
| Viewpoint | arc42 §8 (cross-cutting concepts) + §10 (quality requirements) for the data domain; policy view over the building blocks in the `/docs/domains/data/ARCHITECTURE_DESIGN.md` and `/docs/domains/data/TECHNICAL_DESIGN.md`. `/docs/study-hub/project-documentation-and-specification-methodology.md` §5.5, §11.4.4. |
| Stakeholders | Product Owner (source/licensing policy), backend engineers (enforcement points), operations (backup/recovery), users (retention/deletion expectations) |
| Concerns addressed | Consistency and durability, retention and expiration, source policy, lineage and audit, backup and recoverability, licensing, checkpoint lifecycle boundaries |
| Owns | Data-domain policy rules and their enforcement points |
| Must not own | Layer boundaries (`/docs/domains/data/ARCHITECTURE_DESIGN.md`), schema/index realization (`/docs/domains/data/TECHNICAL_DESIGN.md`), runtime sequences (`/docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md`), backend service rules (`/docs/domains/backend/ARCHITECTURE.md`, `/docs/domains/backend/TECHNICAL_DESIGN.md`), requirements (system SRS), operational procedures (runbooks) |

Status labels: `[Current]` · `[M-002]` · `[Target: M-nnn]` · `[Future]` ·
`[PO-DECIDED: Dn]` (Product Owner decisions D1–D9, 2026-12-28). Governing decision:
`/docs/architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md`
(Accepted, amended 2026-12-18/19).

## 2. Consistency and Durability Policy

- **Single store, logical layers.** Bronze/silver/gold live in one MongoDB store with
  logical separation (`/docs/domains/data/ARCHITECTURE_DESIGN.md` §4); there is no cross-store consistency
  problem in M-002.
- **Silver is the durable record.** Accepted evidence, the symbol directory, EOD bars,
  and `investment_stages` aggregates are durable MongoDB records. Redis live-cache
  entries are ephemeral and never the record of truth (`/docs/domains/data/TECHNICAL_DESIGN.md` §7).
- **Idempotent writes.** Silver upserts on natural keys and the sparse
  `(owner_id, idempotency_key)` unique index make re-submission and re-sync safe
  (`/docs/domains/data/TECHNICAL_DESIGN.md` §5).
- **No silent fallback, no fabrication.** A failed or unapproved source yields an
  explicit unavailable/outcome cue, never substituted or invented data (no yfinance
  fallback on governed paths; null exchange/bands/dates stay null). Degradation is
  flow-specific: the symbol directory may be served stale **labelled** with `as_of`,
  while governed EOD fails closed — past-freshness bars are not presented and the
  response is an explicit unavailable outcome.
- **Append-only history.** `investment_stages.history` and the ingestion audit are
  append-only; corrections are new events/records, not edits (`/docs/domains/data/TECHNICAL_DESIGN.md` §4).
- **Gate atomicity deferred.** Multi-record atomicity for the Decision gate
  (ADR-SYS-002, MongoDB transactions) must be decided before M-006; M-002 writes are
  single-aggregate and need no transaction.

## 3. Retention and Expiration Rules

| Data | Rule | Status |
|------|------|--------|
| Accepted evidence | Owner-retained until delete; no delete UI in M-002, repository delete + cascade ready for M-000-A/M-003. Cookie expiry ≠ deletion; claim migration rescues ownership. | `[M-002]` |
| Non-accepted submissions | Payload discarded, never persisted; metadata-only audit kept (`/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §5) | `[PO-DECIDED: D1]` |
| Symbol directory | Retained; delisted marked, never hard-deleted | `[M-002]` |
| EOD bars | Prune bars older than 400 days | `[M-002]` |
| `investment_stages` | Closed aggregates and history retained; re-attach starts a new cycle/instance | `[M-002]` |
| Provider directory/EOD data | Personal-use licence; purge/replace on licence change; never redistribute (§7) | `[M-002]` |
| Bronze raw landing | 90 days online (ELT proposal figure) — adopt only when bronze user-file landing is designed with its retention/deletion rules | `[Target]` |
| Silver market data / gold snapshots | Indefinite / 365 days (proposal figures) — adopt with the corresponding layers | `[Target]` |

Uploads are never stored raw in M-002 (D1 = discard + metadata audit); there is
therefore no raw-upload retention or deletion obligation in M-002. Any future bronze
quarantine or accepted-raw retention (`/docs/domains/data/ARCHITECTURE_DESIGN.md` §6, options B/C) requires its
own retention/deletion design before it ships.

## 4. Source Policy

- Automatic ingestion only from the pre-defined Vietnam-first approved list
  (ADR-SYS-004, SR-4.4.1). Allowlist seed `[PO-DECIDED: D9]`: **EODHD, Vietstock,
  HOSE/HNX/SSC**; exact hostnames are verified and recorded in Spec 1.
- An off-list source is used only after explicit per-submission user approval, and
  approval is obtained **before** content validation (`/docs/domains/data/TECHNICAL_DESIGN.md` §6 policy gate).
  Approval transport is a runtime/backend concern (`[PO-DECIDED: D3]` stateless HMAC
  token).
- Link submissions are stored as validated references with structured metadata; no
  fetching or scraping is performed in M-002 (ADR-SYS-004 confidence rule).
- A self-declared source name on a manual or file submission is provenance
  attribution, not admission: typing an allowlisted name (e.g. "Vietstock") never
  by itself confers `predefined` posture or provider attribution (SR-4.4.2).
  **Open:** the exact posture assignment for manual/file declared sources is set in
  Pitch B Spec 1; the guardrail above binds regardless of that assignment.
- Saved custom allowlists are out of M-002 scope; each off-list approval is
  per-submission.
- Confidence is positive-only in Phase 1 and certifies valid ingress, never financial
  accuracy; it must not be presented as a quality or accuracy score.

## 5. Data Lineage and Audit Trail

- **Provenance is mandatory** on every silver record: source, posture
  (`predefined` | `user_approved`), `received_at`/`retrieved_at`;
  `observed_at`/`trading_date` when available, never invented (SR-4.4.2, SR-9.1.3).
  An accepted record without source/`received_at` cannot exist (persist-time gate,
  `/docs/domains/data/TECHNICAL_DESIGN.md` §6).
- **M-002 lineage** = provenance fields + `file_meta.sha256` + the ingestion audit
  record. A first-class lineage entity (silver→bronze foreign key, transform version)
  is `[Target]`, introduced when bronze user-file landing is designed.
- **Ingestion audit** `[PO-DECIDED: D1]`: metadata only
  (`{owner_id, mode, declared_source, outcome, reason_codes, payload_sha256, at}`), no
  payload. It is operational logging, not evidence: never listable, never presented
  as an evidence row, and stated as such in Pitch B Spec 1 to remain compatible
  with "only accepted persisted" (SR-4.4.4). Where the 24 h idempotency outcome
  replay for a non-accepted submission is served from this audit, the retention
  period must cover that window. **Open:** audit-metadata retention period to be
  set in Pitch B Spec 1.
- **Lifecycle audit:** `investment_stages.history` records every stage transition with
  actor and timestamp; evidence joins the gathering lifecycle instance via
  `investment_stage_id`.
- Legacy unsourced rows are never surfaced as evidence; provenance display follows
  SR-4.4.3 (explicit unavailable cues; no Active/Accepted UI labels, DDR-004).

## 6. Backup and Recoverability

- Backups follow the existing MongoDB backup policy; M-002 collections (evidence,
  directory, EOD, lifecycle, audit) are included — evidence is user data and must be
  recoverable to the same standard as other owner records.
- Recovery granularity is the store; there is no per-layer restore in M-002 because
  layers are logical, not physical (`/docs/domains/data/ARCHITECTURE_DESIGN.md` §4).
- Replay-from-bronze recoverability applies only where bronze exists; in M-002
  provider retention is silver-adjacent (conformed records plus sync/quota facts),
  so there is no raw provider payload to replay from, and discarded non-accepted
  user payloads are unrecoverable by design (D1).
- Schema/index changes are rehearsed via `src/data/migration` tooling and never
  hand-edited in production (`/docs/domains/data/TECHNICAL_DESIGN.md` §8); a failed migration is rolled back
  from backup, not patched in place.
- Operational backup/restore procedures themselves belong to runbooks, not this policy.

## 7. Licensing and Redistribution

- Licensing/redistribution terms are **deferred and not an M-002 gate**
  (ADR-SYS-004). This does not remove existing legal obligations; M-002 neither blocks
  on nor designs around a future licensing model.
- EODHD Free is personal, single-investor use. Provider data is never redistributed,
  and directory/EOD records are purged or replaced if the licence changes.
- Commercial or multi-user display requires a later licensing-for-persistence ADR;
  that ADR blocks multi-user launch, not M-002.
- User-submitted evidence remains the owner's data; the D1 discard rule means
  unapproved-source payloads are never retained, limiting licence/PII exposure.
- The EODHD API key is a secret: never stored in docs, fixtures, or audit records.
  (Live EODHD gate closed 2026-12-28, PO-verified; `[PO-DECIDED: D7]`.)

## 8. Checkpoint Lifecycle Boundaries

- A **checkpoint** here is a durable, resumable state boundary in the data lifecycle:
  accepted evidence record, directory sync run record, quota ledger day, and lifecycle
  stage transition are the M-002 checkpoints.
- Ingestion outcomes are terminal and one-shot: there is no partial-submission
  checkpoint to resume, no retry queue, and no dead-letter retention in M-002 (D1).
  Re-submission is a new submission, deduplicated by idempotency key where supplied.
- Directory sync is operator-triggered and recorded (`directory_sync`); an interrupted
  sync leaves the previous directory intact and is re-run, not resumed mid-flight.
  Scheduled/cron refresh is out of M-002 scope and requires a new pitch.
- Stage transitions are guarded, append-only history events; the stored
  `current_stage` and `track` are authoritative (never derived from `refs`,
  evidence, history replay, or UI state), and `current_stage` + `version` is the
  checkpoint later milestones resume from
  (`/docs/domains/data/TECHNICAL_DESIGN.md` §4). M-002 checkpoints only the creation event at `insights`.
- Agent checkpoints/memory are owned by the agent domain; gold-exclusion applies —
  session analyses, idea records, and vector memory are not gold marts and never a
  Working Thesis, Position, or Insight (ADR-SYS-004).

## 9. Traceability

| Requirement / decision | Policy in |
|------------------------|-----------|
| SR-4.4.1 (source policy) | `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §4 |
| SR-4.4.2 (provenance) | `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §5 |
| SR-4.4.3 (display) | `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §5 |
| SR-4.4.4 (only-accepted) | `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §3, §5, §8 |
| SR-9.1.3 (evidence record) | `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §5 |
| SNR-3.2.2 (owner partition) | §3 (owner-retained evidence) |
| ADR-SYS-004 | `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §2, §4, §7, §8 |
| PO D1 (discard + metadata audit) | `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §3, §5, §6, §8 |
| PO D7 (index EOD; EODHD gate closed) | `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §7 |
| PO D8 (M-002 targeted/scoped docs) | `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §1 |
| PO D9 (allowlist seed) | `/docs/domains/data/POLICY_AND_CONSTRAINTS.md` §4 |

Open policy items (not M-002 blockers): audit-metadata retention period (Pitch B
Spec 1); exact D9 allowlist hostnames and manual/file declared-source posture
assignment (Pitch B Spec 1); licensing-for-persistence ADR (blocks
multi-user); bronze/gold retention figures adoption with those layers;
ADR-DATA-001..003 promotion/retirement.

## 10. Revision History

| Version | Date | Author | Notes |
|---------|------|--------|-------|
| 0.0 | 2026-04-03 | GitHub Copilot | Skeleton created |
| 1.0 | 2026-12-28 | Muse (researcher/assistant), PO decisions D1–D9 applied | Skeleton filled per D8 M-002 targeted/scoped promotion: consistency, retention, source policy, lineage/audit, backup, licensing, checkpoint boundaries. |
| 1.1 | 2026-12-29 | Muse (researcher/assistant) | Refinement steps 3–4: absolute-path `/docs/...` § references throughout. Consistency pass same date: directory stale-labelled vs EOD fail-closed (§2), manual/file declared-source guardrail (§4), audit-not-evidence and idempotency-retention floor (§5), stored stage/track authoritative (§8). |
