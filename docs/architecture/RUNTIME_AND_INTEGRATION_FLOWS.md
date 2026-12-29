# Runtime and Integration Flows

## Document Control

| Field | Value |
|---|---|
| Document | Runtime and integration flows — dynamic architecture view |
| Path | `docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` |
| Version | 1.2 |
| Date | 2026-12-29 |
| Status | Authoritative for the current as-built runtime and the M-002 target flows in this document. Full-application flows beyond M-002 are marked target/roadmap and are not claimed as built (Product Owner decision D8, 2026-12-28: M-002 targeted/scoped fill). |
| Baseline | Repository `features/m002-data-hub-ingestion` at `c916b2b` for all `[Current]` statements |
| Viewpoint | ISO/IEC/IEEE 42010 dynamic view; arc42 §6 Runtime View; C4 dynamic diagrams expressed as UML sequence, activity, and state views in Mermaid, per the [documentation methodology](../system/DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md) §2.4, §5.2–§5.3, §8.2 |
| Standards stance | Aligned to ISO/IEC/IEEE 42010 and arc42 §6. Not a certification claim. |
| Owns | Dynamic workflows: request lifecycle, chat streaming, agent invocation, identity runtime, market-data runtime, evidence ingestion runtime, investment lifecycle runtime, data access and caching at runtime, health and failure behaviour |
| Must not own | Static structure (owned by [System Overview and Boundaries](./SYSTEM_OVERVIEW_AND_BOUNDARIES.md) and the domain architecture documents), requirements prose (owned by the [Master System SRS](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md)), schema shape (owned by the executable contract, [OpenAPI](../openapi.yaml), which prevails), deployment manifests, runbook steps |
| Governing references | [Product Specification](../system/PRODUCT_SPECIFICATION.md) > [Conceptual IA Map](../system/CONCEPTUAL_IA_MAP.md) > [User Journeys with Wireframes](../system/USER_JOURNEYS_WITH_WIREFRAMES.md) for product ontology and flow; Master System SRS Draft 0.4.0 for requirements; [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) (Accepted in part), [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) (Accepted), [ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md), [ADR-SYS-003](./DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md), [ADR-SYS-005](./DECISIONS/ADR-SYS-005-EXTERNAL-AI-AGENT-ACCESS.md) (Proposed); [DDR-003](../domains/frontend/design-decisions/DDR-003-a3-d1-symbol-intake.md) and [DDR-004](../domains/frontend/design-decisions/DDR-004-b3-d1-evidence-desk.md) (decided) |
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
| `[PO-DECIDED: Dn]` | Decided by the Product Owner on 2026-12-28 (decisions D1–D9, §12.1); applied in this document. `[PO-DECIDED: D1/C5]` is D1 as clarified by C5 (Emily, 2026-12-29): accepted upload files land in bronze GridFS, silver evidence is extracted from bronze, non-accepted submissions are discarded with only short-term lightweight outcome metadata retained (§7, §12.1) |

Reading rules, per methodology §5.3: every diagram is labelled current, M-002, target, or
transition; actors and stores use Canonical Glossary names (methodology §3.2); error and
timeout branches are part of the flow, not footnotes. Where current behaviour diverges from
the M-002 or target contract, both are stated and the divergence is named — the target is
never written as if it were the present.

Every flow in §2–§10 follows one uniform template — **Purpose / Status**,
**Participants**, **Sequence diagram** (Mermaid), **Steps**, **Outcomes / errors**,
**Journey reference** (the governing J-TFI step and W frames, or an explicit
"no journey — platform runtime"), and **Cross-references** to exact sections and items
in the owning documents. Two stated exceptions: §5.1 and §6.1 are baseline snapshots of
today's behaviour, not flows, so they carry the template without a separate diagram;
§8 is a lifecycle state view, so its diagram is a state diagram and the M-002 creation
sequence is §6.3. Section numbering is frozen: refinements normalize content inside
§2–§10 without renumbering, so inbound section references stay valid.

### Authority and conflict rule

Product, IA, and Journeys govern ontology and flow; the SRS owns requirements; ADRs own
decisions; the OpenAPI contract owns schema shape and prevails over prose. If this document
and the contract disagree on payload shape, the contract wins and this document is
reconciled. Research and study-hub material is non-authoritative input (methodology §5.2); the methodology itself is Core at `docs/system/DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md`; the constitution is the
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
| MongoDB | Application data, sessions and checkpoints, symbols; M-002 adds the symbol directory and EOD bars (EODHD provider silver), bronze GridFS holding accepted user upload files, silver evidence extracted from bronze, `investment_stages`, the provider quota ledger, and short-term lightweight outcome metadata for non-accepted submissions `[PO-DECIDED: D1/C5]` | `[Current]` / `[M-002]` |
| Redis | Cache for quotes and tool results; short-lived locks | `[Current]` |
| LLM providers | OpenAI primary, Grok fallback, selected through `ModelClientFactory`; only these two are supported | `[Current]` |
| Market providers | Yahoo Finance on-demand today; EODHD becomes the governed directory and EOD source in M-002-A, with **no silent Yahoo fallback** on governed paths after that | `[Current]` → `[M-002]` |
| Visitor cookie partition | Silent pre-auth owner scope for M-002 data (§5.2) | `[M-002]` |
| Auth0 + BFF session | Authenticated identity and per-user isolation (§5.4) | `[Target: M-000-A, after M-002]` |

## 2. Request lifecycle (generic)

**Purpose / Status:** The one request path every endpoint follows, so the domain flows
below state only their deltas. Transition-state flow: `[Current]` structure with
`[M-002]` additions marked in the diagram and steps.

**Participants:** SPA (Z1–Z4 shell); Backend routes (one blueprint per domain);
middleware (request context, and in M-002 `visitor_context` and `csrf_guard`); domain
services; repositories in `src/data/repositories/`; MongoDB and Redis.

**Sequence diagram:** Generic request lifecycle, current structure with M-002 identity
and CSRF middleware marked.

```mermaid
sequenceDiagram
  autonumber
  participant SPA as SPA (Z1-Z4 shell)
  participant API as Backend routes
  participant MW as Middleware (request context)
  participant SVC as Domain services
  participant REPO as Repositories
  participant DB as MongoDB / Redis
  SPA->>API: HTTPS JSON with same-origin credentials
  API->>MW: Build request context
  Note over MW: M-002 adds visitor_context (section 5.2) and csrf_guard (section 5.3)
  MW-->>API: Typed context, no raw request objects below routes
  API->>API: Edge validation
  API->>SVC: Typed command or query
  SVC->>REPO: Owner-scoped access, owner_id on every owner-keyed query in M-002
  REPO->>DB: Query or upsert
  DB-->>REPO: Result
  alt Success or domain outcome
    SVC-->>API: Result or domain outcome
    API-->>SPA: JSON with standard status, domain outcomes are not HTTP errors (section 10)
  else Typed failure
    SVC-->>API: DomainError with code and http_status
    API-->>SPA: Mapped error response, mapped once in routes
  end
```

**Steps:**

1. The SPA calls the Backend over HTTPS JSON with same-origin credentials. Routes
   validate at the edge and build the request context through middleware.
2. Routes pass typed commands or queries to services; services never receive raw Flask
   request objects and own the consistency boundary for the operation.
3. All persistence goes through repositories (§9). On M-002 and later owner-keyed paths,
   every repository call carries `owner_id` resolved by `visitor_context` (§5.2), and
   cookie-authenticated mutations pass `csrf_guard` first (§5.3).
4. Configuration resolves base YAML → environment overlay → environment variables → Key
   Vault. Secrets never appear in code, logs, or fixtures.

**Outcomes / errors:**

- Success and domain outcomes return JSON with the standard status for the operation;
  domain outcomes (for example `awaiting_approval`, §7) are not HTTP errors (§10).
- Failures are typed `DomainError(code, http_status)` values raised in services and
  mapped once in routes. Services never swallow errors into `None` or `[]`; that defect
  in current symbol resolution is exactly what M-002-A removes, because unresolved and
  unavailable are distinct, typed outcomes (§6.3).
- Cross-owner access on M-002 and later paths returns **404 with nothing revealed**,
  never a 403 that confirms existence (ADR-SYS-001 pattern). `[Current]` divergence:
  existing workspace, session, and conversation routes take a caller-set `X-User-ID`
  header (missing → 400) and return **403** on ownership violation today; chat and user
  routes take no identity at all. The 404 rule is the contract for new M-002 paths and
  the migration target for existing ones, not a description of today's behaviour.

**Journey reference:** No journey — platform runtime. This generic path underlies every
journey step but is not itself a J-TFI step or W frame.

**Cross-references:**
[Backend Architecture §5, dependency rules 1–6](../domains/backend/ARCHITECTURE.md#5-c3--component-decomposition-and-layering);
[Backend Architecture §9, Identity/isolation, CSRF, and Errors rows](../domains/backend/ARCHITECTURE.md#9-cross-cutting-realization);
[Backend Technical Design §4.1, Blueprint Organization](../domains/backend/TECHNICAL_DESIGN.md#41-blueprint-organization);
[Backend Technical Design §7.1, Hierarchical Configuration Loading](../domains/backend/TECHNICAL_DESIGN.md#71-hierarchical-configuration-loading);
[ADR-SYS-001, Decision](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md#decision)
(owner scoping and the 404 pattern);
[System Overview §4.2.3, Layered boundaries](./SYSTEM_OVERVIEW_AND_BOUNDARIES.md#423-layered-boundaries).

## 3. Chat and streaming interaction `[Current]`

**Purpose / Status:** How a chat turn streams between the SPA and the Backend today, and
which streaming guarantees do not exist yet. `[Current]` at `c916b2b`; cancellation
semantics are an open item (§12.2), and promotion of AI-prepared material into
Investment Core objects is `[Target: M-003+]`.

**Participants:** User in the Z4 AI companion; SPA `platform/stream` fetch client; chat
routes; `ChatService`; the in-process Agent (§4); `ModelClientFactory` with the OpenAI
primary and Grok fallback LLM providers; the MongoDB checkpointer.

**Sequence diagram:** Current-state chat turn over SSE-over-fetch, with provider
fallback and typed error termination.

```mermaid
sequenceDiagram
  autonumber
  actor U as User (Z4 AI companion)
  participant SPA as SPA platform/stream
  participant API as Chat routes
  participant SVC as ChatService
  participant AG as Agent (in-process, section 4)
  participant MF as ModelClientFactory
  participant LLM as LLM provider (OpenAI primary, Grok fallback)
  participant CP as MongoDB checkpointer
  U->>SPA: Send chat message
  SPA->>API: POST chat request, fetch with streamed response body
  API->>SVC: Chat turn
  SVC->>AG: Invoke agent for the turn (section 4)
  AG->>MF: Select model client
  MF->>LLM: Completion request
  alt Provider responds
    LLM-->>AG: Token and tool events
    AG-->>SVC: Streamed events
    SVC-->>API: SSE events via Response and stream_with_context
    API-->>SPA: Token and tool events over the fetch stream
    SPA-->>U: Render streamed answer
  else Provider failure
    MF->>LLM: Fallback model where wired (legacy non-ReAct path)
    LLM-->>SVC: Fallback response or failure
    SVC-->>SPA: Fallback stream or typed error event, never a hung stream
  end
  SVC->>CP: Persist session short-term memory checkpoint
```

**Steps:**

1. Chat is `POST` with SSE over `fetch` (`Response` + `stream_with_context`); token and
   tool events stream to the SPA. This is the only streaming contract for new features.
   There is no WebSocket runtime flow; the skeleton's planned "WebSocket Event Flow"
   section is retired by this document. Revisit only through an ADR.
2. Model selection and fallback happen inside `ModelClientFactory`, between the OpenAI
   primary and the Grok fallback; only these two providers are supported (§1).
3. Session short-term memory persists through the MongoDB checkpointer; the frontend
   holds no authoritative conversation state.
4. The Z4 AI companion explains, prepares, and retrieves; it never writes Investment
   Core objects without explicit user promotion (Product/IA rule). The runtime
   enforcement point is the service layer, not the prompt.
   `[Target: promotion commands M-003+]`

**Outcomes / errors:**

- Provider failure degrades to the fallback model, then to a typed error event — never
  a hung stream. `[Current]` limit: provider fallback is wired on the legacy non-ReAct
  path; the ReAct path's fallback behaviour must not be assumed until verified in its
  spec.
- `[Current]` limit: the UI does not yet send a `conversation_id`, so checkpoint
  continuity is not exercised end to end.
- Stream mechanics today have no event ids, heartbeat, resume, or server-side cancel;
  the frontend's 60-second idle timeout is a stopgap. Cancellation semantics — client
  abort stops model and tool work and never persists a partial assistant turn as
  complete — are the required contract and an open item to verify and close (§12.2),
  not a built guarantee.
- Legacy Socket.IO handlers are still registered server-side although the frontend
  client is gone; retiring them is a backend gate that has not yet been done, and no
  new feature may use them.

**Journey reference:** No journey step — platform runtime. The Z4 AI companion surface
is present across the W2b–W6 frames, but no J-TFI step governs the chat transport; the
journey steps govern the Investment lifecycle (§8), not this stream.

**Cross-references:**
[Backend Technical Design §4.4, Streaming Protocol](../domains/backend/TECHNICAL_DESIGN.md#44-streaming-protocol);
[Backend Technical Design §4.3, WebSocket Events (legacy Socket.IO registration)](../domains/backend/TECHNICAL_DESIGN.md#43-websocket-events);
[Backend Technical Design §7.2, Model Configuration](../domains/backend/TECHNICAL_DESIGN.md#72-model-configuration);
[Backend Architecture §6, Chat & agent hosting row](../domains/backend/ARCHITECTURE.md#6-domain-module-map-system--domain-specific);
[System Overview §4.4, Process view (current-state chat turn)](./SYSTEM_OVERVIEW_AND_BOUNDARIES.md#44-process-view);
this document §4 (agent invocation) and §12.2 (stream-abort open item).

## 4. Agent invocation and tool orchestration `[Current]`, boundaries `[Target]`

**Purpose / Status:** How a chat turn reaches tools without any tool touching storage or
providers directly. `[Current]` built behaviour; the boundary rules include `[Target]`
statements, and external AI agent access is `[Future]`.

**Participants:** Chat routes and `ChatService` (§3); the Agent graph (LangChain/
LangGraph, in-process); the thin tool gateway; domain services; the LLM provider; the
MongoDB checkpointer (§3).

**Sequence diagram:** Current-state agent invocation and ReAct tool orchestration
through the gateway.

```mermaid
sequenceDiagram
  autonumber
  participant API as Chat routes / ChatService
  participant AG as Agent graph (in-process)
  participant GW as Tool gateway
  participant SVC as Domain services
  participant LLM as LLM provider
  API->>AG: Invoke with session, message, and context pack
  loop ReAct
    AG->>LLM: Reason with versioned prompt assets
    LLM-->>AG: Tool call or structured output
    AG->>GW: Normalized tool context
    GW->>SVC: Service call only, tools never touch DB or providers directly
    alt Service succeeds
      SVC-->>GW: Result, with provenance where data-bearing
      GW-->>AG: Observation or mutation receipt
    else Typed service failure
      SVC-->>GW: DomainError with code and http_status
      GW-->>AG: Typed error observation, never a swallowed empty result
    end
  end
  AG-->>API: Streamed answer, AI-assisted attribution where applicable
```

**Steps:**

1. The Backend invokes the in-process Agent graph with the session, message, and
   context pack; the Agent reasons through the LLM provider in a ReAct loop.
2. Every tool call passes through the thin gateway with a normalized tool context and
   lands on a domain service. Tools and the Agent never touch MongoDB, providers, or
   the filesystem directly.
3. Service results return through the gateway as observations, carrying provenance
   where the result is data-bearing; the final answer streams back through §3.

**Outcomes / errors:**

- `[Current]` the agent has four read-only tools and writes nothing. Only
  ADR-AGENT-001 is Accepted; ADR-AGENT-002–005 are Proposed-but-implemented, so this
  flow describes built behaviour, not yet ratified architecture. Ratification is an
  open item (§12.2).
- A typed service failure reaches the Agent as a typed error observation; it is never
  swallowed into an empty result the Agent could present as fact (§2).
- M-002 adds **no** agent write path: no agent tool may invoke symbol attach,
  evidence submission or source approval, or a lifecycle transition, and no tool
  writes `investment_stages`, `evidence`, or Track B risk. The agent may later *read*
  evidence through the query side of `EvidenceIngestionService`, owner-scoped to the
  same partition as the requesting user; it never ingests. Agent-prepared material
  becomes a Core object only through an explicit user promotion command (§3, §8).
  Agent-driven inline ELT is excluded from the target state.
- External AI agent access (ADR-SYS-005, Proposed) is `[Future]`; no runtime flow is
  defined until that ADR is decided.

**Journey reference:** No journey — platform runtime. The Agent serves the Z4 companion
across frames, but no J-TFI step or W frame governs tool orchestration.

**Cross-references:**
[Backend Architecture §5, dependency rule 3 (tools call services through the gateway)](../domains/backend/ARCHITECTURE.md#5-c3--component-decomposition-and-layering);
[Backend Architecture §6, Chat & agent hosting row](../domains/backend/ARCHITECTURE.md#6-domain-module-map-system--domain-specific);
[Agent Architecture §4.3, Process View](../domains/agent/ARCHITECTURE_DESIGN.md#43-process-view);
[ADR-AGENT-004, thin tool gateway](../domains/agent/DECISIONS/ADR-AGENT-004-THIN-TOOL-GATEWAY-AND-NORMALIZED-TOOL-CONTEXT.md)
(Proposed-but-implemented);
[Data Architecture Design §4, medallion target design (agent never writes data directly)](../domains/data/ARCHITECTURE_DESIGN.md#4-medallion-target-design);
[ADR-SYS-005, Decision to make](./DECISIONS/ADR-SYS-005-EXTERNAL-AI-AGENT-ACCESS.md#decision-to-make)
(external access, undecided).

## 5. Identity runtime

Identity arrives in three stages: no authenticated identity today (§5.1), the M-002
pre-auth visitor partition with CSRF (§5.2–§5.3), and the Auth0/BFF session target
(§5.4). Each stage below follows the uniform flow template; §5.1 is a baseline snapshot
of today's behaviour, not a flow M-002 builds.

### 5.1 Today `[Current]`

**Purpose / Status:** Baseline snapshot of identity as built at `c916b2b`, stated so the
M-002 and target flows below are never read as present behaviour. Nothing in §5.2–§5.4
is built yet.

**Participants:** SPA; Backend routes; MongoDB (workspace, session, and conversation
records). No identity provider and no session cookie participate today.

**Sequence diagram:** None — baseline snapshot. Today's requests follow the generic
lifecycle in §2 without the M-002 middleware; the identity facts are the steps and
outcomes below.

**Steps:**

1. There is no authenticated identity in the product path. Workspace, session, and
   conversation routes take a caller-set `X-User-ID` header; chat and user routes take
   no identity at all (§2).
2. Health, config, and model endpoints form the public surface alongside chat.

**Outcomes / errors:**

- Missing `X-User-ID` on the header-scoped routes → 400; ownership violation → **403**
  today (the M-002 contract is 404, §2).
- Caller-set identity is spoofable and satisfies neither SNR-3.2.2 partitioning for
  M-002 data nor SNR-3.2.1 authenticated isolation; §5.2 and §5.4 close those gaps in
  that order.

**Journey reference:** No journey — platform runtime baseline. No J-TFI step or W frame
depicts sign-in or identity today.

**Cross-references:**
[ADR-SYS-001, Context](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md#context)
(caller-set `X-User-ID` today);
[Backend Architecture, Appendix A (as-built identity and 403 behaviour)](../domains/backend/ARCHITECTURE.md#appendix-a-as-built-state-extraction-verified--c916b2b);
[SRS SNR-3.2.2](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-2) and
[SRS SNR-3.2.1](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-1)
(the two requirements this baseline does not satisfy).

### 5.2 Pre-auth visitor partition `[M-002: Pitch B slice B1, SNR-3.2.2]`

**Purpose / Status:** Give every M-002 record a silent pre-auth owner scope so symbol
attachment and evidence are partitioned per browser before authenticated identity
exists. `[M-002]` Pitch B slice B1; lands first because every owner-keyed M-002 path
depends on it (§11).

**Participants:** SPA; `visitor_context` middleware; Backend routes; domain services;
repositories; MongoDB owner-keyed collections (`investment_stages`, silver `evidence`, bronze GridFS file metadata for accepted uploads).

**Sequence diagram:** M-002 visitor-cookie issue, owner resolution, and cross-owner
isolation.

```mermaid
sequenceDiagram
  autonumber
  participant SPA as SPA
  participant MW as visitor_context middleware
  participant API as Backend routes
  participant SVC as Domain services
  participant REPO as Repositories
  participant DB as MongoDB (owner-keyed collections)
  alt First M-002 call, no dp_visitor cookie
    SPA->>MW: M-002 API call without cookie
    MW->>MW: Mint opaque UUIDv4 visitor id
    MW-->>SPA: Set-Cookie dp_visitor, HttpOnly, SameSite=Lax, Path=/api, Max-Age=180d
  else Cookie present
    SPA->>MW: M-002 API call with dp_visitor cookie
  end
  MW->>MW: Resolve owner_id as visitor plus visitor id
  MW->>API: Request context with owner_id, routes never read the cookie
  API->>SVC: Typed command or query with owner_id
  SVC->>REPO: Owner-keyed access carrying owner_id
  REPO->>DB: Query or upsert filtered by owner_id
  DB-->>REPO: Only this visitor partition records
  alt Cross-owner record requested
    SVC-->>SPA: 404 with nothing revealed
  else Own record or empty partition
    SVC-->>SPA: Result, or empty result on a read with no partition data
  end
```

**Steps:**

1. The first M-002 API call without a cookie mints an opaque UUIDv4 visitor id and sets
   `dp_visitor; HttpOnly; SameSite=Lax; Path=/api; Max-Age=180d` (plus `Secure` outside
   local development). It is silent: no login or profile UI, and the frontend never
   sends `X-User-ID` on M-002 paths.
2. `visitor_context` middleware resolves `owner_id = "visitor:<id>"`; routes never read
   the cookie directly, and every owner-keyed query carries `owner_id` (§2).
3. Isolation is testable as a Done criterion of Pitch B: two cookies, zero cross-reads,
   and cross-owner reads return 404 (§2).

**Outcomes / errors:**

- An absent or invalid cookie on a write issues a new visitor id and proceeds — never
  a 401 pre-auth. On a read it yields an empty result.
- Cross-owner access returns 404 with nothing revealed (§2).
- This is partitioning, **not** authenticated isolation: SNR-3.2.2 must not be read as
  satisfying SNR-3.2.1, which §5.4 closes.
- **Scoped pre-auth exception:** ADR-SYS-001 blocks Phase 1 Core writes before
  verified identity; the M-002 visitor partition is a deliberate, narrow exception
  covering only Insights-stage intake — creating/focusing the `investment_stages`
  aggregate at `insights`/Track A, accepted evidence linked to it (including the
  bronze GridFS source file of an accepted upload, §7), and the short-term
  lightweight outcome metadata of a non-accepted submission `[PO-DECIDED: D1/C5]`.
  It authorizes no stage transition, Thesis/Decision/Position write, or agent
  write, and it ends at the M-000-A claim migration (§5.4), after which owner-scoped
  writes require the authenticated `sub`.

**Journey reference:** No direct journey frame — platform runtime enabling
[J-TFI-1.1](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#j-tfi-11--m-002-intake-detail-proposed).
The partition is silent by design, so no W2c–W2g frame depicts it; it scopes the data
those frames create.

**Cross-references:**
[SRS SNR-3.2.2, Pre-auth owner-identifier partitioning](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-2);
[Pitch M-002-B, Slice delivery item B1](../../specs/pitches/M-002-B-user-evidence-and-provenance-desk.md#slice-delivery);
[Backend Technical Design §10.2, Identity, CSRF, and owner scoping (B1)](../domains/backend/TECHNICAL_DESIGN.md#102-identity-csrf-and-owner-scoping-b1);
[Backend Architecture §7, Identity partition item](../domains/backend/ARCHITECTURE.md#7-m-002-backend-realization-spec-1-scope);
[Data Technical Design §3.3, `evidence` owner partition (SNR-3.2.2)](../domains/data/TECHNICAL_DESIGN.md#33-evidence--silver-accepted-only-sr-913-sr-444);
[ADR-SYS-001, Decision](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md#decision)
(the 404 owner-scoping pattern this partition reuses pre-auth).

### 5.3 CSRF `[M-002, PO-DECIDED: D4]`

**Purpose / Status:** Protect every cookie-authenticated mutation from cross-site
request forgery, starting with the M-002 visitor cookie and carrying unchanged into the
M-000-A BFF session. `[M-002, PO-DECIDED: D4]` double-submit.

**Participants:** SPA; `csrf_guard` middleware; Backend routes; domain services. The
`dp_visitor` cookie (§5.2) is the credential being protected; the non-HttpOnly
`dp_csrf` cookie carries the token the SPA echoes.

**Sequence diagram:** M-002 double-submit CSRF check on a cookie-authenticated
mutation.

```mermaid
sequenceDiagram
  autonumber
  participant SPA as SPA
  participant MW as csrf_guard middleware
  participant API as Backend routes
  participant SVC as Domain services
  Note over SPA,MW: Backend sets non-HttpOnly dp_csrf cookie, SPA can read it
  SPA->>MW: Mutation such as evidence POST or attach PUT, dp_visitor cookie plus X-CSRF-Token header echoing dp_csrf
  MW->>MW: Compare header token with dp_csrf cookie in constant time
  alt Tokens match
    MW->>API: Request proceeds with visitor owner context (section 5.2)
    API->>SVC: Typed command
    SVC-->>SPA: Mutation result
  else Missing or mismatched token
    MW-->>SPA: 403 csrf_failed, mutation never reaches services
  end
```

**Steps:**

1. `SameSite=Lax` alone is insufficient for cookie-authenticated mutations (evidence
   POST, attach PUT), so D4 decides double-submit from M-002 onward.
2. The Backend sets a non-HttpOnly `dp_csrf` cookie; the SPA echoes its value as the
   `X-CSRF-Token` header on every mutation.
3. `csrf_guard` compares header and cookie in constant time before the request reaches
   routes or services. The same mechanism carries into the M-000-A BFF session, where
   ADR-SYS-001 already requires CSRF: build once, reuse.

**Outcomes / errors:**

- Matching token → the mutation proceeds under the §5.2 owner context.
- Missing or mismatched token → `403 csrf_failed` (§10); nothing is written.
- Reads are not CSRF-guarded; the guard applies to mutations only.

**Journey reference:** No journey — platform runtime. The guard is invisible in the
W2c–W2g frames; it protects the attach (W2c) and evidence-submit (W2e) mutations
without a depicted step.

**Cross-references:**
[Backend Technical Design §10.2, CSRF item (D4 double-submit)](../domains/backend/TECHNICAL_DESIGN.md#102-identity-csrf-and-owner-scoping-b1);
[Backend Architecture §9, CSRF row](../domains/backend/ARCHITECTURE.md#9-cross-cutting-realization);
[ADR-SYS-001, Decision](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md#decision)
(CSRF required on every state-changing BFF call);
[Pitch M-002-B, Slice delivery item B1](../../specs/pitches/M-002-B-user-evidence-and-provenance-desk.md#slice-delivery);
this document §12.1 decision D4 and §10 (`csrf_failed` in the failure taxonomy).

### 5.4 Auth0 and BFF session `[Target: M-000-A]`

**Purpose / Status:** Replace pre-auth partitioning with authenticated per-user
isolation, and claim the visitor's M-002 data into the authenticated account on first
login. `[Target: M-000-A]`, after M-002; the claim shape is fixed now so M-002 data
can be claimed later, but the migration itself is designed in M-000-A, not here.

**Participants:** User; SPA; Backend as Backend-for-Frontend (BFF) and resource server;
Auth0 (OIDC provider); server-side session store; MongoDB (silver `evidence`,
bronze GridFS file metadata, `investment_stages`, `owner_migrations`).

**Sequence diagram:** Target Auth0 authorization-code login with PKCE, BFF session, and
first-login visitor claim.

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant SPA as SPA
  participant BFF as Backend (BFF and resource server)
  participant AUTH as Auth0 (OIDC)
  participant DB as MongoDB
  U->>SPA: Sign in
  SPA->>BFF: Start login
  BFF->>AUTH: Authorization code flow with PKCE, login-transaction cookie SameSite=Lax
  AUTH-->>U: Authenticate at Auth0, Backend never handles passwords
  AUTH-->>BFF: Authorization code to callback
  BFF->>AUTH: Exchange code, validate Auth0-issued JWT access token
  BFF->>BFF: Keep access and refresh tokens in server-side session
  BFF-->>SPA: Opaque session cookie, __Host- prefix, Secure, HttpOnly, SameSite=Strict, browser never sees a token
  alt First login with dp_visitor cookie present
    BFF->>DB: Re-key evidence, bronze GridFS file metadata, and investment_stages from visitor owner_id to sub owner_id, merge append-only on conflict
    BFF->>DB: Write owner_migrations audit record
    BFF-->>SPA: Expire the visitor cookie
  end
  SPA->>BFF: API calls with session cookie plus CSRF token (section 5.3 mechanism)
  BFF->>BFF: Validate token, scope every user-owned record to sub
  BFF-->>SPA: Owner-scoped results, cross-owner access returns 404
```

**Steps:**

1. Login runs through Auth0 with a BFF-held session cookie: the Flask Backend is the
   confidential OAuth client, runs the authorization-code flow with PKCE, keeps tokens
   server-side, and still validates the access token and scopes records to `sub`
   (ADR-SYS-001 Decision). The short-lived login-transaction cookie is `SameSite=Lax`
   so the Auth0 redirect reaches the callback; the session cookie stays `Strict`, so
   the callback finishes with a same-site navigation before the app loads.
2. On first login with `dp_visitor` present, re-key silver `evidence`, the bronze
   GridFS file metadata of accepted uploads (§7, so the source file stays in the
   same owner partition as the evidence extracted from it), and
   `investment_stages` from `owner_id visitor:<id>` to `sub:<sub>`, merge append-only
   on conflict, expire the visitor cookie, and write an `owner_migrations` audit
   record. The browser never sends an `Authorization: Bearer` token: the JWT exists
   only server-side in the BFF session, and the opaque session cookie plus CSRF
   proof is the browser credential (ADR-SYS-001 token-storage decision).
3. State-changing calls keep the §5.3 double-submit CSRF mechanism, now guarding the
   BFF session cookie.

**Outcomes / errors:**

- Authenticated isolation satisfies SNR-3.2.1; the caller-set `X-User-ID` header is
  retired (ADR-SYS-001 Follow-ups).
- Role mapping is still open (OI-1); this flow authenticates and isolates by `sub`
  only until M-000-A decides it. Claim-migration conflict rules are likewise designed
  in M-000-A, within fixed invariants: no evidence or stage history is lost or
  rewritten, at most one active aggregate per (`sub`, symbol) survives the merge,
  current focus resolves to exactly one aggregate, and whether the short-term
  lightweight outcome metadata `owner_id` values are re-keyed or simply expire
  under the D1/C5 retention period is decided
  there (§12.2).
- Until M-000-A lands, visitor-cookie expiry does not delete evidence; that is a
  documented risk carried openly, not silent data loss.

**Journey reference:** No journey — platform runtime target. No J-TFI step or W frame
depicts sign-in; identity underlies the lifecycle journey (§8) without a frame of its
own.

**Cross-references:**
[ADR-SYS-001, Decision](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md#decision)
(Auth0 accepted 2026-10-13, BFF token storage accepted 2026-11-13, role mapping open)
and [ADR-SYS-001, Follow-ups](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md#follow-ups);
[SRS SNR-3.2.1, Authenticated user data isolation](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-1);
[Pitch M-000-A, Solution sketch](../../specs/pitches/M-000-A-identity-and-session.md#solution-sketch-product-behavior-no-stack-detail)
and [Pitch M-000-A, Done means](../../specs/pitches/M-000-A-identity-and-session.md#done-means);
[System Overview §4.9, Identity and access (target)](./SYSTEM_OVERVIEW_AND_BOUNDARIES.md#identity-and-access-target);
[Data Technical Design §8, owner re-keying (visitor to authenticated subject)](../domains/data/TECHNICAL_DESIGN.md#8-migration-schema-evolution-and-retention-realization);
[Backend Technical Design §10.2, claim-migration note](../domains/backend/TECHNICAL_DESIGN.md#102-identity-csrf-and-owner-scoping-b1).

## 6. Market-data runtime

Market data moves from on-demand Yahoo fetches today (§6.1) to the governed EODHD
directory, search/attach, and on-demand EOD flows M-002 delivers (§6.2–§6.4), with no
silent Yahoo fallback on governed paths after that (§1). §6.1 is a baseline snapshot,
not a flow M-002 builds.

### 6.1 Today `[Current]`

**Purpose / Status:** Baseline snapshot of market data as built at `c916b2b`, stated so
the governed M-002 flows below are never read as present behaviour.

**Participants:** SPA; market service and agent tools; Yahoo Finance; Redis cache.
Alpha Vantage is optional and off.

**Sequence diagram:** None — baseline snapshot. Today's fetches follow the generic
lifecycle in §2 and the cache behaviour in §9; the market-data facts are the steps and
outcomes below.

**Steps:**

1. Yahoo Finance is fetched on demand through the market service and agent tools and
   cached in Redis.
2. Chart prices in the SPA are MSW/dev fixtures — there is no production price feed
   yet. The frontend never computes Vietnam price bands.

**Outcomes / errors:**

- Current symbol resolution swallows errors into empty results; M-002-A replaces that
  with the typed unresolved/unavailable outcomes in §6.3.
- Legacy Yahoo data is unsourced for governed purposes and must never surface as
  governed evidence once §6.2–§6.4 land.

**Journey reference:** No journey — platform runtime baseline. The docked-chart frames
(W2b, W2d) show fixture prices today; the governed EOD behind W2d is §6.4.

**Cross-references:**
[Backend Architecture §6, Market data (legacy) row](../domains/backend/ARCHITECTURE.md#6-domain-module-map-system--domain-specific);
[Backend Architecture, Appendix A (`SymbolsService` unreachable over HTTP, error-swallowing debt)](../domains/backend/ARCHITECTURE.md#appendix-a-as-built-state-extraction-verified--c916b2b);
[Data Architecture Design §3, governing rule 7 (no silent fallback, no fabrication)](../domains/data/ARCHITECTURE_DESIGN.md#3-governing-rules-adr-sys-004--srs).

### 6.2 Symbol directory sync `[M-002: Pitch A slice A1, SR-4.2.1]`

**Purpose / Status:** Populate and refresh the local Vietnam symbol directory from
EODHD under quota discipline, so interactive search and resolve (§6.3) read locally and
burn zero external quota. `[M-002]` Pitch A slice A1.

**Participants:** Operator (CLI); sync entry point; `SymbolDirectoryService`;
`ProviderQuotaService` with the `provider_quota` ledger; EODHD adapter; EODHD;
`SymbolRepository`; MongoDB (`symbols` — EODHD provider silver, `directory_sync`).

**Sequence diagram:** M-002 operator-triggered directory sync with quota ledger,
upsert, and last-good retention on failure.

```mermaid
sequenceDiagram
  autonumber
  actor OP as Operator (CLI)
  participant SVC as SymbolDirectoryService
  participant QUOTA as ProviderQuotaService (provider_quota ledger)
  participant AD as EODHD adapter
  participant EODHD as EODHD
  participant REPO as SymbolRepository
  participant DB as MongoDB (symbols, directory_sync)
  OP->>SVC: Trigger directory sync, no cron
  SVC->>QUOTA: Check budget and increment ledger before the call, default 18 of 20
  alt Quota exhausted
    QUOTA-->>SVC: Budget exhausted
    SVC-->>OP: Skip sync, stale directory served labelled with as_of (section 6.3)
  else Budget available
    SVC->>AD: Fetch exchange-symbol-list VN, plus INDX for indices
    AD->>EODHD: 1 to 2 calls against the 20 per day Free quota
    alt Provider responds
      EODHD-->>AD: Symbol and index entries
      AD-->>SVC: Entries with provider codes
      SVC->>REPO: Upsert keyed by provider code, delisted marked never hard-deleted
      REPO->>DB: Write symbols, exchange null when EODHD does not supply HOSE, HNX, or UPCoM
      SVC->>DB: Record directory_sync run
      SVC-->>OP: Sync complete with counts
    else Provider or network failure
      EODHD-->>AD: Typed provider error
      AD-->>SVC: Typed error, no silent Yahoo fallback
      SVC->>DB: Record failed directory_sync run, last-good directory kept
      SVC-->>OP: Sync failed, health reports degraded (section 10)
    end
  end
```

**Steps:**

1. Operator/CLI-triggered; there is no cron. One sync calls EODHD
   `exchange-symbol-list/VN` (plus `INDX` for indices) — 1–2 calls against the 20/day
   Free quota. The live EODHD gate is **closed as of 2026-12-28**: the Product Owner
   verified a REST API-key call successfully. Exact HOSE/HNX/UPCoM coverage and index
   codes remain to be recorded as Spec 1 evidence and fixtures; recording them does
   not reopen the closed gate and is not a blocker, and the key is never stored in
   documents or fixtures.
2. The `provider_quota` ledger is incremented **before** the call, with a default
   budget of 18 of 20 (reserve 2).
3. Entries upsert into `symbols` keyed by provider code: the directory is EODHD
   **provider silver**, conformed provider data sitting alongside the silver
   evidence extracted from bronze in §7 `[PO-DECIDED: D1/C5]`. Delisted symbols are
   marked, never hard-deleted, so evidence links survive.
4. Each run is recorded (`directory_sync`).

**Outcomes / errors:**

- Quota exhausted → skip the sync and serve the stale directory labelled with `as_of`.
- A failed sync keeps the last-good directory and health reports degraded (§10);
  there is no silent Yahoo fallback.
- Exchange and board labels are never fabricated: `exchange: null` when EODHD does not
  supply HOSE/HNX/UPCoM.

**Journey reference:** No journey — platform runtime. The sync is operator-triggered
and invisible to the investor; it feeds the W2c picker (§6.3) without a frame of its
own.

**Cross-references:**
[SRS SR-4.2.1, Symbol search, resolution and attachment](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-2-1);
[Pitch M-002-A, Slice delivery item A1](../../specs/pitches/M-002-A-vietnam-symbol-directory-and-attachment.md#slice-delivery);
[Backend Technical Design §10.3, Symbol directory, EOD, and provider quota (A1/A2)](../domains/backend/TECHNICAL_DESIGN.md#103-symbol-directory-eod-and-provider-quota-a1a2);
[Backend Architecture §7, Quota as architecture item](../domains/backend/ARCHITECTURE.md#7-m-002-backend-realization-spec-1-scope);
[Data Technical Design §3.1, `symbols` silver directory](../domains/data/TECHNICAL_DESIGN.md#31-symbols--silver-directory-sr-421)
and [§3.2, `provider_quota` and `directory_sync`](../domains/data/TECHNICAL_DESIGN.md#32-eod_bars-provider_quota-directory_sync-sr-411);
[Data Architecture Design §5.1, EODHD directory pathway row](../domains/data/ARCHITECTURE_DESIGN.md#51-sources-and-pathways)
and [§5.3, Live EODHD gate](../domains/data/ARCHITECTURE_DESIGN.md#53-live-eodhd-gate).

### 6.3 Symbol search, resolve, and attach `[M-002: Pitch A slices A1/A3, DDR-003]`

**Purpose / Status:** Let the investor find a Vietnam-listed symbol or benchmark index
in the Z2 picker, resolve it unambiguously against the local directory, and attach it
to Insights, creating or re-focusing the `investment_stages` lifecycle aggregate.
`[M-002]` Pitch A slices A1/A3, interaction decided by DDR-003.

**Participants:** User; SPA Z2 symbol-picker typeahead and Z3 Insights workspace;
`symbols_routes` and `investment_stage_routes`; `visitor_context` and `csrf_guard`
(§5.2–§5.3); `SymbolDirectoryService`; `InvestmentStageService`; repositories; MongoDB
(`symbols`, `investment_stages`).

**Sequence diagram:** M-002 symbol search, resolve, and attach from the Z2 picker to
the lifecycle aggregate.

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant Z2 as SPA Z2 symbol picker
  participant API as symbols_routes / investment_stage_routes
  participant DIR as SymbolDirectoryService
  participant STAGE as InvestmentStageService
  participant DB as MongoDB (symbols, investment_stages)
  U->>Z2: Type ticker or name in the Z2 picker typeahead
  Z2->>API: GET /api/symbols with query q
  API->>DIR: Search local directory only, zero external quota
  DIR->>DB: Ticker-prefix plus name-contains, regex-escaped, limit 10
  DB-->>DIR: Matching entries
  DIR-->>Z2: Suggestions with ticker, name, exchange or index
  U->>Z2: Pick a suggestion
  Z2->>API: GET /api/symbols/{ticker} to resolve
  API->>DIR: Resolve against the directory
  alt Unresolved
    DIR-->>Z2: 404 symbol_not_found, no attach is possible
  else Directory never synced or database down
    DIR-->>Z2: 503 directory_unavailable, degraded never reported as not-found
  else Resolved
    DIR-->>Z2: 200 with the directory entry
    Z2->>API: PUT /api/investment-stages/current/symbol with CSRF token (section 5.3)
    API->>STAGE: Attach for the visitor owner (section 5.2)
    STAGE->>DB: Get-or-create aggregate at insights stage, track A, creation history event, set current focus
    DB-->>STAGE: Aggregate, existing one returned unchanged on re-attach
    STAGE-->>Z2: Attached symbol, Z3 shows symbol strip and docked chart (W2d)
  end
```

**Steps:**

1. Search `GET /api/symbols?q=` reads the local directory only — ticker-prefix plus
   name-contains, regex-escaped, limit 10, zero external quota. Search and resolve
   responses carry directory freshness (`as_of` of the last successful sync plus a
   stale flag when past the sync cadence or after a failed/quota-skipped sync), so a
   stale directory is served **labelled**, never presented as current (§6.2). The
   entry point is the Z2 symbol-picker typeahead only; there is no duplicate search
   surface, and the Z3 prompt is deferred (DDR-003).
2. Resolve `GET /api/symbols/{ticker}` confirms the picked entry before any attach.
3. Attach `PUT /api/investment-stages/current/symbol` validates the directory entry,
   then get-or-creates the `investment_stages` lifecycle aggregate for (owner, symbol)
   at `current_stage: insights`, `track: A`, with a creation history event, and sets
   it as the current focus `[PO-DECIDED: D2 — `investment_stages` realizes the
   investment lifecycle: current stage plus append-only stage history per owner and
   symbol. It is not a session and not a mere attachment record]`. Re-attaching an
   existing aggregate returns it unchanged — stage and history preserved — and only
   moves focus.
4. The URL `/sandbox/:ticker` remains the navigation writer (ADR-FRONTEND-003); stored
   focus is a restore-on-load hint, never a redirect over an explicit URL.

**Outcomes / errors:**

- Resolve returns 200 with the entry, **404 `symbol_not_found`** when unresolved (no
  attach is possible), or **503 `directory_unavailable`** when the directory was never
  synced or the database is down. Degraded is never reported as not-found.
- Attach from a stale-but-labelled directory is permitted for a resolved entry,
  with the stale cue carried into W2d; attach fails closed — no aggregate created —
  when the directory is unavailable (503) or the symbol unresolved (404).
- Attach is a cookie-authenticated mutation: missing or mismatched CSRF token → `403
  csrf_failed` (§5.3); the aggregate is scoped to the §5.2 visitor partition, and
  another visitor's aggregate is never visible (404, §2).
- Re-attach is idempotent for stage and history; only current focus moves.

**Journey reference:**
[J-TFI-1.1](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#j-tfi-11--m-002-intake-detail-proposed)
entry — [W2c, Find & attach symbol](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#341-w2c--find--attach-symbol)
(§3.4.1) into
[W2d, Attached · no evidence yet](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#342-w2d--attached--no-evidence-yet)
(§3.4.2). Unresolved and unavailable are corner-case notes on W2c–W2g, not frames.

**Cross-references:**
[SRS SR-4.2.1, Symbol search, resolution and attachment](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-2-1);
[DDR-003, Decision items 1–2 (Z2 picker only, W2d attached state)](../domains/frontend/design-decisions/DDR-003-a3-d1-symbol-intake.md#decision);
[Pitch M-002-A, Slice delivery items A1 and A3](../../specs/pitches/M-002-A-vietnam-symbol-directory-and-attachment.md#slice-delivery);
[Backend Technical Design §10.3, search/resolve item](../domains/backend/TECHNICAL_DESIGN.md#103-symbol-directory-eod-and-provider-quota-a1a2)
and [§10.4, Investment lifecycle aggregate (A1)](../domains/backend/TECHNICAL_DESIGN.md#104-investment-lifecycle-aggregate-a1-po-decided-d2);
[Backend Architecture §8, API contract sketch (`/api/symbols`, `/api/investment-stages/current/symbol` rows)](../domains/backend/ARCHITECTURE.md#8-api-contract-governance);
[Data Technical Design §4, `investment_stages` lifecycle realization](../domains/data/TECHNICAL_DESIGN.md#4-investment_stages--lifecycle-realization-po-decided-d2)
and [§4.2, transition row ∅ → insights](../domains/data/TECHNICAL_DESIGN.md#42-transition-rules).

### 6.4 On-demand EOD `[M-002: Pitch A slice A2, SR-4.1.1]`

**Purpose / Status:** Serve governed end-of-day price context for the attached symbol
or index, cache-first, with provenance and explicit unavailability instead of
fabricated values. `[M-002]` Pitch A slice A2; index bars in scope
`[PO-DECIDED: D7]`, `previousClose` shown labelled `[PO-DECIDED: D6]`.

**Participants:** User; SPA Z3 docked chart; `market_routes`; `MarketDataService`;
`ProviderQuotaService`; EODHD adapter; EODHD; `EodBarRepository`; MongoDB (`eod_bars`
and `symbols` — EODHD provider silver).

**Sequence diagram:** M-002 cache-first on-demand EOD with quota check, fail-closed
degradation, and no silent fallback.

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant Z3 as SPA Z3 docked chart
  participant API as market_routes
  participant SVC as MarketDataService
  participant REPO as EodBarRepository
  participant QUOTA as ProviderQuotaService
  participant AD as EODHD adapter
  participant EODHD as EODHD
  U->>Z3: Open attached symbol or index
  Z3->>API: GET market prices for ticker
  API->>SVC: EOD request
  SVC->>REPO: Read eod_bars cache
  alt Fresh cache, until next Vietnam trading day 15:30 ICT plus jitter
    REPO-->>SVC: Fresh bars with provenance
    SVC-->>Z3: Bars with source, retrieved_at, trading_date, VND thousands unit, bands null, previousClose labelled
  else Cache miss or stale
    SVC->>QUOTA: Quota check before provider call
    alt Quota available
      SVC->>AD: Fetch OHLCV, at most one year
      AD->>EODHD: EOD request
      alt Provider responds
        EODHD-->>AD: OHLCV bars
        AD-->>SVC: Bars with provenance
        SVC->>REPO: Store bars in eod_bars
        SVC-->>Z3: Bars with source, retrieved_at, trading_date, unit stated
      else Provider failure
        AD-->>SVC: Typed provider error, never a silent Yahoo fallback
        SVC-->>Z3: 503 market_data_unavailable, stale bars are not served
      end
    else Quota exhausted
      QUOTA-->>SVC: Budget exhausted
      SVC-->>Z3: 503 market_data_unavailable, stale bars are not served
    end
  end
```

**Steps:**

1. Cache-first against `eod_bars`, fresh until the next Vietnam trading day 15:30 ICT
   plus jitter.
2. On a miss: quota check, then EODHD OHLCV for at most one year, then store bars with
   provenance in `eod_bars` — EODHD **provider silver**, like the `symbols` directory
   (§6.2), conformed provider data alongside the silver evidence extracted from
   bronze in §7 `[PO-DECIDED: D1/C5]`; provider silver is governed reference data
   and never becomes a user evidence row by being read — and respond with `source`,
   `retrieved_at`, `trading_date`, and the VND thousands unit stated.
3. Index bars are in scope `[PO-DECIDED: D7]`, with the EODHD gate closed 2026-12-28
   as recorded in §6.2.

**Outcomes / errors:**

- EOD degradation is **fail-closed** (Pitch M-002-A row A3-D3: degraded responses
  show no stale or unattributed values): only bars inside the freshness window are
  served. Quota or provider failure on a miss or past-freshness cache returns 503
  `market_data_unavailable` — past-freshness bars stay in `eod_bars` for provenance
  and pruning but are not presented, and there is never a silent Yahoo fallback on
  this governed path. This differs from the symbol directory, which is served
  stale-labelled (§6.2–§6.3).
- Price bands `reference/ceiling/floor` are `null` — explicitly unavailable, never
  computed or invented. `previousClose` is shown separately labelled
  `[PO-DECIDED: D6]`.
- An unknown index code yields a directory-only entry with a degraded cue, never
  fabricated bars.

**Journey reference:**
[J-TFI-1.1](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#j-tfi-11--m-002-intake-detail-proposed)
alongside attach — the docked chart in
[W2d, Attached · no evidence yet](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#342-w2d--attached--no-evidence-yet)
(§3.4.2, trace SR-4.1.1), carried through W2e–W2g. Degraded and absent-band states are
explicit cues on those frames, not separate frames.

**Cross-references:**
[SRS SR-4.1.1, Market price and EOD data retrieval](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-1-1);
[Pitch M-002-A, Slice delivery item A2](../../specs/pitches/M-002-A-vietnam-symbol-directory-and-attachment.md#slice-delivery);
[Backend Technical Design §10.3, on-demand EOD item](../domains/backend/TECHNICAL_DESIGN.md#103-symbol-directory-eod-and-provider-quota-a1a2);
[Backend Architecture §6, Market EOD row (D6 bands null, D7 index bars)](../domains/backend/ARCHITECTURE.md#6-domain-module-map-system--domain-specific)
and [§7, No silent fallback item](../domains/backend/ARCHITECTURE.md#7-m-002-backend-realization-spec-1-scope);
[Data Technical Design §3.2, `eod_bars`](../domains/data/TECHNICAL_DESIGN.md#32-eod_bars-provider_quota-directory_sync-sr-411);
[Data Architecture Design §5.1, EODHD EOD pathway row](../domains/data/ARCHITECTURE_DESIGN.md#51-sources-and-pathways)
and [§5.3, Live EODHD gate](../domains/data/ARCHITECTURE_DESIGN.md#53-live-eodhd-gate).

## 7. Evidence ingestion runtime (initial ELT) `[M-002: Pitch B slice B2, SR-4.4.1–4.4.4]`

**Purpose / Status:** The one-shot, approval-gated submission of user evidence
(manual, file, or link + metadata) for the attached symbol, ending in exactly one
terminal outcome `[PO-DECIDED: D1/C5]`: machine-readable validation runs before
acceptance and before extraction; an **accepted upload file lands in bronze GridFS**
and **silver evidence is extracted from that bronze object** (EODHD provider silver,
§6.2/§6.4, sits alongside it); a **non-accepted submission is discarded** with the
outcome and reason codes returned and only short-term lightweight outcome metadata
retained — no heavy audit trail in the short term. Only accepted evidence persists
or is exposed as evidence, listable with provenance.
`[M-002]` Pitch B slice B2. The pipeline design, entity model, and policy are owned by
the data domain documents and backend component rules by the Backend Architecture (see
Cross-references); this section is the runtime contract only.

**Participants:** User in the Z3 EvidenceDesk; `evidence_routes`; `csrf_guard` and
`visitor_context` (§5.2–§5.3); `SourcePolicyService`; `EvidenceIngestionService`
(orchestration and classification) with the manual/json/csv/xlsx/link validation
parsers; `EvidenceExtractionService` (silver extraction from bronze);
`BronzeGridFsRepository` (the only GridFS access path) and `EvidenceRepository`;
MongoDB (bronze GridFS, silver `evidence`, short-term lightweight outcome metadata).

**Sequence diagram:** M-002 target-state evidence submission — edge checks, source
approval before content validation, machine-readable validation before acceptance
and extraction, accepted upload file to bronze GridFS, silver evidence extracted
from bronze, non-accepted payload discarded with lightweight outcome metadata only.

```mermaid
sequenceDiagram
  autonumber
  actor U as User (Z3 EvidenceDesk)
  participant API as evidence_routes
  participant POL as SourcePolicyService
  participant ING as EvidenceIngestionService
  participant EXT as EvidenceExtractionService
  participant BRONZE as BronzeGridFsRepository (bronze GridFS)
  participant DB as MongoDB (silver evidence, lightweight outcome metadata)
  U->>API: POST /api/evidence, manual or file json/csv/xlsx or link plus metadata, with CSRF token
  API->>API: Edge validation only, size, type, symbol attached, declared source present
  API->>POL: Declared source or host on the pre-defined list?
  alt Off-list, no approval yet
    POL-->>U: 200 awaiting_approval plus submission_token, nothing validated or persisted
    U->>API: Re-POST same payload with approve or reject plus token
    Note over API,U: Reject returns 200 rejected with source_rejected, terminal, payload discarded, lightweight outcome metadata only
  end
  API->>ING: Machine-readable mode validation, only after approval, before acceptance and extraction
  ING->>ING: Classify accepted, needs_attention, or rejected
  alt Accepted file upload
    ING->>BRONZE: Land original file in bronze GridFS, owner-scoped file metadata
    BRONZE-->>ING: Bronze GridFS id
    ING->>EXT: Extract silver evidence from bronze object
    EXT->>BRONZE: Read bronze object stream
    EXT->>EXT: Extract silver evidence from bronze, values only
    EXT->>DB: Persist silver evidence plus provenance with owner_id, symbol, investment_stage_id, bronze GridFS id
    ING-->>U: 201 accepted plus evidence_id plus provenance
  else Accepted manual entry or link plus metadata
    ING->>DB: Persist silver evidence plus provenance, no file to land in bronze
    ING-->>U: 201 accepted plus evidence_id plus provenance
  else Needs attention or rejected
    ING->>DB: Short-term lightweight outcome metadata only, payload discarded, nothing landed in bronze (D1/C5)
    ING-->>U: 200 outcome plus reason codes only, nothing persisted or exposed as evidence
  end
  opt Provenance read
    U->>API: GET /api/evidence with symbol, cookie-scoped
    API->>DB: Accepted evidence newest first, cursor paginated
    DB-->>U: Accepted silver evidence rows with source, posture, received_at, observed_at or null, bronze file itself never exposed
  end
```

**Steps:**

1. **Approval before validation** (SR-4.4.1): only edge checks precede the
   source-policy gate; content validation runs after approval. Spec 1 must enumerate
   the pre-approval edge-check list explicitly so the boundary is testable.
2. The pre-defined source list is seeded with EODHD, Vietstock, and HOSE/HNX/SSC
   `[PO-DECIDED: D9]`; exact hostnames are verified and recorded in Spec 1. A
   self-declared source name on a manual or file submission is provenance
   attribution, not admission: typing an allowlisted name never by itself confers
   `predefined` posture or provider attribution (SR-4.4.2). The exact posture
   assignment for manual/file declared sources is a Spec 1 decision (§12.2); until
   then no implementation may treat a typed name as verified origin.
3. Approval transport is a stateless HMAC token binding payload hash, owner, and a
   10-minute expiry `[PO-DECIDED: D3]`. Re-POSTing the same payload with the token is
   the same submission, not a retry loop; no pending submission is stored server-side.
4. After approval, **machine-readable validation runs before acceptance and before
   extraction** `[PO-DECIDED: D1/C5]`: manual schema, file format/parseability and
   required fields (json/csv/xlsx, validated in memory — nothing is landed yet), or
   link URL + structured metadata, then classification into the terminal outcome.
   Only on `accepted` does anything persist: an accepted **upload file is landed as
   the original file in bronze GridFS** through `BronzeGridFsRepository`, and
   `EvidenceExtractionService` then **extracts the silver evidence from that bronze
   object**, persisting it with provenance that links back to the bronze GridFS id.
   An accepted manual entry or link reference has no file to land and persists
   directly as silver evidence. Landing and extraction are one ingestion outcome:
   if either fails, no silver evidence is persisted and no orphan bronze object is
   left behind (compensating GridFS delete), and the submission returns its outcome
   and reason codes like any other non-accepted submission.
5. Provenance read `GET /api/evidence?symbol=` is cookie-scoped, newest first, cursor
   paginated. Source and posture (`predefined` | `user_approved`) are always shown,
   `received_at` is mandatory, `observed_at` is `null` when unknown and never
   invented, and confidence is positive-only in Phase 1 (ADR-SYS-004). Non-accepted
   outcomes are never listable and the bronze GridFS source file is never exposed
   through this read: only accepted silver evidence exists as evidence. EODHD
   provider silver (`symbols`, `eod_bars`, §6.2/§6.4) is read as governed reference
   data with its own provenance; reading it never creates a user evidence row.

**Outcomes / errors:**

- Outcomes are one-shot and terminal: `accepted` → 201 and persisted with provenance;
  `awaiting_approval`, `needs_attention`, and `rejected` → 200 domain outcomes, not
  HTTP errors (§10). No in-flow resubmit or retry queue, no polling job, no
  column-mapping wizard (Pitch B no-gos). An optional `Idempotency-Key` (24 h) returns
  the original outcome on double-submit without creating retry semantics and without
  landing a second bronze file or duplicating the silver evidence.
- File safety: extension plus magic-byte sniffing, a 5 MB cap `[PO-DECIDED: D5]`, xlsx
  zip-bomb guards, in-memory validation parsing, values only (no macros or formulas),
  never written to local disk — the only durable file write is the accepted upload
  landing in bronze GridFS (step 4), and extraction reads it back as a stream.
  Oversize is `413 payload_too_large`.
- Link mode accepts `https://` only, parses the host for policy, and **never fetches
  or scrapes** the target; structured metadata is required
  `[PO-DECIDED: D5 field set]`.
- Raw landing `[PO-DECIDED: D1/C5]`: an accepted upload file lands in bronze GridFS
  and silver evidence is extracted from it (step 4); a non-accepted payload —
  including a source-rejected submission — is discarded, never landed in bronze,
  never extracted, and never persisted or exposed as evidence. The outcome and
  reason codes are returned and only **short-term lightweight outcome metadata** is
  retained; no heavy audit trail is built for this in the short term. That metadata
  is **not evidence**: it is never listable, never shown as an evidence row, and
  carries no payload. Its short retention period is set in Spec 1 (§12.2).
- W2g Insights KPI cards (DDR-004 item 5) are presentation-layer derivations over
  accepted evidence in M-002, each carrying provenance back to the evidence it was
  derived from. They are not persisted gold records, not curated Insights, and not
  an M-002 backend KPI endpoint; persisted/curated KPI and AI attribution are owned
  by M-003. Exact KPI definitions are fixed in Pitch B Spec 2 (§12.2).
- The submission is a cookie-authenticated mutation: CSRF failure → `403 csrf_failed`
  (§5.3), and evidence is scoped to the §5.2 visitor partition.

**Journey reference:**
[J-TFI-1.1](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#j-tfi-11--m-002-intake-detail-proposed)
intake —
[W2e, Adding evidence (pop-up panel)](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#343-w2e--adding-evidence-pop-up-panel)
(§3.4.3) →
[W2f, Awaiting source approval](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#344-w2f--awaiting-source-approval)
(§3.4.4) →
[W2g, Evidence listed · Insights content](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#345-w2g--evidence-listed--insights-content)
(§3.4.5). Needs-attention and rejected outcomes are corner-case notes on W2c–W2g, never
listed-evidence rows.

**Cross-references:**
[SRS SR-4.4.1](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-1),
[SR-4.4.2](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-2),
[SR-4.4.3](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-3),
[SR-4.4.4](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-4),
[SR-9.1.3](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-9-1-3),
[SNR-3.3.1](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-3-1), and
[SNR-4.1.1](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-4-1-1);
[DDR-004, Decision items 2–5 (listed evidence, W2e pop-up, W2f approval, W2g Insights)](../domains/frontend/design-decisions/DDR-004-b3-d1-evidence-desk.md#decision);
[Pitch M-002-B, Slice delivery items B2 and B3](../../specs/pitches/M-002-B-user-evidence-and-provenance-desk.md#slice-delivery)
and [Pitch M-002-B, No-gos](../../specs/pitches/M-002-B-user-evidence-and-provenance-desk.md#no-gos);
[Backend Technical Design §10.5, Evidence ingestion (B2), steps 1–4](../domains/backend/TECHNICAL_DESIGN.md#105-evidence-ingestion-b2);
[Backend Architecture §7, Approval gate, Classification, and Ingress safety items](../domains/backend/ARCHITECTURE.md#7-m-002-backend-realization-spec-1-scope);
[Data Architecture Design §5.1, manual/file/link pathway rows](../domains/data/ARCHITECTURE_DESIGN.md#51-sources-and-pathways),
[§6, Bronze reconciliation (D1/C5: accepted uploads to bronze GridFS, silver extracted from bronze, non-accepted discarded)](../domains/data/ARCHITECTURE_DESIGN.md#6-bronze-reconciliation-only-accepted-vs-raw-landing),
and [§7, Provenance, lineage, and confidence](../domains/data/ARCHITECTURE_DESIGN.md#7-provenance-lineage-and-confidence-architecture-level);
[Data Technical Design §3.3, `evidence` accepted-only](../domains/data/TECHNICAL_DESIGN.md#33-evidence--silver-accepted-only-sr-913-sr-444),
[§3.5, Lightweight outcome metadata (D1/C5)](../domains/data/TECHNICAL_DESIGN.md#35-lightweight-ingestion-metadata-po-decided-d1-revised-2026-12-29-c5),
and [§6, Quality Gates](../domains/data/TECHNICAL_DESIGN.md#6-quality-gates-m-002-instantiation);
[Data Policy §4, Source Policy](../domains/data/POLICY_AND_CONSTRAINTS.md#4-source-policy)
and [§5, Data Lineage and Audit Trail](../domains/data/POLICY_AND_CONSTRAINTS.md#5-data-lineage-and-lightweight-ingestion-metadata);
[ADR-SYS-004, Decision](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md#decision)
(provider rule, confidence rule, and the D1/C5 bronze-GridFS/silver-extraction amendment).

## 8. Investment lifecycle runtime

**Purpose / Status:** Fix the lifecycle states and the single guarded crossing between
tracks so no milestone invents its own. Only Insights-stage creation is `[M-002]`
(§6.3, §7); every later transition is `[Target]` roadmap, not built behaviour, and
**no transition endpoint is exposed in M-002**.

**Participants:** User; `InvestmentStageService` (the only writer of `current_stage`,
`track`, and `history`, through its guarded `transition()` seam); the
`investment_stages` aggregate per owner and symbol; referenced Core objects (Insight,
Thesis, Decision, Position, Journal, optional Case). The aggregate model is owned by
the data domain (see Cross-references).

**Diagram (state):** Target-state lifecycle; only the Insights state is created by
M-002. A state view, not a sequence, because the contract here is the set of states
and guarded transitions — the M-002 creation sequence itself is §6.3.

```mermaid
stateDiagram-v2
  [*] --> Insights: attach creates aggregate [M-002]
  Insights --> WorkingThesis: curation and thesis work [M-003, M-005]
  WorkingThesis --> DecisionGate: explicit promotion command [M-006]
  DecisionGate --> Portfolio: Pass, Decision record + Position created
  DecisionGate --> WorkingThesis: Fail, Decision record kept, no Position
  Portfolio --> Monitoring: signals and drift vs Thesis [M-010, M-011]
  Monitoring --> Journal: review and record [M-012]
  note right of DecisionGate
    Track A research writes never mutate
    Track B risk except through this gate.
  end note
```

**Steps:** The Product lifecycle is realized at runtime by the `investment_stages`
aggregate: current stage, append-only stage history, Dual-Track marker, and references
to Core objects, per owner and symbol `[PO-DECIDED: D2]`. Later milestones add guarded
transitions through `InvestmentStageService.transition()` — an explicit user command
in which AI may prepare material and the user promotes it.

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

**Outcomes / errors:**

- The stored `current_stage` and `track` on the aggregate are authoritative. They
  are never derived at read time from `refs`, evidence presence, history replay, the
  URL, or UI state; history is the audit trail of how the stored values were
  reached, and only a guarded `transition()` changes them.
- Dual-Track invariant at runtime: Track A research writes can never mutate Track B
  risk except through the Decision-gate command. This is a service-layer authorization
  rule and is tested as such; it is not a UI convention.
- Fail is an outcome, Revise is the action: Fail keeps the Decision record, creates no
  Position, and leaves Portfolio risk untouched.
- A stale transition write conflicts on the aggregate `version` (optimistic
  concurrency, `409 stage_conflict` on future transitions); history is append-only and
  is never rewritten.
- Decision-gate atomicity (ADR-SYS-002, MongoDB transactions) remains open and must be
  decided before M-006, not pre-built in M-002 (§12.2).

**Journey reference:**
[J-TFI-1, Pass → Position on Portfolio](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#21-j-tfi-1--pass--position-on-portfolio-primary)
(§2.1: J-TFI-1.1 Insights W2b–W2g → J-TFI-1.2 Working Thesis
[W3b](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#36-w3b--working-thesis--chart) →
J-TFI-1.3 Decision gate
[W4](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#37-w4--decision-gate) → J-TFI-1.4
Portfolio [W6](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#39-w6--portfolio-after-pass--position))
and
[J-TFI-2, Fail → Revise → Working Thesis](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#22-j-tfi-2--fail--revise--working-thesis-no-position)
(§2.2: W4 Revise →
[W5](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#38-w5--failrevise--working-thesis)).
Only the J-TFI-1.1 Insights segment is M-002; the rest is the target journey this state
view fixes.

**Cross-references:**
[SRS SR-9.1.1](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-9-1-1) and
[SR-9.1.2](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-9-1-2) (M-003 curation and
AI attribution);
[Data Architecture Design §5.2, Lifecycle aggregate](../domains/data/ARCHITECTURE_DESIGN.md#52-lifecycle-aggregate);
[Data Technical Design §4, `investment_stages` lifecycle realization](../domains/data/TECHNICAL_DESIGN.md#4-investment_stages--lifecycle-realization-po-decided-d2),
[§4.1, Glossary](../domains/data/TECHNICAL_DESIGN.md#41-glossary-normative-for-spec-1),
and [§4.2, Transition rules table](../domains/data/TECHNICAL_DESIGN.md#42-transition-rules);
[Backend Architecture §6.1, Investment lifecycle realization (D2)](../domains/backend/ARCHITECTURE.md#61-investment-lifecycle-realization-po-decided-d2);
[Backend Technical Design §10.4, Investment lifecycle aggregate (A1)](../domains/backend/TECHNICAL_DESIGN.md#104-investment-lifecycle-aggregate-a1-po-decided-d2);
[ADR-SYS-002, Decision to make](./DECISIONS/ADR-SYS-002-DECISION-GATE.md#decision-to-make)
(gate atomicity, undecided);
[System Overview §4.4, Process view (Decision gate lifecycle)](./SYSTEM_OVERVIEW_AND_BOUNDARIES.md#44-process-view).

## 9. Data access, caching, and integration flows

**Purpose / Status:** The runtime rules every flow above relies on for persistence,
caching, and external integration, stated once instead of per flow. `[Current]`
layering and Redis cache; `[M-002]` EODHD adapter and governed-path rules;
`[Target: M-000-A]` Auth0 integration.

**Participants:** Domain services; repositories in `src/data/repositories/`
(including `BronzeGridFsRepository`, the only GridFS access path, §7); MongoDB
(bronze GridFS, silver collections); Redis (quote/tool caches, short-lived locks);
provider adapters in
`src/data/providers/`; external providers (EODHD `[M-002]`, Yahoo `[Current, retiring
for governed paths]`, LLM providers `[Current]`, Auth0 `[Target: M-000-A]`).

**Sequence diagram:** Service-to-repository persistence, Redis cache read, and
adapter-isolated external call with typed failure.

```mermaid
sequenceDiagram
  autonumber
  participant SVC as Domain services
  participant REPO as Repositories
  participant DB as MongoDB
  participant CACHE as Redis cache and locks
  participant AD as Provider adapter
  participant EXT as External provider
  SVC->>REPO: Owner-scoped query or upsert, services own consistency boundaries
  REPO->>DB: MongoDB access, no ad-hoc queries outside repositories
  DB-->>REPO: Records
  REPO-->>SVC: Domain objects, never raw cursors
  opt Cacheable live read
    SVC->>CACHE: Read quote or tool cache with explicit TTL
    alt Cache hit within TTL
      CACHE-->>SVC: Cached value
    else Miss or expired
      SVC->>AD: Fetch through adapter, short ingest lock where needed
      AD->>EXT: External call with timeout
      alt Provider responds
        EXT-->>AD: Payload
        AD-->>SVC: Typed result with provenance where data-bearing
        SVC->>CACHE: Store with explicit TTL, cache is never the system of record
      else Timeout or provider failure
        AD-->>SVC: Typed error mapping, quota or rate-limit aware
        Note over SVC: Stale serving only where the flow allows it, directory labelled, EOD fail-closed (sections 6.2 to 6.4)
      end
    end
  end
```

**Steps:**

1. All persistence goes through `src/data/repositories/` — GridFS included, through
   `BronzeGridFsRepository`; no service touches the GridFS driver directly. Services
   own transaction and consistency boundaries (for §7 that includes the
   bronze-landing-plus-extraction outcome and its compensating delete); factories
   wire dependencies. Component detail is owned by the Backend Architecture and
   Backend Technical Design (see Cross-references).
2. Redis holds quote and tool caches with explicit TTLs and short ingest locks. The
   cache is never the system of record. Stale serving is flow-specific: the symbol
   directory is served stale-labelled (§6.2–§6.3), governed EOD fails closed (§6.4),
   and legacy live-cache values are labelled stale when served past freshness.
   M-002 EOD reads are cache-first against durable `eod_bars` in MongoDB, not Redis;
   Redis holds only ephemeral live-path entries.
3. External integrations are adapter-isolated under `src/data/providers/`: EODHD
   `[M-002]`, Yahoo `[Current, retiring for governed paths]`, LLM providers
   `[Current]`, Auth0 `[Target: M-000-A]`. Every adapter provides a timeout, typed
   error mapping, quota or rate-limit awareness, and a fixture double so CI never
   calls a paid or live service.
4. No WebSocket runtime flow is targeted (§3); SSE-over-fetch is the streaming
   contract.

**Outcomes / errors:**

- Cache expiry degrades per the owning flow — directory stale-labelled (§6.2–§6.3),
  governed EOD fail-closed 503 (§6.4), legacy live cache labelled-stale — never to
  fabricated values; cache entries never become evidence.
- Adapter timeouts and provider failures surface as typed errors to the owning flow,
  which applies its stale-serving rule (§6.2, §6.4, §10); there is no silent
  fallback between providers on governed paths.
- Silver writes are upserts on natural keys, so re-sync and re-submission are
  idempotent; owner-scoped reads always filter by `owner_id` (§5.2). Bronze GridFS
  holds only accepted upload files, owner-scoped by file metadata, and is read back
  only by `EvidenceExtractionService` for extraction and provenance linkage — it is
  never a read surface for evidence (§7) `[PO-DECIDED: D1/C5]`.

**Journey reference:** No journey — platform runtime. Caching and adapter isolation
are invisible in every W frame; only their stale-labelled (directory) and unavailable (EOD) cues
surface, in W2d–W2g via §6.3–§6.4.

**Cross-references:**
[Backend Architecture §5, dependency rules 1 and 4 (layering, adapters own external I/O)](../domains/backend/ARCHITECTURE.md#5-c3--component-decomposition-and-layering)
and [§9, Caching row](../domains/backend/ARCHITECTURE.md#9-cross-cutting-realization);
[Backend Technical Design §5.5, Cache Integration](../domains/backend/TECHNICAL_DESIGN.md#55-cache-integration),
[§6.4, Repository Design Rules](../domains/backend/TECHNICAL_DESIGN.md#64-repository-design-rules),
and [§10.1, New modules (adapters and repositories rows)](../domains/backend/TECHNICAL_DESIGN.md#101-new-modules-inside-the-existing-layering);
[Data Technical Design §5, Repository Pattern and Data Access Layer](../domains/data/TECHNICAL_DESIGN.md#5-repository-pattern-and-data-access-layer)
and [§7, Redis Caching Strategy and TTL Policy](../domains/data/TECHNICAL_DESIGN.md#7-redis-caching-strategy-and-ttl-policy);
[Data Architecture Design §4, Medallion target design (live cache path row)](../domains/data/ARCHITECTURE_DESIGN.md#4-medallion-target-design);
[Data Policy §2, Consistency and Durability Policy](../domains/data/POLICY_AND_CONSTRAINTS.md#2-consistency-and-durability-policy).

## 10. Health, observability, and failure runtime

**Purpose / Status:** What a health probe proves, what gets logged, and the shared
failure taxonomy every flow above returns. `[Current]` static health stub; `[M-002]`
honest dependency reporting; metrics/tracing and rate limiting deferred.

**Participants:** Operator or container probe; health routes; MongoDB; symbol
directory and provider quota state (§6.2); model availability (§3); structured logging
with per-request correlation id.

**Sequence diagram:** Health reporting from the current static stub to M-002 honest
dependency and degraded-state reporting.

```mermaid
sequenceDiagram
  autonumber
  actor OP as Operator / container probe
  participant API as Health routes
  participant DB as MongoDB
  participant DIR as Directory and quota state
  participant LLM as Model availability
  OP->>API: GET /api/health
  alt Current baseline
    API-->>OP: Static healthy status, proves process-up only
  else M-002 honest reporting
    API->>DB: Database reachability check
    API->>DIR: Directory freshness, last_sync_at, provider quota state
    API->>LLM: Model availability check
    alt All dependencies healthy
      API-->>OP: Healthy with dependency detail
    else Dependency degraded, for example stale directory or quota exhausted
      API-->>OP: Degraded as a first-class status, distinct from healthy and down
    else Dependency down
      API-->>OP: Down or unhealthy with the failing dependency named
    end
  end
  Note over API: Structured logging with correlation id, outcome and reason codes metadata only, secrets never logged
```

**Steps:**

1. `[Current]` `GET /api/health` is a static stub returning `{"status":"healthy"}`; it
   proves process-up only and nothing about dependencies.
2. `[M-002]` health reports dependencies honestly: database reachability, directory
   freshness and `last_sync_at`, provider quota state, and model availability.
   Degraded is a first-class status, distinct from both healthy and down.
3. Structured logging only (never `print`), a correlation id per request, and
   outcome/reason codes logged for ingestion — lightweight metadata only, per
   D1/C5, with no heavy audit trail in the short term. Secrets are never logged.

**Outcomes / errors:**

- Failure taxonomy, shared with the OpenAPI contract and the Backend Architecture:
  `symbol_not_found` 404; `directory_unavailable`, `market_data_unavailable`, and
  `quota_exhausted` 503 (with `Retry-After` where a retry time is known);
  `validation_error` 400; `payload_too_large` 413; `csrf_failed` 403. Domain outcomes
  are not HTTP errors: `awaiting_approval`, `needs_attention`, and `rejected` return
  200, and `accepted` returns 201.
- Degraded dependency state (stale directory §6.2, exhausted quota, EOD
  unavailable §6.4) is reported as degraded, never collapsed into healthy or into a
  not-found outcome.
- Metrics and tracing (OI-5) and rate limiting (OI-2) are deferred; no flow in this
  document may assume them.

**Journey reference:** No journey — platform runtime. Health and failure semantics
surface to the investor only as the degraded and unavailable cues in W2c–W2g (§6.3,
§6.4, §7); no J-TFI step governs the probe or the taxonomy.

**Cross-references:**
[Backend Technical Design §8, Health Check Architecture](../domains/backend/TECHNICAL_DESIGN.md#8-health-check-architecture)
and [§10.6, Errors, health, and testing](../domains/backend/TECHNICAL_DESIGN.md#106-errors-health-and-testing);
[Backend Architecture §8, error taxonomy paragraph](../domains/backend/ARCHITECTURE.md#8-api-contract-governance)
and [§9, Logging/observability and Rate limiting rows](../domains/backend/ARCHITECTURE.md#9-cross-cutting-realization);
[OpenAPI contract](../openapi.yaml) (schema shape and error codes prevail over prose);
[Data Policy §5, lightweight outcome-metadata item (metadata-only logging, D1/C5)](../domains/data/POLICY_AND_CONSTRAINTS.md#5-data-lineage-and-lightweight-ingestion-metadata);
this document §12.1 decision D1/C5 and §12.2 (OI-2/OI-5 deferral).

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
CSRF) lands first because every owner-keyed M-002 path depends on it; Pitch A Spec 1
(A1+A2) and the remainder of Pitch B Spec 1 (B2) then proceed in parallel on disjoint
collections. Each pitch has its own Spec 2 frontend (A3, B3), which starts only after
its pitch's Spec 1 contracts land in `docs/openapi.yaml`; B3 additionally follows A3,
since Pitch B depends on Pitch A symbol intake. Unqualified "Spec 1"/"Spec 2" in the
companion documents means the owning pitch's spec.

## 12. Decisions and open items

### 12.1 Product Owner decisions D1–D9 (decided 2026-12-28; D1 clarified by C5, Emily, 2026-12-29)

| # | Decision | Applied in |
|---|---|---|
| D1/C5 | Raw landing (D1, clarified by C5 on 2026-12-29): machine-readable validation before acceptance and extraction; an accepted upload file lands in bronze GridFS and silver evidence is extracted from bronze, alongside EODHD provider silver; a non-accepted submission is discarded with outcome and reason codes returned and only short-term lightweight outcome metadata retained (no heavy audit trail in the short term); only accepted evidence persists or is exposed as evidence | §1, §5.2, §5.4, §6.2, §6.4, §7, §9, §10 |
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
| Pre-approval edge-check enumeration (§7) and the short retention period for lightweight outcome metadata (D1/C5), including the SR-4.4.4 statement; exact bronze GridFS file-metadata fields are owned by the data domain | Spec 1 |
| Stream-abort and cancellation semantics; SSE heartbeat/resume; Socket.IO server-side retirement (§3) | Backend spec / ops review |
| ADR-AGENT-002–005 ratification (§4) | Agent domain |
| Role mapping OI-1 and visitor-claim migration design incl. merge-conflict and audit-owner rules (§5.4) | M-000-A |
| Manual/file declared-source posture assignment (§7; typed name never confers `predefined`) | Pitch B Spec 1 |
| W2g KPI card definitions (§7; presentation-derived in M-002, curated KPI owned by M-003) | Pitch B Spec 2 (B3) |
| Decision-gate atomicity (§8) | ADR-SYS-002, M-006 |
| Metrics/tracing OI-5 and rate limiting OI-2 (§10) | Deferred |
| README topology correction (`agent:7000`) and System Overview identity-figure correction | Separate doc-sync change |

## Revision History

| Version | Date | Author | Notes |
|---|---|---|---|
| 0.0 | 2026-04-03 | GitHub Copilot | Skeleton created |
| 1.2 | 2026-12-29 | Muse, for Product Owner review | D1/C5 reconciliation (Emily, 2026-12-29): §7 sequence, steps, and outcomes now run machine-readable validation before acceptance and extraction, land an accepted upload file in bronze GridFS via `BronzeGridFsRepository`, extract silver evidence from bronze via `EvidenceExtractionService`, discard non-accepted payloads with outcome and reason codes and only short-term lightweight outcome metadata retained (no heavy audit trail in the short term), and expose only accepted silver evidence; §1, §5.2, §5.4 (claim migration re-keys bronze file metadata), §6.2/§6.4 (EODHD provider silver), §9, §10, and §12 aligned. |
| 1.1 | 2026-12-29 | Muse, for Product Owner review | Refinement step 2: uniform flow template for §2–§10 (Purpose/Status, Participants, Mermaid sequence diagram, Steps, Outcomes/errors, Journey reference, exact-section Cross-references); added sequence diagrams for §3, §5.2, §5.3, §5.4, §6.2, §6.3, §6.4, §9, §10 and normalized the existing §2, §4, §7 sequence and §8 state diagrams; per-flow J-TFI/W-frame mapping or explicit no-journey statement; section numbering frozen, no flow semantics changed. Consistency pass same date:
stored stage/track authoritative (§8), EODHD gate closed with coverage recording not
reopening it (§6.2), directory stale-labelled vs EOD fail-closed (§6.2–§6.4), scoped
pre-auth exception and claim-migration invariants (§5.2, §5.4), audit-not-evidence
(§7), W2g KPI boundary, agent write boundary (§4), manual declared-source guardrail,
and per-pitch Spec 1/Spec 2 sequencing (§11). |
| 1.0 | 2026-12-28 | Muse, for Product Owner review | First fill replacing the skeleton, scoped per D8: current as-built runtime at `c916b2b` and M-002 target flows authoritative; full-application flows marked target/roadmap. Product Owner decisions D1–D9 applied; EODHD gate recorded closed 2026-12-28. |
