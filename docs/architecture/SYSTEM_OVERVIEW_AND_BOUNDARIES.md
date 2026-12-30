# System Architecture Overview and Boundaries

## Document Control

| Field | Value |
|---|---|
| Document | System architecture description |
| Path | `docs/architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md` |
| Version | 1.0 |
| Date | 2026-12-30 |
| Status | Phase 1 target architecture baseline (v1.0; local working tree, uncommitted — matures v0.8.15 on v0.6 committed at `59e26e0`). |
| Standards stance | **Aligned** to ISO/IEC/IEEE 42010, arc42 (v8+), and C4 Model (L1–L2). Not a certification claim. |
| Shape | Same architecture-description shape as the [agent architecture description](../domains/agent/ARCHITECTURE_DESIGN.md): entity, stakeholders, viewpoints, views, correspondences, rationale. |
| Target horizon | **Phase 1** of [Product §3.4 Phase boundaries](../system/PRODUCT_SPECIFICATION.md#34-phase-boundaries). Later phases appear only as labels marked "future". |
| arc42 owned here | §1.2 Quality goals, §2 Constraints & system architectural principles (§1.5), §3 Context and scope (§4.1), §4 Solution strategy & system patterns (§4.5), §5 Building blocks at system level (§4.2, §4.6, §5.1), plus a system-level runtime view (§4.4), cross-cutting concepts (§4.7), security (§4.9), and risk register (§4.8). See §1.7. |
| Product input, frozen | [Product v1.8.11](../system/PRODUCT_SPECIFICATION.md), [IA map v1.0.4](../system/CONCEPTUAL_IA_MAP.md), [Journeys v1.0.19](../system/USER_JOURNEYS_WITH_WIREFRAMES.md), [Master System SRS 0.4.2](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md), under `docs/system/`. |
| Governing references, not copied | [Project Constitution](../../.specify/memory/constitution.md). System ADRs ([§7 index](#7-left-for-later)). Domain architectures: [Backend](../domains/backend/ARCHITECTURE.md), [Frontend](../domains/frontend/ARCHITECTURE.md) ([ADR-001](../domains/frontend/DECISIONS/ADR-FRONTEND-001-MODULAR-APPLICATION.md), [ADR-002](../domains/frontend/DECISIONS/ADR-FRONTEND-002-MODERNIZE-FRONTEND-FOUNDATION.md)), [Agent](../domains/agent/ARCHITECTURE_DESIGN.md), and [Data](../domains/data/ARCHITECTURE_DESIGN.md) (reconciling the [Data-pipeline ELT proposal](../research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md) under [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)). Executable REST contract: [docs/openapi.yaml](../openapi.yaml). |

## 1. Architecture description overview

### 1.1 Purpose

This is the architecture description of the whole system. It describes the **target architecture for Phase 1** and the goals it serves: what the system is, which container owns which responsibility, and how the Phase 1 path is carried by those containers.

Today's code is used to ground the design, not as the thing being described. Each view ends with a short **Today** note that says how far the code at `59e26e0` is from the target. Code may be refactored to reach the target; the target is not bent to fit the code.

It follows the [agent architecture description](../domains/agent/ARCHITECTURE_DESIGN.md) in structure, not in depth. Domain internals, product lists, and deployment procedure stay in the domain documents.

### 1.2 Quality goals

**Prerequisite, not a ranked goal: identity.** Every matured Phase 1 Core write belongs to one verified user, so the gate and matured Core modules close only after [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) authenticated identity lands under Milestone M-000 Pitch A ([SNR-3.2.1](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-1)). Pre-auth Data Hub intake (Milestone M-002) operates initially under a scoped exception — simple unauthenticated user-identifier partitioning for Insights, its basic evidence and `investment_stages` only ([SNR-3.2.2](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-2); [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) amendment, 2026-12-29) — with claim migration of those records to the Auth0 account on first sign-in, until M-000 closes full authenticated isolation. Today: not met; identity is a caller-set `X-User-ID` header.

Proposed, owner to confirm. Ranked. Each goal comes from [Product §1.5 Product principles](../system/PRODUCT_SPECIFICATION.md#15-product-principles) or [Product §3.5 Integration and trust boundaries](../system/PRODUCT_SPECIFICATION.md#35-integration--trust-boundaries). Each is written as a scenario: stimulus, response, measure.

| Rank | Goal | Scenario (stimulus, response, measure) | Realized in | Today |
|---|---|---|---|---|
| 1 | Dual-Track process integrity, including gate atomicity | Pass is interrupted mid-write or submitted twice. The Decision record and the Position both exist or neither does; a repeat with the same idempotency key creates nothing new. 100% of fault-injection and repeat runs. Only Pass creates a Position; both outcomes write a Decision record. | §4.2, §4.4, §4.5.1, [ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md) | No Core object exists yet. MongoDB is standalone in compose and not deployed by Helm, so multi-document transactions are unavailable. |
| 2 | Per-user isolation | User B requests user A's thread or Core record by id. It is refused and nothing about the record is returned. 100% of cross-user tests. | §4.5.1, §4.7, §4.9 | Not met. A thread is reachable by its id alone. |
| 3 | Evidence integrity | A fact is saved into an Insight or a Thesis. It is stored with source, time, and confidence; a stale or unattributed source is shown as degraded, never silently substituted. 100% of saved facts, by contract test. | §4.3, §4.5.1, §4.7 | Provenance is stamped on each answer at runtime, never stored. |
| 4 | A degraded answer is never a wrong one | A provider or source fails or is stale. The user sees a degraded or empty result with its reason, not an invented value. 100% of fault tests; the degraded rate is observable. | §4.5.1, §4.5.2, §4.7 | Partly met. The Vietnam provider tool fails closed to a degraded state. |
| 5 | Offline testability | The backend suite runs in CI. No paid external service is called. Zero live calls. | §4.5.1, `AP-7`, domain test strategy | Unit and MSW suites mock external services; governed provider adapter test-double gates land per milestone. |

Latency (time to first token), availability, and LLM cost targets: owner to supply. Phase 1 dates follow [Product §5.2](../system/PRODUCT_SPECIFICATION.md#52-high-level-timeline-12-months).

### 1.3 Environment

Outside the system, as named in [Product §3.1 System context](../system/PRODUCT_SPECIFICATION.md#31-system-context):

- the investor, and later a mentor or reviewer (future);
- AI Model Providers;
- Market Data Providers, Vietnam-first in the target;
- News & Filings Sources;
- TradingView, for visualization only;
- Broker / Portfolio Sources (future);
- External AI Agents (future). Not yet named in the Product; added by this architecture.

Inside, but not redesigned here:

- the live chat platform, including short-term session memory and the tool gateway;
- domain documents for agent, backend, frontend, and data, which describe that platform;
- hosting. Recorded only as "the domains are deployable." The deployment view belongs in `DEPLOYMENT_AND_INFRASTRUCTURE.md`.

### 1.4 Scope

This description covers whole-system context, architectural constraints and principles (`AP-1`–`AP-8`), the Phase 1 solution strategy, system architecture patterns and strategic tradeoffs, the four containers, how the Product's bounded contexts map onto them, and the Phase 1 identities.

It does not replace:

- the [backend domain architecture](../domains/backend/ARCHITECTURE.md) for backend-internal C4 Level 3 building blocks, capability map, and M-002 backend commitments;
- the [frontend domain architecture](../domains/frontend/ARCHITECTURE.md) and frontend ADRs for Z1–Z4 SPA module boundaries and state ownership;
- the [agent architecture description](../domains/agent/ARCHITECTURE_DESIGN.md) for agent viewpoints, prompt composition, and tool-gateway internals;
- the [data domain architecture](../domains/data/ARCHITECTURE_DESIGN.md) and [data technical design](../domains/data/TECHNICAL_DESIGN.md) for medallion schemas, lineage, and kept-versus-new records (reconciling the non-authoritative [data-pipeline proposal](../research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md) under [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md));
- [RUNTIME_AND_INTEGRATION_FLOWS.md](./RUNTIME_AND_INTEGRATION_FLOWS.md) for container-level runtime sequences (including Pass and Revise step-by-step flows), [docs/openapi.yaml](../openapi.yaml) for executable REST payload contracts, or the system ADRs ([§7](#7-left-for-later)) for individual decision records.

### 1.5 Constraints and principles

**Constraints.** What the architecture is not free to change.

| Constraint | Value or source |
|---|---|
| Phase 1 timeline | Owner to supply ([Product §5.2](../system/PRODUCT_SPECIFICATION.md#52-high-level-timeline-12-months)) |
| Team capacity | Owner to supply |
| LLM budget | Owner to supply |
| Market data sourcing & licensing | Automatic ingestion uses a pre-defined approved Vietnam-first provider list; out-of-list sources require explicit user approval per source or submission. Provider licensing and redistribution terms are deferred as a Phase 1 delivery gate while keeping existing legal obligations intact (yfinance remains personal-use/dev only). [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) |
| Regulatory posture: the system advises, it does not trade | [Product §3.3 Scope](../system/PRODUCT_SPECIFICATION.md#33-in-scope-vs-out-of-scope) |
| One deployable shell and one adaptive workspace, not separately deployed frontends | [Frontend ADR-001](../domains/frontend/DECISIONS/ADR-FRONTEND-001-MODULAR-APPLICATION.md), [IA §2.6 Layout lock](../system/CONCEPTUAL_IA_MAP.md#26-layout-lock-normative) |
| Existing stack: React and TypeScript, Python and Flask, MongoDB, Redis | §4.6 |

**System architectural principles (`AP-1`–`AP-8`).** Enduring cross-domain design rules that govern all views in this document and subordinate domain architectures. Project-wide Spec-Driven Development, artifact lifecycles, UX-UI design-reference gates, and detailed agent tool-contract rules live in the [Project Constitution](../../.specify/memory/constitution.md) (Core Principles I–VIII) and are linked below rather than duplicated.

| ID | Principle | Rationale | Architectural Implication & Governing Authority |
|---|---|---|---|
| `AP-1` | **Backend as sole Core-state authority** | Investment Core invariants, lifecycle state, and persistence mutations need one deterministic enforcement home so UI state and probabilistic LLM turns cannot corrupt financial records. | The Backend owns Core rules and every Core/evidence write; the Frontend presents only; the in-process Agent advises and holds zero direct repository or Core-write access (§4.2 rules 1–5, §4.2.2; [Constitution Principle II](../../.specify/memory/constitution.md#ii-layered-boundaries-and-explicit-ownership); [ADR-SYS-003](./DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md) *Proposed*). |
| `AP-2` | **Human-in-the-loop Decision gate** | Disciplined techno-fundamental investing separates exploratory research from capital-at-risk execution; AI or background automation must never cross that boundary on the investor's behalf. | Track A (Research Sandbox) writes never mutate Track B (Execution Portfolio). Only explicit user confirmation at the Decision gate transitions work: **Pass** atomically writes `Decision + Position`; **Fail** writes `Decision` only (`Revise` returns to the Working Thesis) (§4.4; [Product §4.6](../system/PRODUCT_SPECIFICATION.md#46-decision-gate-and-object-ontology-normative); [ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md) *Proposed*). |
| `AP-3` | **Evidence and provenance first** | Unattributed, anonymous, or visualization-derived financial claims undermine auditability and safety in investment decision support. | Every persisted or cited fact carries source, source posture, timestamps, and ingress confidence. AI Model Providers, prompts, and session memory never supply or store market facts; chart payloads (TradingView) remain visualization provenance only; only accepted evidence persists or is exposed as evidence (§4.3, §4.7; [Constitution Principles III–IV](../../.specify/memory/constitution.md#iii-evidence-grounded-financial-intelligence); [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) *Accepted, amended*). |
| `AP-4` | **Honest degradation over fabrication** | An explicit unavailable or stale indicator is safe; an invented price, invented Vietnam price band, or silent switch to an unapproved feed is a silent integrity failure. | Missing attributions, exhausted quotas, or provider outages degrade explicitly with observable reason codes — never fabricating values and never falling back silently to legacy feeds (`yfinance`). Read paths apply risk-matched degradation (fail-closed governed EOD vs stale-labelled symbol directory; `unavailable` distinct from `not-found`) (§1.2 Goal 4, §4.5.2; [Constitution Principles III, VI](../../.specify/memory/constitution.md#vi-testability-and-observability-are-first-class); [Backend architecture §6.2](../domains/backend/ARCHITECTURE.md#62-governed-data-ingress-quota-discipline-and-asymmetric-degradation)). |
| `AP-5` | **Defense-in-depth and least privilege at trust boundaries** | The system mediates private investor theses, untrusted user/external files and feeds, and LLM tool calls across distinct trust boundaries. | Authentication, CSRF checks, role permissions, and owner scoping (`sub` or scoped pre-auth visitor) execute once at the Backend boundary with non-disclosing cross-owner denial; ingested content is data in labelled context, never instructions; accepted AI outputs are tagged `AI-assisted` and never auto-promoted to evidence (§4.9; [Constitution Principle VII](../../.specify/memory/constitution.md#vii-secure-simple-reversible-change); [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) *Accepted in part*). |
| `AP-6` | **Modular monolith before distribution** | Premature service distribution imposes distributed-transaction, network, and operational taxes before domain seams stabilize, whereas unlayered monoliths block future extraction. | Phase 1 runs four containers (Frontend SPA, Backend modular monolith hosting Core modules and the in-process Agent, MongoDB, Redis) with strict downward 5-layer boundaries (§4.2.3). Service or storage extraction waits for explicit operational triggers (§4.5.3; [Constitution Principle VII](../../.specify/memory/constitution.md#vii-secure-simple-reversible-change); [ADR-SYS-003](./DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md) *Proposed*; [Frontend ADR-001](../domains/frontend/DECISIONS/ADR-FRONTEND-001-MODULAR-APPLICATION.md) *Accepted*). |
| `AP-7` | **Adapter-isolated externalities and offline verifiability** | Direct vendor coupling leaks volatile third-party schemas, licensing rules, and paid live calls into domain logic and CI suites. | External market providers, file parsers, AI Model Providers, chart engines, and Auth0 sit behind deterministic gateways/adapters and explicit contracts ([docs/openapi.yaml](../openapi.yaml)), hiding vendors from LLM prompts and pairing each boundary with deterministic test doubles for zero-live-call CI (§1.2 Goal 5, §4.2.3; [Constitution Principles V–VI](../../.specify/memory/constitution.md#v-deterministic-tools-and-contracted-interfaces)). |
| `AP-8` | **Target-first incremental strangling** | Today's repository runs a working chat Platform with legacy feeds and dormant collections while the Investment Core is new; neither a big-bang rewrite nor bending Core ontology to legacy tables is safe. | Phase 1 builds forward on clean governed records and explicit transition seams (such as M-002 pre-auth partitioning + M-000-A claim migration), quarantining and retiring legacy surfaces (`yfinance`, Socket.IO, caller-set `X-User-ID`, legacy holding/idea collections) milestone by milestone (§1.1, §4.3, §4.5.3; [Constitution Principle VII](../../.specify/memory/constitution.md#vii-secure-simple-reversible-change); [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) *Accepted, amended*). |

**Settled product and ADR locks.** Specific cross-domain commitments every view obeys.

| Settled Decision | Governing Source & Principle |
|---|---|
| The Backend owns the Core rules, the Agent advises, the Frontend presents. | Agreed 2026-10-08; [ADR-SYS-003](./DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md) (*Proposed*); `AP-1`, `AP-6` |
| Pass creates a Position. Fail keeps a Decision record and creates no Position (`Revise` returns to the Working Thesis). Fail is an outcome, not a button. Case is optional. | [Product §4.6 Decision gate](../system/PRODUCT_SPECIFICATION.md#46-decision-gate-and-object-ontology-normative); [ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md) (*Proposed*); `AP-2` |
| Identity and isolation are a Backend-owned prerequisite; the gate and matured Core modules assume an authenticated user, with a scoped pre-auth exception for M-002 Insights intake claim-migrated to Auth0 in M-000-A. | [Product §3.5](../system/PRODUCT_SPECIFICATION.md#35-integration--trust-boundaries); [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) (*Accepted in part*); `AP-5`, `AP-8` |
| Market pictures (TradingView) are provenance of the picture, never canonical thesis evidence. | [Agent architecture description](../domains/agent/ARCHITECTURE_DESIGN.md); [Constitution Principle III](../../.specify/memory/constitution.md#iii-evidence-grounded-financial-intelligence); `AP-3` |
| The logical medallion ELT data pipeline is adopted on one MongoDB store + Redis live bypass, excluding the research proposal's gold-layer naming (session/idea/vector records are never Core objects or gold marts). | [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) (*Accepted, amended*); [Data architecture](../domains/data/ARCHITECTURE_DESIGN.md); `AP-3`, `AP-8` |

### 1.6 Authority split

| Document | Owns |
|---|---|
| This file | Whole-system context, quality goals (§1.2), system architectural principles (`AP-1`–`AP-8`, §1.5), `arc42 §4` solution strategy, system architecture patterns, strategic tradeoffs and evolution triggers (§4.5), C4 L1–L2 container topology, cross-domain boundaries, system-level dependency rules (§4.2), Phase 1 boundary, product-to-architecture mapping (§5.1). Governs subordinate domain architecture on those system-level concerns. |
| [Product](../system/PRODUCT_SPECIFICATION.md), [IA map](../system/CONCEPTUAL_IA_MAP.md), [Journeys](../system/USER_JOURNEYS_WITH_WIREFRAMES.md), [Master System SRS](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md) | Product meaning, zones, journeys, and system requirements (`SR-*` / `SNR-*`) |
| [Project Constitution](../../.specify/memory/constitution.md) | Non-negotiable Spec-Driven Development rules, artifact lifecycles, financial-AI safety guardrails, tool-contract verification gates, and UX-UI design-reference governance |
| [Backend domain architecture](../domains/backend/ARCHITECTURE.md) | Subordinate to this file on system context, C4 L1–L2 containers, cross-domain boundaries, and system dependency rules; owns backend-internal C4 L3 building blocks, backend capability map, and backend-local architectural commitments (governs [backend technical design](../domains/backend/TECHNICAL_DESIGN.md)). |
| [Frontend domain architecture](../domains/frontend/ARCHITECTURE.md), [Frontend ADR-001](../domains/frontend/DECISIONS/ADR-FRONTEND-001-MODULAR-APPLICATION.md) & [ADR-002](../domains/frontend/DECISIONS/ADR-FRONTEND-002-MODERNIZE-FRONTEND-FOUNDATION.md) | Z1–Z4 modular SPA shell, frontend building blocks, URL/store state ownership, and foundation stack (**Accepted**; HTTPS+SSE, GenUI Future; governs [frontend technical design](../domains/frontend/TECHNICAL_DESIGN.md)). |
| [Agent architecture description](../domains/agent/ARCHITECTURE_DESIGN.md) | Agent viewpoints, reasoning orchestration, STM boundaries, prompt composition, and tool-gateway architecture (governs [agent technical design](../domains/agent/TECHNICAL_DESIGN.md)). |
| [Data domain architecture](../domains/data/ARCHITECTURE_DESIGN.md) & [Data technical design](../domains/data/TECHNICAL_DESIGN.md) | Reconciled logical medallion layers, bronze-to-silver ingestion pathways, lineage/confidence rules, and concrete schemas/kept-versus-new records under **Accepted** [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) (superseding the non-authoritative [ELT research proposal](../research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md)). |
| [Runtime flows](./RUNTIME_AND_INTEGRATION_FLOWS.md), System ADRs ([§7](#7-left-for-later)), [docs/openapi.yaml](../openapi.yaml) | Container-level step-by-step runtime sequences, system decision records, and executable REST payload schemas |

### 1.7 How arc42 and C4 are used here

These are two different tools, used together. Neither one is a certification.

**arc42** is the section checklist for this file. It says which question a section must answer.

| arc42 section | Question it answers | Where |
|---|---|---|
| §1.2 Quality goals | What the architecture must be good at | §1.2 |
| §2 Constraints | What the architecture is not free to change, plus enduring architectural principles (`AP-1`–`AP-8`) and settled locks | §1.5 |
| §3 Context and scope | What is inside the system, and what sits outside | §4.1 |
| §4 Solution strategy | How quality goals are achieved, system architecture patterns, strategic tradeoffs, and incremental evolution | §4.5 (§4.5.1–§4.5.3) |
| §5 Building blocks, level 1 | The major pieces and what each owns | §4.2, §4.6, and the mapping in §5.1 |
| §6 Runtime view | How a turn moves, and how the Phase 1 path moves | §4.4. The step-by-step stays in the runtime document. |
| §8 Cross-cutting concepts | Rules that cross blocks | §4.7 and §4.9 (security & identity). |
| §11 Risks | Risks already named | §4.8. No fix steps. |

**C4** is the drawing notation. This file uses only the first two levels:

| C4 level | What the picture shows | Where | Not drawn |
|---|---|---|---|
| Level 1, system context | One system, and the people and systems outside it | §4.1 | Containers |
| Level 2, containers | Frontend, Backend (with the Agent in-process), Data, and Cache, and the external systems | §4.2 | Classes, modules, schemas |

C4 Level 3 (components) and Level 4 (code) do not belong in this file. The Core modules inside the Backend are named as responsibilities, not designed; backend-internal C4 Level 3 building blocks live in [backend/ARCHITECTURE.md](../domains/backend/ARCHITECTURE.md).

**Status words.** Used the same way in every table.

| Word | Meaning |
|---|---|
| Target / Phase 1 target | Intended design; Phase 1 target is in the Phase 1 scope. Future is after Phase 1. |
| Transition | A bounded migration seam between Today's code and a later Phase 1 milestone (for example M-002 pre-auth partitioning before M-000-A Auth0 claim migration, or strangler isolation of retiring legacy surfaces). |
| Present / Current, Partial, Absent | What the code has today. |
| Proposed, Proposed — assumed baseline, Accepted, Accepted in part | State of a decision record. `Proposed — assumed baseline` shapes target views today but requires formal ADR ratification before the dependent milestone closes. `Agreed` means the owner agreed in principle while the ADR remains Proposed. |
| Architecture-derived | A name or neighbour this file adds that the Product does not use. |

**ISO 42010** is the shape around both: stakeholders, viewpoints, views, and correspondences. The Product still decides what the domain words mean.

## 2. Stakeholders and concerns

| Stakeholder | Concern this view must answer |
|---|---|
| Investor | One workspace, advice that does not act for them, work that stays private |
| Product | The Phase 1 path is visible in the architecture, not only in the Product |
| Architecture | Domains stay separated, and proposals are not mistaken for decisions |
| Frontend | The shell and the canvas direction are acknowledged, not redesigned |
| Agent and backend | The AI Companion stays one agent that advises. The Backend owns Core writes. A later multi-agent aim is recorded, not built |
| Data | Ingestion strategy is named, and it is not allowed to redefine Position or Thesis |

Concerns: where the system stops, which container owns which responsibility, what Phase 1 adds, and which existing documents stay authoritative.

## 3. Viewpoint catalog

| Viewpoint | What this file gives | Model |
|---|---|---|
| Context and boundary | Section 4.1 | C4 Level 1 and a neighbour table |
| Logical | Section 4.2 | C4 Level 2 containers, logical blocks, and 5-layer dependency model |
| Information | Section 4.3 | Identities and the reconciled logical medallion layers |
| Process | Section 4.4 | System level. Phase 1 target, then today's chat turn |
| Solution strategy and patterns | Section 4.5 | Goal-to-strategy matrix, system pattern catalog, strategic tradeoffs, and strangler/extraction roadmap |
| Cross-cutting and security | Sections 4.7, 4.9 | Rules that cross blocks, trust boundaries, and BFF identity propagation |
| Risks | Section 4.8 | Named risks. No fix steps |
| Correspondence to the product | Section 5.1 | One row per bounded context |
| Development, deployment, operations | Named, not drawn | Domain docs and the deployment document |

## 4. Architecture views

### 4.1 Context and boundary

**Target, Phase 1.** The investor uses one system. The system reasons with AI Model Providers, reads market data and news with provenance, and shows charts from TradingView as pictures only. It does not execute trades. Names follow [Product §3.1](../system/PRODUCT_SPECIFICATION.md#31-system-context), except TradingView, Auth0 and External AI Agents, which are architecture-derived. The diagram shows Phase 1 neighbours only; future neighbours are in the table.

```mermaid
C4Context
    title System context for DP Stock, Phase 1 target
    Person(investor, "Investor", "Techno-Fundamental Investor")
    System(dpstock, "DP Stock", "One investment workspace. Advises. Does not trade.")
    System_Ext(models, "AI Model Providers", "Reasoning and drafts")
    System_Ext(market, "Market Data Providers", "Prices, fundamentals, corporate actions. Vietnam-first")
    System_Ext(news, "News & Filings Sources", "News, disclosures, announcements")
    System_Ext(tv, "TradingView", "Chart pictures. Not a source of facts")

    Rel(investor, dpstock, "Works through Insights, Thesis, gate, Portfolio")
    Rel(dpstock, models, "Sends context, receives reasoning")
    Rel(dpstock, market, "Reads market data with provenance")
    Rel(dpstock, news, "Reads news and filings with provenance")
    Rel(dpstock, tv, "Requests chart pictures")
```

*Figure 1 — C4 Level 1 system context (Phase 1 target): external actors and Phase 1 neighbouring systems interacting with DP Stock across advisory AI, Vietnam-first market/news provenance, and chart visualization boundaries.*

| Neighbour | Direction | What crosses the boundary | Authority | Phase | Today |
|---|---|---|---|---|---|
| Investor | In and out | Work on Insights (including symbol attachment and user-provided supporting information: manual entry, machine-readable files, or validated web-link references + structured metadata), Working Thesis, the gate, Positions; chat with the AI Companion | The user owns all investment meaning ([Product §4.7](../system/PRODUCT_SPECIFICATION.md#47-core-invariants) #2) | Phase 1 | Chat only |
| AI Model Providers | Out and in | Context out; reasoning and drafts in | Advisory. Never a source of market facts | Phase 1 | Present |
| Market Data Providers | In | Prices, history, fundamentals (Vietnam-first pre-defined approved list automatically; out-of-list sources only after explicit user approval per [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)) | Evidence. Attributed, provenance-stamped, confidence-checked | Phase 1 | Partial. Today's live read is direct Agent tool fetch (Yahoo Finance / Alpha Vantage — current-state legacy; future work routes through the Backend/Data ingestion & read boundary) |
| News & Filings Sources | In | Articles, disclosures | Evidence with provenance | Phase 1 | Absent. Schema only |
| TradingView | In | Chart payloads | Visualization provenance only, never financial truth | Phase 1 | Present in chat; the UI shows no chart |
| Broker / Portfolio Sources | In | Positions, fills | External record of holdings | Future | Absent |
| Mentor / Reviewer | In and out | Shared Cases and comments | Read and comment | Future | Absent |
| External AI Agents | In and out | Read requests for the user's own work; proposed changes in | Untrusted caller acting in the user's own sign-in, through a Backend-owned tool interface (for example MCP). Read-only first; any write is a proposal the user confirms through the gate. Output is AI-assisted, never evidence | Future, after the identity decision record | Absent |

**Out of the Phase 1 target:** brokerage execution, long-term memory, and everything [Product §3.4](../system/PRODUCT_SPECIFICATION.md#34-phase-boundaries) places after Phase 1.

### 4.2 Logical view

**Target, Phase 1.** Four containers inside one system: Frontend, Backend, MongoDB, and Redis. The Backend is one deployable. The Agent runs in-process inside it, and the Investment Core modules are Backend components, not containers of their own; the table below lists those components.

```mermaid
C4Container
    title Containers for DP Stock, Phase 1 target
    Person(investor, "Investor", "Uses one shell")

    System_Boundary(system, "DP Stock") {
        Container(fe, "Frontend", "React, TypeScript", "One shell, four zones, adaptive workspace")
        Container(be, "Backend", "Python, Flask", "API, identity, Decision gate, Core modules, Agent in-process")
        ContainerDb(mongo, "MongoDB", "Document store", "System of record")
        ContainerDb(redis, "Redis", "Cache", "Live-read cache. Never the source of truth")
    }

    System_Ext(models, "AI Model Providers", "Outside the system")
    System_Ext(market, "Market Data Providers", "Outside the system")
    System_Ext(news, "News & Filings Sources", "Outside the system")
    System_Ext(tv, "TradingView", "Outside the system")

    Rel(investor, fe, "Uses", "Workspace & evidence submission")
    Rel(fe, be, "Calls", "HTTPS (JSON / multipart) and SSE")
    Rel(be, mongo, "Reads and writes", "Repository")
    Rel(be, redis, "Caches live reads")
    Rel(be, models, "Requests reasoning")
    Rel(be, market, "Ingests & reads", "Governed ELT pipeline / tool read")
    Rel(be, news, "Reads", "Ingest with provenance")
    Rel(be, tv, "Requests", "Chart payload")
```

*Figure 2 — C4 Level 2 container view (Phase 1 target): Frontend, Backend (hosting Core modules and the in-process Agent), MongoDB system of record, Redis live-read cache, and governed external integrations including ELT ingestion.*

| Container | Owns | Must not | Today |
|---|---|---|---|
| Frontend | One shell with zones Z1 to Z4 ([IA §2](../system/CONCEPTUAL_IA_MAP.md#2-workspace-zones)). Shows the active Core object, the gate surface, and the AI Companion stream. | Decide the gate outcome. Call the Agent, Data, or any external system directly. | A single chat page with a model picker. No zones, no workspace, no chart. |
| Backend: application services | API, identity, calling the Decision gate, and coordinating every write to a Core object. The Core modules own the gate's invariants and writes. | Hold reasoning policy or storage layout. | API and services exist. No identity, no gate. |
| Backend: Investment Core modules | Insights, Working Thesis with Bull and Bear, Decision record, Position and Portfolio, Case link. Their invariants. | Be written by the Agent. Reuse today's records under Product names (§4.3). | Absent. |
| Backend: Agent, in-process | The AI Companion across the Investment Core: collects data, analyses and drafts reports (Phase 1 target), later generates UI (§4.2.2). Tools, short-term session memory. | Write a Core object directly. Decide the gate. | Present. Built inside the API process. Tools are read-only. Session memory is unused from the UI, which sends no `conversation_id`. Provider fallback exists only on the legacy, non-ReAct path. |
| MongoDB | System of record for Core objects, Decision records, session memory, and today's records; in M-002 also bronze raw source storage for accepted user upload files and conformed silver evidence and provider records (§4.3, [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)). | Hold Phase 1 identities under today's record names. | Standalone `mongo:5.0` in compose, past end-of-life since 31 Oct 2024 (ADR-SYS-002); Helm does not deploy it. No Core object stored. |
| Redis | Cache for live reads. | Act as a source of truth or as session memory. | Cache only. |

**Interfaces, target.**

| From | To | Interface | What crosses it |
|---|---|---|---|
| Investor | Frontend | Browser workspace (HTTP / SSE) | One shell; symbol attachment and user-submitted evidence (manual entry, machine-readable files, or validated link + structured metadata) |
| Frontend | Backend | HTTPS (JSON / multipart) and SSE (`text/event-stream`) | REST API calls, user evidence submissions, and the companion stream. Socket.IO WebSocket is current-state legacy being retired ([Frontend ADR-002](../domains/frontend/DECISIONS/ADR-FRONTEND-002-MODERNIZE-FRONTEND-FOUNDATION.md)) |
| Application services | Ingestion pipeline | In-process / Backend-Data boundary | User-submitted evidence and approved Vietnam-first provider payloads validated and persisted with provenance: an accepted upload file lands in bronze raw source storage and silver evidence is extracted from it, EODHD data conforms directly to provider silver, and a non-accepted submission is discarded leaving only short-term lightweight outcome metadata (no remote web-page scraping in Phase 1; [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)) |
| Application services | Agent | In-process advice request | One turn. Never a Core write |
| Agent | Core modules | Governed tools | Reads; its outputs reach Core only through application services |
| Backend | MongoDB | TCP / Repository | System-of-record persistence; only application services and the governed ingestion pipeline write Core/evidence records |
| Backend | Redis | TCP / Cache | Live-read caching |
| Agent | AI Model Providers | HTTPS API calls (OpenAI, xAI Grok via model factory) | Completion, reasoning, advice only |
| Ingestion pipeline | Market Data Providers, News & Filings | HTTPS ingest | Vietnam-first pre-defined approved providers (automatic) or user-approved out-of-list sources, stored with source, timestamp and ingress confidence |
| Agent | Market Data Providers, TradingView | HTTPS tool read | Direct financial-API tool calls (Yahoo Finance, Alpha Vantage) are **current-state legacy** (future alignment routes Agent market/evidence access through the governed Backend/Data pipeline and read boundary); TradingView chart payloads remain visualization only |

**Dependency rules, target.** Enforcement tests are follow-ups of [ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md).

1. The Core modules never depend on the Agent.
2. The Agent reaches Core only through governed tools and writes only through admitted paths. The write rule lives in §4.2.2.
3. Only the Decision gate creates a Position. Sandbox work and Revise never write holding records.
4. The Frontend talks only to the Backend.
5. The Agent holds no Core state and never uses repositories or the database (write rule: §4.2.2). Running it as its own service later is then a redeployment, not a redesign.

**Moving the Agent out.** It stays in-process until one of these appears: scheduled or background agent runs, agent load slowing the API, a separate team owning the Agent, or a choice of a managed agent runtime; the move then gets its own decision record ([ADR-SYS-003](./DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md)). Today compose and Helm both run an `agent` container that is only a placeholder health check on port 7000.

**Phase 1 identities.** Working Thesis, in the Research Sandbox; Multi-stance is Bull and Bear on that thesis, not a track. Position, created only by Pass; after Pass the Thesis remains why we hold and attaches to the Position. Decision gate, the transition between them, not a container and not a Thesis state. Case, an optional binder, not created by Pass. Tracks (Track A · Research Sandbox and Track B · Execution Portfolio) are the two workspace lanes separated by the Decision gate; per `(owner, symbol)`, the `investment_stages` lifecycle record stores the authoritative current `stage` and `track` (never overridden by read-time inference from Core object references, URL, or UI state), references rather than replaces Core objects, and never creates a Position outside Decision-gate Pass ([Product §4.5](../system/PRODUCT_SPECIFICATION.md#45-lifecycle-path-contract-across-domains) rule 1, [Product §4.6](../system/PRODUCT_SPECIFICATION.md#46-decision-gate-and-object-ontology-normative) #7; [Backend architecture §6.1](../domains/backend/ARCHITECTURE.md#61-investment-lifecycle-realization)). The chart yielding at the gate is a presentation rule of the Research Sandbox, not a stored layout.

*Reading note.* Platform (workspace, Agent, data, infrastructure) and Investment Core (Insights, Thesis, Decision, Portfolio) are business groupings from the [Product](../system/PRODUCT_SPECIFICATION.md), not architectural layers. Today the Platform is mostly built and the Core is almost empty, so Phase 1 is mainly about placing the Core.

#### 4.2.1 Logical building blocks

| Building block | Responsibility | Status |
|---|---|---|
| Workspace shell | Presents zones Z1 to Z4, the active Core object, the gate surface and the AI Companion stream. | Target. Today a single chat page. |
| API edge and identity | Accepts requests, authenticates the caller and applies permission and owner checks (§4.9). | Target. Today no identity. |
| Orchestration services | Turn a request into governed work: conversation lifecycle, session context, calls to the Agent and to Core, including the user's gate action. | Present for chat. |
| Investment Core modules | Insights, Working Thesis with Bull and Bear, Decision record, Position and Portfolio, Case link, and their invariants. Includes the Decision gate, the only transition from Research Sandbox to Execution Portfolio: it writes the Decision record and, on Pass, the Position. | Target. Absent today. Gate in [ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md). |
| AI Companion (Agent) | The AI-powered assistant across the Investment Core: collects and reads data, analyses, drafts reports, and later generates UI. Every result reaches Core only through the application services. | Read-only analysis today; collect and report are Phase 1 target (below). |
| Governed tool boundary | Exposes capabilities to the Agent, admits each call, and keeps provider choice, licensing, freshness and normalization below the tools. | Present, read-only. |
| Ingestion pipeline | Validates machine-readable ingress, lands accepted user upload files raw in bronze storage, extracts silver evidence from bronze, conforms EODHD provider data directly to provider silver, and curates, with provenance; non-accepted user submissions are discarded with only short-term lightweight outcome metadata retained ([ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)). | Phase 1 target. Absent today. |
| System of record and cache | Durable records, and a cache for live reads that is never the source of truth. | Present. |

The blocks are split so that presentation, authority over Core, reasoning, data acquisition and storage can change on their own. The Agent can do a lot, but it decides nothing that the user or the Backend owns.

#### 4.2.2 Responsibility and dependency boundaries

| Concern | Owner block | Boundary |
|---|---|---|
| Who the caller is and what they may touch | API edge and identity | Applied once per request. No other block repeats or widens it. |
| Core rules and every Core write | Orchestration services and Core modules | A write happens only on a user action or through an admitted Agent output path below. |
| Decision and Position | Investment Core modules, at the Decision gate | Written only at the gate, after the user confirms. Never by the Agent. |
| User & provider evidence ingress | Orchestration services and Ingestion pipeline | Validates manual entries, machine-readable files (validation before acceptance and extraction), validated web-link references + structured metadata (no remote scraping), and approved/user-approved provider fetches; an accepted upload file lands in bronze raw source storage and silver evidence is extracted from it, EODHD data conforms directly to provider silver, and only accepted evidence persists or is exposed as evidence — a non-accepted submission is discarded with outcome and reason codes and only short-term lightweight outcome metadata retained ([ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)). Phase 1 target (M-002). |
| Agent data collection | Agent, through the ingestion pipeline | Collected data enters with provenance and stays data, never instructions. Direct Agent external-API fetches today are legacy; future work routes collection and reads through the governed Backend/Data pipeline. |
| Analysis and reports | Agent | Saved through the application services, tagged AI-assisted, never evidence on their own. Phase 1 target; today analysis is returned in chat only. |
| Generated UI | Agent proposes, Frontend renders | Renders only inside existing zones (Z4, or a draft in Z3) and is checked before it is shown. A Z3 draft becomes a Core object only through a user action. Future; outside Phase 1 ([IA §1.2](../system/CONCEPTUAL_IA_MAP.md)). |
| Provider choice and source approval | Governed tool boundary, ingestion pipeline | Pre-defined approved provider list runs automatically; out-of-list sources require explicit user approval ([ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)). Never chosen freely by the model. |

```mermaid
---
title: "Logical Building Blocks — Control, Ingress, and Admitted Write Paths (Phase 1 Target + Future Agent Collection)"
---
flowchart TB
  FE[Workspace shell] -->|request / user evidence| EDGE[API edge and identity]
  EDGE --> ORC[Orchestration services]
  ORC -->|assist request| AG[AI Companion]
  ORC -->|user action, Core rules| CORE[Investment Core modules, incl. Decision gate]
  ORC -->|user & approved-provider ingress| ING[Ingestion pipeline]
  AG -->|reasoning & drafts via model factory| LLM["AI Model Providers (advisory only)"]
  AG -->|governed tools| TB[Governed tool boundary]
  AG -.->|proposed outputs: reports, drafts| ORC
  TB -.->|read| CORE
  TB -->|collect: future target| ING
  CORE --> SOR[(System of record)]
  ING --> SOR
  TB --> C[(Cache)]
```

*Figure 3 — Logical responsibility and write-admission boundaries (mixed Phase 1 target and future target): user and approved-provider ingress enters the Ingestion pipeline through Orchestration services (M-002 Phase 1 target), the AI Companion invokes AI Model Providers for advisory reasoning/drafting (never market facts) and reads domain state via the governed tool boundary, Core writes pass only through Orchestration/Core rules, and Agent-driven collection via the governed tool boundary is marked as a future target.*

**Agent write rule (the one home).** The Agent writes nothing directly. Its only write paths are collect (through the ingestion pipeline), save report and propose draft (through the application services). Each has its own admission rule, recorded with [ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md) and needed in Phase 1. Decision and Position are written only at the gate after the user confirms. §4.2 and §4.9 link here. **Today** the Agent has four read-only tools (symbol price, Vietnam market data, reporting, TradingView link) and three response formats, and it writes nothing.

#### 4.2.3 Layered boundaries

| Layer | Blocks | Boundary |
|---|---|---|
| Presentation | Workspace shell | Presents only. Talks only to the API edge. |
| Application | API edge and identity, orchestration services, AI Companion | Coordinates work and enforces access. The Agent is an Application component; it holds no Core state. |
| Business rules | Investment Core modules, including the Decision gate | Core objects, invariants and the gate. Depends on no other layer except Persistence through repositories. |
| Integration | Governed tool boundary, ingestion pipeline, provider adapters | Reaches outside sources and AI Model Providers. Reached by the Agent only through governed tools. The tool boundary reads Core through an application port, never repositories. |
| Persistence | System of record, cache | Stores. Reached only through repositories and the cache interface. |

```mermaid
---
title: "Logical Layering — Downward Dependency Direction (Phase 1 Target)"
---
flowchart TD
  P[Presentation] --> A[Application]
  A --> D[Business rules]
  A --> I[Integration]
  I -.->|read port| D
  D --> S[Persistence]
  I --> S
```

*Figure 4 — Five-layer dependency model (Phase 1 target): Presentation, Application, Business rules, Integration, and Persistence, enforcing downward-only dependencies and read-port isolation between Integration and Business rules.*

Dependencies point down only. Dependency rules 1 to 5 above are this picture applied to the Agent and Core.

### 4.3 Information view

**Target, Phase 1.** The Phase 1 identities (Insight with its evidence, Working Thesis, Decision record, Position, Case link, and the `investment_stages` lifecycle record) are new records beside today's. Evidence and provenance are stored with what they support. Which records are kept and which are new is decided in the [data technical design](../domains/data/TECHNICAL_DESIGN.md), not here.

**Today.** The data domain holds the live platform's records, including holding, idea, report, note, watchlist, and session records. Those stay what they are and are not reused under Product names. Provenance exists only at runtime.

**Adopted** by [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md), from the [data-pipeline proposal](../research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md). Two paths:

1. **Batch path.** ELT: land raw inputs first, conform them, then curate marts, called bronze, silver, and gold on one data store — reconciled for M-002 by [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md): for user uploads, machine-readable validation runs before acceptance, only an accepted file lands in bronze raw storage with silver evidence extracted from it, non-accepted payloads are discarded, and EODHD provider feeds conform directly to provider silver. ELT is the proposal's fill method, not a requirement of the medallion pattern.
2. **Live path.** External market queries skip the batch landing. Services and agent tools read them through a cache so a conversation does not wait on a pipeline.

The proposal's gold layer names session analyses, idea records, and vector memory as marts. This architecture does not accept that naming: those records are not a Working Thesis, a Position, or an Insight. Vector memory stays after Phase 1. ADR-SYS-004 adopts the pipeline with this naming excluded.

**Phase 1 ingress rules ([ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md), amended 2026-12-19 and 2026-12-29):**
- **Source admission:** automatic ingestion uses a pre-defined Vietnam-first approved provider list; any source outside that list requires explicit user approval per source or submission.
- **Ingress confidence:** positive confidence at Phase 1 means either (a) a provider payload, structured manual entry, or uploaded file is valid and machine-readable in an accepted format (such as JSON or Excel/spreadsheet formats), or (b) a web-link submission passes URL validation and carries required user-supplied structured metadata (stored as a link reference without remote page scraping). It does not assert financial accuracy.
- **Owner partitioning:** the pre-auth exception is scoped to Insights, its symbol-linked basic accepted evidence ([SR-9.1.3](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-9-1-3)) and `investment_stages` only, partitioned by a simple unauthenticated user identifier ([SNR-3.2.2](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-2)); those records are claim-migrated to the Auth0 account on first sign-in, after which authenticated `sub` isolation ([SNR-3.2.1](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-1)) governs them under M-000.
- **Accepted uploads, bronze to silver ([ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)):** an uploaded file is validated as machine-readable before acceptance and before extraction; only an accepted file lands as the original artifact in bronze raw source storage (realized in [Data technical design](../domains/data/TECHNICAL_DESIGN.md)), and silver evidence is extracted from that bronze artifact with provenance linking back to it. The bronze file is an owner-scoped source artifact, not evidence, and is not exposed through the evidence read. Accepted manual entries and validated link references conform directly to silver evidence. In M-002, EODHD provider data (symbol directory and EOD bars) conforms directly to provider silver alongside operational sync/quota metadata (no raw provider-payload bronze store in M-002); provider silver keeps its own provenance and is not a user evidence row.
- **Non-accepted user submissions ([ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)):** the payload is discarded — never landed in bronze, never extracted, never persisted or exposed as evidence. The outcome and reason codes are returned and only short-term lightweight outcome metadata is retained; no heavy audit trail is built for this in the short term. That metadata is not evidence and must never be shown, curated, or cited as evidence. Only accepted evidence persists or is exposed as evidence.

### 4.4 Process view

Drawn at system level. [RUNTIME_AND_INTEGRATION_FLOWS.md](./RUNTIME_AND_INTEGRATION_FLOWS.md) owns the container-level sequences, starting with the unified deterministic and AI-assisted generic request lifecycle ([§2](./RUNTIME_AND_INTEGRATION_FLOWS.md#2-request-lifecycle-generic)) and streaming/tool orchestration ([§3](./RUNTIME_AND_INTEGRATION_FLOWS.md#3-chat-and-streaming-interaction-current)–[§4](./RUNTIME_AND_INTEGRATION_FLOWS.md#4-agent-invocation-and-tool-orchestration-current-boundaries-target)).

**Terminology.** The Decision gate has two outcomes, **Pass** and **Fail**. **Revise** is the path the user takes after Fail, not a third outcome.

**Phase 1 target.** The Research Sandbox holds the Working Thesis. The Decision gate is the only way out. Pass creates a Position on the Execution Portfolio, and the Thesis remains why we hold. Fail writes a Decision record and no holding; Revise is the path back to the thesis after Fail. Pass writes its Decision record and creates the Position in one atomic step (goal 1). Only Pass creates a Position. Fail is an outcome, not a button. Case is optional and is not created by Pass. See [Product §4.6](../system/PRODUCT_SPECIFICATION.md#46-decision-gate-and-object-ontology-normative), [J-TFI-1](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#21-j-tfi-1--pass--position-on-portfolio-primary) and [J-TFI-2](../system/USER_JOURNEYS_WITH_WIREFRAMES.md#22-j-tfi-2--fail--revise--working-thesis-no-position).

```mermaid
---
title: "Decision Gate Lifecycle — Research Sandbox to Execution Portfolio (Phase 1 Target)"
---
flowchart LR
    Sandbox["Research Sandbox\nWorking Thesis"]
    Gate["Decision gate"]
    Pass["Pass\nDecision record + Position, atomic"]
    Fail["Fail\nDecision record"]
    Portfolio["Execution Portfolio\nPosition"]

    Sandbox --> Gate
    Gate --> Pass
    Pass --> Portfolio
    Gate --> Fail
    Fail -- "Revise" --> Sandbox
```

*Figure 5 — System-level Decision gate process flow (Phase 1 target): atomic Decision record and Position creation on Pass, versus Decision record persistence without a Position and return via Revise on Fail.*

**Today.** A chat turn. Nothing in that turn creates a Position; market-data tool reads bypass the governed Backend/Data read boundary (retired on governed paths in the target generic pipeline — see [Runtime Flows §2](./RUNTIME_AND_INTEGRATION_FLOWS.md#2-request-lifecycle-generic) and [§4](./RUNTIME_AND_INTEGRATION_FLOWS.md#4-agent-invocation-and-tool-orchestration-current-boundaries-target)).

```mermaid
sequenceDiagram
    title Current-State Chat Turn and Direct Agent Tool Read (Today)
    actor Investor
    participant Frontend
    participant Backend
    participant Agent
    participant Market as Market Data Providers
    participant Models as AI Model Providers

    Investor->>Frontend: Asks in the workspace
    Frontend->>Backend: HTTPS
    Backend->>Agent: Advice request, one turn
    Agent->>Market: Tool read
    Agent->>Models: Completion
    Backend-->>Frontend: Server-sent events
    Note over Investor,Backend: No Position is created
```

*Figure 6 — Current-state runtime chat turn ("Today" at baseline): HTTPS/SSE advice request with legacy direct Agent market-data tool read and LLM completion, creating no Core objects or Positions.*

### 4.5 Solution strategy and system architecture patterns

This section realizes `arc42 §4 Solution Strategy` at the whole-system level: how the Phase 1 quality goals ([§1.2](#12-quality-goals)), constraints, and architectural principles (`AP-1`–`AP-8`, [§1.5](#15-constraints-and-principles)) shape container topology ([§4.2](#42-logical-view)), data layering ([§4.3](#43-information-view)), and trust boundaries ([§4.9](#49-security)). Domain-internal patterns and concrete module realizations stay in the linked domain architecture and technical design documents.

#### 4.5.1 Architectural design strategy

**Phase 1 architectural thesis.** Today's repository operates a working conversational AI Platform (`Frontend` → `Flask Backend` → in-process `ReAct Agent` + `MongoDB` + `Redis`), while the **Investment Core** (`Insights`, `Working Thesis`, `Decision gate`, `Position`, optional `Case`) is absent. Rather than splitting prematurely into distributed microservices or rewriting the baseline, Phase 1 **places deterministic Investment Core modules and governed ELT data ingress inside a single Backend modular monolith**, keeps the **AI Companion in-process behind an advisory, read-only/admitted-output boundary**, presents the Dual-Track workspace through **one modular React SPA over HTTPS + SSE**, unifies raw/conformed/Core persistence as a **logical medallion on one MongoDB system of record** paired with a **Redis live-read bypass**, and **incrementally strangles legacy surfaces** (`yfinance`, Socket.IO, caller-set `X-User-ID`, legacy holding/idea collections) behind milestone-gated transition seams.

**Goal-to-strategy mapping.** Every ranked quality goal and prerequisite in [§1.2](#12-quality-goals) is realized through explicit system strategies and gated on named ADR decisions:

| Goal / Prerequisite (§1.2) | Architectural Strategy | Governing Principles | Primary Seams & Patterns (§4.5.2) | Governance Status & Ratification Gate |
|---|---|---|---|---|
| **Prerequisite** — Verified user identity & owner partitioning | Run OAuth 2.0 / OIDC authorization-code + PKCE in a Backend-for-Frontend (BFF) against Auth0 with server-side token custody and an opaque `HttpOnly` session cookie (`M-000-A`). Unblock early `M-002` Insights intake via a silent server-issued `HttpOnly` visitor cookie + reusable CSRF seam, re-keyed to Auth0 `sub` on first sign-in. | `AP-1`, `AP-5`, `AP-8` | BFF Auth & Token Custody; Pre-Auth Partitioning + Claim Migration (§4.9) | `Accepted in part` ([ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) — role-to-permission mapping must close in `M-000-A`) |
| **Goal 1** — Dual-Track process integrity & gate atomicity | Store authoritative `stage` and `track` on `investment_stages` per `(owner, symbol)` in Backend Core modules. Make the Decision gate the sole transition from Track A to Track B, pairing an idempotency key per submission with atomic `Decision + Position` persistence on Pass (`Decision`-only on Fail). | `AP-1`, `AP-2` | Authoritative Core-Write & Atomic Decision Gatekeeper (§4.2, §4.4) | `Proposed — assumed baseline` ([ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md) — **must be ratified** on replica-set transaction vs idempotent two-step repair + `mongo:5.0` EOL upgrade before `M-006`) |
| **Goal 2** — Per-user isolation | Resolve caller identity once at the Backend HTTP guard middleware, propagate immutable owner context to application services and in-process Agent tools, enforce owner-keyed repository queries on all threads and Core/evidence records, and return non-disclosing not-found outcomes on cross-owner access. | `AP-1`, `AP-5` | Downward 5-Layer Architecture; BFF Auth & Token Custody (§4.2.2, §4.9) | `Accepted in part` ([ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) — `Transition` visitor isolation in `M-002`; authenticated `sub` isolation in `M-000-A`) |
| **Goal 3** — Evidence integrity | Separate LLM reasoning from factual data acquisition. Gate off-list sources on explicit per-submission user approval *before* content parsing; validate machine-readability *before* landing accepted upload files in bronze raw storage and extracting silver evidence with lineage; conform admitted EODHD feeds directly to provider silver; discard non-accepted payloads with lightweight outcome metadata only; classify TradingView payloads strictly as visualization provenance. | `AP-3`, `AP-5` | Logical Medallion + Live Bypass; Approval-Before-Validation & Only-Accepted Persistence; Thin Governed Tool Gateway (§4.2.2, §4.3) | `Accepted, amended` ([ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)); normalized tool gateway `Proposed` ([ADR-AGENT-004](../domains/agent/DECISIONS/ADR-AGENT-004-THIN-TOOL-GATEWAY-AND-NORMALIZED-TOOL-CONTEXT.md)) |
| **Goal 4** — A degraded answer is never a wrong one | Prohibit fabricated prices, invented observation timestamps, invented Vietnam price bands, and silent fallback to unapproved/legacy feeds. Apply risk-matched degradation per flow (governed EOD fails closed past freshness; symbol directory serves stale-labelled local records on refresh/quota failure; malformed structured LLM output degrades to `PARTIAL` raw text) with distinct `unavailable` vs `not-found` outcomes. | `AP-4`, `AP-7` | Asymmetric Honest Degradation; Thin Governed Tool Gateway & Anti-Corruption Adapters (§4.7) | `Target` (`M-002` / Phase 1; [Backend architecture §6.2](../domains/backend/ARCHITECTURE.md#62-governed-data-ingress-quota-discipline-and-asymmetric-degradation), [Constitution Principle V](../../.specify/memory/constitution.md#v-deterministic-tools-and-contracted-interfaces)) |
| **Goal 5** — Offline testability | Isolate every networked or paid external system (market providers, AI Model Providers, Auth0, file parsers, chart engine) behind deterministic adapters and factories (`ModelClientFactory`, provider adapters, frontend MSW/chart adapters) paired with local fixtures and test doubles so CI executes with zero paid external calls. | `AP-6`, `AP-7` | Thin Governed Tool Gateway & Anti-Corruption Adapters; Modular Monolith (§4.2.3) | `Current` (unit mocks & MSW; [Frontend ADR-008](../domains/frontend/DECISIONS/ADR-FRONTEND-008-MSW-AND-STORYBOOK-IN-M000.md) *Accepted*) / `Target` (`M-002+` governed provider adapter doubles) |

#### 4.5.2 System architecture patterns

System-wide architectural patterns are grouped below by structural role. Domain-local design patterns (such as frontend URL-owned workspace state, chart adapters, prompt skill composition, or Python factory/protocol wiring) live in their owning domain architecture and technical design documents.

| Category | Pattern | System Meaning & Boundary Rule | Governance Status & Authority |
|---|---|---|---|
| **Topology & Structure** | **Four-container deployment with in-process Agent (Backend modular monolith)** | Deploy one system as `Frontend`, `Backend` (hosting API, Investment Core modules, ingestion mediation, and the in-process Agent), `MongoDB`, and `Redis`. Enforcing §4.2 dependency rules 1–5 keeps the Agent extractable later without redesign. | `Proposed — assumed baseline` ([ADR-SYS-003](./DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md); Agent already in-process `Current`; [Backend architecture §3–§4](../domains/backend/ARCHITECTURE.md#3-c4-level-2--backend-container-in-system-context)) |
| **Topology & Structure** | **Modular monolith frontend shell** | One deployable React SPA presenting the normative Z1–Z4 Adaptive Workspace ([IA §2.6](../system/CONCEPTUAL_IA_MAP.md#26-layout-lock-normative)). Feature modules compose over `platform/` and `design-system/` with zero micro-frontends, zero sibling-feature imports, and `fetch` confined to `platform/`. | `Accepted` ([Frontend ADR-001](../domains/frontend/DECISIONS/ADR-FRONTEND-001-MODULAR-APPLICATION.md), [Frontend architecture §4.3](../domains/frontend/ARCHITECTURE.md#43-building-blocks-target)) |
| **Topology & Structure** | **Downward 5-layer boundaries & repository mediation** | Enforce strictly downward dependencies (`Presentation → Application → Business rules / Integration → Persistence`, §4.2.3). Presentation talks only to the Backend HTTP edge; Core rules never depend on the Agent; all MongoDB and Redis access flows through repositories. | `Current` (`routes → services → repositories` baseline) / `Target` (5-layer Core + read-port isolation; [Constitution Principle II](../../.specify/memory/constitution.md#ii-layered-boundaries-and-explicit-ownership)) |
| **Trust & Integration** | **Backend-for-Frontend (BFF) OIDC auth & server-side token custody** | The Backend executes OIDC authorization-code + PKCE with Auth0, retains tokens server-side, issues an opaque `HttpOnly` session cookie (+ double-submit CSRF proof on mutations), and checks role permission then `owner = sub` once per request (§4.9). | `Accepted in part` ([ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md); target delivery `M-000-A`, role mapping open) |
| **Trust & Integration** | **Authoritative Core-write & atomic Decision gatekeeper** | Command-authority boundary: UI and Agent never mutate Investment Core directly. The Decision gate is the sole Track A → Track B promotion seam, writing `Decision + Position` atomically on Pass (with idempotency key) and `Decision`-only on Fail (§4.2.2, §4.4). | `Proposed — assumed baseline` ([ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md) — ratification required before `M-006`) |
| **Trust & Integration** | **Single ReAct advisory Companion over HTTPS + SSE** | One enabled AI Companion uses deterministic tools to fetch/compute and LLMs to explain/draft, streaming responses to Z4 over HTTPS + Server-Sent Events (`text/event-stream`) while retiring Socket.IO from product paths. | `Current` (ReAct assistant; [Agent architecture](../domains/agent/ARCHITECTURE_DESIGN.md)) / `Accepted` (HTTPS+SSE transport; [Frontend ADR-002](../domains/frontend/DECISIONS/ADR-FRONTEND-002-MODERNIZE-FRONTEND-FOUNDATION.md) amended) |
| **Trust & Integration** | **Thin governed tool gateway & anti-corruption adapters** | Agent tools expose stable capability descriptors while hiding external vendors; the tool boundary admits/traces calls and reads Core state through application ports (never repositories), while external market, LLM, IdP, file-parser, and chart boundaries sit behind deterministic adapters and provider quota ledgers. | `Current` (read-only registry tools) / `Target` (`M-002+` service-mediated tool reads & quota-governed adapters; [ADR-AGENT-004](../domains/agent/DECISIONS/ADR-AGENT-004-THIN-TOOL-GATEWAY-AND-NORMALIZED-TOOL-CONTEXT.md) *Proposed*, [Frontend ADR-004](../domains/frontend/DECISIONS/ADR-FRONTEND-004-CHART-ENGINE-ADAPTER.md) *Accepted*) |
| **Data & Consistency** | **Logical medallion on one store with live cache bypass** | Logical `bronze` (accepted raw upload artifacts retained for lineage, never displayed as evidence), `silver` (conformed provider directory/EOD, extracted/structured user evidence, `investment_stages`), and `gold` (curated analytical marts in `M-014+`, excluding session/idea/vector records) on one MongoDB store, paired with a Redis live-read cache that is never source of truth (§4.3). | `Accepted, amended` ([ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md); [Data architecture §4](../domains/data/ARCHITECTURE_DESIGN.md#4-medallion-architecture-target-and-m-002-slice)) |
| **Data & Consistency** | **Approval-before-validation & only-accepted persistence** | Off-list sources pause for explicit per-submission user approval *before* content validation; machine-readable checks run *before* bronze landing; non-accepted submissions are discarded immediately, retaining only short-term lightweight outcome metadata (never exposed as evidence). | `Accepted, amended` ([ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md); target delivery `M-002`) |
| **Resilience & Evolution** | **Asymmetric honest degradation (fail-closed vs stale-labelled)** | Match fault semantics to domain risk: governed EOD prices fail closed past freshness; symbol directory reads may serve stale-labelled local data on refresh/quota failure; malformed structured LLM output degrades to `PARTIAL` text; zero silent fallback to legacy feeds and distinct `unavailable` vs `not-found` states. | `Target` (`M-002` / Phase 1; `Current` partial on Vietnam tool & structured output; [Backend architecture §6.2](../domains/backend/ARCHITECTURE.md#62-governed-data-ingress-quota-discipline-and-asymmetric-degradation)) |
| **Resilience & Evolution** | **Scoped pre-auth partitioning with first-login claim migration** | Silent server-issued `HttpOnly` visitor cookie + double-submit CSRF seam partitions `M-002` Insights intake (`investment_stages`, accepted evidence, lightweight outcome metadata) without login friction, then re-keys those records to Auth0 `sub` on first sign-in (`M-000-A`). | `Accepted in part — Transition` ([ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) amendment; `M-002` → `M-000-A`) |
| **Resilience & Evolution** | **Strangler isolation of retiring legacy surfaces** | Build Phase 1 capabilities on governed collections, HTTPS+SSE, cookie/BFF identity, and admitted provider adapters while quarantining retiring legacy `yfinance` direct tool fetches, Socket.IO handlers, caller-set `X-User-ID` endpoints, and pre-existing `holding`/`idea` records until cutover gates close. | `Transition` (active across `M-000`–`M-007`; `AP-8`) |

**Future architectural patterns (outside Phase 1, reserved as seams only):**
- **Multi-agent orchestration and long-term personalization memory (`LTM`)** — specialized agents and cross-session user preference memory, keeping factual market truth strictly excluded from memory ([Constitution Memory Boundaries](../../.specify/memory/constitution.md#memory-and-ai-runtime-boundaries); Phase 2+ `M-013`/`M-023`).
- **Allow-listed generated-UI component registry** — Agent-proposed UI rendered strictly inside Z4 or draft Z3 and promoted to Core only via explicit user action ([Frontend ADR-006](../domains/frontend/DECISIONS/ADR-FRONTEND-006-GENERATED-UI-COMPONENT-REGISTRY.md), *Proposed, Future*).
- **External AI Agent resource-server gateway (MCP / OAuth 2.1)** — delegated, audience-bound external agent access in the investor's context, read-only first with writes restricted to user-confirmed gate proposals ([ADR-SYS-005](./DECISIONS/ADR-SYS-005-EXTERNAL-AI-AGENT-ACCESS.md), *Proposed, Future*).

#### 4.5.3 Strategic tradeoffs, incremental evolution, and extraction triggers

**Phase 1 strategic tradeoffs.** The target architecture optimizes deliberately for solo/lean-team delivery velocity, invariant safety, and operational simplicity during Phase 1, accepting bounded tradeoffs with explicit revisit gates:

| Strategic Choice | What Phase 1 Gains | What Is Deliberately Traded Off | Guardrail & Revisit Gate |
|---|---|---|---|
| **In-process Agent inside Backend modular monolith** ([ADR-SYS-003](./DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md) *Proposed*) | Zero inter-service network hop, unified request/identity correlation, single Backend deployment unit | Long or CPU/IO-heavy Agent runs share API worker capacity; no independent Agent horizontal scaling yet | Agent holds no Core state and zero repository imports (§4.2 rule 5); extract when Agent trigger below fires (`R5`) |
| **Logical medallion + raw bronze uploads on one MongoDB store** ([ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) *Accepted*) | One operational store for Core objects, checkpoints, accepted upload files, and silver records; zero multi-store sync plumbing | MongoDB binary file storage and document queries are not suited for large-scale lakehouse or bulk document corpora | Strict repository boundaries and upload size caps in `M-002`; extract bronze to external object storage when volume trigger fires |
| **Synchronous one-shot governed ingestion** ([ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) *Accepted*) | Immediate deterministic outcomes (`accepted`, `awaiting approval`, `needs attention`, `rejected`); zero workflow orchestrators (`Airflow`/`Dagster`), worker queues, or dead-letter queues | Cannot execute multi-minute batch backfills, OCR/PDF pipelines, or scheduled market-wide crawling inline | Bounded machine-readable formats, daily quota ledger, and zero remote web scraping in Phase 1; async pipelines require a new pitch and ADR update |
| **BFF server-side token custody + `HttpOnly` cookie** ([ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) *Accepted in part*) | OAuth tokens never enter browser JavaScript or storage (mitigating XSS token theft); centralized session revocation | Requires server-side session state and mandatory CSRF verification on all state-changing cookie requests | Reusable double-submit CSRF guard lands in `M-002` and carries forward unchanged into `M-000-A` |
| **Scoped pre-auth visitor cookie (`M-002`) ahead of Auth0 (`M-000-A`)** ([ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) *Accepted in part*) | Unblocks Vietnam symbol directory and sourced evidence intake (`M-002`) without login friction or throwaway `X-User-ID` frontend headers | Visitor cookie provides browser-session partitioning (`SNR-3.2.2`), not cross-device authenticated isolation (`SNR-3.2.1`) | Strictly scoped to Insights intake (`investment_stages`, accepted evidence, outcome metadata); claim-migrated to Auth0 `sub` in `M-000-A` before matured Core writes |
| **Deferring replica-set transaction setup until the Decision gate** ([ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md) *Proposed*) | Preserves lightweight single-node MongoDB setup during early workspace (`M-001`) and Data Hub (`M-002`) slices | Multi-document ACID transactions are unavailable on today's standalone `mongo:5.0` (past end-of-life) | **Hard blocker before `M-006`:** ratify `ADR-SYS-002` (replica-set transaction vs idempotent two-step repair) and upgrade MongoDB (`R2`) |
| **Personal single-investor provider posture first** ([ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) *Accepted*) | Validates Vietnam symbol directory and EOD provenance on EODHD Free terms while isolating personal-use-only `yfinance` | Does not grant multi-user commercial market-data redistribution rights | Outbound provider quota ledger + fail-closed EOD degradation in `M-002`; commercial multi-user launch gated on licensing review (`R4`) |

**Incremental strangler path and trigger-gated extraction seams.** The diagram below (`transition-state`: baseline → Phase 1 milestone stages solid; post-Phase 1 trigger-gated extractions dashed) summarizes how the system evolves from today's chat-centric baseline to the complete Phase 1 Dual-Track loop without big-bang rewrites, while keeping post-Phase 1 extractions gated on measurable triggers:

```mermaid
---
title: "Incremental Strangler Evolution and Trigger-Gated Extraction Seams (Transition to Phase 1 Target + Future Triggers)"
---
flowchart LR
  S0["Today Baseline (@ 59e26e0)\nChat SPA, Flask + in-process Agent,\nlegacy yfinance / Socket.IO / X-User-ID,\nstandalone MongoDB + Redis"]
  S1["Foundation & Data Hub (M-000-B, M-001, M-002)\nZ1-Z4 SPA (HTTPS+SSE), pre-auth cookie + CSRF,\nEODHD silver + accepted-file bronze to silver,\ninvestment_stages (Track A Insights)"]
  S2["Authenticated Isolation (M-000-A)\nAuth0 BFF OIDC + PKCE,\nfirst-login claim migration to sub,\nretire governed X-User-ID (ADR-SYS-001)"]
  S3["Phase 1 Core Loop (M-003-M-008)\nCurated Insights, Bull/Bear Thesis,\natomic Decision gate (ADR-SYS-002 ratified),\nTrack B Position + legacy surface retirement"]
  EX["Trigger-Gated Extractions (Post-Phase 1)\n- Standalone Agent service (ADR-SYS-003)\n- Object-store bronze & async ELT\n- Multi-agent + LTM & GenUI (ADR-FRONTEND-006)\n- External AI Agents MCP (ADR-SYS-005)"]

  S0 -->|"Strangler seams\n(AP-8)"| S1
  S1 -->|"Claim migration"| S2
  S2 -->|"Gate & Core\nratification"| S3
  S3 -.->|"Only when explicit\ntriggers fire (AP-6)"| EX
```

*Figure 7 — Incremental strangler evolution and trigger-gated extraction roadmap (`transition-state` across Phase 1 milestones, dashed `future` extraction boundary): progression from today's chat-only baseline through M-001/M-002 governed intake, M-000-A Auth0 BFF claim migration, and M-003–M-008 Core & Decision-gate completion, with subsystem distribution deferred until explicit operational triggers fire.*

| Architectural Seam | Phase 1 Target Posture | Extraction or Cutover Trigger | Required Governance Gate |
|---|---|---|---|
| **In-process Agent → Standalone Agent Service** | Runs in-process inside the Backend container with zero Core state and zero direct DB access (§4.2 rule 5). | Scheduled/background agent runs, Agent CPU/latency contention degrading API SLAs, separate Agent team ownership, or move to a managed agent runtime. | Ratify or supersede [ADR-SYS-003](./DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md) and repurpose or remove the placeholder port-7000 `agent` container. |
| **MongoDB Bronze → External Object Storage & Async ELT** | Accepted user upload files land synchronously in MongoDB bronze raw storage; EODHD conforms directly to provider silver. | Large unstructured PDF/disclosure corpora, raw provider payload archival at scale, or MongoDB storage/backup pressure, or multi-minute scheduled refresh jobs. | Amend [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md), update Data architecture/technical design, and shape a dedicated async-ingestion pitch. |
| **Standalone `mongo:5.0` → Supported Transactional Gate Persistence** | Local compose runs standalone `mongo:5.0` (no multi-document transactions). | Entering `M-006` Decision-gate implementation (atomic `Decision + Position` write requirement, Goal 1 / `R2`). | Ratify [ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md) (replica-set transaction vs idempotent two-step repair) and upgrade MongoDB to a supported release across compose and Helm. |
| **Pre-Auth Visitor Cookie → Authenticated Auth0 `sub` Ownership** | Silent `HttpOnly` visitor cookie partitions `M-002` Insights-stage records (`SNR-3.2.2`). | `M-000-A` sign-in launch and any post-Insights Core mutation (`M-003`/`M-005+`) or multi-user deployment (`SNR-3.2.1` / `R1`). | Close role-to-permission mapping in [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) and verify idempotent first-login claim migration. |
| **Quarantined Legacy Surfaces → Full Retirement** | Legacy `yfinance` tool fetches, Socket.IO handlers, caller-set `X-User-ID` headers, and legacy `holding`/`idea` collections remain isolated from governed paths. | Governed replacements are verified in delivery and zero active product routes or contract tests depend on the legacy surface. | Dedicated deprecation slice updating [docs/openapi.yaml](../openapi.yaml), backend routes/sockets, and traceability artifacts in one change set. |
| **Single Companion → Multi-Agent, LTM, GenUI, External MCP** | Single ReAct Companion, conversation-scoped STM only, static zone components, no external agent ingress. | Phase 1 Core loop (`Insights → Working Thesis → Decision gate → Position`) verified in production use and corresponding Phase 2+ milestone (`M-013+`) bet. | Ratify [ADR-SYS-005](./DECISIONS/ADR-SYS-005-EXTERNAL-AI-AGENT-ACCESS.md), [Frontend ADR-006](../domains/frontend/DECISIONS/ADR-FRONTEND-006-GENERATED-UI-COMPONENT-REGISTRY.md), and future privacy/retention `ADR-SYS-006` (`R11`). |

### 4.6 Domain stacks

One line each. The link is where the stack is actually described. This table does not choose new products.

| Domain | Stack, briefly | Where the description lives |
|---|---|---|
| Frontend | One React and TypeScript SPA shell on Vite and Vitest (Router, Z1–Z4 panels, Zustand + TanStack Query, Tailwind + Radix; companion stream over HTTPS + SSE per **Accepted** ADR-002 amended). | [Frontend architecture](../domains/frontend/ARCHITECTURE.md). [ADR-001](../domains/frontend/DECISIONS/ADR-FRONTEND-001-MODULAR-APPLICATION.md) (Accepted). [ADR-002](../domains/frontend/DECISIONS/ADR-FRONTEND-002-MODERNIZE-FRONTEND-FOUNDATION.md) (Accepted, amended). |
| Backend | Python services on Flask. They own the API, service orchestration, and server-sent event delivery. Socket.IO is named in that design and is not the companion's path. | [Backend architecture](../domains/backend/ARCHITECTURE.md). [Backend technical design](../domains/backend/TECHNICAL_DESIGN.md). |
| Agent | One ReAct assistant, the AI Companion, with session memory and a tool gateway, running in the Backend process. | [Agent architecture description](../domains/agent/ARCHITECTURE_DESIGN.md). |
| Data | MongoDB for records (including bronze raw storage for accepted user upload files) and Redis for cache, as named by the data technical design. A logical medallion on that same store is adopted by ADR-SYS-004. | [Data architecture](../domains/data/ARCHITECTURE_DESIGN.md). [Data technical design](../domains/data/TECHNICAL_DESIGN.md). |

### 4.7 Cross-cutting concepts

Each line is a rule that crosses blocks, not a design.

| Concept | Rule | Where the detail lives |
|---|---|---|
| Advice boundary | The system advises. It does not trade. Accepted AI content is tagged AI-assisted. | [Product §3.5](../system/PRODUCT_SPECIFICATION.md#35-integration--trust-boundaries) |
| Model authority | AI Model Providers are never a source of market facts. Facts come only through governed tools. | [Agent architecture description](../domains/agent/ARCHITECTURE_DESIGN.md) |
| Evidence | Evidence carries source, time, and confidence. Market pictures are provenance of the picture, not thesis evidence. Only accepted evidence persists or is exposed as evidence: silver evidence is extracted from accepted upload files retained in bronze raw storage (the bronze file itself is a source artifact, not evidence), and the short-term lightweight outcome metadata of a non-accepted submission is not evidence ([ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)). | [Product §4.7](../system/PRODUCT_SPECIFICATION.md#47-core-invariants) #3; agent architecture description |
| Identity and isolation | Every Core object and all memory belong to one identified user. The Backend enforces it. Sole exception: the scoped pre-auth Insights/evidence/`investment_stages` partition, claim-migrated to Auth0 on sign-in (SNR-3.2.2). | [Product §3.5](../system/PRODUCT_SPECIFICATION.md#35-integration--trust-boundaries); [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) (accepted in part) |
| Cache | Redis accelerates. It is never the source of truth. | [Data technical design](../domains/data/TECHNICAL_DESIGN.md) |
| Companion stream | The companion path is server-sent events. | [Backend technical design](../domains/backend/TECHNICAL_DESIGN.md) |
| Memory | Session memory does not store financial facts. Long-term memory is after Phase 1. | [Agent ADR-001](../domains/agent/DECISIONS/ADR-AGENT-001-LAYERED-LLM-ARCHITECTURE.md) |
| Naming | If a proposal name and a Product name collide, the [Product glossary](../system/PRODUCT_SPECIFICATION.md#02-glossary-the-only-glossary-other-docs-point-here) wins. | This file |
| Privacy and retention | Open: retention, deletion, export, sharing, and the identity provider as a processor with cross-border transfer. Owner to decide. | Future ADR-SYS-006; R11 |
| State labeling | Views describe the target. "Today" notes describe the code. Proposed is not decided. | This file |

### 4.8 Risks

A light register. Likelihood (L) and impact (I) are initial estimates (H, M, L), owner to confirm.

| ID | Risk | Why it is on this page | L | I | Trigger | Owner | Linked |
|---|---|---|---|---|---|---|---|
| R1 | Security and identity gaps on the live platform. | The [architecture review](../architecture-review.md) rates security as needing work: no auth, hardcoded secrets, no rate limiting. Identity today is a caller-set `X-User-ID` header, `/api/chat` takes no identity, and a thread is reachable by its id alone, so there is no per-user isolation. | H | H | Any multi-user use | Backend | ADR-SYS-001 |
| R2 | Pass leaves a Decision record without a Position, or a duplicate Position. | MongoDB runs standalone, so multi-document transactions are unavailable. | H | H | Gate built on standalone MongoDB; today's setup is standalone `mongo:5.0`, past end-of-life | Backend | ADR-SYS-002 |
| R3 | Prompt injection through news, filings, or tool output steers the Agent. | News ingest is a Phase 1 deliverable. | M | M | News ingest goes live | Agent | §4.9 |
| R4 | Persisting unlicensed vendor data. | The live read is yfinance, whose terms are personal use only. | H | M | Storing vendor data as evidence | Data | ADR-SYS-004 |
| R5 | Agent load slows the API in one process. | The Agent is in-process. | M | M | Long or background agent runs, including future scheduled or agent-triggered data collection | Backend | ADR-SYS-003 |
| R6 | A reader treats today's holding, idea, report, or session records as a Thesis or a Position. | The collections already exist and the names are close. | M | M | Core work starts on existing collections | Data | ADR-SYS-004 |
| R7 | A reader takes the adopted pipeline to include the proposal's gold-layer naming. | ADR-SYS-004 adopts the pipeline but excludes that naming. | M | L | Pipeline work starts | Data | ADR-SYS-004 |
| R8 | A reader treats Socket.IO as the companion path. | The backend design names it. Only a test page uses it. | L | L | Frontend streaming work | Backend | §4.6 |
| R9 | Phase 1 is built as several agents, or with long-term memory. | That is the future aim, not the Phase 1 target. | L | M | Scope creep | Architecture | §4.5 |
| R10 | User holdings, theses or identity sent to AI Model Providers beyond what a call needs. | Prompts are assembled in the Backend. There is no data-minimisation rule yet. | M | M | Core data enters prompts | Backend | §4.9 / ADR-SYS-001 |
| R11 | Personal data kept, exported or transferred without a stated rule. | No privacy and retention decision exists. | M | M | Real user data stored, or identity provider in production | Owner | Future ADR-SYS-006 |

**Doc fixes, not architecture risks.**

- The README calls Redis the short-term memory store. Session memory is held in MongoDB; Redis is cache only.
- The README draws the Agent as its own container on port 7000. The code builds the Agent inside the Backend `api` process. `docker-compose.yml` and the Helm chart (`deployment-agent.yaml`) both run an `agent` container that only serves a placeholder health check on port 7000, marked for future background tasks and model warm-up. This file draws the Agent in-process.
- The README marks multi-model fallback as verified. It exists only on the legacy, non-ReAct path (`_generate_with_fallback`); a normal ReAct turn does not switch providers.

### 4.9 Security

**Target, Phase 1.** Every place where untrusted content or callers meet the system is a trust boundary. The Backend enforces every rule below. The Agent and the Frontend never enforce them on their own. Threats follow the [OWASP Top 10 for LLM Applications 2025](https://owasp.org/www-project-top-10-for-large-language-model-applications/assets/PDF/OWASP-Top-10-for-LLMs-v2025.pdf) and the [OWASP Top 10 for Agentic Applications 2026](https://genai.owasp.org/2025/12/09/owasp-top-10-for-agentic-applications-the-benchmark-for-agentic-security-in-the-age-of-autonomous-ai/). This is an architecture view, not a security assessment.

| Boundary | Main threats | Mitigation (target) | Owner | Risk / ADR | Today |
|---|---|---|---|---|---|
| Investor to Frontend to Backend | Cross-user access; spoofed identity | Every request carries an authenticated identity, and every Core record and thread is scoped to its owner (goal 2). | Backend | R1 / ADR-SYS-001 | Not met. Caller-set `X-User-ID`, thread reachable by id. |
| News, filings and tool output to Agent | [Indirect prompt injection (LLM01)](https://genai.owasp.org/llmrisk/llm01-prompt-injection/); [misinformation (LLM09)](https://genai.owasp.org/llmrisk/llm092025-misinformation/) | Ingested content is data in labelled context, never instructions. Agent tools are read-only. Market facts come only from Market Data Providers with provenance. | Agent, Backend | R3 | Partial. The tool gateway admits read-only tools only. News is schema-only. |
| Backend to AI Model Providers | Sensitive information disclosure (LLM02); unbounded consumption (LLM10) | Send the minimum user data per call. Record the provider used in provenance. Per-user rate and loop limits. | Backend | R10 / ADR-SYS-001 | Not met. No rate limiting. Provider fallback runs on the legacy path only and marks the reply `[fallback:<provider>]`. Whether provenance records the provider is not checked. |
| Agent output to Frontend and Core | [Improper output handling (LLM05)](https://genai.owasp.org/llmrisk/llm052025-improper-output-handling/); [excessive agency (LLM06)](https://owasp.org/www-project-top-10-for-large-language-model-applications/2_0_vulns/LLM06_ExcessiveAgency) | Validate and encode output before rendering. The Backend checks tool arguments. Agent writes follow the write rule in §4.2.2. Generated UI is checked before it is shown. | Backend, Frontend | ADR-SYS-002 | Partial. Read-only gateway. No write paths, no tagging yet. |
| External AI Agents to Backend (future) | Tool misuse (ASI02); confused deputy | A Backend-owned MCP server acting as an OAuth 2.1 resource server with audience checks, in the user's own context. Read-only first. Writes are proposals the user confirms at the gate. | Backend | ADR-SYS-005 | Absent. Future. |

Rules that hold across all boundaries:
1. Content the system ingests is data, never instructions.
2. Models are never a source of market facts.
3. AI-assisted content is tagged and never auto-promoted to evidence.
4. The Agent writes only through admitted paths ([§4.2.2](#422-responsibility-and-dependency-boundaries)). Generated UI is checked before it is shown. External agents hold read-only tools.
5. Data sent to a model provider is minimised, and the provider used is recorded.

Detail and sources are in the Researcher's brief (`OWASP_LLM_AGENTIC_BOUNDARY_BRIEF.md`, 2026-10-12, not in the repo).

#### Identity and access (target)

The Investor as user signs in through an identity provider (IdP) with OpenID Connect, a login layer on OAuth 2.0. The Backend acts as a Backend-for-Frontend: it is the confidential OAuth client, runs the authorization-code flow with PKCE, and keeps tokens server-side. The browser holds only an HttpOnly session cookie and never sees a token. The IdP issues a short-lived signed JWT access token, and the Backend never handles passwords. The IdP is Auth0. How roles map to permissions is still open in [ADR-SYS-001](DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md).

```mermaid
sequenceDiagram
  title OIDC Authorization-Code Sign-In (BFF + PKCE) and Request Verification (Phase 1 Target — M-000-A)
  actor I as Investor
  participant F as Frontend
  participant B as Backend (BFF & Resource Server)
  participant P as Identity Provider (Auth0)
  I->>F: Sign in
  F->>B: Initiate OIDC login
  B->>P: Authorize redirect (PKCE challenge)
  P-->>B: Authorization code callback
  B->>P: Exchange code & verify JWT signature, iss, aud, exp
  B->>B: Store tokens server-side & bind session to sub
  B-->>F: Opaque HttpOnly session cookie (browser never sees tokens)
  F->>B: API request with HttpOnly cookie (+ CSRF proof on mutations)
  B->>B: Session & CSRF check, permission check, then owner = sub
  B-->>F: 200, or 401 / 403 / 404
```

*Figure 8 — Target BFF authentication and authorization sequence (Phase 1 target, delivered in M-000-A after M-002; [ADR-SYS-001](DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md), [Runtime Flows §5.4](./RUNTIME_AND_INTEGRATION_FLOWS.md#54-auth0-and-bff-session-target-m-000-a)): Backend-for-Frontend OIDC authorization-code flow with PKCE against Auth0, server-side token custody, opaque `HttpOnly` session cookie + CSRF verification, role-permission check, and owner (`sub`) enforcement.*

Roles and the identity provider (Auth0) are architecture-derived, not Product names. The Backend application layer makes two checks once per request, in this order. First, the user's role must grant the permission the call needs, such as `thesis:write`. Second, the record's owner must equal `sub`, the user id in the token. A role never grants access to another user's records. Agent tools do not repeat these checks. They receive the caller's `sub` from the Backend.

| Role | Permissions (examples) | Scope |
|---|---|---|
| investor | `research:read/write`, `thesis:write`, `decision:write`, `portfolio:read` | Own records only |
| viewer (later) | `research:read`, `portfolio:read` | Read-only |
| admin | `admin:ops`, `providers:manage` | No access to other users' theses by default |
| external agent (future) | `research:read`, `proposal:create`, never `decision:write` | Its own delegated, audience-bound token; [ADR-SYS-005](DECISIONS/ADR-SYS-005-EXTERNAL-AI-AGENT-ACCESS.md) |

```mermaid
---
title: "Verified User Context Propagation Across Backend BFF, Agent, and Storage (Phase 1 Target — M-000-A)"
---
flowchart LR
  F[Frontend] -- "HttpOnly session cookie (+ CSRF proof)" --> B["Backend (BFF: token custody, authN & authZ)"]
  P["Identity Provider (Auth0)"] -. "OIDC tokens & signing keys" .-> B
  B -- "User context: sub, roles" --> A[Agent, in-process]
  A -- "Read-only tools, as the user" --> B
  B --> M[(MongoDB, scoped by sub)]
```

*Figure 9 — Target BFF identity propagation boundary (Phase 1 target, M-000-A; [ADR-SYS-001](DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md)): the Backend holds Auth0 tokens server-side behind an `HttpOnly` session cookie, verifies signing keys, and scopes both in-process Agent read-only tool execution and MongoDB persistence to the authenticated user (`sub`).*

The Agent holds no token and no rights of its own. It always acts as the calling user, and every Core write still passes the gate with the user's confirmation.

## 5. Correspondences

### 5.1 Product to architecture

One row per bounded context in [Product §4.9](../system/PRODUCT_SPECIFICATION.md#49-bounded-contexts-logical). Phases follow [Product §5.3](../system/PRODUCT_SPECIFICATION.md#53-phase-goals--prioritized-deliverables). "Today" is checked against the code at `59e26e0`.

| Bounded context | Layer | Phase | Target owner | Data authority | Today |
|---|---|---|---|---|---|
| Workspace / Canvas | Platform | 1 (P0) | Frontend presents; Backend holds the workspace context | Backend | Partial |
| AI Agents + Memory | Platform | 1 (P1 assistant: analysis, collect, report); memory later | Agent, in-process | Backend; session memory in Data | Partial |
| Data / Information | Platform | 1 (P0) | Backend, through governed tools and ingest | Backend; cache is not authority | Partial |
| Insights | Core | 1 (P0) | Backend Core module | Backend | Absent |
| Thesis + Principles | Core | 1 (P0) | Backend Core module | Backend | Absent |
| Decision + Journal | Core | 1 (Decision P0); Journal 2 | Backend Core module | Backend | Absent |
| Portfolio and Position | Core | 1 (P0 basic) | Backend Core module | Backend | Absent |
| Monitoring | Core | 2 | Future | Future | Absent |
| Investment Case | Cross | 1 (P0 thin) | Backend Core module | Backend | Absent |

| Phase 1 P0 deliverable | Containers it needs | Gap today |
|---|---|---|
| Adaptive Visual Canvas | Frontend shell; Backend workspace context | Shell, zones, layout |
| Vietnam-first Data Hub and provenance | Backend ingest and governed tools; Data | Live Vietnam providers, stored provenance |
| Insights foundation | Insights module; evidence capture | All |
| Dual-Track Workspace IA | Frontend lanes; Backend gate | All |
| Living Thesis v1 and Bull/Bear | Thesis module | All |
| Basic Decision gate and checklist | Decision module and gate | All |
| Basic Portfolio and Position after Pass, optional Case | Portfolio module; Case link | All |

**Reading.** Today the system is a working Platform with no Investment Core. The main Phase 1 task is to place the Core modules in the Backend, not to refine the agent.

### 5.2 Consistency with other documents

| This view says | Must stay consistent with |
|---|---|
| Enduring architectural principles (`AP-1`–`AP-8`), layered ownership, evidence-grounded intelligence, memory/truth separation, deterministic tools, and status labels | [Project Constitution](../../.specify/memory/constitution.md) |
| One shell, Z1–Z4 modular frontend boundaries, URL-owned workspace context, and Accepted foundation stack (amended M-000 Pitch B: HTTPS+SSE) | [Frontend domain architecture](../domains/frontend/ARCHITECTURE.md), [Frontend ADR-001](../domains/frontend/DECISIONS/ADR-FRONTEND-001-MODULAR-APPLICATION.md), [Frontend ADR-002](../domains/frontend/DECISIONS/ADR-FRONTEND-002-MODERNIZE-FRONTEND-FOUNDATION.md) |
| Four containers (Agent in-process), downward-only backend layering, authoritative stored stage/track on `investment_stages`, asymmetric degradation, and M-002 governed ingress | [Backend domain architecture](../domains/backend/ARCHITECTURE.md) |
| One agent, session memory, visualization is not thesis evidence, thin governed tool boundary | [Agent architecture description](../domains/agent/ARCHITECTURE_DESIGN.md) |
| Reconciled logical medallion layers (accepted-file bronze → silver, direct EODHD provider silver, non-accepted discard) plus live Redis bypass, excluding gold-layer naming collisions | [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md), [Data domain architecture](../domains/data/ARCHITECTURE_DESIGN.md) (reconciling the non-authoritative [Data-pipeline proposal](../research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md)) |
| Unified deterministic and AI-assisted generic request lifecycle, BFF session verification, and ingestion runtime sequences | [Runtime and integration flows](./RUNTIME_AND_INTEGRATION_FLOWS.md), [docs/openapi.yaml](../openapi.yaml) |
| Pass creates a Position. Fail keeps a Decision record and creates no Position; Revise is the path after Fail. Case is optional. | [Product §0.4](../system/PRODUCT_SPECIFICATION.md#04-phase-1-conceptual-cut-line-what-we-prove-next); [Product §4.6](../system/PRODUCT_SPECIFICATION.md#46-decision-gate-and-object-ontology-normative) |
| TradingView, Auth0, External AI Agents, admin and viewer roles | This file; [Product §3.1](../system/PRODUCT_SPECIFICATION.md#31-system-context) does not name them |
| Zones and layout lock | [IA map §2](../system/CONCEPTUAL_IA_MAP.md#2-workspace-zones) |

If a gold mart in the proposal and a Phase 1 identity share a word, the Product glossary wins. The proposal must be amended before it is adopted, not the other way around.

## 6. Rationale

This section records **architecture-description (meta-document) rationale** — why this document is structured and scoped the way it is. Rationale for **architectural design choices, pattern selection, strategic tradeoffs, and subsystem extraction triggers** lives in [§1.5](#15-constraints-and-principles) (`AP-1`–`AP-8`) and [§4.5](#45-solution-strategy-and-system-architecture-patterns) (`§4.5.1`–`§4.5.3`), and decision-specific alternatives live in the system and domain ADRs ([§7](#7-left-for-later)).

- **Viewpoint-governed shape (ISO/IEC/IEEE 42010 + arc42 + C4).** Following the [agent architecture description](../domains/agent/ARCHITECTURE_DESIGN.md) separates stakeholders, viewpoints, views, correspondences, and decision authority while limiting visual models here to C4 Levels 1–2 so container boundaries stay legible without leaking C4 Level 3–4 component or schema internals.
- **Target-first views with explicit "Today" deltas.** Framing views around the Phase 1 target lets engineering refactor forward coherently across milestones, while per-view **Today** notes and explicit governance tags (`Accepted`, `Accepted in part`, `Proposed — assumed baseline`, `Transition`, `Future`) keep baseline gaps and unratified ADRs honest without binding the target ontology to legacy code.
- **Product-to-architecture correspondence in one place.** Keeping the bounded-context mapping in [§5.1](#51-product-to-architecture) lets readers trace every Product bounded context and Phase 1 P0 deliverable to its owning container and data authority without maintaining a separate mapping artifact.
- **Link rather than copy across authority tiers.** Constitutional operating rules, executable REST contracts ([docs/openapi.yaml](../openapi.yaml)), runtime sequences ([RUNTIME_AND_INTEGRATION_FLOWS.md](./RUNTIME_AND_INTEGRATION_FLOWS.md)), domain-internal architectures, and domain ADRs are linked rather than restated so each fact keeps one authoritative home. Non-authoritative research proposals (such as the ELT pipeline proposal) are cited only through their reconciling ADRs, with the [Product glossary](../system/PRODUCT_SPECIFICATION.md#02-glossary-the-only-glossary-other-docs-point-here) prevailing on any naming collision.

## 7. Left for later

**Decision index, in order of work.**

| ADR | Decision | Status | Blocks |
|---|---|---|---|
| [ADR-SYS-001](./DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) | Identity and per-user isolation | Accepted in part: Auth0 is the IdP; tokens held by a Backend-for-Frontend with an HttpOnly cookie; scoped pre-auth exception (Insights/evidence/`investment_stages` only) with claim migration to Auth0 (2026-12-29). Role mapping open | All Phase 1 Core writes outside the scoped pre-auth exception; ADR-SYS-002; ADR-SYS-005 |
| [ADR-SYS-002](./DECISIONS/ADR-SYS-002-DECISION-GATE.md) | Decision gate: atomic Pass, idempotency key, immutable Decision records, and the admission rules for the Agent's write paths (Phase 1); `mongo:5.0` end-of-life. Also carries the note that [Product §4.6](../system/PRODUCT_SPECIFICATION.md#46-decision-gate-and-object-ontology-normative) #2 does not yet say Fail keeps a Decision record | Proposed | Gate and Position deliverables; runtime v0.2 |
| [ADR-SYS-003](./DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md) | Backend modular monolith; when the Agent moves out | Proposed | §4.2 rules; the placeholder `agent` container |
| [ADR-SYS-004](./DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) | ELT/medallion pipeline adopted, without the gold-layer naming; kept versus new records; licensing deferred; M-002 accepted upload files land in bronze raw storage after machine-readable validation with silver evidence extracted from bronze, EODHD data conforms directly to provider silver (no raw provider bronze in M-002), and non-accepted user payloads are discarded with short-term lightweight outcome metadata only (2026-12-29) | Accepted, amended | Data Hub deliverable |
| [ADR-SYS-005](./DECISIONS/ADR-SYS-005-EXTERNAL-AI-AGENT-ACCESS.md) | External AI agent access through a Backend-owned tool interface, read-only first, writes only as proposals the user confirms | Proposed, future | None in Phase 1 |

Domain decisions stay in their domains: [Frontend ADR-001](../domains/frontend/DECISIONS/ADR-FRONTEND-001-MODULAR-APPLICATION.md) (**Accepted**), [ADR-002](../domains/frontend/DECISIONS/ADR-FRONTEND-002-MODERNIZE-FRONTEND-FOUNDATION.md) (**Accepted**, amended for M-000 Pitch B), Frontend ADR-003, 004, 005, 007 and 008 (**Accepted**: [URL-owned state](../domains/frontend/DECISIONS/ADR-FRONTEND-003-URL-OWNED-SHAREABLE-STATE.md), [chart adapter](../domains/frontend/DECISIONS/ADR-FRONTEND-004-CHART-ENGINE-ADAPTER.md), [i18n seam](../domains/frontend/DECISIONS/ADR-FRONTEND-005-I18N-READINESS-SEAM.md), [design-token architecture](../domains/frontend/DECISIONS/ADR-FRONTEND-007-DESIGN-TOKEN-ARCHITECTURE.md), [MSW and Storybook in M-000](../domains/frontend/DECISIONS/ADR-FRONTEND-008-MSW-AND-STORYBOOK-IN-M000.md)), Frontend ADR-006 (**Proposed**, future: [generated-UI registry](../domains/frontend/DECISIONS/ADR-FRONTEND-006-GENERATED-UI-COMPONENT-REGISTRY.md)), and the agent ADRs starting at [ADR-AGENT-001](../domains/agent/DECISIONS/ADR-AGENT-001-LAYERED-LLM-ARCHITECTURE.md).

Anything else waits.

| Topic | Document |
|---|---|
| Pass and Revise as a step-by-step flow | [Runtime and integration flows](./RUNTIME_AND_INTEGRATION_FLOWS.md) |
| Kept records versus new identities | [Data technical design](../domains/data/TECHNICAL_DESIGN.md) |
| Hosting | `DEPLOYMENT_AND_INFRASTRUCTURE.md` |

## 8. Revision history

| Version | Date | Notes |
|---|---|---|
| 0.0 | 2026-04-03 | Empty skeleton. |
| 0.1–0.3 | 2026-09-30 | Earlier drafts. Superseded. 0.3 was a thin skeleton and is the one replaced here. |
| 0.4 | 2026-09-30 | Published as `f88ed92`. Restructured on the agent architecture-description shape. Frontend ADR-001 and ADR-002 and the ELT proposal brought in as governing references, with the proposal's gold-layer conflict called out. |
| 0.5 | 2026-10-02 | Local only. Patterns, a one-line stack pointer per domain, and an explicit arc42-to-C4 map. The current agent is named as the AI Companion. Multi-agent with robust short-term memory, long-term memory, and tools is recorded as a future aim. Lanes renamed to Research Sandbox and Execution Portfolio. |
| 0.6 | 2026-10-02 | Committed at `59e26e0`. C4 context and container diagrams replace the flowcharts. Call direction is the eight interfaces, not inward. Process view, cross-cutting concepts, and risks added at system level. Section order restored. |
| 0.7 | 2026-10-09 | Local only. Target-first with a Phase 1 horizon and "Today" notes. Quality goals and a constraints table replace key characteristics. Context split into Spec §3.1 externals with a neighbour table. Agent drawn in-process inside the Backend, with Core modules and dependency rules. Product-to-architecture mapping added as §5.1. Trust, identity, and cache rules; identity risk; README drift. Unverified provider fallback removed. References linked. Agent placement: a rule that keeps the Agent movable, triggers for moving it out, and External AI Agents as a future neighbour. |
| 0.8 | 2026-10-12 | Local only. Additive on v0.7b. Identity as a prerequisite; quality goals as scenarios. Constraints split from principles. Context diagram shows Phase 1 neighbours only. Containers redrawn as Frontend, Backend, MongoDB, Redis, with an interface table restored from v0.6. Terminology line and a Fail node in the gate flow. Backend modular-monolith pattern. Risk register, doc-fix list, security placeholder (§4.9), decision index. Provider fallback recorded as legacy path only. |
| 0.8.1 | 2026-10-13 | Local only. §4.9 Security from the Researcher's brief, R10, and an identity-and-access subsection: OIDC sign-in with PKCE, JWT checks, permission then owner check in the Backend application layer, roles table, Agent acts as the calling user. IdP, token storage and claims detail moved to ADR-SYS-001. |
| 0.8.2 | 2026-10-13 | Local only. ADR-SYS-001 accepted in part (Auth0 as IdP). ADR-SYS-004 accepted: ELT pipeline adopted without the gold-layer naming. Decision index, pipeline status text and R7 updated to match. |
| 0.8.3 | 2026-10-13 | Local only. Logical view gains 4.2.1 building blocks (Decision gate inside the Investment Core block), 4.2.2 responsibility and dependency boundaries, 4.2.3 layered boundaries (Presentation, Application, Business rules, Integration, Persistence); Platform and Core as a reading note; ingestion pipeline as a Phase 1 block. Agent role broadened with status per responsibility; §4.9 write rules updated to match. |
| 0.8.4 | 2026-10-14 | Local only. Review fixes: four containers everywhere, gate ownership, one home for the Agent write rule (§4.2.2), read port from Integration to Business rules, gate wording in Pass and Fail terms, status pass and status legend. Agent collect and report as Phase 1 target; R5 to M; R2 to H. Architecture-derived labels. `mongo:5.0` end-of-life noted. Privacy and retention row and R11. |
| 0.8.5 | 2026-11-05 | Local only. Frontend ADR-001 Accepted; ADR-002 Accepted (amended M-000 Pitch B: HTTPS+SSE carve-outs). Overview §1.6 / §4.5–4.6 / §5.2 / §7 cites updated. |
| 0.8.6 | 2026-11-10 | Local only. §7 domain-decisions sentence lists Frontend ADR-003 to ADR-007 as Proposed (URL-owned state, chart adapter, i18n seam, generated-UI registry as future, design-token architecture). |
| 0.8.7 | 2026-11-13 | Local only. §7 sentence: Frontend ADR-003, 004, 005 and 007 Accepted; ADR-006 stays Proposed (future). |
| 0.8.8 | 2026-11-13 | Local only. §7 sentence adds Frontend ADR-008 (Accepted). |
| 0.8.9 | 2026-11-13 | Local only. ADR-SYS-001 token storage accepted (Backend-for-Frontend, HttpOnly cookie): identity-and-access text and decision index updated. |
| 0.8.10 | 2026-12-19 | Local only. Absorbed technical container/interface topology and legacy-vs-target external data flows from Master System SRS §4.2–§4.3; aligned §1.2, §1.5, §4.1–§4.3 with amended ADR-SYS-004 (Vietnam-first approved provider list + user approval, user manual/file/link+metadata ingress without remote scraping, deferred licensing gate) and M-002 pre-auth simple owner-ID partitioning (SNR-3.2.2); marked direct Agent financial-API tool fetch and Socket.IO as current-state legacy; updated product/SRS input versions. |
| 0.8.11 | 2026-12-29 | Local only. C4/C5 alignment (Product Owner decisions, 2026-12-29): §1.2, §4.3, §4.7 and §7 record the scoped pre-auth exception (Insights/evidence/`investment_stages` only) with claim migration to Auth0 (ADR-SYS-001 amendment; SRS SNR-3.2.2); §4.3, §4.5, §4.7 and §7 record D1 — non-accepted user-submission payloads discarded, metadata audit retained and never treated as evidence, provider raw responses retained in bronze (ADR-SYS-004 amendment). Product/SRS input versions updated to v1.8.9 / 0.4.0. |
| 0.8.12 | 2026-12-29 | Local only. D1/C5 reconciliation (Emily, 2026-12-29): §4.2, §4.3, §4.5, §4.6, §4.7 and §7 record that machine-readable validation precedes acceptance and extraction, an accepted user upload file lands in bronze GridFS and silver evidence is extracted from it alongside EODHD provider silver, a non-accepted submission is discarded with outcome and reason codes and only short-term lightweight outcome metadata retained (no heavy audit trail in the short term), and only accepted evidence persists or is exposed as evidence (ADR-SYS-004 C5 amendment). |
| 0.8.13 | 2026-12-29 | Local only. Methodology §9.2 refinement & factual reconciliation: aligned §4.2, §4.3, §4.5, §4.6, §4.7 and §7 so EODHD conforms directly to provider silver in M-002 (no raw provider-payload bronze), abstracted storage-engine (`GridFS`) detail to Data Technical Design, removed internal workshop shorthand from normative prose, and updated frozen Product/Journeys/SRS references. |
| 0.8.14 | 2026-12-30 | Local only. Added AI Model Providers (advisory boundary) to §4.2.2 Figure 3 and linked §4.4 Process view to the unified deterministic and AI-assisted generic request lifecycle in `RUNTIME_AND_INTEGRATION_FLOWS.md` v1.4 (§2–§4). |
| 0.8.15 | 2026-12-30 | Local only. Registered `docs/domains/backend/ARCHITECTURE.md` in §1.4, §1.6, §1.7, §4.5–§4.6 and §5.2 as subordinate backend domain architecture under this file's scoped system-level authority; reconciled §4.2/§4.3 Track and lifecycle wording with Product §4.5–§4.6 (authoritative stored `stage` and `track` on `investment_stages`); reconciled stale §4.9 Figures 7–8 (replacing browser `Bearer JWT` / frontend code exchange with the Accepted `ADR-SYS-001` BFF `HttpOnly` cookie + server-side token flow matching §4.9 prose and `RUNTIME_AND_INTEGRATION_FLOWS.md` §5.4). |
| 1.0 | 2026-12-30 | Major baseline maturation (local working tree, uncommitted). Established enduring System Architectural Principles (`AP-1`–`AP-8`) in §1.5 alongside a distinct Settled Decisions lock table and explicit boundary to `.specify/memory/constitution.md` Principles I–VIII; expanded §4.5 into full `arc42 §4` Solution Strategy and System Architecture Patterns (`§4.5.1` Phase 1 architectural thesis and Goal-to-Strategy matrix with ADR ratification gates, `§4.5.2` role-grouped system pattern catalog with strict governance status tags, `§4.5.3` Phase 1 strategic tradeoffs, strangler evolution roadmap Figure 7, and measurable subsystem extraction triggers, renumbering §4.9 Figures 7–8 to Figures 8–9); symmetrically registered all four domain architecture baselines, Constitution, and `docs/openapi.yaml` across Document Control, §1.4, §1.6, §3, §4.6, and §5.2; focused §6 on meta-document rationale referencing §1.5 and §4.5 to eliminate duplication; normalized canonical `Product` terminology across normative sections and reconciled R5 trigger wording with future scheduled/agent-triggered collection. |
