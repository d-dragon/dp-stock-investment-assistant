# Runtime and Integration Flows

## Document Control

| Field | Value |
|---|---|
| Document | Runtime and integration flows — dynamic architecture view |
| Path | `docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` |
| Version | 1.4 |
| Date | 2026-12-30 |
| Status | Authoritative container/capability-level runtime view for the current baseline and Milestone M-002 target flows; post-M-002 flows are explicitly labelled `[Target]`/`[Future]` and are not claimed as built |
| Baseline | Repository `features/m002-data-hub-ingestion @ c916b2b` for all `[Current]` statements |
| Viewpoint | ISO/IEC/IEEE 42010 dynamic view; arc42 §6 Runtime View; UML sequence and state views in Mermaid per [Documentation Methodology](../system/DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md#21-standards-stance--arc42--c4-mapping) (§2.1, §4–§5) |
| Standards stance | Aligned to ISO/IEC/IEEE 42010 and arc42 §6. Not a certification claim. |
| Owns | System- and container-level dynamic interactions: request lifecycle, chat streaming, agent tool orchestration, identity and CSRF runtime, market-data and symbol intake flows, evidence ingestion flow, investment lifecycle state view, data/cache integration boundaries, and health/degraded-state semantics |
| Must not own | Static structure ([SYSTEM_OVERVIEW_AND_BOUNDARIES.md](./SYSTEM_OVERVIEW_AND_BOUNDARIES.md), domain `ARCHITECTURE*.md`), system requirements ([Master System SRS](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md)), executable payload schemas and exact HTTP codes ([docs/openapi.yaml](../openapi.yaml)), concrete modules, classes, cookie flags, or tuning constants ([backend/TECHNICAL_DESIGN.md](../domains/backend/TECHNICAL_DESIGN.md), [data/TECHNICAL_DESIGN.md](../domains/data/TECHNICAL_DESIGN.md)), pitch delivery sequencing (`specs/pitches/`), or operational runbooks |
| Governing references | [Product](../system/PRODUCT_SPECIFICATION.md) > [IA Map](../system/CONCEPTUAL_IA_MAP.md) > [Journeys](../system/USER_JOURNEYS_WITH_WIREFRAMES.md); [Master System SRS](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md); [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md), [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md), [ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md), [ADR-SYS-003](./DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md), [ADR-SYS-005](./DECISIONS/ADR-SYS-005-EXTERNAL-AI-AGENT-ACCESS.md); [DDR-003](../domains/frontend/design-decisions/DDR-003-a3-d1-symbol-intake.md), [DDR-004](../domains/frontend/design-decisions/DDR-004-b3-d1-evidence-desk.md) |
| Companion documents | [Backend Architecture](../domains/backend/ARCHITECTURE.md), [Backend Technical Design](../domains/backend/TECHNICAL_DESIGN.md), [Data Architecture Design](../domains/data/ARCHITECTURE_DESIGN.md), [Data Technical Design](../domains/data/TECHNICAL_DESIGN.md), and [Data Policy and Constraints](../domains/data/POLICY_AND_CONSTRAINTS.md) |

### Stakeholders and Concerns (ISO/IEC/IEEE 42010)

| Stakeholder | Concern Addressed by This View |
|---|---|
| **Product Owner** | Which dynamic flows exist today, which Milestone M-002 delivers, and which remain roadmap |
| **Backend & Data Engineers** | Cross-container interaction ordering, trust/approval boundaries, error and degraded branches, and ownership handoffs |
| **Frontend Engineers** | Transport boundaries (HTTPS JSON + SSE), cookie/CSRF flow expectations, terminal submission outcomes, and degraded-state cues |
| **Security Reviewer** | Pre-auth partitioning vs authenticated isolation, CSRF enforcement, source-approval ordering, and untrusted-input boundaries |
| **Operations** | Dependency health reporting semantics and failure/degradation categories |

### Status Labels and Reading Rules

| Label | Meaning |
|---|---|
| `[Current]` | Implemented at baseline `c916b2b` |
| `[M-002]` | Authoritative M-002 target flow, not yet built |
| `[Target: M-nnn]` | Planned flow owned by the named later milestone |
| `[Future]` | Beyond Phase 2; directional only |

Every flow in §2–§10 follows a uniform template — **Purpose / Status**, **Participants**, **Sequence / State Diagram** (with a one-sentence scope caption and explicit state label per Methodology §9.3), **Steps**, **Outcomes / Errors**, **Journey Reference**, and **Cross-References**. Section numbering (§1–§12) is frozen so inbound references remain stable. Two baseline snapshots (§5.1 and §6.1) describe current-state divergence without duplicating §2's diagram; §8 uses a UML state diagram because its contract is lifecycle state governance.

### Authority and Conflict Rule

Product, IA, and Journeys govern ontology and investor flow; Master SRS owns requirements; Accepted ADRs govern decisions; [docs/openapi.yaml](../openapi.yaml) prevails for API payload and error shapes. If prose here diverges from `docs/openapi.yaml` or an Accepted ADR, the contract or ADR prevails.

---

## 1. Runtime Context and Participants

Static container topology lives in [SYSTEM_OVERVIEW_AND_BOUNDARIES.md](./SYSTEM_OVERVIEW_AND_BOUNDARIES.md) (C4 L1–L2). This table fixes the Canonical Glossary participants used across the dynamic flows below.

| Participant | Runtime Role | Status |
|---|---|---|
| **Frontend SPA (Z1–Z4 Shell)** | Browser client communicating solely with the Backend over HTTPS JSON and SSE-over-fetch; no WebSocket/Socket.IO client | `[Current]` |
| **Backend API (Modular Monolith)** | HTTP edge, request guards, domain services, ingestion mediation, and persistence repositories; hosts the Agent **in-process** | `[Current]` → `[M-002]` |
| **Agent Runtime (In-Process)** | AI Agent layer (single ReAct AI Companion `[Current]`; multi-agent advisory workflows `[Future]`) mediated through the read-only governed tool gateway (`[Target]` service-only reads; `[Current]` legacy direct tool reads retiring); short-term memory via MongoDB checkpointer | `[Current]` → `[Target]` / `[Future]` |
| **MongoDB Store** | System of record for operational data, session checkpoints, M-002 provider silver (symbol directory, EOD history), bronze raw storage for accepted user uploads, conformed silver evidence, `investment_stages`, quota state, and lightweight outcome metadata | `[Current]` / `[M-002]` |
| **Redis Cache** | Ephemeral cache for legacy live market/tool reads; never the system of record | `[Current]` |
| **AI Model Providers** | Primary and fallback LLM providers mediated through the model factory for advisory reasoning and drafting (never a source of market facts) | `[Current]` |
| **Market Data Providers** | Legacy Yahoo feed on-demand today; admitted Vietnam provider (**EODHD**) becomes the governed M-002 directory and EOD source with **zero silent legacy fallback** | `[Current]` → `[M-002]` |
| **Pre-Auth Visitor Partition** | Silent server-issued `HttpOnly` cookie partitioning M-002 records prior to authentication (§5.2) | `[M-002]` |
| **Auth0 Identity Provider** | OIDC authentication with Backend-for-Frontend (BFF) session and first-login claim migration (§5.4) | `[Target: M-000-A]` |

---

## 2. Request Lifecycle (Generic)

**Purpose / Status:** Establishes the single container-level request pipeline for this AI-powered investment system — covering both deterministic domain endpoints and AI-assisted flows involving AI Agents and AI Model Providers — so domain flows below (§3–§9) specify only their deltas. `transition-state` (`[Current]` core and AI-assisted pipeline with `[M-002]` identity and CSRF guard extensions; multi-agent advisory workflows `[Future]`).

**Participants:** Frontend SPA (Z1–Z4 Shell); Backend API Edge & Request Guards; Domain Services; AI Agents (`Agent Runtime (In-Process)` — single AI Companion `[Current]`, multi-agent workflows `[Future]`); AI Model Providers (primary + fallback via model factory); Repository Boundary; MongoDB Store and Redis Cache.

**Sequence diagram (`transition-state` — generic request lifecycle covering deterministic and AI-assisted paths across current runtime and M-002 guards):** Shows how every request crosses edge validation and owner/CSRF guards into domain services, branching cleanly between deterministic persistence/cache operations and AI Agent + AI Model Provider orchestration with governed read-only tool callbacks.

```mermaid
sequenceDiagram
  autonumber
  participant SPA as Frontend SPA
  participant EDGE as Backend API Edge & Guards
  participant SVC as Domain Services
  participant AG as AI Agents (In-Process)
  participant LLM as AI Model Providers
  participant REPO as Repository Boundary
  participant DB as MongoDB / Redis

  SPA->>EDGE: HTTPS request (JSON or SSE-over-fetch, same-origin credentials)
  Note over EDGE: M-002 adds pre-auth owner resolution (section 5.2) and CSRF guard on mutations (section 5.3)
  EDGE->>EDGE: Edge validation & request context assembly
  EDGE->>SVC: Typed command or query (owner-scoped)
  alt Deterministic domain request (e.g., symbol intake, evidence, lifecycle)
    SVC->>REPO: Owner-scoped persistence or cache access
    REPO->>DB: Query or upsert
    DB-->>REPO: Result
    REPO-->>SVC: Domain records
  else AI-assisted request (e.g., Z4 companion, analysis, draft preparation)
    SVC->>AG: Invoke AI Agent with owner-scoped session & domain context
    AG->>LLM: Reasoning / completion via model factory (primary + fallback)
    LLM-->>AG: Reasoning, tool requests, or advisory output
    opt Governed tool data read (section 4)
      AG->>SVC: Read-only governed tool call (no direct DB or provider access)
      SVC->>REPO: Owner-scoped domain, evidence, or cache read
      REPO->>DB: Query
      DB-->>REPO: Provenance-bearing data
      REPO-->>SVC: Domain records
      SVC-->>AG: Normalized observation with provenance
      AG->>LLM: Synthesize grounded response with observations
      LLM-->>AG: Advisory output or proposed draft (never market facts)
    end
    AG-->>SVC: Advisory response or proposed draft (AI-assisted, never mutates Core)
    opt Session checkpoint or user-confirmed persistence
      SVC->>REPO: Persist short-term checkpoint or admitted Core record
      REPO->>DB: Upsert
      DB-->>REPO: Confirmation
    end
  end
  alt Success or domain outcome
    SVC-->>EDGE: Result, AI-assisted output, or terminal domain outcome
    EDGE-->>SPA: JSON or SSE response (domain outcomes are not HTTP errors)
  else Typed domain, agent, or upstream failure
    SVC-->>EDGE: Typed error (never swallowed as empty or hung stream)
    EDGE-->>SPA: Mapped HTTP error or typed SSE error event
  end
```

**Steps:**

1. The Frontend SPA sends HTTPS requests (JSON or SSE-over-fetch) with same-origin credentials. The Backend API edge validates inputs and resolves request context (adding visitor owner context and mutation CSRF verification in M-002).
2. Typed, owner-scoped commands or queries enter domain services; raw HTTP framework objects never cross below the edge.
3. **Deterministic domain requests** (symbol intake, governed EOD reads, evidence ingestion, lifecycle reads/writes) pass through the repository boundary carrying the owner scope on every owner-keyed operation.
4. **AI-assisted requests** (Z4 AI Companion turns, investment analysis, and draft/report preparation) invoke in-process AI Agents from domain services with owner-scoped session and domain context. AI Agents call **AI Model Providers** through the model factory (primary + fallback) for reasoning and synthesis — AI Model Providers remain strictly advisory and are never a source of market facts.
5. When grounded domain or market context is needed, AI Agents invoke the read-only governed tool gateway (§4) into domain services on target governed paths (`[Current]` legacy tools still read symbol/market feeds directly and are retiring) rather than writing or owning storage, and synthesize provenance-bearing observations into an AI-assisted response or proposed draft.
6. Domain services remain the sole write authority for Investment Core state: AI Agents never write Core objects or decide the Decision gate directly; persistence through the repository boundary covers short-term session checkpoints and user-confirmed or admitted records.
7. Services return domain results, AI-assisted advisory outputs (JSON or SSE; streaming detail in §3), terminal domain outcomes, or typed errors mapped once at the edge.

**Outcomes / Errors:**

- Domain outcomes (such as awaiting source approval, needs attention, or rejected evidence) return as structured domain responses rather than HTTP transport errors (§10).
- AI-assisted responses carry provenance and AI-assisted attribution where applicable, never fabricate missing market data, and fall back across configured AI Model Providers or fail with a typed error (never a hung stream; §3).
- Typed domain, agent, or upstream failures propagate cleanly and are never swallowed into empty results.
- Cross-owner access on M-002 and later paths returns non-disclosing not-found (`[Current]` legacy workspace/session/conversation routes diverge by using caller-set headers and returning forbidden; see [Backend Technical Design](../domains/backend/TECHNICAL_DESIGN.md#108-as-built-baseline-debt--c916b2b)).

**Journey Reference:** No single journey — platform runtime underlying all deterministic and AI-assisted investor workflows across `W1`–`W6`.

**Cross-References:** [Chat and Streaming (§3)](#3-chat-and-streaming-interaction-current); [Agent Invocation and Tool Orchestration (§4)](#4-agent-invocation-and-tool-orchestration-current-boundaries-target); [Backend Architecture §4](../domains/backend/ARCHITECTURE.md#4-c4-level-3--conceptual-building-blocks-and-dependency-rules); [Agent Architecture §4.1, §4.3](../domains/agent/ARCHITECTURE_DESIGN.md#41-context-and-boundary-view); [Backend Technical Design §4–§6, §10.6](../domains/backend/TECHNICAL_DESIGN.md#106-m-002-api-surface-sketch-and-error-taxonomy-pre-openapi-intent); [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md); [ADR-SYS-003](./DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md); [System Overview §4.2.2–§4.2.3](./SYSTEM_OVERVIEW_AND_BOUNDARIES.md#422-responsibility-and-dependency-boundaries).

---

## 3. Chat and Streaming Interaction `[Current]`

**Purpose / Status:** Shows how a Z4 AI Companion chat turn streams over SSE-over-fetch today and states its architectural boundaries. `[Current]` at `c916b2b`; server-side cancellation is an open runtime item (§12), and user promotion of AI-prepared drafts into Core objects is `[Target: M-003+]`.

**Participants:** Investor (Z4 AI Companion); Frontend SPA stream client; Backend API & Chat Service; In-Process Agent Runtime (§4); AI Model Providers (primary + fallback); MongoDB Checkpointer.

**Sequence diagram (`current-state` — SSE-over-fetch chat turn with fallback and checkpointing):** Illustrates streaming token/tool delivery, provider fallback, and short-term memory persistence.

```mermaid
sequenceDiagram
  autonumber
  actor U as Investor (Z4)
  participant SPA as Frontend SPA
  participant API as Backend API
  participant AG as Agent Runtime (In-Process)
  participant LLM as AI Model Providers
  participant CP as MongoDB Checkpointer

  U->>SPA: Submit chat message
  SPA->>API: HTTPS POST (SSE-over-fetch)
  API->>AG: Invoke turn with session context
  AG->>LLM: Model completion request
  alt Primary provider succeeds
    LLM-->>AG: Streamed tokens & tool calls
    AG-->>API: Streamed turn events
    API-->>SPA: SSE text/event-stream chunks
    SPA-->>U: Render incremental response
  else Primary provider fails
    AG->>LLM: Configured fallback provider (where wired)
    LLM-->>API: Fallback stream or terminal error
    API-->>SPA: Fallback stream or typed error event (never hung)
  end
  API->>CP: Persist short-term session checkpoint
```

**Steps:**

1. Chat streams over HTTPS `POST` using SSE (`text/event-stream`). There is no WebSocket/Socket.IO client path; any revisit requires an ADR.
2. Model routing and configured fallback occur behind the Backend model factory.
3. Conversation short-term memory persists in the MongoDB checkpointer; the Frontend holds no authoritative conversation state.
4. The Z4 Companion advises and prepares material only; it never writes Investment Core objects without an explicit user promotion command (`[Target: M-003+]`).

**Outcomes / Errors:**

- Provider failure falls back where wired (currently verified on the legacy non-ReAct path) or terminates with a typed stream error event — never a hung stream.
- `[Current]` baseline limits: the UI does not yet pass a conversation identifier for checkpoint continuity, legacy server-side Socket.IO handlers await retirement, and stream cancellation/heartbeat/resume guarantees are not yet implemented (§12).

**Journey Reference:** No dedicated journey step — platform companion surface across `W2b`–`W6`.

**Cross-References:** [Backend Technical Design §4.3–§4.4, §7.2](../domains/backend/TECHNICAL_DESIGN.md#44-streaming-protocol); [Backend Architecture §5](../domains/backend/ARCHITECTURE.md#5-domain-capability-map); [System Overview §4.4](./SYSTEM_OVERVIEW_AND_BOUNDARIES.md#44-process-view).

---

## 4. Agent Invocation and Tool Orchestration `[Current]`, Boundaries `[Target]`

**Purpose / Status:** Defines how the in-process Agent invokes capabilities through the governed tool gateway without owning storage or writing Core state. `transition-state`: `[Current]` read-only ReAct gateway (with legacy direct symbol-repository/market-feed tool reads retiring); `[Target]` strictly service-mediated reads and admitted write boundaries; `[Future]` external AI agent access (`ADR-SYS-005`).

**Participants:** Backend API; In-Process Agent Runtime; Governed Tool Gateway; Domain Services; AI Model Providers.

**Sequence diagram (`transition-state` — ReAct tool orchestration toward target service-only read and write-exclusion boundaries):** Shows the gateway boundary separating Agent reasoning from Backend domain services and storage.

```mermaid
sequenceDiagram
  autonumber
  participant API as Backend API
  participant AG as Agent Runtime (In-Process)
  participant GW as Governed Tool Gateway
  participant SVC as Domain Services
  participant LLM as AI Model Providers

  API->>AG: Invoke with session, message & context
  loop ReAct reasoning
    AG->>LLM: Reason with versioned prompt assets
    LLM-->>AG: Tool request or final response
    AG->>GW: Normalized tool call
    Note over GW,SVC: Target routes all reads via Domain Services (retiring current legacy direct tool reads)
    GW->>SVC: Service invocation only (no direct DB or provider access on target paths)
    alt Service succeeds
      SVC-->>GW: Data result with provenance (read-only)
      GW-->>AG: Structured observation
    else Typed service failure
      SVC-->>GW: Typed domain or upstream error
      GW-->>AG: Typed error observation (never fabricated or empty)
    end
  end
  AG-->>API: Final response (AI-assisted attribution where applicable)
```

**Steps:**

1. The Backend invokes the in-process Agent with session context and message input.
2. Every tool invocation passes through the thin governed tool gateway; on target governed paths it delegates exclusively to Backend domain services without touching databases, filesystems, or external providers directly (`[Current]` legacy direct tool reads against `SymbolRepository` and legacy market feeds are retiring).
3. Provenance-bearing observations or typed error observations return to the reasoning loop, and the final answer streams back via §3.

**Outcomes / Errors:**

- `[Current]` the Agent exposes read-only tools only and writes nothing (legacy direct tool-to-repository/feed reads never write and are isolated from governed M-002 evidence).
- M-002 adds **zero** Agent write paths: no tool may attach symbols, submit or approve evidence, or transition lifecycle stages. Future Agent reads of user evidence run owner-scoped through the service layer. Agent-inline ELT is excluded from target architecture.
- `ADR-AGENT-002`–`005` describe implemented agent patterns awaiting formal ratification (§12).

**Journey Reference:** No journey — platform runtime supporting the Z4 Companion.

**Cross-References:** [Backend Architecture §4.1 rule 3](../domains/backend/ARCHITECTURE.md#41-dependency-and-boundary-rules); [Agent Architecture §4.3](../domains/agent/ARCHITECTURE_DESIGN.md#43-process-view); [Data Architecture Design §4.3](../domains/data/ARCHITECTURE_DESIGN.md#43-service-and-agent-integration-boundary); [ADR-SYS-005](./DECISIONS/ADR-SYS-005-EXTERNAL-AI-AGENT-ACCESS.md).

---

## 5. Identity Runtime

Identity evolves across three stages: legacy baseline (§5.1), M-002 scoped pre-auth visitor partitioning with CSRF (§5.2–§5.3), and M-000-A Auth0 BFF authentication with claim migration (§5.4).

### 5.1 Today `[Current]`

**Purpose / Status:** Baseline snapshot at `c916b2b` so M-002 and target flows are never mistaken for implemented behavior.

**Participants:** Frontend SPA; Backend API; MongoDB Store. No identity provider or session cookie participates today.

**Diagram:** None — baseline snapshot following §2 without M-002 identity/CSRF guards.

**Steps & Outcomes:**

1. No authenticated identity exists. Legacy workspace, session, and conversation endpoints rely on a spoofable caller-set `X-User-ID` header (returning client error when absent and forbidden on mismatch); chat and user routes take no identity.
2. This baseline satisfies neither pre-auth partitioning (`SNR-3.2.2`) nor authenticated isolation (`SNR-3.2.1`).

**Journey Reference:** No journey — platform baseline.

**Cross-References:** [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md); [Backend Technical Design §10.8](../domains/backend/TECHNICAL_DESIGN.md#108-as-built-baseline-debt--c916b2b); [SRS SNR-3.2.1](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-1), [SNR-3.2.2](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-2).

### 5.2 Pre-Auth Visitor Partition `[M-002, SNR-3.2.2]`

**Purpose / Status:** Silently partition M-002 user data per browser visitor prior to Auth0 authentication without introducing login UI or caller-set headers. `[M-002]` under the scoped pre-auth exception in [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md).

**Participants:** Frontend SPA; Backend Identity Guard; Domain Services; Repository Boundary; MongoDB Store (owner-keyed `investment_stages`, silver evidence, and accepted-upload bronze metadata).

**Sequence diagram (`planned-state` — M-002 silent visitor partitioning and cross-owner non-disclosure):** Shows cookie issuance, service-layer owner scoping, and non-disclosing cross-owner denial.

```mermaid
sequenceDiagram
  autonumber
  participant SPA as Frontend SPA
  participant GUARD as Backend Identity Guard
  participant SVC as Domain Services
  participant DB as MongoDB Store

  alt First M-002 call (no visitor cookie)
    SPA->>GUARD: M-002 API request (same-origin credentials)
    GUARD->>GUARD: Mint opaque visitor identifier
    GUARD-->>SPA: Set silent HttpOnly SameSite visitor cookie
  else Visitor cookie present
    SPA->>GUARD: M-002 API request with visitor cookie
  end
  GUARD->>SVC: Resolved owner context (routes never read cookie directly)
  SVC->>DB: Owner-scoped query or upsert
  alt Own partition or empty partition
    DB-->>SVC: Scoped records (or empty result on read)
    SVC-->>SPA: Scoped response
  else Cross-owner record requested
    SVC-->>SPA: Non-disclosing not-found (nothing revealed)
  end
```

**Steps:**

1. On the first M-002 request without a visitor cookie, the Backend silently issues an opaque `HttpOnly` SameSite visitor cookie; the Frontend renders no login/profile UI and never sends `X-User-ID`.
2. Middleware resolves the owner partition identifier once and passes it into domain services; every owner-keyed repository operation filters by owner.

**Outcomes / Errors:**

- Absent or invalid cookie on a write issues a fresh visitor identifier and proceeds (never an unauthenticated error pre-auth); on a read it returns an empty partition.
- Cross-owner access returns non-disclosing not-found.
- **Scoped pre-auth exception:** Covers **Insights, its basic accepted evidence (with accepted-upload bronze source metadata), lightweight outcome metadata, and `investment_stages` only** — never general Investment Core writes or authenticated multi-tenant isolation (`SNR-3.2.1`). Ends at M-000-A claim migration (§5.4).

**Journey Reference:** Platform runtime enabling [J-TFI-1.1](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#j-tfi-11--m-002-intake-detail-proposed) silently across `W2c`–`W2g`.

**Cross-References:** [SRS SNR-3.2.2](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-2); [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md); [Backend Technical Design §10.2](../domains/backend/TECHNICAL_DESIGN.md#102-identity-csrf-and-owner-scoping-b1); [Data Technical Design §3.3](../domains/data/TECHNICAL_DESIGN.md#33-evidence--silver-accepted-only-sr-913-sr-444).

### 5.3 CSRF Protection `[M-002]`

**Purpose / Status:** Protect every cookie-authenticated mutation starting in M-002 using a double-submit mechanism that carries forward unchanged into the M-000-A BFF session. `[M-002]`.

**Participants:** Frontend SPA; Backend CSRF Guard; Domain Services.

**Sequence diagram (`planned-state` — double-submit CSRF verification on mutations):** Shows constant-time proof validation before any state-changing command executes.

```mermaid
sequenceDiagram
  autonumber
  participant SPA as Frontend SPA
  participant CSRF as Backend CSRF Guard
  participant SVC as Domain Services

  Note over SPA,CSRF: Backend issues readable CSRF token cookie alongside HttpOnly session/visitor cookie
  SPA->>CSRF: State-changing request (cookie + echoed CSRF header)
  CSRF->>CSRF: Constant-time comparison of header vs cookie
  alt Proof valid
    CSRF->>SVC: Forward owner-scoped mutation
    SVC-->>SPA: Mutation result
  else Missing or mismatched proof
    CSRF-->>SPA: Rejected (CSRF failure, no state modified)
  end
```

**Steps & Outcomes:**

1. All cookie-authenticated mutations (symbol attach, evidence submission) echo the Backend-issued CSRF token in a request header; the CSRF guard verifies header vs cookie in constant time before reaching domain services.
2. Reads are exempt; invalid or missing CSRF proof fails closed before any write executes.

**Journey Reference:** No journey — invisible security guard protecting `W2c` attach and `W2e` evidence submit.

**Cross-References:** [Backend Technical Design §10.2](../domains/backend/TECHNICAL_DESIGN.md#102-identity-csrf-and-owner-scoping-b1); [Backend Architecture §6.3](../domains/backend/ARCHITECTURE.md#63-pre-auth-partitioning-and-csrf-seam); [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md).

### 5.4 Auth0 and BFF Session `[Target: M-000-A]`

**Purpose / Status:** Establish authenticated per-user isolation via Auth0 OIDC with a Backend-for-Frontend (BFF) session and claim-migrate M-002 visitor records into the authenticated account on first sign-in. `[Target: M-000-A]`.

**Participants:** Investor; Frontend SPA; Backend API (BFF & resource server); Auth0 Identity Provider; MongoDB Store (`investment_stages`, silver evidence, accepted-upload bronze metadata, migration audit).

**Sequence diagram (`target-state` — Auth0 PKCE login, BFF session, and first-login visitor claim):** Illustrates confidential OAuth code exchange, token isolation server-side, and owner claim migration.

```mermaid
sequenceDiagram
  autonumber
  actor U as Investor
  participant SPA as Frontend SPA
  participant BFF as Backend API (BFF)
  participant AUTH as Auth0 (OIDC)
  participant DB as MongoDB Store

  U->>SPA: Initiate sign-in
  SPA->>BFF: Start OIDC authorization-code flow (PKCE)
  BFF->>AUTH: Redirect with PKCE challenge (short-lived Lax transaction cookie)
  AUTH-->>U: Authenticate at Auth0
  AUTH-->>BFF: Authorization code callback
  BFF->>AUTH: Exchange code & validate signed JWT access token
  BFF->>BFF: Store access & refresh tokens in server-side session
  BFF-->>SPA: Issue opaque Strict HttpOnly session cookie (browser never sees tokens)
  opt First sign-in with pre-auth visitor cookie present
    BFF->>DB: Re-key investment_stages, silver evidence & accepted-upload bronze metadata to authenticated owner (append-only merge)
    BFF->>DB: Record claim-migration audit
    BFF-->>SPA: Retire visitor cookie
  end
  SPA->>BFF: Subsequent requests with session cookie + CSRF proof (section 5.3)
  BFF-->>SPA: Authenticated owner-scoped responses (cross-owner returns not-found)
```

**Steps & Outcomes:**

1. The Backend acts as confidential OAuth client and resource server: tokens stay server-side, and the browser presents only an opaque `HttpOnly` session cookie plus double-submit CSRF proof (§5.3) — never a `Bearer` token.
2. First sign-in with an active visitor cookie claim-migrates M-002 records (`investment_stages`, accepted silver evidence, and accepted-upload bronze metadata) to the authenticated owner (`sub`) with append-only conflict merge invariants (no evidence or stage history lost, single active aggregate per owner+symbol, single focus) and retires the visitor cookie.
3. Authenticated isolation closes `SNR-3.2.1` and retires legacy `X-User-ID`. Role mapping and exact conflict-merge details remain open for M-000-A (§12).

**Journey Reference:** No journey frame — platform authentication target underlying the full lifecycle.

**Cross-References:** [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md); [SRS SNR-3.2.1](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-1), [SR-10.1.1](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-10-1-1); [Data Technical Design §8](../domains/data/TECHNICAL_DESIGN.md#8-migration-schema-evolution-and-retention-realization).

---

## 6. Market-Data Runtime

Market data transitions from legacy on-demand Yahoo fetches (§6.1) to governed EODHD directory sync, local search/attach, and fail-closed on-demand EOD (§6.2–§6.4), with zero silent fallback to legacy feeds on governed paths.

### 6.1 Today `[Current]`

**Purpose / Status:** Baseline snapshot at `c916b2b`.

**Participants:** Frontend SPA; Backend market services & Agent tools; Legacy Yahoo Finance feed; Redis Cache.

**Diagram:** None — baseline snapshot.

**Steps & Outcomes:**

1. Legacy market reads fetch Yahoo Finance on demand and cache in Redis; Frontend docked charts run on dev mock fixtures only, and legacy symbol resolution swallows errors into empty results.
2. Legacy unsourced rows never surface as governed evidence once §6.2–§6.4 land.

**Journey Reference:** Platform baseline; governed `W2d` EOD replaces mock fixtures in §6.4.

**Cross-References:** [Backend Technical Design §10.8](../domains/backend/TECHNICAL_DESIGN.md#108-as-built-baseline-debt--c916b2b); [Data Architecture Design §3 rule 7](../domains/data/ARCHITECTURE_DESIGN.md#3-governing-rules-adr-sys-004--srs).

### 6.2 Symbol Directory Sync `[M-002, SR-4.2.1]`

**Purpose / Status:** Refresh the local Vietnam symbol and benchmark index directory from EODHD under quota discipline so interactive searches (§6.3) burn zero external quota. `[M-002]`.

**Participants:** Operator (CLI); Backend Directory Sync Service; Provider Quota Ledger; EODHD Provider Adapter; EODHD; MongoDB Store (provider silver directory & sync metadata).

**Sequence diagram (`planned-state` — operator-triggered directory sync with quota discipline and last-good retention):** Shows pre-call quota budgeting, direct conformance to provider silver, and stale-directory preservation on failure.

```mermaid
sequenceDiagram
  autonumber
  actor OP as Operator (CLI)
  participant SVC as Backend Sync Service
  participant Q as Provider Quota Ledger
  participant EOD as EODHD Provider
  participant DB as MongoDB (Provider Silver)

  OP->>SVC: Trigger directory sync (no cron)
  SVC->>Q: Check & debit daily provider quota before call
  alt Quota exhausted
    Q-->>SVC: Budget exhausted
    SVC-->>OP: Skip sync (retain last-good directory, serve stale-labelled)
  else Quota available
    SVC->>EOD: Fetch Vietnam symbol & benchmark index directory
    alt Provider responds
      EOD-->>SVC: Directory entries
      SVC->>DB: Upsert provider silver directory (mark delisted, never hard-delete, null missing exchange)
      SVC->>DB: Record successful sync metadata
      SVC-->>OP: Sync complete
    else Provider or network failure
      EOD-->>SVC: Typed error (no silent legacy fallback)
      SVC->>DB: Record failed sync metadata (keep last-good directory)
      SVC-->>OP: Sync failed (health reports degraded)
    end
  end
```

**Steps & Outcomes:**

1. Triggered manually by operator CLI (no cron in M-002). Daily quota is checked and debited **before** calling EODHD.
2. Entries conform directly to **provider silver** (no raw provider-payload bronze in M-002; [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)). Delisted instruments are marked rather than deleted so historical evidence remains resolvable; omitted exchange/board labels remain explicitly `null`.
3. On quota exhaustion or upstream failure, the last-good directory is preserved and served **stale-labelled** with its last retrieval timestamp; health reports `degraded` (§10).

**Journey Reference:** Operator runtime feeding `W2c` (§6.3); no investor-facing frame.

**Cross-References:** [SRS SR-4.2.1](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-2-1); [Backend Technical Design §10.3](../domains/backend/TECHNICAL_DESIGN.md#103-symbol-directory-eod-and-provider-quota-a1a2); [Data Technical Design §3.1–§3.2](../domains/data/TECHNICAL_DESIGN.md#31-symbols--silver-directory-sr-421).

### 6.3 Symbol Search, Resolve, and Attach `[M-002, SR-4.2.1, DDR-003]`

**Purpose / Status:** Enable unambiguous search and resolution of a Vietnam-listed symbol or benchmark index from the Z2 picker and persist attachment to `investment_stages` at Insights / Track A. `[M-002]`.

**Participants:** Investor; Frontend SPA (Z2 symbol picker & Z3 Insights); Backend API (Identity & CSRF Guards, Directory & Lifecycle Services); MongoDB Store (provider silver directory, `investment_stages`).

**Sequence diagram (`planned-state` — Z2 symbol search, resolve, and lifecycle attachment):** Shows zero-quota local lookup, distinct not-found vs unavailable handling, and idempotent `investment_stages` creation/focus.

```mermaid
sequenceDiagram
  autonumber
  actor U as Investor
  participant SPA as Frontend SPA (Z2 / Z3)
  participant API as Backend API
  participant DB as MongoDB Store

  U->>SPA: Search ticker or name in Z2 symbol picker
  SPA->>API: Search local directory (zero external quota)
  API->>DB: Query local symbol directory
  DB-->>API: Matching entries + freshness metadata
  API-->>SPA: Suggestions (labelled stale if refresh lapsed)
  U->>SPA: Select entry
  SPA->>API: Resolve selected symbol
  API->>DB: Canonical directory lookup
  alt Unresolved symbol
    API-->>SPA: Not-found outcome (no attachment possible)
  else Directory unavailable (never synced / DB down)
    API-->>SPA: Service-unavailable outcome (distinct from not-found)
  else Resolved
    API-->>SPA: Confirmed directory entry
    SPA->>API: Attach symbol (visitor cookie + CSRF proof)
    API->>DB: Get-or-create investment_stages at Insights / Track A, set current focus
    DB-->>API: Lifecycle aggregate (existing stage & history preserved on re-attach)
    API-->>SPA: Attached context (Z3 opens symbol strip & docked chart, W2d)
  end
```

**Steps & Outcomes:**

1. Typeahead search and resolution read the local provider-silver directory only (zero external quota) and carry freshness metadata so a stale directory is served **labelled**, never silently presented as current.
2. Attachment verifies directory resolution, passes CSRF and visitor owner scoping (§5.2–§5.3), and get-or-creates the owner's `investment_stages` aggregate at `insights` / Track A with an append-only creation event and focus pointer. Re-attaching an existing aggregate preserves its stored stage and history and moves focus only.
3. Shareable URL navigation remains the navigation writer (`ADR-FRONTEND-003`), while stored `investment_stages` stage and track remain authoritative for lifecycle status; stored focus acts only as a restore-on-load hint.
4. Degraded directory availability fails closed on attach and is always distinct from unresolved not-found.

**Journey Reference:** [J-TFI-1.1](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#j-tfi-11--m-002-intake-detail-proposed) — [W2c](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#341-w2c--find--attach-symbol) into [W2d](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#342-w2d--attached--no-evidence-yet).

**Cross-References:** [SRS SR-4.2.1](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-2-1); [DDR-003](../domains/frontend/design-decisions/DDR-003-a3-d1-symbol-intake.md); [Backend Technical Design §10.3–§10.4](../domains/backend/TECHNICAL_DESIGN.md#104-investment-lifecycle-aggregate-a1); [Data Technical Design §4](../domains/data/TECHNICAL_DESIGN.md#4-investment_stages--lifecycle-realization-m-002).

### 6.4 On-Demand EOD `[M-002, SR-4.1.1]`

**Purpose / Status:** Serve governed up-to-1-year EOD market context (including benchmark indices) for the attached symbol, cache-first against provider silver, with explicit provenance and **fail-closed** degradation. `[M-002]`.

**Participants:** Investor; Frontend SPA (Z3 docked chart); Backend Market Service; Provider Quota Ledger; EODHD Provider; MongoDB Store (provider silver EOD history).

**Sequence diagram (`planned-state` — cache-first on-demand EOD with fail-closed degradation):** Shows freshness-bounded silver reads, quota-checked EODHD retrieval, and fail-closed unavailability past freshness.

```mermaid
sequenceDiagram
  autonumber
  actor U as Investor
  participant SPA as Frontend SPA (Z3 Chart)
  participant API as Backend Market Service
  participant DB as MongoDB (Provider Silver EOD)
  participant Q as Provider Quota Ledger
  participant EOD as EODHD Provider

  U->>SPA: View attached symbol or benchmark index
  SPA->>API: Request governed EOD price series
  API->>DB: Read cached provider-silver EOD bars
  alt Inside freshness window
    DB-->>API: Fresh EOD bars with provenance
    API-->>SPA: Bars + provenance (bands null, previous close labelled)
  else Cache miss or past freshness
    API->>Q: Check & debit daily provider quota
    alt Quota available
      API->>EOD: Fetch EOD OHLCV (up to 1 year)
      alt Provider responds
        EOD-->>API: OHLCV bars
        API->>DB: Upsert provider-silver EOD bars with provenance
        API-->>SPA: Bars + provenance (bands null, previous close labelled)
      else Provider error
        EOD-->>API: Typed error (no silent legacy fallback)
        API-->>SPA: Unavailable (fail-closed, past-freshness bars not served)
      end
    else Quota exhausted
      Q-->>API: Budget exhausted
      API-->>SPA: Unavailable (fail-closed, past-freshness bars not served)
    end
  end
```

**Steps & Outcomes:**

1. Reads check durable provider-silver EOD bars first; on a miss or expiry, the Backend debits the quota ledger, fetches up to 1 year of EOD bars from EODHD, conforms them directly to provider silver (no raw provider bronze in M-002), and returns them with source, retrieval timestamp, trading date, and explicit unit.
2. **Fail-closed degradation:** Unlike the stale-labelled directory (§6.2–§6.3), EOD never serves past-freshness bars on quota exhaustion or upstream failure; it returns an explicit unavailable outcome with zero silent fallback to legacy Yahoo feeds.
3. Absent exchange price bands remain `null` (explicitly unavailable, never computed by the Frontend); previous close is labelled separately.

**Journey Reference:** [J-TFI-1.1](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#j-tfi-11--m-002-intake-detail-proposed) — docked chart context in [W2d](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#342-w2d--attached--no-evidence-yet) through `W2g`.

**Cross-References:** [SRS SR-4.1.1](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-1-1); [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md); [Backend Technical Design §10.3](../domains/backend/TECHNICAL_DESIGN.md#103-symbol-directory-eod-and-provider-quota-a1a2); [Data Technical Design §3.2](../domains/data/TECHNICAL_DESIGN.md#32-eod_bars-provider_quota-directory_sync-sr-411).

---

## 7. Evidence Ingestion Runtime (Initial ELT) `[M-002, SR-4.4.1–4.4.4]`

**Purpose / Status:** Defines the one-shot, approval-gated ingestion of user-submitted evidence (manual entry, machine-readable file upload, or validated web-link + structured metadata) for an attached symbol. Per [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md), machine-readable validation runs before acceptance; accepted upload files land in bronze raw storage with conformed silver evidence extracted from bronze; non-accepted submissions are discarded with short-term lightweight outcome metadata only; and only accepted silver evidence persists or exposes. `[M-002]`.

**Participants:** Investor (Z3 Evidence Desk); Backend API (Identity & CSRF Guards, Source Policy, Evidence Ingestion & Extraction Capabilities); MongoDB Store (Bronze Raw Storage for accepted uploads, Silver Evidence Store, Short-Term Lightweight Outcome Metadata).

**Sequence diagram (`planned-state` — one-shot approval-gated user evidence ingestion and provenance read):** Shows pre-validation source approval, pre-acceptance machine-readable validation, accepted-upload bronze → silver extraction, non-accepted discard, and accepted-only reads.

```mermaid
sequenceDiagram
  autonumber
  actor U as Investor (Z3 Evidence Desk)
  participant API as Backend API & Guards
  participant POL as Source Policy
  participant ING as Ingestion & Extraction
  participant BRZ as Bronze Raw Storage
  participant DB as MongoDB (Silver Evidence & Outcome Metadata)

  U->>API: Submit evidence (manual, file, or link + metadata) with CSRF proof
  API->>API: Minimal edge safety & attachment checks
  API->>POL: Evaluate declared source / host against approved list
  alt Off-list source (not yet approved)
    POL-->>U: Awaiting approval + stateless signed token (nothing validated or stored)
    U->>API: Resubmit same payload with explicit Approve or Reject + token
    Note over API,U: Reject terminates immediately (payload discarded, lightweight outcome metadata only)
  end
  API->>ING: Run machine-readable validation in memory (after approval, before acceptance)
  ING->>ING: Classify terminal outcome (accepted / needs attention / rejected)
  alt Accepted file upload
    ING->>BRZ: Land original file in bronze raw storage (owner-scoped)
    BRZ-->>ING: Bronze artifact reference
    ING->>BRZ: Read bronze stream & extract conformed silver evidence
    ING->>DB: Persist silver evidence + provenance + bronze lineage link (compensating delete on failure)
    ING-->>U: Accepted outcome + evidence reference & provenance
  else Accepted manual entry or link reference (no fetch/scrape)
    ING->>DB: Persist conformed silver evidence + provenance directly (no bronze artifact)
    ING-->>U: Accepted outcome + evidence reference & provenance
  else Needs attention or rejected
    ING->>DB: Record short-term lightweight outcome metadata only (payload discarded — no bronze, no silver)
    ING-->>U: Terminal outcome + reason codes only (never listed as evidence)
  end
  opt Provenance list read
    U->>API: Request accepted evidence for attached symbol (owner-scoped)
    API->>DB: Query accepted silver evidence only
    DB-->>U: Accepted evidence with provenance (bronze raw files & non-accepted outcomes never exposed)
  end
```

**Steps:**

1. **Source approval before content validation (`SR-4.4.1`):** After minimal edge checks, source policy evaluates the declared source/host against the Vietnam-first allowlist. Off-list submissions pause with a stateless signed approval token (no server-side pending state); the investor explicitly approves or rejects by resubmitting the same payload with that token. Typed source names on manual/file submissions never automatically confer predefined provider posture.
2. **Machine-readable validation before acceptance:** Mode-specific schema, format, parseability, symbol-match, and safety checks run in memory (links are validated for HTTPS + required metadata and are **never fetched or scraped**).
3. **Bronze → silver on accepted uploads; direct silver on manual/link:** Only accepted upload files land in bronze raw storage, from which silver evidence is extracted with a provenance link back to the bronze artifact as one atomic outcome (failure triggers compensating cleanup so no orphan bronze survives). Manual entries and link references conform directly to silver.
4. **Discard non-accepted payloads:** Needs-attention, rejected, and source-rejected submissions discard their payload completely, returning terminal outcome and reason codes and recording only short-term lightweight outcome metadata (no heavy audit trail short-term).
5. **Accepted-only provenance reads:** Evidence reads are owner-scoped and return accepted silver evidence only (never raw bronze files, never non-accepted outcomes). EODHD provider silver (§6.2, §6.4) remains reference data and never becomes a user evidence row by being read.

**Outcomes / Errors:**

- Every submission ends in one terminal one-shot outcome (no retry queue, polling worker, or column-mapping wizard). Optional idempotency keys replay the original outcome safely without duplicating bronze or silver records.
- W2g Insights KPI cards are M-002 UI derivations over accepted silver evidence, not persisted gold records (curated Insights/KPI belong to M-003).
- Cookie-authenticated submission enforces CSRF (§5.3) and visitor owner scoping (§5.2).

**Journey Reference:** [J-TFI-1.1](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#j-tfi-11--m-002-intake-detail-proposed) — [W2e](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#343-w2e--adding-evidence-pop-up-panel) → [W2f](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#344-w2f--awaiting-source-approval) → [W2g](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#345-w2g--evidence-listed--insights-content).

**Cross-References:** [SRS SR-4.4.1–4.4.4, SR-9.1.3](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4); [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md); [DDR-004](../domains/frontend/design-decisions/DDR-004-b3-d1-evidence-desk.md); [Backend Technical Design §10.5](../domains/backend/TECHNICAL_DESIGN.md#105-evidence-ingestion-b2); [Data Architecture Design §6](../domains/data/ARCHITECTURE_DESIGN.md#6-bronze-reconciliation-only-accepted-vs-raw-landing); [Data Technical Design §3.3, §3.5, §3.8, §6](../domains/data/TECHNICAL_DESIGN.md#33-evidence--silver-accepted-only-sr-913-sr-444).

---

## 8. Investment Lifecycle Runtime

**Purpose / Status:** Fixes the lifecycle state machine and the sole guarded crossing between Research Sandbox (Track A) and Execution Portfolio (Track B). Only Insights-stage creation is `[M-002]` (§6.3); all subsequent transitions are `[Target]` roadmap and **no transition endpoint is exposed in M-002**.

**Participants:** Investor; Backend Lifecycle Service (sole writer of stage, track, and append-only history); `investment_stages` aggregate; referenced Investment Core objects (Insight, Thesis, Decision, Position, Journal, optional Case).

**State diagram (`target-state` with `[M-002]` initial state):** Shows the six lifecycle stages and the Decision gate invariant guarding Track B portfolio risk.

```mermaid
stateDiagram-v2
  [*] --> Insights: Symbol attach creates aggregate [M-002]
  Insights --> WorkingThesis: Curated Insight promotion [M-003 / M-005]
  WorkingThesis --> DecisionGate: Explicit pre-mortem promotion [M-006]
  DecisionGate --> Portfolio: Pass (Decision record + Position created)
  DecisionGate --> WorkingThesis: Fail -> Revise (Decision kept, no Position)
  Portfolio --> Monitoring: Position held, drift watch [M-010 / M-011]
  Monitoring --> Journal: Review & learning record [M-012]
  note right of DecisionGate
    Track A research writes never mutate
    Track B risk except through Pass.
  end note
```

| Lifecycle Segment | Runtime Boundary | Milestone |
|---|---|---|
| **Insights intake** | Symbol attach creates `investment_stages` at Insights / Track A; evidence links to the aggregate; no Position exists | `[M-002]` |
| **Insights curation** | Accepted evidence matured into structured Insights with AI-assisted attribution (`SR-9.1.1`/`SR-9.1.2`) | `[Target: M-003]` |
| **Working Thesis** | Versioned Bull/Bear multi-stance; Living Thesis is a capability, not a stage | `[Target: M-005]` |
| **Decision gate** | Explicit promotion command; Pass creates Decision + Position; Fail keeps Decision, returns via Revise, never mutates Portfolio risk | `[Target: M-006]` ([ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md)) |
| **Portfolio / Position** | Position exists only after Pass with Thesis attached as rationale | `[Target: M-007]` |
| **Monitoring & Journal** | Signals/drift alerts (no silent mutations) and user-owned Journal records | `[Target: M-010–M-012]` |
| **Investment Case** | Optional cross-cutting narrative binder; never required, never replaces Core objects | Cross-cutting target |

**Outcomes / Errors:**

- Stored stage and track on `investment_stages` are authoritative and are never derived at read time from Core references, evidence presence, history replay, URL, or UI state.
- Dual-Track separation is enforced in the service layer (tested as an invariant), never by UI convention. Stale concurrent transitions fail via optimistic concurrency; history is append-only. Decision-gate atomicity (`ADR-SYS-002`) is resolved before M-006.

**Journey Reference:** [J-TFI-1](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#21-j-tfi-1--pass--position-on-portfolio-primary) and [J-TFI-2](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#22-j-tfi-2--fail--revise--working-thesis-no-position) (M-002 covers `J-TFI-1.1` Insights segment only).

**Cross-References:** [Backend Architecture §6.1](../domains/backend/ARCHITECTURE.md#61-investment-lifecycle-realization); [Data Technical Design §4](../domains/data/TECHNICAL_DESIGN.md#4-investment_stages--lifecycle-realization-m-002); [ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md).

---

## 9. Data Access, Caching, and Integration Flows

**Purpose / Status:** Consolidates the persistence, caching, and external-adapter runtime rules shared by all flows above. `[Current]` repository and Redis cache layering; `[M-002]` EODHD adapter and governed bronze/silver rules; `[Target: M-000-A]` Auth0 integration.

**Participants:** Backend Domain Services; Repository Boundary; MongoDB Store (bronze + silver); Redis Cache; External Provider Adapters; External Providers (EODHD, legacy Yahoo, AI Model Providers, Auth0).

**Sequence diagram (`transition-state` — repository-mediated persistence, live cache bypass, and adapter-isolated external calls):** Shows where consistency boundaries, TTL caching, and typed error mapping live.

```mermaid
sequenceDiagram
  autonumber
  participant SVC as Domain Services
  participant REPO as Repository Boundary
  participant DB as MongoDB Store
  participant CACHE as Redis Live Cache
  participant AD as Provider Adapter
  participant EXT as External Provider

  SVC->>REPO: Owner-scoped query or natural-key upsert
  REPO->>DB: Store operation (silver collections or accepted-upload bronze)
  DB-->>REPO: Stored records
  REPO-->>SVC: Domain objects (never raw cursors)
  opt Ephemeral live-path read
    SVC->>CACHE: Lookup with explicit TTL
    alt Cache hit
      CACHE-->>SVC: Cached value
    else Miss or expired
      SVC->>AD: Invoke adapter (with timeout & quota check where governed)
      AD->>EXT: External API call
      alt Provider responds
        EXT-->>AD: Response payload
        AD-->>SVC: Typed result with provenance
        SVC->>CACHE: Store ephemeral entry (cache is never system of record)
      else Timeout or provider error
        AD-->>SVC: Typed failure (flow applies stale-labelled vs fail-closed rule)
      end
    end
  end
```

**Steps & Outcomes:**

1. All MongoDB (including bronze raw storage) and Redis access goes through repositories; domain services own multi-step consistency boundaries (such as bronze landing + silver extraction compensating cleanup in §7).
2. Redis accelerates ephemeral live reads only and is never the system of record; governed M-002 EOD caches in durable provider silver (§6.4).
3. Every external provider is isolated behind an adapter with explicit timeouts, typed error mapping, quota awareness, and offline fixture doubles for CI.
4. Degraded behavior is strictly flow-specific: stale-labelled for the symbol directory (§6.2–§6.3), fail-closed for governed EOD (§6.4), and stale-labelled for legacy live cache — never fabricated data or silent fallback.

**Journey Reference:** No journey — platform integration boundary (only stale/unavailable cues surface in `W2d`–`W2g`).

**Cross-References:** [Backend Architecture §4.1](../domains/backend/ARCHITECTURE.md#41-dependency-and-boundary-rules); [Data Architecture Design §4.2–§4.3](../domains/data/ARCHITECTURE_DESIGN.md#42-layers-pathways-and-trust-boundaries); [Data Technical Design §5, §7](../domains/data/TECHNICAL_DESIGN.md#5-repository-pattern-and-data-access-layer); [Data Policy §2](../domains/data/POLICY_AND_CONSTRAINTS.md#2-consistency-and-durability-policy).

---

## 10. Health, Observability, and Failure Runtime

**Purpose / Status:** Defines honest dependency health semantics and high-level failure categories shared across runtime flows. `[Current]` static health stub; `[M-002]` honest dependency reporting; metrics/tracing (`OI-5`) and inbound rate limiting (`OI-2`) remain deferred.

**Participants:** Operator / Container Probe; Backend Health Endpoint; MongoDB Store; Directory & Quota State; Model Availability; Structured Logging.

**Sequence diagram (`transition-state` — health check evolution from current stub to M-002 honest dependency reporting):** Shows distinction between `healthy`, `degraded`, and `down`.

```mermaid
sequenceDiagram
  autonumber
  actor OP as Operator / Probe
  participant API as Backend Health Endpoint
  participant DB as MongoDB Store
  participant DIR as Directory & Quota State
  participant LLM as Model Availability

  OP->>API: Health check request
  alt Current baseline
    API-->>OP: Static healthy stub (proves process-up only)
  else M-002 honest dependency reporting
    API->>DB: Verify database reachability
    API->>DIR: Inspect directory freshness & quota state
    API->>LLM: Inspect model availability
    alt All healthy
      API-->>OP: Healthy with dependency summary
    else Partial degradation (e.g., stale directory or quota exhausted)
      API-->>OP: Degraded (first-class status, distinct from healthy and down)
    else Critical dependency unreachable
      API-->>OP: Down / unhealthy naming failing dependency
    end
  end
  Note over API: Structured logs with correlation ID, metadata-only ingestion logging, zero secrets or non-accepted payloads
```

**Outcomes / Failure Categories:**

- **Domain outcomes** (accepted, awaiting source approval, needs attention, rejected) are normal business outcomes, distinct from HTTP transport/availability errors.
- **Not-found** (unresolved symbol, cross-owner non-disclosure) is always distinct from **service/upstream unavailable** (unsynced directory, DB down, EOD provider error, quota exhausted).
- **Security & validation failures** (CSRF mismatch, edge validation/size-cap breach) fail closed before entering domain state. Exact HTTP status codes and error keys live in [docs/openapi.yaml](../openapi.yaml) and [Backend Technical Design §10.6](../domains/backend/TECHNICAL_DESIGN.md#106-m-002-api-surface-sketch-and-error-taxonomy-pre-openapi-intent).

**Journey Reference:** No journey — platform observability boundary.

**Cross-References:** [Backend Technical Design §8, §10.6–§10.7](../domains/backend/TECHNICAL_DESIGN.md#106-m-002-api-surface-sketch-and-error-taxonomy-pre-openapi-intent); [Data Policy §5](../domains/data/POLICY_AND_CONSTRAINTS.md#5-data-lineage-and-lightweight-ingestion-metadata); [docs/openapi.yaml](../openapi.yaml).

---

## 11. Traceability

| Runtime Flow | Master SRS | Governing ADR / DDR |
|---|---|---|
| Pre-auth visitor partition & CSRF (§5.2–§5.3) | `SNR-3.2.2` | [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) |
| Symbol directory sync, search, resolve & attach (§6.2–§6.3) | `SR-4.2.1` | [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md), [DDR-003](../domains/frontend/design-decisions/DDR-003-a3-d1-symbol-intake.md) |
| Governed on-demand EOD (§6.4) | `SR-4.1.1` | [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) |
| Evidence ingestion & provenance read (§7) | `SR-4.4.1`–`SR-4.4.4`, `SR-9.1.3`, `SNR-3.3.1`, `SNR-4.1.1` | [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md), [DDR-004](../domains/frontend/design-decisions/DDR-004-b3-d1-evidence-desk.md) |
| Chat streaming & Agent orchestration (§3–§4) | `SR-5.1.1`–`SR-5.1.2`, Agent SRS | [ADR-SYS-003](./DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md), [ADR-AGENT-001](../domains/agent/DECISIONS/ADR-AGENT-001-LAYERED-LLM-ARCHITECTURE.md) |
| Investment lifecycle state governance (§8) | `SR-9.1.1`–`SR-9.1.2` (`M-003+`) | [ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md) (Proposed) |
| Authenticated BFF identity & claim migration (§5.4) | `SNR-3.2.1`, `SR-10.1.1`–`SR-10.1.3` | [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) |

---

## 12. Open Architectural Runtime Items

Architecture-level runtime questions remaining open for their owning milestones (Spec-level implementation items live in [Backend Technical Design §10.7](../domains/backend/TECHNICAL_DESIGN.md#107-errors-health-and-testing) and the owning feature specs):

| Open Architectural Runtime Item | Owning Milestone / Domain |
|---|---|
| Stream cancellation/abort semantics, SSE heartbeat/resume, and server-side Socket.IO retirement (§3) | Backend / Operations |
| Formal ratification of `ADR-AGENT-002`–`005` (§4) and `ADR-SYS-003` | Agent / Architecture |
| Role-to-permission mapping (`OI-1`) and visitor-to-Auth0 claim-migration conflict-merge design (§5.4) | `M-000-A` / `ADR-SYS-001` |
| Decision-gate multi-record transaction atomicity on MongoDB (§8) | `M-006` / `ADR-SYS-002` |
| External AI agent access protocol and authorization boundary (§4) | Future / `ADR-SYS-005` |
| Distributed metrics/tracing (`OI-5`) and inbound API rate limiting (`OI-2`) (§10) | Deferred |

---

## Revision History

| Version | Date | Author | Notes |
|---|---|---|---|
| 0.0 | 2026-04-03 | GitHub Copilot | Skeleton created |
| 1.0 | 2026-12-28 | Muse, for Product Owner review | First fill replacing the skeleton, scoped per D8: current as-built runtime at `c916b2b` and M-002 target flows authoritative; full-application flows marked target/roadmap. Product Owner decisions D1–D9 applied; EODHD gate recorded closed 2026-12-28. |
| 1.1 | 2026-12-29 | Muse, for Product Owner review | Refinement step 2: uniform flow template for §2–§10 with Mermaid sequence/state diagrams, Journey references, and exact-section cross-references; consistency pass (stored stage/track authoritative, directory stale-labelled vs EOD fail-closed, scoped pre-auth exception, W2g KPI boundary, agent write boundary). |
| 1.2 | 2026-12-29 | Muse, for Product Owner review | D1/C5 reconciliation (Emily, 2026-12-29): accepted upload files land in bronze GridFS with silver evidence extracted from bronze, EODHD conforms to provider silver, non-accepted payloads discarded with short-term lightweight outcome metadata only. |
| 1.3 | 2026-12-29 | Antigravity | Methodology §9.2/§9.3/§11.2 abstraction refactoring: lifted all §2–§10 diagrams and narrative to container/capability level (relocating concrete class/blueprint/repo names, HTTP paths/status/error codes, cookie flags, tuning constants, and pitch slice sequencing to `backend/TECHNICAL_DESIGN.md`, `data/TECHNICAL_DESIGN.md`, and `docs/openapi.yaml`); added §9.3 scope captions and explicit state labels on all diagrams; trimmed §12 to architecture-level open runtime items; removed internal workshop shorthand from normative prose. |
| 1.4 | 2026-12-30 | Antigravity | Elevated AI Agents (`Agent Runtime (In-Process)`) and `AI Model Providers` as first-class participants in §2 Generic Request Lifecycle (and aligned §1 participant descriptions) to reflect the system's core AI-powered investment value while preserving Backend Core write authority, read-only governed tool callbacks, and advisory-only model boundaries. |
