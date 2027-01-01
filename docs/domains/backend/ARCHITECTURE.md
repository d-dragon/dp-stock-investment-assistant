# Backend Domain — Architecture

> **Viewpoint:** ISO/IEC/IEEE 42010 static domain view; arc42 §5 Building Block View (Level 2); C4 Level 2 (Backend container in system context) → Level 3 (conceptual domain building blocks and dependency boundaries).
>
> **Companion documents:** Concrete modules, blueprints, classes, API route sketches, constants, and as-built baseline debt live in [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md). System-level dynamic flows live in [RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md). Executable REST payload contracts live in [docs/openapi.yaml](../../openapi.yaml). Data layers, schemas, and retention policy live in the [Data domain](../data/ARCHITECTURE_DESIGN.md).

**Status labels:** `[Current]` implemented at baseline `c916b2b` · `[M-002]` authoritative target for Milestone M-002, not yet built · `[Target: M-nnn]` committed direction for a named later milestone · `[Future]` directional seam only.

---

## 1. Document Control and Viewpoint

| Field | Value |
|---|---|
| Document | Backend Domain Architecture (container boundaries, conceptual layers, dependency rules, capability ownership) |
| Canonical path | `docs/domains/backend/ARCHITECTURE.md` |
| Version | 0.6 |
| Date | 2026-12-30 |
| Status | M-002 targeted architecture baseline — current boundaries plus M-002 architectural commitments; post-M-002 capabilities remain labelled `[Target]`/`[Future]` |
| Baseline | `features/m002-data-hub-ingestion @ c916b2b` |
| Owners | Backend domain maintainer; architectural decisions ratified by Product Owner |
| Standards stance | Aligned to ISO/IEC/IEEE 42010, arc42 §5 L2, and C4 Model (L2–L3) per [Documentation Methodology](../../system/DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md#21-standards-stance--arc42--c4-mapping) (§2.1, §4–§5) |

### 1.1 Stakeholders, Concerns, and Authority Boundaries

| Aspect | Declaration |
|---|---|
| **Stakeholders** | Product Owner (invariants & scope), backend engineers (boundaries & layering), frontend engineers (API/streaming contract boundary), agent & data maintainers (integration seams), security reviewer (identity & ingress trust boundaries) |
| **Concerns addressed** | Container responsibilities, internal layering and dependency direction, domain capability ownership, Investment Core write protection, governed external provider and user-evidence ingress, cross-cutting enforcement boundaries |
| **Owns** | Backend-internal C4 L3 building blocks, conceptual layer structure and backend dependency rules, backend capability map, architectural commitments for M-002, cross-cutting enforcement ownership within the Backend container |
| **Must not own** | Whole-system context, C4 L1–L2 container topology, cross-domain responsibility split, and system-level dependency rules ([SYSTEM_OVERVIEW_AND_BOUNDARIES.md](../../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md)), system requirements ([Master System SRS](../../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md)), executable API schemas ([docs/openapi.yaml](../../openapi.yaml)), module/class inventories and endpoint/parameter specifics ([TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md)), dynamic runtime sequences ([RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md)), data schemas and retention policy ([Data domain](../data/ARCHITECTURE_DESIGN.md)), agent reasoning policy ([Agent domain](../agent/ARCHITECTURE_DESIGN.md)), UI rendering ([Frontend domain](../frontend/ARCHITECTURE.md)), deployment manifests (Operations/IaC) |

### 1.2 Governing References

| Artifact | Governing Role |
|---|---|
| [PRODUCT_SPECIFICATION.md](../../system/PRODUCT_SPECIFICATION.md) | Product ontology, Dual-Track model, Investment Lifecycle (§4.5–§4.6), Milestone roadmap |
| [SYSTEM_REQUIREMENTS_SPECIFICATION.md](../../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md) | Allocated functional (`SR-*`) and quality (`SNR-*`) requirements |
| [docs/openapi.yaml](../../openapi.yaml) | Executable REST interface contract — prevails over prose for paths, payload schemas, and HTTP error shapes |
| [ADR-SYS-001](../../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) | Identity and per-user isolation — Accepted in part (Auth0 + BFF session; scoped pre-auth exception with claim migration; role mapping open) |
| [ADR-SYS-002](../../architecture/DECISIONS/ADR-SYS-002-DECISION-GATE.md) | Decision gate — Proposed (gate atomicity and Phase 1 Agent write-path admission open; not pre-built in M-002) |
| [ADR-SYS-003](../../architecture/DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md) | Backend modular monolith — Proposed (assumed baseline; ratification open) |
| [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) | Data pipeline and records — Accepted, amended (medallion layers, Vietnam-first source policy, positive ingress confidence, accepted-upload bronze → silver extraction, non-accepted discard) |
| [ADR-SYS-005](../../architecture/DECISIONS/ADR-SYS-005-EXTERNAL-AI-AGENT-ACCESS.md) | External AI agent access — Proposed (no backend surface until decided) |
| [SYSTEM_OVERVIEW_AND_BOUNDARIES.md](../../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md) | **Governing architectural parent** — whole-system context, quality goals, C4 L1–L2 container topology, cross-domain boundaries, and system-level dependency rules (§4.2) |

**Authority and conflict-resolution order:** `Product > IA > Journeys` for product ontology and investor flow; `Master System SRS` owns requirements; [docs/openapi.yaml](../../openapi.yaml) prevails for executable REST API paths, payload schemas, and error shapes; **Accepted ADRs** prevail over architecture prose on decided choices; **[SYSTEM_OVERVIEW_AND_BOUNDARIES.md](../../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md)** is the governing architectural parent of this document and prevails on whole-system context, C4 L1–L2 container topology, cross-domain boundaries, and system-level dependency rules (`Proposed` ADRs cited by either document remain unratified assumptions until accepted); **this document** owns backend-internal C4 L3 decomposition, capability ownership, and backend-local architectural commitments, and governs its subordinate realization specification **[TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md)** (concrete modules, blueprints, constants, route sketches, and as-built baseline debt).

---

## 2. Purpose, Quality Goals, and Architectural Constraints

The Backend domain owns the API surface, service orchestration, business workflows, and integration mediation. It is the **sole writer of Investment Core state** and the **runtime enforcement point for product invariants** — Dual-Track separation, source admission, only-accepted evidence persistence, provenance completeness, and owner isolation. Neither UI copy nor AI prompts enforce these invariants; the backend service layer does.

### 2.1 Ranked Quality Goals

Specializes the system quality goals in [SYSTEM_OVERVIEW_AND_BOUNDARIES.md](../../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#12-quality-goals) §1.2 for the Backend container (offline CI testability is enforced through §4.1 rule 4):

| Priority | Quality Goal | Architectural Meaning |
|---|---|---|
| 1 | **Record, Dual-Track & provenance integrity** | Every persisted Core, lifecycle, or evidence record satisfies Dual-Track/domain invariants and mandatory provenance; no fabricated market values; Decision-gate atomicity governed by [ADR-SYS-002](../../architecture/DECISIONS/ADR-SYS-002-DECISION-GATE.md) before M-006 |
| 2 | **Owner isolation & ingress safety** | Strict per-owner data scoping (non-disclosing cross-owner denial), CSRF protection on cookie mutations, and bounded untrusted-input validation |
| 3 | **Honest degradation** | Flow-specific degradation (stale-labelled symbol directory vs fail-closed governed EOD); distinct not-found vs unavailable states; zero silent provider fallback |
| 4 | **Provider quota discipline** | Outbound provider access is budgeted and mediated; interactive search/read paths burn zero external quota |
| 5 | **Incremental evolvability** | Modular-monolith seams let capabilities expand milestone by milestone without rewriting existing domains |

### 2.2 Architectural Constraints

- **Modular monolith deployable:** Single backend deployable hosting the API, domain services, ingestion mediation, and the in-process Agent runtime (assuming [ADR-SYS-003](../../architecture/DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md) Proposed; no standalone agent container exists).
- **Streaming contract:** HTTPS JSON plus SSE-over-fetch for streaming turns. Legacy server-side Socket.IO registration has no product client and must not be extended; its retirement is a pending backend gate.
- **Persistence mediation:** All MongoDB (including raw bronze file storage) and Redis access passes through the data-access repository boundary.
- **Externalized secrets & layered config:** Secrets enter exclusively through environment variables or cloud secret vaults — never in code, documentation, logs, or test fixtures.
- **Extension over mutation:** New capabilities enter as new domain modules wired via factories rather than mutating shared bases; concrete stack versions and test gates live in [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md).

---

## 3. C4 Level 2 — Backend Container in System Context

> **Governing topology:** Whole-system C4 Level 1–2 container topology (four containers: Frontend, Backend with the Agent in-process, MongoDB, and Redis) and cross-container rules are owned by [SYSTEM_OVERVIEW_AND_BOUNDARIES.md](../../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#42-logical-view) §4.2. This section is a **backend-scoped L2 projection** highlighting `[Current]`, `[M-002]`, and `[Target: M-000-A]` transition seams around the Backend container; Phase 1 externals outside M-002/M-000-A scope (such as News & Filings and TradingView) stay in the system overview.

**Diagram scope (`transition-state`: `[Current]` solid, `[M-002]` / `[Target]` dashed):** Projects the Backend container (hosting API/services and the in-process Agent runtime) and its direct container/provider collaborations across current, M-002, and M-000-A target states.

```mermaid
flowchart LR
  SPA["Frontend SPA<br/>(Z1-Z4 Shell)"]
  subgraph BE["Backend Container (Modular Monolith)"]
    API["Backend API & Services"]
    AG["Agent Runtime<br/>(In-Process)"]
  end
  MDB[("MongoDB<br/>(System of Record)")]
  RDS[("Redis<br/>(Live Cache)")]
  LLM["AI Model Providers<br/>(Primary + Fallback)"]
  EOD["Admitted Market Provider<br/>(EODHD) [M-002]"]
  LEG["Legacy Market Feed<br/>(Retiring)"]
  IDP["Identity Provider<br/>(Auth0 OIDC) [Target: M-000-A]"]

  SPA -->|"HTTPS JSON + SSE [Current]"| API
  API -->|"In-process invocation [Current]"| AG
  API -->|"Repositories [Current / M-002]"| MDB
  API -->|"Live cache [Current]"| RDS
  AG -->|"Model gateway [Current]"| LLM
  API -.->|"Quota-governed sync & EOD [M-002]"| EOD
  API -.->|"Legacy live/tool read (retiring)"| LEG
  API -.->|"BFF OAuth2/PKCE [Target: M-000-A]"| IDP
```

| Responsibility Scope | Owned by Backend Container | Explicitly Excluded |
|---|---|---|
| **Included** | API edge validation, identity & CSRF enforcement, domain workflow orchestration, Investment Core invariants, governed ELT ingress mediation, quota-controlled provider mediation, in-process Agent hosting & read-only tool gateway, honest dependency health reporting | UI state & rendering (Frontend); LLM prompt/reasoning policy (Agent); collection schemas, indexing & retention rules (Data); cloud deployment topology & runbooks (Operations/IaC) |

---

## 4. C4 Level 3 — Conceptual Building Blocks and Dependency Rules

**Diagram scope (`transition-state`: `[Current]` core and AI-assisted layering with `[M-002]` ingress/guard extensions):** Shows the conceptual internal layers of the Backend container — including in-process AI Agents, the governed tool gateway, and model-gateway mediation — and the strictly downward dependency direction. Concrete blueprints, services, agent/model classes, adapters, and repositories are listed in [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md) §3–§6 and §10.1.

```mermaid
flowchart TB
  subgraph Edge["HTTP Edge & Request Guard Layer"]
    RT["Domain Route Blueprints<br/>(HTTP framing, edge validation, error mapping)"]
    MW["Request Guard Middleware<br/>(Identity context, CSRF guard, correlation) [M-002]"]
  end

  subgraph Core["Domain Service, Agent & Orchestration Layer"]
    SVC["Domain & Workflow Services<br/>(Invariants, lifecycle, chat, source policy, ingestion, quota)"]
    AG["AI Agents (In-Process Runtime)<br/>(ReAct AI Companion [Current]; multi-agent [Future])"]
    GW["Governed Tool Gateway<br/>(Read-only Agent-to-Service seam)"]
  end

  subgraph Integration["Integration & Persistence Boundary"]
    MGW["Model Gateway / Factory<br/>(Provider routing & fallback)"]
    AD["External Provider & Parser Adapters<br/>(Market/Auth I/O, format validation, test doubles)"]
    REPO["Persistence Repositories<br/>(Silver collections, bronze raw store, checkpoints, cache)"]
  end

  subgraph Infra["Backing Stores & External Systems"]
    LLM["AI Model Providers<br/>(Primary + Fallback; advisory only)"]
    EXT["Market & Identity Providers<br/>(EODHD [M-002], Auth0 [Target: M-000-A])"]
    DB[("MongoDB & Redis")]
  end

  RT --> MW
  MW --> SVC
  SVC -->|"AI-assisted requests"| AG
  AG -->|"Read-only tool calls"| GW
  GW --> SVC
  AG --> MGW
  MGW --> LLM
  SVC --> AD
  SVC --> REPO
  AD --> EXT
  REPO --> DB
```

**Correspondence to system-level 5-layer model ([SYSTEM_OVERVIEW_AND_BOUNDARIES.md](../../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#423-layered-boundaries) §4.2.1–§4.2.3):**

| System Layer (§4.2.3) | System Blocks (§4.2.1) | Backend C4 L3 Realization (§4) |
|---|---|---|
| **Presentation** | Workspace shell | Outside Backend container (`Frontend SPA`); talks exclusively to `HTTP Edge & Request Guard Layer` |
| **Application** | API edge and identity, orchestration services, AI Companion | `HTTP Edge & Request Guard Layer` (`Domain Route Blueprints`, `Request Guard Middleware`) + orchestration/chat services and `AI Agents (In-Process Runtime)` in `Domain Service, Agent & Orchestration Layer` |
| **Business rules** | Investment Core modules, incl. Decision gate | Core/lifecycle domain services inside `Domain & Workflow Services` (`investment_stages` in `[M-002]`; Insights, Thesis, Decision gate, Portfolio in `[Target: M-003–M-007]`). Never depend on `AI Agents` |
| **Integration** | Governed tool boundary, ingestion pipeline, provider adapters | `Governed Tool Gateway` (placed in the `Core` band above to show its in-process read-port callback into `Domain & Workflow Services`), ingestion orchestration in `Domain & Workflow Services`, and `Model Gateway / Factory` + `External Provider & Parser Adapters` in `Integration & Persistence Boundary` |
| **Persistence** | System of record, cache | `Persistence Repositories` (`Integration & Persistence Boundary`) mediating all access to `MongoDB & Redis` (`Backing Stores & External Systems`) |

### 4.1 Dependency and Boundary Rules

1. **Downward-only layering & Core independence from Agent:** HTTP Edge → Domain Services (and, on AI-assisted application paths only, Orchestration/Chat Services → In-Process AI Agents → Model Gateway) → Integration Adapters / Persistence Repositories → External Systems / Data Stores. Routes never call repositories or AI Agents directly; services never depend on HTTP framework request objects; Investment Core and lifecycle domain services never depend on AI Agents ([SYSTEM_OVERVIEW_AND_BOUNDARIES.md](../../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#42-logical-view) §4.2 dependency rule 1).
2. **Repository-only persistence:** All MongoDB and Redis access — including bronze raw file storage for accepted uploads — goes exclusively through the repository layer.
3. **Agent isolation & advisory model boundary:** Orchestration services invoke in-process AI Agents with owner-scoped context; AI Agents reach AI Model Providers through the model gateway (advisory reasoning and drafting only — never a source of market facts) and reach backend domain state only through the thin governed tool gateway (`[Target]` service-only reads via application read port, never repositories; `[Current]` legacy direct tool-to-repository/feed reads are retiring). AI Agents hold no Core state, never write Investment Core or evidence records directly, and hold zero Core write paths in M-002; later Phase 1 Agent output paths (`collect`, `save report`, `propose draft`) remain governed by the system Agent write rule ([SYSTEM_OVERVIEW_AND_BOUNDARIES.md](../../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#422-responsibility-and-dependency-boundaries) §4.2.2, [RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md#2-request-lifecycle-generic) §2, §4).
4. **Adapter-isolated external I/O:** External providers and untrusted file parsers sit behind dedicated adapters with timeouts, typed error mapping, and deterministic test doubles for offline CI.
5. **Typed error propagation:** Services raise typed domain errors mapped once at the HTTP edge. Silent error swallowing (returning empty results on storage or upstream failure) is prohibited.
6. **Service-layer owner scoping:** Every owner-keyed repository call carries the resolved owner identifier. Cross-owner access on M-002 and later paths returns non-disclosing not-found rather than existence-leaking forbidden responses ([ADR-SYS-001](../../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md)).
7. **Factory-mediated wiring:** Services and repositories are composed via factories and cross-service protocols to avoid circular imports and enable isolated unit testing.

---

## 5. Domain Capability Map

Maps system capabilities to conceptual backend bounded areas. Concrete module inventories and file paths live in [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md) §4–§6 and §10.1.

| Capability Area | Architectural Responsibility | Status |
|---|---|---|
| **Platform & API Foundation** | Health aggregation, config/model discovery, uniform error mapping, structured logging with correlation context | `[Current]` (health stub → honest reporting in `[M-002]`) |
| **Chat & Agent Hosting** | SSE-over-fetch chat streaming, session short-term memory checkpointer mediation, read-only tool gateway, multi-provider LLM fallback | `[Current]` |
| **Legacy Market Reads** | Legacy live-cached quotes/search (retiring on all governed paths; never surfaced as evidence) | `[Current, retiring]` |
| **Identity & Request Security** | Pre-auth visitor partitioning and double-submit CSRF seam; later Auth0 BFF session, role mapping, and first-login claim migration | `[M-002]` / `[Target: M-000-A]` |
| **Symbol Directory** | Local Vietnam symbol & benchmark index registry search/resolution (zero external quota on interactive reads) and operator-triggered quota-governed sync | `[M-002]` |
| **Governed Market EOD** | Cache-first on-demand EOD retrieval from admitted provider with provenance, explicit unavailable price bands, and fail-closed degradation | `[M-002]` |
| **Investment Lifecycle** | Per-owner, per-symbol `investment_stages` aggregate managing authoritative stage, Dual-Track assignment, append-only history, focus pointer, and Core object references | `[M-002]` (Insights create/focus) · `[Target: M-005+]` (transitions) |
| **User Evidence Ingestion** | Approval-gated, one-shot evidence intake across manual, machine-readable file, and validated link modes; bronze raw landing + silver extraction for accepted uploads; discard with lightweight outcome metadata for non-accepted | `[M-002]` |
| **Insights Curation** | Structuring accepted evidence into curated Insights with AI-assisted attribution | `[Target: M-003]` |
| **Thesis, Decision Gate & Portfolio** | Multi-stance Working Thesis, explicit Decision gate promotion, Position creation on Pass only | `[Target: M-005–M-007]` |
| **Monitoring & Journal** | Drift signals, alerts, and user-owned Journal records | `[Target: M-010–M-012]` |
| **Company 360° Fundamentals** | Fundamental enrichment reusing M-002 provider adapter, quota, and provenance patterns | `[Target: M-014]` |

---

## 6. M-002 Architectural Commitments

### 6.1 Investment Lifecycle Realization

The `investment_stages` aggregate realizes the Investment Lifecycle per `(owner, symbol)` instance without colliding with Investment Core entities ([PRODUCT_SPECIFICATION.md](../../system/PRODUCT_SPECIFICATION.md) §4.5–§4.6):

- **Authoritative stored state:** The aggregate's stored stage and track are the single authority for lifecycle position — never inferred at read time from Core object references, evidence presence, history replay, URL state, or UI state.
- **Guarded write authority:** Only the lifecycle service writes stage, track, and append-only history. M-002 exposes creation, focus selection, and read at the Insights stage (Track A) only; no transition endpoint is exposed in M-002, while an internal guarded transition seam is preserved for M-005+.
- **Core object distinctness:** Thesis ≠ Position ≠ Case is preserved; Core objects are referenced by the aggregate, never replaced by it. Living Thesis remains a capability, not a stage; Investment Case remains an optional binder.
- **Dual-Track invariant:** Track A research writes never mutate Track B portfolio risk. Only the Decision-gate Pass transition (M-006) moves work from Track A to Track B and creates a Position. Decision-gate transaction atomicity ([ADR-SYS-002](../../architecture/DECISIONS/ADR-SYS-002-DECISION-GATE.md)) remains open until M-006.
- **Evidence linkage:** Accepted evidence links to both its attached symbol and its owning lifecycle instance.

### 6.2 Governed Data Ingress, Quota Discipline, and Asymmetric Degradation

- **Quota as an architectural boundary:** Outbound provider calls (directory sync and on-demand EOD) debit a persistent per-provider daily quota ledger before calling the provider. Interactive symbol search and resolution read locally and burn zero external quota.
- **Approval before validation (`SR-4.4.1`):** Source-policy checks against the governed Vietnam-first allowlist run after minimal edge checks and **before** content validation. Off-list sources pause for explicit per-submission user approval via a stateless signed token (no server-side pending queue). Self-declared source text on manual or file entries is provenance attribution and never automatically confers predefined provider posture.
- **Validation before landing, bronze → silver for accepted uploads ([ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)):** Machine-readable format, schema, symbol-match, and safety validation run in memory before acceptance. Only accepted upload files land in bronze raw storage, from which conformed silver evidence is extracted with a lineage link as a single ingestion outcome (compensating cleanup on failure leaves no orphan raw object). Manual entries and validated web-link references (never fetched or scraped) conform directly to silver. EODHD directory and EOD data conform directly to provider silver alongside extracted user evidence, never becoming user evidence rows. Non-accepted submissions are discarded with outcome and reason codes plus short-term lightweight outcome metadata only — never persisted or exposed as evidence.
- **Asymmetric degradation and zero silent fallback:** Admitted provider failures never fall back silently to legacy Yahoo feeds, and absent exchange price bands or board labels stay explicitly unavailable (never fabricated). Symbol directory reads may serve **stale-labelled** data with freshness metadata when refresh fails or quota is exhausted; governed EOD **fails closed** (returning unavailable past freshness, never stale prices). Unavailable is always distinct from not-found.

### 6.3 Pre-Auth Partitioning and CSRF Seam

- **Scoped pre-auth exception ([ADR-SYS-001](../../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md)):** Until M-000-A authenticated identity lands, a silent server-issued `HttpOnly` visitor cookie partitions M-002 records (`investment_stages`, accepted silver evidence with its bronze raw source metadata, and short-term lightweight outcome metadata) with zero login UI and no caller-set `X-User-ID` header. This exception covers Insights-stage intake only, does not satisfy authenticated multi-tenant isolation (`SNR-3.2.1`), and terminates at the M-000-A first-login claim migration to Auth0.
- **Reusable CSRF seam:** Double-submit CSRF verification protects all cookie-authenticated mutations starting in M-002 and carries forward unchanged into the M-000-A BFF session.

---

## 7. API Contract Governance and Cross-Cutting Realization

### 7.1 Contract Governance

[docs/openapi.yaml](../../openapi.yaml) is the executable REST interface authority and prevails over prose for all paths, payloads, and error schemas. Per the constitution's same-change rule, OpenAPI updates land in the same change set as API implementation. Pre-contract M-002 endpoint sketches and error-code mappings live in [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#106-m-002-api-surface-sketch-and-error-taxonomy-pre-openapi-intent).

### 7.2 Cross-Cutting Concerns Owned at the Backend Boundary

| Concern | Architectural Rule | Status | Realization Home |
|---|---|---|---|
| **Identity & Isolation** | Middleware resolves owner context once; service layer enforces owner scoping; non-disclosing not-found on cross-owner M-002 reads | `[M-002]` / `[Target: M-000-A]` | [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#102-identity-csrf-and-owner-scoping-b1) |
| **CSRF Protection** | Double-submit verification on all cookie-authenticated mutations | `[M-002]` | [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#102-identity-csrf-and-owner-scoping-b1) |
| **Error Semantics** | Domain outcomes (accepted / awaiting approval / needs attention / rejected) are distinct from HTTP transport/availability errors; typed service errors mapped once at the HTTP edge | `[Current]` → `[M-002]` | [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#106-m-002-api-surface-sketch-and-error-taxonomy-pre-openapi-intent) |
| **Observability & Health** | Structured logging with correlation IDs; never log secrets or non-accepted user payloads; health distinguishes `healthy`, `degraded`, and `down`; metrics/tracing deferred (`OI-5`) | `[Current, partial]` → `[M-002]` | [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#107-errors-health-and-testing) |
| **Caching** | Redis accelerates live reads only and is never the system of record; governed EOD caches in durable silver | `[Current]` / `[M-002]` | [data/TECHNICAL_DESIGN.md](../data/TECHNICAL_DESIGN.md#7-redis-caching-strategy-and-ttl-policy) |
| **Rate Limiting** | Outbound provider quota ledger protects external APIs; inbound API rate limiting deferred (`OI-2`) | `[M-002]` / deferred | [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#103-symbol-directory-eod-and-provider-quota-a1a2) |

---

## 8. Risks, Architectural Debt, and Open Decisions

- **ADR ratification debt:** [ADR-SYS-002](../../architecture/DECISIONS/ADR-SYS-002-DECISION-GATE.md), [ADR-SYS-003](../../architecture/DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md), [ADR-SYS-005](../../architecture/DECISIONS/ADR-SYS-005-EXTERNAL-AI-AGENT-ACCESS.md), and `ADR-AGENT-002`–`005` remain Proposed while describing assumed or built patterns. This architecture records those assumptions without ratifying them.
- **Database transaction readiness:** Current local MongoDB runs standalone without multi-document transactions; Decision-gate atomicity must be settled under `ADR-SYS-002` before M-006.
- **Legacy surface isolation:** Legacy `yfinance` paths, unsourced `market_data` rows, caller-set `X-User-ID` endpoints, and server-side Socket.IO registrations remain in the baseline and must be isolated from governed M-002 paths until formally retired.
- **Convention-only layering enforcement:** Dependency rules (§4.1) are enforced by review convention today; automated import-direction checks are an open engineering improvement.
- **Backend ADR home:** Whether backend-local decisions live under a future `docs/domains/backend/DECISIONS/` folder or remain in `docs/architecture/DECISIONS/` is open.

---

## 9. Transition Summary (Current vs M-002 Target)

At baseline `c916b2b`, the backend operates as a chat-centric Flask modular monolith with an in-process read-only Agent, legacy `X-User-ID` scoping (403 on mismatch), a static health stub, dormant Core-named repositories, and no governed symbol, EOD, lifecycle, or evidence ingestion surfaces. Milestone M-002 establishes the governed pre-auth identity/CSRF seam, local Vietnam symbol directory, fail-closed EOD adapter, `investment_stages` lifecycle aggregate creation, and one-shot evidence ingestion pipeline without breaking existing chat routes. Code-level baseline debt and dormant-module inventories live in [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#108-as-built-baseline-debt--c916b2b).

---

## 10. Traceability

| Architectural Element | Master SRS | Governing ADR / DDR |
|---|---|---|
| Pre-auth visitor partitioning & CSRF seam (§6.3) | `SNR-3.2.2` | [ADR-SYS-001](../../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) |
| Symbol directory & attachment boundary (§5, §6.1–§6.2) | `SR-4.2.1` | [DDR-003](../frontend/design-decisions/DDR-003-a3-d1-symbol-intake.md) |
| Governed on-demand EOD & fail-closed degradation (§6.2) | `SR-4.1.1` | [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) |
| Approval-gated evidence ingestion, bronze → silver, discard rule (§6.2) | `SR-4.4.1`–`SR-4.4.4`, `SR-9.1.3`, `SNR-3.3.1`, `SNR-4.1.1` | [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md), [DDR-004](../frontend/design-decisions/DDR-004-b3-d1-evidence-desk.md) |
| Investment lifecycle aggregate boundary (§6.1) | `SR-4.2.1`, `SR-9.1.1`–`SR-9.1.3` | [ADR-SYS-002](../../architecture/DECISIONS/ADR-SYS-002-DECISION-GATE.md) (Proposed) |
| Chat streaming & in-process Agent hosting (§3, §5) | `SR-5.1.1`–`SR-5.1.2`, Agent SRS | [ADR-SYS-003](../../architecture/DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md), [ADR-AGENT-001](../agent/DECISIONS/ADR-AGENT-001-LAYERED-LLM-ARCHITECTURE.md) |

---

## 11. Revision History

| Version | Date | Author | Notes |
|---|---|---|---|
| 0.1 | 2026-12-28 | Muse (research/assistant), Product Owner decisions D1–D9 applied | Initial M-002 targeted/scoped fill (D8): C2→C3 boundaries, layering rules, module map, `investment_stages` lifecycle realization (D2), M-002 realization and API governance sketch, cross-cutting table, traceability, as-built appendix @ c916b2b. |
| 0.2 | 2026-12-29 | Muse (researcher/assistant) | Consistency pass: stored stage/track authoritative, directory stale-labelled vs EOD fail-closed, scoped pre-auth exception, per-pitch Spec 1/Spec 2 sequencing, EODHD gate-closed wording. |
| 0.3 | 2026-12-29 | Muse (researcher/assistant) | D1/C5 reconciliation (Emily, 2026-12-29): added `EvidenceExtractionService` and `BronzeGridFsRepository`, bronze GridFS → silver extraction for accepted uploads, non-accepted discard with short-term lightweight outcome metadata. |
| 0.4 | 2026-12-29 | Antigravity | Methodology §9.2/§9.3/§11.2 refinement: raised to pure domain-architecture abstraction (relocated API route sketch, error taxonomy, concrete class/module inventories, parameter constants, and Appendix A code debt to `TECHNICAL_DESIGN.md` §10); upgraded structure with ISO 42010 viewpoint/stakeholder declaration and C4 L2/L3 Mermaid diagrams with §9.3 captions and state labels; removed internal workshop shorthand from normative prose. |
| 0.5 | 2026-12-30 | Antigravity | Aligned §4 C4 L3 diagram and §4.1 dependency rules with `RUNTIME_AND_INTEGRATION_FLOWS.md` v1.4 (§2): added in-process AI Agents and Model Gateway → AI Model Providers seam, connected Agent → Governed Tool Gateway → Domain Services, and distinguished retiring current-state direct tool reads from target service-mediated reads. |
| 0.6 | 2026-12-30 | Antigravity | Established `SYSTEM_OVERVIEW_AND_BOUNDARIES.md` as governing architectural parent under scoped supremacy (§1.1–§1.2): formalized conflict-resolution hierarchy (`Product/SRS > Accepted ADRs > SYSTEM_OVERVIEW_AND_BOUNDARIES.md > backend/ARCHITECTURE.md > backend/TECHNICAL_DESIGN.md`, with `docs/openapi.yaml` governing REST schemas), framed §3 as a backend-scoped C4 L2 projection inside the four-container system topology, and added the §4 correspondence table mapping Backend C4 L3 bands to `SYSTEM_OVERVIEW_AND_BOUNDARIES.md` §4.2.3's 5-layer model and Core-independence/Agent-write rules. |
