# Backend Architecture

> **Viewpoint:** arc42 §5 Building Block View at domain level; C4 Level 2 (backend container
> in the system) → Level 3 (components); ISO/IEC/IEEE 42010 static view — per the
> [documentation methodology](../../study-hub/project-documentation-and-specification-methodology.md)
> §5.5, §9.2, §11.2/§11.4.3. The methodology is a target-state proposal held in `docs/study-hub/`
> and is non-authoritative by its own §9.2; the constitution is the non-negotiable layer.
> **Realization detail** per component lives in [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md).
> **Dynamic view** (sequences, flows) lives in
> [RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md);
> **data model and policy** live in the data domain
> ([ARCHITECTURE_DESIGN.md](../data/ARCHITECTURE_DESIGN.md),
> [TECHNICAL_DESIGN.md](../data/TECHNICAL_DESIGN.md),
> [POLICY_AND_CONSTRAINTS.md](../data/POLICY_AND_CONSTRAINTS.md)). Those companion documents
> receive their M-002 targeted fill in the same promotion change set as this document;
> section references to them below name the M-002 fill, not the pre-M-002 skeletons.

**Status labels:** `[Current]` implemented at the baseline below · `[M-002]` targeted by the
M-002-A/B pitches, not yet implemented · `[Target: M-nnn]` committed direction for a named
milestone · `[Future]` beyond that, seam only · `[PO-DECIDED: Dn]` Product Owner decision
D1–D9, decided 2026-12-28 · `[PO-DECIDED: D1/C5]` D1 as clarified by C5 (Emily,
2026-12-29): accepted upload files land in bronze GridFS, silver evidence is extracted
from bronze, non-accepted submissions are discarded with only short-term lightweight
outcome metadata retained.

---

## 1. Document control

| Field | Value |
|---|---|
| Document | Backend domain architecture (container and component boundaries, layering and dependency rules, cross-cutting realization, M-002 backend realization) |
| Canonical path | `docs/domains/backend/ARCHITECTURE.md` |
| Version | 0.3 |
| Date | 2026-12-29 |
| Status | M-002 targeted/scoped fill `[PO-DECIDED: D8]` — current-state boundaries plus the M-002 targeted design; full-application target material beyond M-002 stays in draft until its milestone promotes it (methodology §7.3, §12.5) |
| Baseline | `features/m002-data-hub-ingestion @ c916b2b`; as-built statements extraction-verified against that commit (Appendix A) |
| Owners | Backend domain maintainer; Product Owner approves scope and decisions D1–D9 (D1 clarified by C5, Emily, 2026-12-29) |
| Relationship to TECHNICAL_DESIGN.md | This document = boundaries, components, rules (slow-changing). TECHNICAL_DESIGN = realization detail per component (faster-changing), including the M-002 delta in its §10. Same split as the frontend ARCHITECTURE/TECHNICAL_DESIGN pair. Creation passes the methodology §9.5 promotion test: applies across features, referenced by multiple areas, cannot be absorbed into the technical design without bloating it |

### 1.1 Owns / must not own

**Owns:** backend container boundaries; component decomposition; layering and dependency
rules; cross-cutting realization (identity context, CSRF, errors, quota, ingress safety);
the domain-module map from system capabilities to backend modules; the M-002 backend
realization commitments in §6.

**Must not own:** requirements (system SRS); API schemas — [`docs/openapi.yaml`](../../openapi.yaml)
prevails for schema shape, and a move to `docs/domains/backend/api/openapi.yaml` happens only
via a governed migration (methodology §11.4.3); runtime sequences (Runtime Flows); data
policy and model (data domain); agent reasoning policy and prompts (agent domain); frontend
structure (frontend domain); deployment topology (operations/IaC).

### 1.2 Governing links

| Artifact | Role |
|---|---|
| [SYSTEM_REQUIREMENTS_SPECIFICATION.md](../../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md) (SRS 0.4.0) | Requirements; M-002 allocates SR-4.1.1, SR-4.2.1, SR-4.4.1–4.4.4, SR-9.1.3, SNR-3.2.2, SNR-3.3.1, SNR-4.1.1 (§11 traceability) |
| [ADR-SYS-001](../../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) | Identity and per-user isolation — Accepted in part (Auth0 + BFF session; role mapping open). M-002 visitor partition follows its owner-scoping pattern |
| [ADR-SYS-002](../../architecture/DECISIONS/ADR-SYS-002-DECISION-GATE.md) | Decision gate — Proposed; gate atomicity open. Backend must not pre-build gate transactions |
| [ADR-SYS-003](../../architecture/DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md) | Backend modular monolith — Proposed; assumed by the M-002 pitches and by this document. Ratification is an open decision (§10) |
| [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) | Data pipeline and records (ELT, source approval, confidence) — Accepted; governs §6 ingestion commitments jointly with the data domain |
| [ADR-SYS-005](../../architecture/DECISIONS/ADR-SYS-005-EXTERNAL-AI-AGENT-ACCESS.md) | External AI agent access — Proposed; no backend surface until decided |
| DDR-003 / DDR-004 ([frontend design decisions](../frontend/design-decisions/)) | Decided: Z2 symbol-picker intake; EvidenceDesk outcomes/provenance presentation the M-002 API must serve |
| M-002-A / M-002-B pitches (`specs/pitches/`) | Shaped-draft delivery scope for §5–§7 `[M-002]` material; Spec 1 contracts land in `docs/openapi.yaml` in the same change as implementation |
| [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md) | Realization detail; §10 is the M-002 delta companion to §5–§7 here |

Authority order (methodology §11.3): Product > IA > Journeys for ontology and flow; SRS owns
requirements; OpenAPI owns schema shape; ADRs own decisions; research and drafts are
non-authoritative. Where this document and an Accepted ADR disagree, the ADR prevails and
this document is corrected.

## 2. Purpose and quality goals

The backend domain owns the API surface, orchestration, business workflows, and integration
mediation (methodology §6.2). It is the only writer of Investment Core state and the
enforcement point for product invariants — Dual-Track separation, only-accepted evidence,
provenance, owner isolation. Prompts and UI copy never enforce these; the service layer does.

Ranked quality goals (arc42 §1/§10): (1) correctness of investment records and provenance;
(2) owner isolation and security of ingress; (3) honest degradation — stale-labelled
 directory/legacy-cache data, fail-closed governed EOD,
distinct not-found vs unavailable, no fabricated data; (4) quota and cost discipline on
external providers; (5) evolvability by milestone without rewrites, via modular-monolith seams.

## 3. Constraints

- Python 3.10+ (Docker/Studio 3.11, spec-trace CI 3.12), Flask 3.1.1, MongoDB, Redis.
  Verified against `requirements.txt` and `IaC/Dockerfile.api` at the baseline.
- Modular monolith; no new container for M-002 (ADR-SYS-003 Proposed, assumed — §10).
- Agent runs in-process; there is no separate agent service. Any topology diagram showing a
  standalone agent container (e.g. `agent:7000`) is stale; correcting it is a separate
  doc-sync item.
- Secrets only via `.env` / Azure Key Vault. Config cascade: base YAML →
  `config.{APP_ENV}.yaml` → environment variables → Key Vault, respecting
  `CONFIG_ENV_OVERRIDE_MODE`.
- Coverage non-regression gate `pytest tests/ --cov=src --cov-fail-under=56`; PEP 8; no
  lint/format tool added without Product Owner approval; tests mock network, LLM, and DB.
- Absolute imports from the `src` root; extend rather than mutate (new modules plus factory
  registration); composition over inheritance except `BaseService`,
  `MongoGenericRepository`, `CacheBackend`.
- Streaming contract is SSE-over-fetch. Legacy Socket.IO remains registered server-side
  (Appendix A) but must not be used for new features; the frontend carries no
  socket.io-client. Retirement of the server-side registration is a backend gate, not done.

## 4. C2 — Backend container in the system

```mermaid
flowchart LR
  SPA[SPA Z1-Z4] -->|HTTPS JSON + SSE-over-fetch| API[Backend API<br/>Flask modular monolith]
  API --> AG[Agent graph<br/>in-process]
  API --> MDB[(MongoDB)]
  API --> RDS[(Redis cache/locks)]
  AG --> LLM[LLM providers<br/>OpenAI / Grok fallback]
  API --> EODHD[EODHD<br/>M-002 governed provider]
  API -.->|retiring for governed paths| YF[Yahoo Finance]
  API -.->|Target M-000-A| AUTH0[Auth0 + BFF session]
```

Container responsibilities: HTTP contract and edge validation; identity context (visitor
cookie `[M-002]`, BFF session `[Target: M-000-A]`); domain services; ELT ingestion runtime
— machine-readable validation before acceptance, accepted upload files to bronze GridFS
in MongoDB, silver evidence extracted from bronze, EODHD data conformed to provider
silver, non-accepted submissions discarded with only short-term lightweight outcome
metadata `[PO-DECIDED: D1/C5]` (data domain owns the pipeline design); provider adapters
with quota discipline; agent hosting and tool gateway; health and observability surface.

Non-responsibilities: rendering and UX state (frontend), reasoning policy and prompts
(agent domain), schema and retention policy (data domain), deployment topology
(operations/IaC).

## 5. C3 — Component decomposition and layering

```
routes (blueprints, one per domain)        HTTP, edge validation, outcome/error mapping. No logic.
  middleware                               request context, identity, CSRF, correlation id.
services (BaseService)                     orchestration, invariants, classification, policy.
  adapters (providers, parsers)            external I/O isolated, with fixture doubles.
repositories (src/data/repositories/)      Mongo/Redis access only, GridFS included. Owner-filtered.
factories                                  wiring: service/repository factories, ModelClientFactory.
config (src/utils/config_loader.py)        cascade in §3; governed config files (source policy).
```

Dependency rules (reviewable; today enforced by convention only — Appendix A):

1. routes → services → repositories → DB. No upward or skipping imports: routes never
   import repositories; services never import routes or Flask request objects.
2. All data access through `src/data/repositories/` — GridFS access only through
   `BronzeGridFsRepository`, never the GridFS driver from a service; collection
   existence via `db.command("listCollections")`, not `list_collection_names()`.
3. Agent tools call services through the thin gateway; tools and agent never touch Mongo,
   providers, or the filesystem directly.
4. Adapters are the only modules performing external network I/O; each has a timeout,
   typed error mapping, and a CI fixture double.
5. Typed `DomainError(code, http_status)` raised in services, mapped once in routes; no
   silent `None`/`[]` swallowing. M-002-A hardens `SymbolsService` accordingly.
6. Owner scoping in the service layer: every owner-keyed repository call carries
   `owner_id`; a cross-owner read on M-002 paths returns 404, never an existence-leaking
   403 (ADR-SYS-001 pattern; current workspace/session/conversation routes still return
   403 — Appendix A).
7. New capability = new module plus factory registration; do not mutate shared bases to fit.

## 6. Domain module map (system → domain-specific)

| Module area | Components | Status |
|---|---|---|
| Platform/API | health, config, models endpoints; error mapping; correlation/logging | `[Current]` (health is a static stub today — Appendix A) |
| Chat & agent hosting | chat routes, SSE streaming, session/STM, tool gateway, `ModelClientFactory` | `[Current]` |
| Market data (legacy) | Yahoo-backed quotes/search, Redis cache | `[Current, retiring for governed paths]` |
| Identity | `visitor_context`, `csrf_guard` `[PO-DECIDED: D4 double-submit]`; later Auth0 BFF, role mapping, claim migration | `[M-002 B1]` / `[Target: M-000-A]` |
| Symbol directory | `symbols_routes`, `SymbolDirectoryService`, EODHD adapter, `SymbolRepository`, sync CLI, `ProviderQuotaService` | `[M-002 A1]` |
| Market EOD | `market_routes`, `MarketDataService`, `EodBarRepository`; `previousClose` labelled, price bands null `[PO-DECIDED: D6]`; index bars `[PO-DECIDED: D7]` | `[M-002 A2]` |
| Investment lifecycle | `investment_stage_routes`, `InvestmentStageService` (guarded `transition()` seam), `InvestmentStageRepository`; aggregate = current stage + history + track + Core refs per owner+symbol `[PO-DECIDED: D2]`; M-002 creates the Insights stage and current focus only | `[M-002 A1]`; transitions `[Target: M-005+]` |
| Evidence ELT | `evidence_routes`, `EvidenceIngestionService` (validation/classification), `EvidenceExtractionService` (silver extraction from bronze), `SourcePolicyService`, validation/extraction parsers (manual/json/csv/xlsx/link), `BronzeGridFsRepository` (bronze GridFS, accepted upload files only), `EvidenceRepository` (silver evidence), lightweight outcome-metadata store `[PO-DECIDED: D1/C5]` | `[M-002 B2]` |
| Insights | curation of accepted evidence, AI attribution | `[Target: M-003]` |
| Thesis/Decision/Portfolio | multi-stance thesis, Decision gate command, Position creation on Pass only | `[Target: M-005–M-007]` |
| Monitoring/Journal | drift signals, journal records | `[Target: M-010–M-012]` |
| Company 360° | fundamentals adapter reuse (quota/provenance pattern from M-002) | `[Target: M-014]` |

Sequencing rule: B1 identity foundation first (symbol attachment needs an owner), then
Pitch A Spec 1 (A1+A2) and the remainder of Pitch B Spec 1 (B2) in parallel on disjoint
collections; each pitch's Spec 2 frontend (A3, B3) starts only after its own Spec 1
contracts land in `docs/openapi.yaml`, and B3 additionally follows A3 (Pitch B depends
on Pitch A intake). Unqualified "Spec 1"/"Spec 2" below means the owning pitch's spec.
Runtime sequences: Runtime Flows M-002 sections.
Entities and indexes: data domain M-002 fill.

### 6.1 Investment lifecycle realization `[PO-DECIDED: D2]`

The `investment_stages` aggregate intentionally *realizes the investment lifecycle*; the
name is not an ontology collision. One aggregate per owner+symbol lifecycle instance holds
`current_stage` (insights → thesis → decision → portfolio → monitoring → journal), `track`
(A Research Sandbox / B Execution Portfolio), an append-only `history` of stage transitions,
`is_current_focus` (the Z2/Z3 restore pointer — a pointer, not a stage), and `refs` to Core
objects (`case_id`, `thesis_id`, `decision_id`, `position_id`). Thesis ≠ Position ≠ Case is
preserved: they are referenced Core objects, never fields that replace them. Living Thesis
remains a capability, not a stage value. Investment Case remains an optional binder, never
required. The normative glossary, aggregate shape, indexes, and transition table live in the
data domain M-002 fill; the backend commitments are:

- The stored `current_stage` and `track` are authoritative, never derived at read
  time from `refs`, evidence presence, history replay, the URL, or UI state.
- `InvestmentStageService` is the only writer of `current_stage`, `track`, and `history`.
  Transitions validate from→to against the data-domain transition table, append history,
  and bump `version` (optimistic concurrency; stale write → 409 `stage_conflict`).
- M-002 exposes create/focus/read only. No transition endpoint is exposed in M-002;
  `transition()` exists as the guarded internal seam later milestones extend, each
  transition shipping with its milestone's spec, tests, and OpenAPI change.
- Dual-Track invariant: Track A writes never mutate Track B risk. Only the Decision-gate
  Pass transition (M-006) flips `track: A→B` and creates a Position. Gate atomicity
  (ADR-SYS-002, Mongo transactions) remains open and must be decided before M-006, not
  pre-built in M-002.
- Evidence records carry `investment_stage_id` in addition to `(owner_id, symbol)`, so
  provenance joins the lifecycle instance that gathered them.

## 7. M-002 backend realization (Spec 1 scope)

Components per §6; runtime sequences in Runtime Flows; entities in the data domain.
Backend-specific commitments:

- **Quota as architecture:** `ProviderQuotaService` ledger per (provider, UTC day),
  incremented before the call, budget 18/20 by default (reserve 2 of the EODHD Free
  20 calls/day). Interactive search/read paths burn zero external quota. The live EODHD
  gate is **closed** (2026-12-28, Product-Owner-verified REST API-key call); exact
  HOSE/HNX/UPCoM coverage and index codes remain to be recorded as Pitch A Spec 1
  evidence (recording them does not reopen the closed gate), and the key is
  never stored in docs or fixtures `[PO-DECIDED: D7]`.
- **Approval gate:** `SourcePolicyService` evaluates the declared source/host against the
  config-governed allowlist `config/source_policy.yaml`
  `[PO-DECIDED: D9 seed: EODHD, Vietstock, HOSE/HNX/SSC; exact hostnames verified in Spec 1]`.
  Approval transport is a stateless HMAC token with re-POST of the same payload
  `[PO-DECIDED: D3]`; content validation runs strictly after approval, except the
  enumerated edge checks Spec 1 must list explicitly.
- **Validation, classification, bronze → silver:** machine-readable validation
  (accepted format, parseability, required fields, ingress safety) runs **before**
  acceptance and before extraction, after the approval gate. Policy/security/format
  failure → rejected; readable but incomplete/mismatched → needs_attention; valid →
  accepted. Outcomes are domain results (200/201), not HTTP errors. On acceptance an
  upload file is landed as the original file in **bronze GridFS** through
  `BronzeGridFsRepository` and `EvidenceExtractionService` **extracts the silver
  evidence from that bronze object**, persisting it via `EvidenceRepository` with
  provenance linking back to the bronze GridFS id; an accepted manual entry or link
  reference persists directly as silver evidence. EODHD symbols/EOD are **provider
  silver** alongside extracted user evidence, never a user evidence row. Only
  accepted evidence persists or is exposed/listable as evidence — the bronze file is
  an owner-scoped source artifact, not an evidence read surface. A non-accepted
  payload is discarded (never landed in bronze, never extracted) with the outcome
  and reason codes returned and only **short-term lightweight outcome metadata**
  retained; no heavy audit trail is built for this in the short term
  `[PO-DECIDED: D1/C5]`. Landing plus extraction is one ingestion outcome owned by
  `EvidenceIngestionService`: a failure in either leaves no silver evidence and no
  orphan bronze object (compensating GridFS delete).
- **Ingress safety:** 5 MB size cap and drafted manual/link field sets
  `[PO-DECIDED: D5]`; magic sniffing; xlsx zip-bomb guards; in-memory validation
  parse; no local-disk writes (the only durable file write is the accepted upload
  landing in bronze GridFS, read back as a stream for extraction); no
  macro/formula execution; link mode never fetches the URL.
- **Idempotency:** optional `Idempotency-Key`, 24 h outcome replay, no retry
  semantics; a replayed accepted upload lands no second bronze file and duplicates
  no silver evidence.
- **Identity partition:** silent `dp_visitor` cookie (HttpOnly, SameSite=Lax) resolves to
  `owner_id = "visitor:<id>"` in `visitor_context`; routes never read the cookie directly.
  This is partitioning, not authenticated isolation (SNR-3.2.2 ≠ SNR-3.2.1). It is a
  scoped exception to ADR-SYS-001's pre-auth Core-write block, covering only
  Insights-stage intake (aggregate creation/focus at `insights`/Track A, accepted
  silver evidence with its bronze GridFS source file, and short-term lightweight
  outcome metadata `[PO-DECIDED: D1/C5]`) — no transitions or
  Thesis/Decision/Position writes —
  and ends at the M-000-A claim migration. Double-submit
  CSRF (`dp_csrf` cookie echoed as `X-CSRF-Token`, constant-time compare) guards all
  cookie-authenticated mutations and carries into the M-000-A BFF session
  `[PO-DECIDED: D4]`.
- **No silent fallback:** EODHD failure never falls back to yfinance; absent price bands
  stay null with `previousClose` labelled separately `[PO-DECIDED: D6]`. Degradation
  is flow-specific: the symbol directory is served stale-labelled (`as_of` + stale
  flag on search/resolve), while governed EOD fails closed — past-freshness bars are
  not served and quota/provider failure returns 503 (Pitch M-002-A row A3-D3);
  degraded (503) is distinct from not-found (404).

## 8. API contract governance

`docs/openapi.yaml` is the executable contract and prevails for schema shape (methodology
§11.3); per the constitution's same-change rule it is updated in the same change set as any
API surface change. The M-002 surface below is a sketch to land in OpenAPI with Spec 1
implementation — until then it is design intent, not contract:

```
GET  /api/symbols?q&limit                   200 {items:[SymbolSummary], as_of, stale} | 503
GET  /api/symbols/{ticker}                  200 Symbol{..., as_of, stale} | 404 symbol_not_found | 503 directory_unavailable
PUT  /api/investment-stages/current/symbol  200 InvestmentStage | 404 | 403 csrf
GET  /api/investment-stages/current         200 InvestmentStage|null
GET  /api/investment-stages                 200 [InvestmentStage]
GET  /api/investment-stages/{symbol}        200 InvestmentStage | 404
// POST /api/investment-stages/{symbol}/transitions  [Target: M-005+, not exposed in M-002]
GET  /api/market/prices/{ticker}            200 PriceSeries{source,retrieved_at,trading_date,bands:null} | 404 | 503 (fail-closed: no stale bars served)
POST /api/evidence                          201 accepted | 200 awaiting_approval/needs_attention/rejected | 400/413/415 | 403
GET  /api/evidence?symbol&cursor            200 [EvidenceItem+provenance]
security: cookieAuth (dp_visitor) on investment-stage/evidence; symbols/prices public-read (personal deployment)
```

Error taxonomy: `symbol_not_found` 404 · `directory_unavailable` /
`market_data_unavailable` / `quota_exhausted` 503 (+`Retry-After`) · `validation_error`
400 · `payload_too_large` 413 · `csrf_failed` 403 · `stage_conflict` 409 (future
transitions) · outcome reason codes `missing_fields`, `symbol_mismatch`,
`unsupported_format`, `corrupt_file`, `oversized`, `invalid_url`, `policy`,
`source_rejected`. The frontend client allowlist (health/config/models/chat today) extends
only with these contracts; the JSON-only client gains a governed multipart path for
evidence upload (frontend technical-design delta).

## 9. Cross-cutting realization

| Concern | Realization | Status |
|---|---|---|
| Identity/isolation | visitor cookie → BFF session; `owner_id` everywhere; 404 cross-owner on M-002 paths | `[M-002]` / `[Target: M-000-A]` |
| CSRF | double-submit on cookie mutations `[PO-DECIDED: D4]` | `[M-002]` |
| Config/secrets | cascade §3; provider keys env/Key Vault only | `[Current]` |
| Errors | typed `DomainError`, single mapping point, taxonomy §8 | `[Current]` → `[M-002]` (dual error shapes today — Appendix A) |
| Logging/observability | structured logs, correlation id, honest health; metrics/tracing (OI-5) deferred | `[Current, partial]` / deferred |
| Caching | Redis TTL caches + labelled stale on the legacy live path; governed EOD fails closed past freshness (§7); cache is never the system of record | `[Current]` / `[M-002]` |
| Rate limiting | OI-2 deferred; the provider quota ledger is outbound discipline, not inbound limiting | deferred |
| Testing | pytest, mocked network/LLM/DB, coverage gate 56; M-002 adds isolation, quota, classification, parser-safety, and D1/C5 bronze-GridFS/silver-extraction suites (accepted file in bronze with provenance-linked silver; non-accepted payload nowhere, lightweight outcome metadata only); requirement row IDs in test names | `[Current]` / `[M-002]` |
| Deployment | Docker/Compose (Mongo 5.0, Redis 6.2), Helm/Terraform exist; production/canary/Key Vault injection not proven — operations owns | `[Current, gaps]` |

## 10. Architecture decisions, risks, and open decisions

Decisions affecting the backend: ADR-SYS-001 identity/isolation (Accepted in part; role
mapping OI-1 open) · ADR-SYS-002 Decision gate (Proposed; atomicity open) · ADR-SYS-003
modular monolith (Proposed; this document assumes it) · ADR-SYS-004 ELT/records (Accepted)
· ADR-SYS-005 external AI access (Proposed; no backend surface until decided) ·
ADR-AGENT-001 Accepted, ADR-AGENT-002–005 Proposed-but-implemented.

Risks and debt:

- Ratification debt: ADR-SYS-002/003/005 and ADR-AGENT-002–005 describe built or assumed
  behaviour ahead of decided architecture. This document records the assumption; it does
  not ratify it.
- Legacy Yahoo path and unsourced `market_data` rows must never surface as governed evidence.
- `SymbolsService` error-swallowing and unreachable-over-HTTP paths: harden in A1, do not extend.
- MongoDB 5.0 standalone is end-of-life and has no multi-document transactions; this
  interacts with Decision-gate atomicity at M-006. Decide before the gate build.
- The backend has no `DECISIONS/` folder. Whether backend decisions get an ADR-BACKEND-*
  home or route via ADR-SYS remains open; D8 scoped this fill to M-002 and did not settle it.

Open items carried into the pitch Spec 1s (not D1–D9): exact D9 allowlist hostnames;
manual/file declared-source posture assignment (typed name never confers
`predefined`); the short retention period for D1/C5 lightweight outcome metadata
and its statement against SR-4.4.4, and the exact bronze GridFS file-metadata
fields (data domain owns the schema); the enumerated pre-approval edge-check
list; recorded EODHD coverage/index-code evidence (gate closed 2026-12-28); stream-abort
semantics; role mapping OI-1; gate atomicity; README topology correction.

## 11. Traceability

| Design element | SRS | Pitch slice | ADR/DDR | PO decision |
|---|---|---|---|---|
| Visitor partition + CSRF (§6, §7) | SNR-3.2.2 | B1 | ADR-SYS-001 (pattern) | D4 |
| Symbol directory, search, attach (§6, §8) | SR-4.2.1 | A1/A3 | DDR-003 | D2 (lifecycle aggregate) |
| On-demand EOD, bands null (§6, §7) | SR-4.1.1 | A2 | ADR-SYS-004 | D6, D7 (gate closed) |
| Evidence ingestion, approval, outcomes, bronze GridFS → silver extraction (§6, §7, §8) | SR-4.4.1–4.4.4, SR-9.1.3, SNR-3.3.1, SNR-4.1.1 | B1/B2/B3 | ADR-SYS-004 (D1/C5 amendment), DDR-004 | D1/C5, D3, D5, D9 |
| Investment lifecycle aggregate (§6.1) | SR-9.1.1/9.1.2 (M-003 consumption) | A1 (create/focus only) | ADR-SYS-002 (Proposed, transitions) | D2 |
| Chat/agent hosting (§4, §6) | agent SRS | — | ADR-AGENT-001 (+002–005 Proposed) | — |
| This document's promotion scope (§1) | — | Spec 1 | methodology §7.3/§9.5/§12.5 | D8 |

## Appendix A. As-built state (extraction-verified @ c916b2b)

Composition root `src/web/api_server.py` (`APIServer`); 7 blueprint factories in
`src/web/routes/` (health stub, chat/config, models, users, workspaces, sessions,
conversations) plus Socket.IO registrars (`src/web/sockets/chat_events.py`, still registered
server-side; no frontend client); frozen `APIRouteContext` dependency injection. Services:
Chat, Conversation, Session, Workspace, User, Symbols (unreachable over HTTP),
RuntimeReconciliation (operator-only, no blueprint). 18 domain repositories plus Redis cache
in `src/data/repositories/`; only workspace/session/conversation/symbol/user/chat are
exercised — portfolio/position/trade/watchlist/account/idea/snapshot/indicator repositories
are dormant (no service or route). OpenAPI v1.4.0 at `docs/openapi.yaml`, 28 operations,
caller-set `X-User-ID` header on workspace/session/conversation routes (missing → 400;
ownership violation → 403 today), no securityScheme, no symbols/market/evidence paths.
`GET /api/health` is a static `{"status":"healthy"}` stub; §9 health aggregation is target
behaviour, and probes today prove process-up only.

Debt M-002 will hit: dual error shapes (management codes vs ad-hoc `{'error'}`), no global
error handler, untyped config dict, hardcoded `SECRET_KEY` default, no structured
logging/correlation/metrics, no backend CI/coverage gate enforcement, MongoDB 5.0
standalone end-of-life (no multi-document transactions — the gate-atomicity constraint),
single eventlet worker, layering enforced by convention only (no import test). Target
statements in §5–§9 must be read against this appendix: `[M-002]` and `[Target]` material
is not implemented at the baseline.

## Revision history

| Version | Date | Author | Notes |
|---|---|---|---|
| 0.1 | 2026-12-28 | Muse (research/assistant), Product Owner decisions D1–D9 applied | Initial M-002 targeted/scoped fill (D8): C2→C3 boundaries, layering rules, module map, `investment_stages` lifecycle realization (D2), M-002 realization and API governance sketch, cross-cutting table, traceability, as-built appendix @ c916b2b. Companion Runtime Flows and data-domain M-002 fills land in the same promotion change set |
| 0.2 | 2026-12-29 | Muse (researcher/assistant) | Consistency pass with the refinement: stored stage/track authoritative (§6.1), directory stale-labelled vs EOD fail-closed (§7, §8 sketch, §9), scoped pre-auth exception (§7), per-pitch Spec 1/Spec 2 sequencing (§6), EODHD gate-closed wording (§7). |
| 0.3 | 2026-12-29 | Muse (researcher/assistant) | D1/C5 reconciliation (Emily, 2026-12-29): Evidence ELT module map gains `EvidenceExtractionService` and `BronzeGridFsRepository`; §7 now runs machine-readable validation before acceptance/extraction, lands accepted upload files in bronze GridFS, extracts silver evidence from bronze alongside EODHD provider silver, discards non-accepted payloads with outcome/reason codes and only short-term lightweight outcome metadata (no heavy audit trail in the short term), and exposes only accepted evidence; identity exception, testing, open items, and traceability aligned. |
