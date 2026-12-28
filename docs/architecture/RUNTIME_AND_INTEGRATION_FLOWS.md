# Runtime and Integration Flows

## Document Control

| Field | Value |
|---|---|
| Document | Runtime and integration flows — dynamic architecture view |
| Path | `docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` |
| Version | 1.0 |
| Date | 2026-12-28 |
| Status | Authoritative for the current as-built runtime and the M-002 target flows in this document. Full-application flows beyond M-002 are marked target/roadmap and are not claimed as built (Product Owner decision D8, 2026-12-28: M-002 targeted/scoped fill). |
| Baseline | Repository `features/m002-data-hub-ingestion` at `c916b2b` for all `[Current]` statements |
| Viewpoint | ISO/IEC/IEEE 42010 dynamic view; arc42 §6 Runtime View; C4 dynamic diagrams expressed as UML sequence, activity, and state views in Mermaid, per the [documentation methodology](../study-hub/project-documentation-and-specification-methodology.md) §5.5, §9.2–§9.3, §11.2 |
| Standards stance | Aligned to ISO/IEC/IEEE 42010 and arc42 §6. Not a certification claim. |
| Owns | Dynamic workflows: request lifecycle, chat streaming, agent invocation, identity runtime, market-data runtime, evidence ingestion runtime, investment lifecycle runtime, data access and caching at runtime, health and failure behaviour |
| Must not own | Static structure (owned by [System Overview and Boundaries](./SYSTEM_OVERVIEW_AND_BOUNDARIES.md) and the domain architecture documents), requirements prose (owned by the [Master System SRS](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md)), schema shape (owned by the executable contract, [OpenAPI](../openapi.yaml), which prevails), deployment manifests, runbook steps |
| Governing references | [Product Specification](../system/PRODUCT_SPECIFICATION.md) > [Conceptual IA Map](../system/CONCEPTUAL_IA_MAP.md) > [User Journeys with Wireframes](../system/USER_JOURNEYS_WITH_WIREFRAMES.md) for product ontology and flow; Master System SRS Draft 0.3.9 for requirements; [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) (Accepted in part), [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) (Accepted), [ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md), [ADR-SYS-003](./DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md), [ADR-SYS-005](./DECISIONS/ADR-SYS-005-EXTERNAL-AI-AGENT-ACCESS.md) (Proposed); [DDR-003](../domains/frontend/design-decisions/DDR-003-a3-d1-symbol-intake.md) and [DDR-004](../domains/frontend/design-decisions/DDR-004-b3-d1-evidence-desk.md) (decided) |
| Companion documents | [Backend Architecture](../domains/backend/ARCHITECTURE.md) and [Backend Technical Design](../domains/backend/TECHNICAL_DESIGN.md) own backend components and rules; [Data Architecture Design](../domains/data/ARCHITECTURE_DESIGN.md), [Data Technical Design](../domains/data/TECHNICAL_DESIGN.md), and [Data Policy and Constraints](../domains/data/POLICY_AND_CONSTRAINTS.md) own the data model, pipeline design, and policy. This document states each runtime fact once and points to the owning document instead of restating it. |

### Stakeholders and concerns (ISO/IEC/IEEE 42010)

| Stakeholder | Concern addressed by this view |
|---|---|
| Product Owner | Which flows are built, which M-002 delivers, and which remain roadmap — with no future flow presented as built |
| Backend and data developers | The runtime contract each M-002 slice must implement: ordering, outcomes, error branches, quota and provenance behaviour |
| Frontend developers | The interaction contract: streaming transport, cookie and CSRF handling, outcome rendering, degraded states |
| Security reviewer | Identity partitioning, CSRF, source-approval ordering, file and link safety at runtime |
| Operations | Health and degraded-state semantics, failure taxonomy, what a probe does and does not prove |

### Status labels and reading rules

Every flow, diagram, and participant carries one status label. A statement without a label
inherits the label of its section heading.

| Label | Meaning |
|---|---|
| `[Current]` | Implemented at `c916b2b`; verified against the code at that baseline |
| `[M-002]` | Target flow that Milestone M-002 (Pitches A and B) delivers; authoritative as the M-002 runtime contract, not yet built |
| `[Target: M-nnn]` | Phase 1/2 target owned by the named later milestone; roadmap, not built |
| `[Future]` | Beyond Phase 2; named only so no flow is silently assumed |
| `[PO-DECIDED: Dn]` | Decided by the Product Owner on 2026-12-28 (decisions D1–D9, §12.1); applied in this document |

Reading rules, per methodology §9.3: every diagram is labelled current, M-002, target, or
transition; actors and stores use Canonical Glossary names (methodology §6.2); error and
timeout branches are part of the flow, not footnotes. Where current behaviour diverges from
the M-002 or target contract, both are stated and the divergence is named — the target is
never written as if it were the present.

### Authority and conflict rule

Product, IA, and Journeys govern ontology and flow; the SRS owns requirements; ADRs own
decisions; the OpenAPI contract owns schema shape and prevails over prose. If this document
and the contract disagree on payload shape, the contract wins and this document is
reconciled. Research and study-hub material (including the methodology itself, which is a
target-state proposal by its own §9.2) is non-authoritative input; the constitution is the
non-negotiable layer. Known stale sources that this document does **not** follow: the README
topology showing a separate `agent:7000` service (the agent runs in-process, §1), and the
System Overview baseline figures and identity figure that predate `c916b2b` and contradict
the BFF session text of ADR-SYS-001 — the BFF text governs (§5.4).

## 1. Runtime context and participants

Static definition lives in [System Overview and Boundaries](./SYSTEM_OVERVIEW_AND_BOUNDARIES.md)
(C4 Level 1/2); this section only fixes the runtime participants the sequences below use.
Component internals are owned by the [Backend Architecture](../domains/backend/ARCHITECTURE.md)
and [Data Architecture Design](../domains/data/ARCHITECTURE_DESIGN.md).

| Participant | Runtime role | Status |
|---|---|---|
| SPA (React/Vite, Z1–Z4 shell) | `fetch` only inside `platform/api` and `platform/stream`; SSE-over-fetch streaming; no `socket.io-client`, WebSocket, or `EventSource` | `[Current]` |
| Backend API (Flask modular monolith) | Routes → services → repositories; the agent runs **in-process** in the same deployable | `[Current]` |
| Agent (LangChain/LangGraph) | ReAct loop; tools reached only through a thin gateway; MongoDB checkpointer for short-term memory | `[Current]` |
| MongoDB | Application data, sessions and checkpoints, symbols; M-002 adds the symbol directory, EOD bars, evidence, `investment_stages`, and the provider quota ledger | `[Current]` / `[M-002]` |
| Redis | Cache for quotes and tool results; short-lived locks | `[Current]` |
| LLM providers | OpenAI primary, Grok fallback, selected through `ModelClientFactory`; only these two are supported | `[Current]` |
| Market providers | Yahoo Finance on-demand today; EODHD becomes the governed directory and EOD source in M-002-A, with **no silent Yahoo fallback** on governed paths after that | `[Current]` → `[M-002]` |
| Visitor cookie partition | Silent pre-auth owner scope for M-002 data (§5.2) | `[M-002]` |
| Auth0 + BFF session | Authenticated identity and per-user isolation (§5.4) | `[Target: M-000-A, after M-002]` |

## 2. Request lifecycle (generic)

Purpose: the one request path every endpoint follows, so domain flows below only state
their deltas. Transition-state diagram: `[Current]` structure with `[M-002]` additions marked.

```mermaid
sequenceDiagram
  participant SPA
  participant API as Backend routes
  participant SVC as Services
  participant REPO as Repositories
  participant DB as MongoDB / Redis
  SPA->>API: HTTPS JSON (same-origin credentials)
  API->>API: edge validation, request context [M-002: visitor_context, csrf_guard]
  API->>SVC: typed command/query (no raw request objects)
  SVC->>REPO: owner-scoped access [M-002: owner_id on every owner-keyed query]
  REPO->>DB: query / upsert
  DB-->>REPO: result
  SVC-->>API: result or typed DomainError(code, http_status)
  API-->>SPA: JSON + standard status; domain outcomes are not HTTP errors (§10)
```

Rules:

- One blueprint per domain; routes validate at the edge and pass typed commands or queries
  to services; services own consistency boundaries; all persistence goes through
  repositories (§9).
- Services never swallow errors into `None` or `[]`. That defect in current symbol
  resolution is exactly what M-002-A removes: unresolved and unavailable are distinct,
  typed outcomes (§6.3).
- Cross-owner access on M-002 and later paths returns **404 with nothing revealed**, never
  a 403 that confirms existence (ADR-SYS-001 pattern). `[Current]` divergence: existing
  workspace, session, and conversation routes take a caller-set `X-User-ID` header
  (missing → 400) and return **403** on ownership violation today; chat and user routes
  take no identity at all. The 404 rule is the contract for new M-002 paths and the
  migration target for existing ones, not a description of today's behaviour.
- Configuration resolves base YAML → environment overlay → environment variables → Key
  Vault. Secrets never appear in code, logs, or fixtures.

## 3. Chat and streaming interaction `[Current]`

- Chat is `POST` with SSE over `fetch` (`Response` + `stream_with_context`); token and
  tool events stream to the SPA. This is the only streaming contract for new features.
  Legacy Socket.IO handlers are still registered server-side although the frontend client
  is gone; retiring them is a backend gate that has not yet been done, and no new feature
  may use them. There is no WebSocket runtime flow; the skeleton's planned "WebSocket
  Event Flow" section is retired by this document. Revisit only through an ADR.
- Model selection and fallback happen inside `ModelClientFactory`. Provider failure
  degrades to the fallback model, then to a typed error event — never a hung stream.
  `[Current]` limit: provider fallback is wired on the legacy non-ReAct path; the ReAct
  path's fallback behaviour must not be assumed until verified in its spec.
- Session short-term memory persists through the MongoDB checkpointer; the frontend holds
  no authoritative conversation state. `[Current]` limit: the UI does not yet send a
  `conversation_id`, so checkpoint continuity is not exercised end to end.
- Stream mechanics today have no event ids, heartbeat, resume, or server-side cancel; the
  frontend's 60-second idle timeout is a stopgap. Cancellation semantics — client abort
  stops model and tool work and never persists a partial assistant turn as complete — are
  the required contract and an open item to verify and close (§12.2), not a built
  guarantee.
- The Z4 AI companion explains, prepares, and retrieves; it never writes Investment Core
  objects without explicit user promotion (Product/IA rule). The runtime enforcement point
  is the service layer, not the prompt. `[Target: promotion commands M-003+]`

## 4. Agent invocation and tool orchestration `[Current]`, boundaries `[Target]`

Purpose: how a chat turn reaches tools without any tool touching storage or providers
directly. Current-state diagram; the boundary rules below it include target statements.

```mermaid
sequenceDiagram
  participant API
  participant AG as Agent graph (in-process)
  participant GW as Tool gateway
  participant SVC as Domain services
  participant LLM as LLM provider
  API->>AG: invoke(session, message, context pack)
  loop ReAct
    AG->>LLM: reason (versioned prompt assets)
    LLM-->>AG: tool call / structured output
    AG->>GW: normalized tool context
    GW->>SVC: service call only — tools never touch DB or providers directly
    SVC-->>GW: result, with provenance where data-bearing
    GW-->>AG: observation / mutation receipt
  end
  AG-->>API: streamed answer, AI-assisted attribution where applicable
```

- `[Current]` the agent has four read-only tools and writes nothing. Only ADR-AGENT-001 is
  Accepted; ADR-AGENT-002–005 are Proposed-but-implemented, so this flow describes built
  behaviour, not yet ratified architecture. Ratification is an open item (§12.2).
- M-002 adds **no** agent write path. The agent may later *read* evidence through the
  query side of `EvidenceIngestionService`; it never ingests. Agent-driven inline ELT is
  excluded from the target state (see [Data Architecture Design](../domains/data/ARCHITECTURE_DESIGN.md)).
- External AI agent access ([ADR-SYS-005](./DECISIONS/ADR-SYS-005-EXTERNAL-AI-AGENT-ACCESS.md),
  Proposed) is `[Future]`; no runtime flow is defined until that ADR is decided.

## 5. Identity runtime

### 5.1 Today `[Current]`

There is no authenticated identity in the product path. Existing routes use the caller-set
`X-User-ID` header described in §2, or no identity. Health, config, and model endpoints
form the public surface alongside chat. Nothing in this section's later subsections is
built yet.

### 5.2 Pre-auth visitor partition `[M-002: Pitch B slice B1, SNR-3.2.2]`

- The first M-002 API call without a cookie mints an opaque UUIDv4 visitor id and sets
  `dp_visitor; HttpOnly; SameSite=Lax; Path=/api; Max-Age=180d` (plus `Secure` outside
  local development). It is silent: no login or profile UI, and the frontend never sends
  `X-User-ID` on M-002 paths.
- `visitor_context` middleware resolves `owner_id = "visitor:<id>"`; routes never read the
  cookie directly, and every owner-keyed query carries `owner_id` (§2).
- An absent or invalid cookie on a write issues a new visitor id and proceeds — never a
  401 pre-auth. On a read it yields an empty result.
- Isolation is testable as a Done criterion of Pitch B: two cookies, zero cross-reads,
  and cross-owner reads return 404 (§2).
- This is partitioning, **not** authenticated isolation: SNR-3.2.2 must not be read as
  satisfying SNR-3.2.1.

### 5.3 CSRF `[M-002, PO-DECIDED: D4]`

`SameSite=Lax` alone is insufficient for cookie-authenticated mutations (evidence POST,
attach PUT). Decided D4: double-submit from M-002 onward — a non-HttpOnly `dp_csrf` cookie
echoed as the `X-CSRF-Token` header, compared in constant time by `csrf_guard` on every
mutation; failure is `403 csrf_failed` (§10). The same mechanism carries into the M-000-A
BFF session, where ADR-SYS-001 already requires CSRF: build once, reuse.

### 5.4 Auth0 and BFF session `[Target: M-000-A]`

Login runs through Auth0 with a BFF-held session cookie; role mapping is still open
(OI-1). The claim migration is designed in M-000-A, not here; its required shape is fixed
now so M-002 data can be claimed later: on first login with `dp_visitor` present, re-key
`evidence` and `investment_stages` from `owner_id visitor:<id>` to `sub:<sub>`, merge
append-only on conflict, expire the visitor cookie, and write an `owner_migrations` audit
record. Until M-000-A lands, visitor-cookie expiry does not delete evidence; that is a
documented risk carried openly, not silent data loss.

## 6. Market-data runtime

### 6.1 Today `[Current]`

Yahoo Finance is fetched on demand through the market service and agent tools and cached
in Redis; Alpha Vantage is optional and off. Chart prices in the SPA are MSW/dev fixtures
— there is no production price feed yet. The frontend never computes Vietnam price bands.

### 6.2 Symbol directory sync `[M-002: Pitch A slice A1, SR-4.2.1]`

- Operator/CLI-triggered; there is no cron. One sync calls EODHD
  `exchange-symbol-list/VN` (plus `INDX` for indices) — 1–2 calls against the 20/day Free
  quota. The live EODHD gate is **closed as of 2026-12-28**: the Product Owner verified a
  REST API-key call successfully. Exact HOSE/HNX/UPCoM coverage and index codes are
  recorded as Spec 1 evidence and fixtures; they are not a blocker, and the key is never
  stored in documents or fixtures.
- Entries upsert into `symbols` keyed by provider code. Delisted symbols are marked,
  never hard-deleted, so evidence links survive.
- The `provider_quota` ledger is incremented **before** the call, with a default budget of
  18 of 20 (reserve 2). Quota exhausted → skip the sync and serve the stale directory
  labelled with `as_of`.
- Each run is recorded (`directory_sync`); a failed sync keeps the last-good directory and
  health reports degraded (§10).
- Exchange and board labels are never fabricated: `exchange: null` when EODHD does not
  supply HOSE/HNX/UPCoM.

### 6.3 Symbol search, resolve, and attach `[M-002: Pitch A slices A1/A3, DDR-003]`

- Search `GET /api/symbols?q=` reads the local directory only — ticker-prefix plus
  name-contains, regex-escaped, limit 10, zero external quota. The entry point is the Z2
  symbol-picker typeahead only; there is no duplicate search surface, and the Z3 prompt is
  deferred (DDR-003).
- Resolve `GET /api/symbols/{ticker}` returns 200 with the entry, **404
  `symbol_not_found`** when unresolved (no attach is possible), or **503
  `directory_unavailable`** when the directory was never synced or the database is down.
  Degraded is never reported as not-found.
- Attach `PUT /api/investment-stages/current/symbol` validates the directory entry, then
  get-or-creates the `investment_stages` lifecycle aggregate for (owner, symbol) at
  `current_stage: insights`, `track: A`, with a creation history event, and sets it as
  the current focus `[PO-DECIDED: D2 — `investment_stages` realizes the investment
  lifecycle: current stage plus append-only stage history per owner and symbol. It is not
  a session and not a mere attachment record]`. Re-attaching an existing aggregate returns
  it unchanged — stage and history preserved — and only moves focus.
- The URL `/sandbox/:ticker` remains the navigation writer (ADR-FRONTEND-003); stored
  focus is a restore-on-load hint, never a redirect over an explicit URL.

### 6.4 On-demand EOD `[M-002: Pitch A slice A2, SR-4.1.1]`

- Cache-first against `eod_bars`, fresh until the next Vietnam trading day 15:30 ICT plus
  jitter. On a miss: quota check, then EODHD OHLCV for at most one year, then store bars
  with provenance and respond with `source`, `retrieved_at`, `trading_date`, and the VND
  thousands unit stated.
- Quota or provider failure with a stale cache serves the stale bars **labelled** as
  stale; without cache it returns 503 `market_data_unavailable`. There is never a silent
  Yahoo fallback on this governed path.
- Price bands `reference/ceiling/floor` are `null` — explicitly unavailable, never
  computed or invented. `previousClose` is shown separately labelled
  `[PO-DECIDED: D6]`.
- Index bars are in scope `[PO-DECIDED: D7]`, with the EODHD gate closed 2026-12-28 as
  recorded in §6.2. An unknown index code yields a directory-only entry with a degraded
  cue, never fabricated bars.

## 7. Evidence ingestion runtime (initial ELT) `[M-002: Pitch B slice B2, SR-4.4.1–4.4.4]`

The pipeline design, entity model, and policy are owned by the
[Data Architecture Design](../domains/data/ARCHITECTURE_DESIGN.md),
[Data Technical Design](../domains/data/TECHNICAL_DESIGN.md), and
[Data Policy and Constraints](../domains/data/POLICY_AND_CONSTRAINTS.md); backend component
rules are owned by the [Backend Architecture](../domains/backend/ARCHITECTURE.md). This
section is the runtime contract only. M-002 target-state diagram:

```mermaid
sequenceDiagram
  participant U as User (Z3 EvidenceDesk)
  participant API as Evidence routes
  participant POL as SourcePolicyService
  participant ING as EvidenceIngestionService
  participant DB as MongoDB
  U->>API: POST /api/evidence (manual | file json/csv/xlsx | link + metadata) + CSRF
  API->>API: edge validation only (size, type, symbol attached, declared source present)
  API->>POL: declared source/host on the pre-defined list?
  alt off-list, no approval yet
    POL-->>U: 200 awaiting_approval + submission_token (nothing validated or persisted)
    U->>API: re-POST same payload + approve|reject + token
    Note over API: reject → 200 rejected / source_rejected, terminal, nothing persisted
  end
  API->>ING: mode validation (only after approval)
  ING->>ING: classify accepted | needs_attention | rejected
  alt accepted
    ING->>DB: persist evidence + provenance (owner_id, symbol, investment_stage_id)
    ING-->>U: 201 accepted + evidence_id + provenance
  else needs_attention / rejected
    ING-->>U: 200 outcome + reason codes only (nothing persisted as evidence)
  end
```

Runtime rules:

- **Approval before validation** (SR-4.4.1): only edge checks precede the source-policy
  gate; content validation runs after approval. Spec 1 must enumerate the pre-approval
  edge-check list explicitly so the boundary is testable.
- The pre-defined source list is seeded with EODHD, Vietstock, and HOSE/HNX/SSC
  `[PO-DECIDED: D9]`; exact hostnames are verified and recorded in Spec 1.
- Approval transport is a stateless HMAC token binding payload hash, owner, and a
  10-minute expiry `[PO-DECIDED: D3]`. Re-POSTing the same payload with the token is the
  same submission, not a retry loop; no pending submission is stored server-side.
- Outcomes are one-shot and terminal: no in-flow resubmit or retry queue, no polling job,
  no column-mapping wizard (Pitch B no-gos). An optional `Idempotency-Key` (24 h) returns
  the original outcome on double-submit without creating retry semantics.
- File safety: extension plus magic-byte sniffing, a 5 MB cap `[PO-DECIDED: D5]`, xlsx
  zip-bomb guards, in-memory parsing, values only (no macros or formulas), never written
  to disk. Oversize is `413 payload_too_large`.
- Link mode accepts `https://` only, parses the host for policy, and **never fetches or
  scrapes** the target; structured metadata is required `[PO-DECIDED: D5 field set]`.
- Raw landing: non-accepted payloads are discarded; only metadata audit is retained
  `[PO-DECIDED: D1]`. The retention period for that audit metadata is set in Spec 1
  (§12.2).
- Provenance read `GET /api/evidence?symbol=` is cookie-scoped, newest first, cursor
  paginated. Source and posture (`predefined` | `user_approved`) are always shown,
  `received_at` is mandatory, `observed_at` is `null` when unknown and never invented,
  and confidence is positive-only in Phase 1 (ADR-SYS-004). Non-accepted outcomes are
  never listable: only accepted evidence exists as evidence.

## 8. Investment lifecycle runtime

The Product lifecycle is realized at runtime by the `investment_stages` aggregate: current
stage, append-only stage history, Dual-Track marker, and references to Core objects, per
owner and symbol `[PO-DECIDED: D2]`. The aggregate model is owned by the
[Data Architecture Design](../domains/data/ARCHITECTURE_DESIGN.md). Only Insights-stage
creation is M-002 (§6.3, §7); later milestones add guarded transitions through
`InvestmentStageService.transition()` — an explicit user command in which AI may prepare
material and the user promotes it. **No transition endpoint is exposed in M-002**, and the
flows below beyond Insights are roadmap, not built behaviour.

Purpose of the state view: fix the lifecycle states and the single guarded crossing
between tracks so no milestone invents its own. Target-state diagram; only the Insights
state is created by M-002.

```mermaid
stateDiagram-v2
  [*] --> Insights: attach creates aggregate [M-002]
  Insights --> WorkingThesis: curation and thesis work [M-003, M-005]
  WorkingThesis --> DecisionGate: explicit promotion command [M-006]
  DecisionGate --> Portfolio: Pass — Decision record + Position created
  DecisionGate --> WorkingThesis: Fail — Decision record kept, no Position
  Portfolio --> Monitoring: signals and drift vs Thesis [M-010, M-011]
  Monitoring --> Journal: review and record [M-012]
  note right of DecisionGate
    Track A research writes never mutate
    Track B risk except through this gate.
  end note
```

| Flow | Runtime contract | Milestone |
|---|---|---|
| Insights intake | §6–§7; attach creates `investment_stages` at Insights / Track A; evidence links `investment_stage_id`; the user remains in Insights and no Position exists | M-002 |
| Insights curation | Accepted evidence becomes a structured Insight with an AI-assisted attribution tag (SR-9.1.1/9.1.2) | `[Target: M-003]` |
| Working Thesis | Versioned Bull/Bear multi-stance; Living Thesis is a capability, not a state | `[Target: M-005]` |
| Decision gate | Explicit pre-mortem checklist promotion from Track A to Track B; Pass creates the Position and the Decision record; Fail keeps the Decision record, returns to Working Thesis, and never mutates Portfolio risk; there is no Fail button | `[Target: M-006]` ([ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md) Proposed: gate atomicity still open) |
| Portfolio / Position | A Position exists only after Pass; the Thesis attaches as "why we hold" | `[Target: M-007]` |
| Monitoring | Signals and drift measured against the Thesis; alerts are events, not silent mutations | `[Target: M-010/M-011]` |
| Journal | Decision and Journal records are user-owned; AI output is tagged AI-assisted with provenance | `[Target: M-012]` |
| Case overlay | Optional narrative binder, usable at any time, never required, never a second layout | Cross-cutting target |

Dual-Track invariant at runtime: Track A research writes can never mutate Track B risk
except through the Decision-gate command. This is a service-layer authorization rule and
is tested as such; it is not a UI convention.

## 9. Data access, caching, and integration flows

- All persistence goes through `src/data/repositories/`; services own transaction and
  consistency boundaries; factories wire dependencies. Component detail is owned by the
  [Backend Architecture](../domains/backend/ARCHITECTURE.md) and
  [Backend Technical Design](../domains/backend/TECHNICAL_DESIGN.md).
- Redis holds quote and tool caches with explicit TTLs and short ingest locks. The cache
  is never the system of record, and stale serving is always labelled (§6.4).
- External integrations are adapter-isolated under `src/data/providers/`: EODHD `[M-002]`,
  Yahoo `[Current, retiring for governed paths]`, LLM providers `[Current]`, Auth0
  `[Target: M-000-A]`. Every adapter provides a timeout, typed error mapping, quota or
  rate-limit awareness, and a fixture double so CI never calls a paid or live service.
- No WebSocket runtime flow is targeted (§3); SSE-over-fetch is the streaming contract.

## 10. Health, observability, and failure runtime

- `[Current]` `GET /api/health` is a static stub returning `{"status":"healthy"}`; it
  proves process-up only and nothing about dependencies.
- `[M-002]` health reports dependencies honestly: database reachability, directory
  freshness and `last_sync_at`, provider quota state, and model availability. Degraded is
  a first-class status, distinct from both healthy and down.
- Structured logging only (never `print`), a correlation id per request, and
  outcome/reason codes logged for ingestion — metadata only, per D1. Secrets are never
  logged.
- Failure taxonomy, shared with the [OpenAPI contract](../openapi.yaml) and the
  [Backend Architecture](../domains/backend/ARCHITECTURE.md): `symbol_not_found` 404;
  `directory_unavailable`, `market_data_unavailable`, and `quota_exhausted` 503 (with
  `Retry-After` where a retry time is known); `validation_error` 400;
  `payload_too_large` 413; `csrf_failed` 403. Domain outcomes are not HTTP errors:
  `awaiting_approval`, `needs_attention`, and `rejected` return 200, and `accepted`
  returns 201.
- Metrics and tracing (OI-5) and rate limiting (OI-2) are deferred; no flow in this
  document may assume them.

## 11. Traceability

| Flow | SRS | Pitch slice | ADR / DDR |
|---|---|---|---|
| Visitor partition §5.2 | SNR-3.2.2 | [Pitch B](../../specs/pitches/M-002-B-user-evidence-and-provenance-desk.md) B1 | [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) (pattern) |
| CSRF §5.3 | SNR-3.2.2 | Pitch B B1 | ADR-SYS-001 (BFF requirement, built early per D4) |
| Directory sync, search, attach §6.2–§6.3 | SR-4.2.1 | [Pitch A](../../specs/pitches/M-002-A-vietnam-symbol-directory-and-attachment.md) A1/A3 | [DDR-003](../domains/frontend/design-decisions/DDR-003-a3-d1-symbol-intake.md) |
| On-demand EOD §6.4 | SR-4.1.1 | Pitch A A2 | [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) |
| Evidence ingestion §7 | SR-4.4.1–4.4.4, SR-9.1.3, SNR-3.3.1, SNR-4.1.1 | Pitch B B1/B2/B3 | ADR-SYS-004, [DDR-004](../domains/frontend/design-decisions/DDR-004-b3-d1-evidence-desk.md) |
| Chat and agent §3–§4 | Agent SRS | — | ADR-AGENT-001 Accepted; ADR-AGENT-002–005 Proposed |
| Lifecycle §8 | SR-9.1.1/9.1.2 (M-003 onward) | Future pitches | [ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md) (Proposed) |
| Authenticated identity §5.4 | SNR-3.2.1 | M-000-A | ADR-SYS-001 (Accepted in part) |

Sequencing constraint carried by these flows: Pitch B slice B1 (visitor partition and
CSRF) lands first because every owner-keyed M-002 path depends on it; Pitches A and B then
proceed in parallel; contract-level detail follows in Spec 2 after the OpenAPI surface is
fixed.

## 12. Decisions and open items

### 12.1 Product Owner decisions D1–D9 (decided 2026-12-28)

| # | Decision | Applied in |
|---|---|---|
| D1 | Raw landing: discard non-accepted payloads; retain metadata-only audit | §7, §10 |
| D2 | `investment_stages` realizes the investment lifecycle — current stage, append-only history, track, and Core references per owner and symbol; M-002 creates the Insights stage only | §6.3, §8 |
| D3 | Approval transport: stateless HMAC token | §7 |
| D4 | CSRF: double-submit, starting in M-002 | §5.3 |
| D5 | File cap 5 MB; drafted manual/link field sets | §7 |
| D6 | `previousClose` shown labelled; price bands explicitly unavailable | §6.4 |
| D7 | Index EOD in scope; live EODHD gate closed 2026-12-28 (Product-Owner-verified REST API-key call); coverage and index codes recorded as Spec 1 evidence | §6.2, §6.4 |
| D8 | Design home: fill the official documents with M-002 targeted/scoped content; full-application target flows stay marked target/roadmap until their milestones promote them | Document Control, §8 |
| D9 | Pre-defined source list seeded with EODHD, Vietstock, HOSE/HNX/SSC | §7 |

### 12.2 Open runtime items

These are open by design and owned by the named milestone or spec; none of them blocks
the M-002 runtime contract above, and none may be silently assumed by an implementation.

| Item | Owner |
|---|---|
| Exact HOSE/HNX/UPCoM coverage and index codes recorded as fixtures/evidence (EODHD gate itself is closed, D7) | Spec 1 |
| Exact allowlist hostnames for the D9 seed list | Spec 1 |
| Pre-approval edge-check enumeration (§7) and audit-metadata retention period (D1), including the SR-4.4.4 audit statement | Spec 1 |
| Stream-abort and cancellation semantics; SSE heartbeat/resume; Socket.IO server-side retirement (§3) | Backend spec / ops review |
| ADR-AGENT-002–005 ratification (§4) | Agent domain |
| Role mapping OI-1 and visitor-claim migration design (§5.4) | M-000-A |
| Decision-gate atomicity (§8) | ADR-SYS-002, M-006 |
| Metrics/tracing OI-5 and rate limiting OI-2 (§10) | Deferred |
| README topology correction (`agent:7000`) and System Overview identity-figure correction | Separate doc-sync change |

## Revision History

| Version | Date | Author | Notes |
|---|---|---|---|
| 0.0 | 2026-04-03 | GitHub Copilot | Skeleton created |
| 1.0 | 2026-12-28 | Muse, for Product Owner review | First fill replacing the skeleton, scoped per D8: current as-built runtime at `c916b2b` and M-002 target flows authoritative; full-application flows marked target/roadmap. Product Owner decisions D1–D9 applied; EODHD gate recorded closed 2026-12-28. |
