# DP Stock Investment Assistant — System Requirements Specification

## 1. Document Control

| Field | Value |
|-------|-------|
| Project | DP Stock Investment Assistant |
| Document Type | Master System SRS |
| Standards Stance | Aligned to ISO/IEC/IEEE 29148 |
| Governance | Subject to the SRS versioning and change-control mechanism defined in [documentation methodology](../study-hub/project-documentation-and-specification-methodology.md) Section 10.3 |
| Date | 2026-12-29 |
| Status | Draft 0.4.1 — 2026-12-29 D1/C5 alignment (Product Owner): accepted upload files land in bronze GridFS per the ELT research, ELT validation is machine-readable-format validation, silver evidence is extracted from bronze + EODHD, non-accepted payloads are discarded with no heavy audit trail short-term, and only accepted evidence persists or is exposed (SR-4.4.4, SR-9.1.3, SNR-4.1.1). Prior 0.4.0 — 2026-12-29 alignment (Product Owner decisions C1–C4): `investment_stages` stored `current_stage`/`track` authoritative (SR-4.2.1, SR-9.1.3); EODHD live-access gate closed, PO-verified 2026-12-28 (SR-4.4 note); stale directory labelled-only and EOD numbers fail-closed with no stale price (SR-4.1.1, SR-4.2.1); pre-auth exception scoped to Insights/evidence/`investment_stages` only with claim migration to Auth0 (SNR-3.2.2, SR-10.1.1, OI-4). Prior baseline 0.3.9: requirement families seeded; SR-1.3.5 docked chart proof of concept for M-001; SR-1.3.1 verified by spec 006; SR-1.3 and SR-9.1 Phase 1 pilot retained; SR-4.1.1 aligned to market price and EOD historical retrieval (with explicit unavailability when exchange price bands are absent from an admitted EOD provider) and SR-4.2.1 aligned to the admitted Vietnam symbol directory including benchmark indices (`asset_type='index'`) and work-item attachment; SR-4.4.1–4.4.4, SR-9.1.3 (basic symbol-linked accepted evidence), SNR-3.2.2 (pre-auth owner-ID partitioning), SNR-3.3.1 and SNR-4.1.1 (promoted to P0) baselined for Vietnam-first symbol intake, provider/user ingress, source approval, and ingestion outcomes; OI-6 resolved for Phase 1 confidence (machine-readable payloads/files or validated link reference + structured metadata, without remote page scraping); SR-9.1.1 (matured Insights capture) and SNR-3.2.1 (authenticated isolation) remain cleanly scoped to their respective Milestones; M-000 Platform foundation adds draft SR-10 (auth/session from OI-1), SR-1.4 (modular shell; SR-1.4.2 `sessionRef` clarified), SNR-6.1.4 (FE testability from OI-3); SR-5.2.1 and SR-5.2.2 Superseded by SSE-only transport; SNR-8.1.2 already amended to HTTPS+SSE; SNR-7.1.1 viewport 768–1920 px (1920 px primary; below 768 px Future); launch UI `vi-VN` with Vietnamese price-board price display (dot decimal; comma thousands for volume and ₫ totals; dates standard vi-VN); OpenAPI path `docs/openapi.yaml`; other entries populated incrementally through SDD delivery |
| Audience | Engineering, architecture, product, and technical documentation maintainers |

## 2. Purpose, Scope, and Intended Use

### 2.1 Purpose

This document is the **authoritative upstream requirement pool** for the DP Stock Investment Assistant system. It defines the cross-domain behavior the system must provide, the non-functional qualities it must satisfy, and the domain allocation metadata that connects each requirement to the delivery and verification model.

### 2.2 Scope

The SRS covers the full system boundary:

- **Frontend domain**: user interaction, UX flow, client-side state, and rendering
- **Backend domain**: API surface, orchestration, business workflows, integration mediation, and owned contracts (OpenAPI)
- **Agent domain**: AI reasoning workflow, tool orchestration, memory behavior, and response composition
- **Data domain**: persistence, schema and index policy, retention, migration, and caching
- **Operations domain**: release readiness, observability, reconciliation, migration safety, and runbooks

### 2.3 Intended Use

- Feature specs under `specs/` reference requirement IDs from this document (SR-x.y.z, SNR-x.y.z)
- The traceability registry (`specs/spec-traceability.yaml`) tracks which requirements have been delivered and verified
- Domain technical design documents under `docs/domains/` explain how allocated requirements are realized
- Subordinate domain SRS documents (e.g., agent domain) may extend this baseline with domain-local specialization, but must not contradict it

### 2.4 What This Document Does Not Own

- **Detailed API schemas** — owned by the executable contract (`docs/openapi.yaml`)
- **Implementation algorithms** — owned by domain technical design documents
- **Feature delivery detail** — owned by SDD feature specs under `specs/`
- **Architecture decisions** — owned by ADRs under `docs/architecture/DECISIONS/` and `docs/domains/*/DECISIONS/`

## 3. Related Documents and Governance

| Document | Relationship |
|----------|-------------|
| [Product Definition and Specification (Product)](PRODUCT_SPECIFICATION.md) | Authoritative master charter establishing business goals, retail investor obstacles, Techno-Fundamental Investor (TFI) persona, 360° company lenses, and dual-track lifecycle capabilities |
| [System Architecture Overview and Boundaries](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md) | Authoritative system architecture baseline (C4 Level 1–2): owns container topology, technical interfaces, transport protocols, ELT ingestion boundaries, and current-vs-target system structure |
| [Documentation Methodology](../study-hub/project-documentation-and-specification-methodology.md) | Defines the documentation architecture, SDD lifecycle integration, and governance model that this SRS operates within |
| [Requirements Method and Governance](REQUIREMENTS_METHOD_AND_GOVERNANCE.md) | Defines authoring standards, change-control processes, and approval paths for this SRS |
| [Project Constitution](../../.specify/memory/constitution.md) | Non-negotiable governance layer; all requirements must be consistent with constitution principles and golden rules |
| [Agent Domain SRS](../domains/agent/SOFTWARE_REQUIREMENTS_SPECIFICATION.md) | Subordinate domain SRS for agent-specific requirements |
| [OpenAPI Specification](../openapi.yaml) | Executable API contract; prevails for schema shape when prose and contract disagree |
| [Spec Traceability Registry](../../specs/spec-traceability.yaml) | Machine-readable traceability from requirement IDs to feature specs and delivery status |
| [Architecture Review](../architecture-review.md) | Cross-domain architecture assessment providing system-wide technical context |

### 3.1 Precedence Rules

1. This master system SRS prevails for system outcomes and cross-domain qualities.
2. A subordinate domain SRS prevails for domain-local specialization, provided it does not weaken or contradict this document.
3. Executable contracts prevail for schema shape; prose must be reconciled when they disagree.
4. Conflicts trigger reconciliation, not silent override — see [documentation methodology](../study-hub/project-documentation-and-specification-methodology.md) Section 11.3.

## 4. System Context and Domain Model

### 4.1 System Purpose

The DP Stock Investment Assistant is an AI-assisted investment workspace for the investment lifecycle (Insights → Thesis → Decision → Portfolio, mapped from the 6-stage product lifecycle in [Product §4.5](PRODUCT_SPECIFICATION.md#45-lifecycle-path-contract-across-domains)). Product vision, glossary, and object ontology are owned by the [Product](PRODUCT_SPECIFICATION.md) (§0.2, §1.2, §4.6); the AI companion supports the work and is not the whole product.

### 4.2 Requirement Allocation Domains

System requirements in Sections 5–6 remain technology-neutral at the obligation level and are allocated across five logical ownership domains (summarized in Section 7). Container topology, runtime interactions, technology stacks, and legacy-to-target transition paths (such as governed Backend/Data ingestion versus legacy direct Agent tool reads) are owned by [System Architecture Overview and Boundaries](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md) (§4.1–§4.3, §4.6), not by this SRS.

| Allocation Domain | Requirement Ownership Scope |
|-------------------|-----------------------------|
| **Frontend** | User-facing workspace presentation, zone interaction, context continuity, provenance display, and accessibility |
| **Backend** | Application orchestration, identity and access enforcement, Investment Core domain rules, governed ingress coordination, and published API/streaming contracts |
| **Agent** | Advisory AI reasoning, short-term conversation memory, governed tool usage, fallback orchestration, and AI-assisted output attribution |
| **Data** | Governed data ingestion validation, provenance and confidence recording, durable persistence integrity, schema/migration safety, and caching |
| **Operations** | Deployment portability, secret handling, health probes, observability, runtime reconciliation, and migration tooling |

### 4.3 External Context Boundaries

At the requirement boundary, the system interacts with four external categories whose technical protocols, providers, and adapters are specified in [System Architecture Overview and Boundaries §4.1–§4.2](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#41-context-and-boundary) and [OpenAPI Specification](../openapi.yaml):

- **Users (Investors)** — interact with the Adaptive Workspace and may submit symbol selections, natural-language queries, and supporting evidence (manual entries, machine-readable files, or validated web-link references with structured metadata).
- **Market, News, and Filings Data Sources** — external Vietnam-first and approved/user-approved information sources admitted through the governed ingestion and provenance boundary.
- **AI Model Providers** — external reasoning services supplying advisory completions under model-selection and fallback policies; never treated as a source of market facts.
- **Identity Provider** — external authentication authority establishing verified user identity once Milestone M-000 authentication is active.

## 5. System Functional Requirements

> **Namespace**: `SR-` prefix for system-level functional requirements. Subordinate domain SRS documents use `FR-` prefix.
>
> **Entry format**: Each requirement follows the lightweight template defined in [documentation methodology](../study-hub/project-documentation-and-specification-methodology.md) Section 10.6. Rich detail (rationale, acceptance scenarios, verification evidence) lives in the feature spec that delivers the requirement.

### SR-1: User Interaction and Experience Continuity

| ID | Title | Statement | Pri | Primary | Contributing | Spec Coverage |
|----|-------|-----------|-----|---------|-------------|---------------|
| SR-1.1.1 | Multi-turn chat interaction | The system SHALL support multi-turn conversations where users submit natural-language queries and receive contextually aware responses. | P0 | Frontend | Backend, Agent | — |
| SR-1.1.2 | Conversation history display | The system SHALL display conversation history so users can review prior exchanges within a session. | P0 | Frontend | Backend | — |
| SR-1.2.1 | Model selection | The system SHALL allow users to select the AI model used for response generation from a list of available models. | P1 | Frontend | Backend | — |
| SR-1.2.2 | User preference persistence | The system SHALL persist user preferences (selected model, workspace settings) across sessions. | P1 | Backend | Frontend, Data | — |

#### <a id="sr-1-3"></a>SR-1.3: Adaptive Visual Canvas (Phase 1 pilot)

> Pilot lines for the Adaptive Visual Canvas (multi-pane, context preserved). Lines state what must be true; layout is owned by the [IA map](CONCEPTUAL_IA_MAP.md) and [Journeys](USER_JOURNEYS_WITH_WIREFRAMES.md).

| ID | Title | Statement | Pri | Primary | Contributing | References | Spec Coverage |
|----|-------|-----------|-----|---------|-------------|------------|---------------|
| <a id="sr-1-3-1"></a>SR-1.3.1 | Zoned workspace with both tracks visible | The system SHALL present the workspace through the four zones Z1–Z4 and SHALL keep both tracks (Research Sandbox and Execution Portfolio) visible at the same time in Z1. | P0 | Frontend | Backend | [IA map](CONCEPTUAL_IA_MAP.md) §2.1, §2.6; Product §2.5, §2.6; [Journeys](USER_JOURNEYS_WITH_WIREFRAMES.md) W2b | [spec 006](../../specs/006-m001-canvas-zones-and-chart/spec.md) — Verified 2026-12-16; S1-D1 and S1-D2 prove the four-zone arrangement and both-track visibility |
| <a id="sr-1-3-2"></a>SR-1.3.2 | Context preserved on switching | When the user switches symbol, work object or track, the system SHALL preserve the context of the open work. | P0 | Frontend | Backend | [IA map](CONCEPTUAL_IA_MAP.md) §2; Product §2.6 | — |
| <a id="sr-1-3-3"></a>SR-1.3.3 | Generated UI stays in its place and never writes Core *(Future)* | Where the AI generates UI, the Agent SHALL only propose it and the Frontend SHALL render it only in Z4 or as a draft in Z3; generated UI SHALL NOT write to Core objects, and its content SHALL become a Core object only through explicit user action. | P2 (Future, not Phase 1) | Frontend | Agent | [IA map](CONCEPTUAL_IA_MAP.md) §2.4, §2.5; [overview §4.2.2](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#422-responsibility-and-dependency-boundaries); Product §3.5 (AI boundary) | — |
| <a id="sr-1-3-4"></a>SR-1.3.4 | Chart yields at the Decision gate (Sandbox only) | While the Decision gate is open in the Research Sandbox, the system SHALL let the price chart yield to the gate checklist, and on Pass the named levels SHALL carry over to the Position; this SHALL NOT apply on the Execution Portfolio. | P0 | Frontend | Backend | [IA map](CONCEPTUAL_IA_MAP.md) §2.4 (Sandbox chart lock); Product §4.6; [Journeys](USER_JOURNEYS_WITH_WIREFRAMES.md) W2b, W3b, W4 | — |
| <a id="sr-1-3-5"></a>SR-1.3.5 | Docked price chart (proof of concept) | In the Research Sandbox canvas (Z3), the system SHALL show a docked price chart for the active symbol with a candlestick or line series plus volume and a selectable time range, and SHALL mark the reference, ceiling and floor prices as supplied by the Backend; the Frontend SHALL NOT compute price bands. The chart SHALL carry the chart library's required attribution. Richer charting and the chart yielding at the Decision gate stay with SR-1.3.4 (M-006). | P0 | Frontend | Backend | [IA map](CONCEPTUAL_IA_MAP.md) 2.4 (Sandbox chart lock); Product 4.6; [ADR-FRONTEND-004](../domains/frontend/DECISIONS/ADR-FRONTEND-004-CHART-ENGINE-ADAPTER.md) | - |


#### <a id="sr-1-4"></a>SR-1.4: Modular presentation shell (Platform foundation — draft)

> Draft enablement lines for the FE foundation under Product Milestone M-000. Zone geometry stays owned by the [IA map](CONCEPTUAL_IA_MAP.md) and [Journeys](USER_JOURNEYS_WITH_WIREFRAMES.md). Canvas behaviors remain on SR-1.3.x (M-001). GenUI (SR-1.3.3), chart-yield (SR-1.3.4 / M-006), and saved layouts (M-009) are out of M-000.

| ID | Title | Statement | Pri | Primary | Contributing | References | Spec Coverage |
|----|-------|-----------|-----|---------|-------------|------------|---------------|
| <a id="sr-1-4-1"></a>SR-1.4.1 | Modular zone shell | The system SHALL present the workspace through a modular shell that hosts the four zones Z1–Z4 as distinct composition slots so later Canvas features can mount without rewriting the shell. | P0 | Frontend | — | [IA map](CONCEPTUAL_IA_MAP.md) §2.1; Product §5.3 M-000; [ADR-FRONTEND-001](../domains/frontend/DECISIONS/ADR-FRONTEND-001-MODULAR-APPLICATION.md) (Accept pending) | — |
| <a id="sr-1-4-2"></a>SR-1.4.2 | In-session workspace context | The system SHALL maintain an in-session workspace context (active track, focused symbol, open Core-object reference, and Z4 Backend-session reference (`sessionRef`: the Backend session id plus conversation id, per the API hierarchy workspace > session > conversation in [`docs/openapi.yaml`](../openapi.yaml))) so shell surfaces share one context without copying Backend session state into a second source of truth. | P0 | Frontend | Backend | [IA map](CONCEPTUAL_IA_MAP.md) §2; Product §5.3 M-000; [ADR-FRONTEND-002](../domains/frontend/DECISIONS/ADR-FRONTEND-002-MODERNIZE-FRONTEND-FOUNDATION.md) (Amend pending). Context across reload, device or account depends on SR-10 / [ADR-SYS-001](../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) | — |

### SR-2: Workspace, Session, and Conversation Lifecycle

| ID | Title | Statement | Pri | Primary | Contributing | Spec Coverage |
|----|-------|-----------|-----|---------|-------------|---------------|
| SR-2.1.1 | Workspace creation and management | The system SHALL allow users to create, list, and manage workspaces as top-level containers for investment analysis activities. | P0 | Backend | Frontend, Data | — |
| SR-2.2.1 | Session lifecycle | The system SHALL support session creation, listing, archival, and closure within a workspace context. | P0 | Backend | Frontend, Data | — |
| SR-2.2.2 | Session context | The system SHALL maintain session-level context including assumptions, pinned intent, and focused symbols. | P1 | Backend | Agent, Data | — |
| SR-2.3.1 | Conversation lifecycle | The system SHALL support conversation creation, listing, archival, and summary retrieval within a session. | P0 | Backend | Frontend, Data | — |
| SR-2.3.2 | Conversation archival behavior | The system SHALL reject new messages to archived conversations with an appropriate error response and SHALL NOT allow reactivation of archived conversations. | P1 | Backend | Frontend | — |
| SR-2.3.3 | Conversation message limits | The system SHALL enforce a configurable maximum message count per conversation, after which the conversation is automatically archived. | P1 | Backend | Agent, Data | — |

### SR-3: AI-Assisted Response Generation and Analysis

| ID | Title | Statement | Pri | Primary | Contributing | Spec Coverage |
|----|-------|-----------|-----|---------|-------------|---------------|
| SR-3.1.1 | Natural-language query processing | The system SHALL accept natural-language investment queries and generate contextually relevant analysis responses using LLM-based reasoning. | P0 | Agent | Backend | — |
| SR-3.1.2 | Tool-augmented analysis | The system SHALL augment LLM reasoning with tool-based data retrieval (market data, financial fundamentals, news) to ground responses in factual information. | P0 | Agent | Backend | — |
| SR-3.2.1 | Conversation-scoped memory | The system SHALL maintain conversation-scoped short-term memory so the agent can refer to earlier turns within the same conversation. | P0 | Agent | Backend, Data | — |
| SR-3.3.1 | Market manipulation safeguards | The system SHALL NOT generate responses that constitute or encourage market manipulation, insider trading, or other prohibited financial activities. | P0 | Agent | — | — |

### SR-4: Market, Portfolio, and Supporting Data Acquisition

| ID | Title | Statement | Pri | Primary | Contributing | Spec Coverage |
|----|-------|-----------|-----|---------|-------------|---------------|
| <a id="sr-4-1-1"></a>SR-4.1.1 | Market price and EOD data retrieval | The system SHALL retrieve market price and end-of-day (EOD) historical data (latest daily close or current price, volume, change where determinable, EOD OHLCV bars, and exchange price bands where supplied by the provider) for user-specified symbols from external financial data providers admitted by the Vietnam-first source policy ([SR-4.4.1](#sr-4-4-1)). Provider results SHALL be used only through the governed ingestion and provenance path; when an admitted EOD provider does not supply exchange-published reference, ceiling, or floor bands, those fields SHALL remain explicitly unavailable rather than fabricated. EOD numbers SHALL fail closed: when current EOD data cannot be retrieved or validated, the system SHALL present the EOD figures as unavailable and SHALL NOT display a stale EOD price or stale EOD numbers in their place. | P0 | Backend, Agent | Data | — |
| <a id="sr-4-1-2"></a>SR-4.1.2 | Fundamental data retrieval | The system SHALL retrieve fundamental financial data (financials, ratios, company info) for user-specified symbols from admitted providers and SHALL preserve source, ingestion timestamp, and available source/observation timestamp attribution in the Insights ingress record. | P1 | Backend, Agent | Data | — |
| <a id="sr-4-2-1"></a>SR-4.2.1 | Symbol search, resolution and attachment | The system SHALL support searching for and resolving stock symbols and benchmark indices by company/index name or ticker. The instrument SHALL be uniquely identifiable and resolved to a single unambiguous entity from the admitted Vietnam symbol directory (covering listed equities/ETFs and in-scope benchmark indices). The system SHALL allow the user to attach the resolved symbol or index to its `investment_stages` lifecycle record in Insights (Track A); the stored `current_stage` and `track` on that record SHALL be authoritative for the work's lifecycle position, and no derived stage or track SHALL override them. Search and resolution MAY be served from a stale symbol directory only when it is explicitly labelled stale with its as-of date/time; an unlabelled stale directory SHALL NOT be presented as current. | P0 | Backend | Frontend, Data | — |
| SR-4.3.1 | Watchlist management | The system SHALL allow users to create and manage watchlists of tracked symbols within a workspace. | P2 | Backend | Frontend, Data | — |
| SR-4.3.2 | Portfolio tracking | The system SHALL allow users to create portfolios and track positions within a workspace. | P2 | Backend | Frontend, Data | — |

#### <a id="sr-4-4"></a>SR-4.4: Vietnam-first Data Hub and Provenance

> Baseline lines for the Vietnam-first Data Hub with provenance. The data pipeline and provider policy are owned by Backend/Data per [ADR-SYS-004](../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md). OI-6 is resolved: Phase 1 confidence means valid machine-readable ingress (or a validated web-link reference with required user-supplied structured metadata; no remote page scraping in Phase 1), not financial accuracy. The EODHD live-access gate is **closed**: Product-Owner-verified REST API-key call, 2026-12-28 (recorded 2026-12-29); this closes live-access verification only and does not change the source-approval or licensing posture.

| ID | Title | Statement | Pri | Primary | Contributing | References | Spec Coverage |
|----|-------|-----------|-----|---------|-------------|------------|---------------|
| <a id="sr-4-4-1"></a>SR-4.4.1 | Vietnam-first sourcing and source approval | The system SHALL treat Vietnam-listed symbols as the primary market for data used in Insights and SHALL source that data through the Backend/Data-owned ingestion pipeline. Automatic ingestion SHALL use the pre-defined approved provider list. A source outside that list SHALL be used only after explicit user approval for that source or submission. | P0 | Backend, Data | Frontend, Agent | Product §2.6 (Knowledge Hub); [ADR-SYS-004](../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md); [overview §4.1](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#41-context-and-boundary) (providers as neighbours); [overview §4.2.1](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#421-logical-building-blocks) (Ingestion pipeline); [overview §4.2.2](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#422-responsibility-and-dependency-boundaries) (Data collection; provider allowlist and approval); [risk R4](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#48-risks) | — |
| <a id="sr-4-4-2"></a>SR-4.4.2 | Provenance on ingress | When provider data or approved user-provided information enters Insights, the system SHALL record the source, the ingestion/received timestamp (mandatory), the source/observation timestamp when available (never invented when absent), and the confidence state. At Phase 1, confidence is positive only when (a) a provider payload, structured manual entry or uploaded file is valid and machine-readable in an accepted format (such as JSON or spreadsheet formats including Excel), or (b) a submitted web link passes URL validation and includes required user-supplied structured metadata (stored as a validated link reference without remote page fetching or scraping); otherwise the system SHALL mark the record as low-confidence or unaccepted. For user-provided information, the source SHALL identify the user or the explicitly declared source, rather than inventing a provider attribution. | P0 | Data | Backend, Frontend, Agent | OI-6 resolved 2026-12-18 (refined 2026-12-19); [ADR-SYS-004](../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md); Product §3.5 (Data ingress), §4.7 (3); [overview §4.3](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#43-information-view); [overview §4.7](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#47-cross-cutting-concepts) (Evidence); [risk R3](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#48-risks) | — |
| <a id="sr-4-4-3"></a>SR-4.4.3 | Provenance shown | Where accepted provider data or approved user-provided information is shown to the user, the system SHALL display its source, ingestion/received timestamp, source/observation timestamp when available (or an explicit unavailable cue), and confidence state in the active Insights view, formatted per the `vi-VN` date and number rules in SNR-7. Rejected, needs-attention, or unreadable submissions SHALL be shown only with their validation outcome and SHALL NOT be presented as accepted evidence. | P0 | Frontend | Backend, Data | Product §3.5, §4.7 (3); J-TFI-1.1; SNR-7 `vi-VN` display note; [overview §4.7](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#47-cross-cutting-concepts) (Evidence); [overview §4.2.3](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#423-layered-boundaries) (Presentation layer) | — |
| <a id="sr-4-4-4"></a>SR-4.4.4 | User-provided data submission and ingestion outcome | The system SHALL allow the user to enter supporting information directly, upload a machine-readable file, or submit a validated web-link reference with structured metadata for a symbol attached to the active Insights work item. The Backend/Data pipeline SHALL validate the submission by machine-readable-format ELT validation without scraping remote web pages and SHALL report one of accepted, rejected or needs-attention outcome. An accepted uploaded file SHALL land as-is in bronze GridFS (`fs.files`/`fs.chunks` + `raw_file_metadata`, per the ELT research), and silver evidence SHALL be extracted from bronze (accepted uploads) and from EODHD provider data. Non-accepted (rejected or needs-attention) payloads SHALL be discarded — no bronze landing, no silver record, and no heavy audit trail in the short term. Only accepted evidence SHALL be persisted or exposed as evidence with provenance. | P0 | Backend, Data | Frontend | Product §2.6 (Knowledge Hub), §3.5 (Data ingress); J-TFI-1.1; [ADR-SYS-004](../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md); [OI-6](#oi-6) | — |

### SR-5: Real-Time Delivery and Streaming Behavior

| ID | Title | Statement | Pri | Primary | Contributing | Spec Coverage |
|----|-------|-----------|-----|---------|-------------|---------------|
| SR-5.1.1 | Streaming response delivery | The system SHALL deliver assistant responses incrementally to the user interface for streaming-capable chat requests. | P0 | Backend | Frontend, Agent | — |
| <a id="sr-5-1-2"></a>SR-5.1.2 | SSE streaming protocol | The system SHALL use Server-Sent Events (SSE) with `text/event-stream` content type for HTTP-based streaming delivery. | P0 | Backend | Frontend | — |
| <a id="sr-5-2-1"></a>SR-5.2.1 | WebSocket real-time events *(Superseded)* | **Superseded** by SSE-only transport ([SR-5.1.2](#sr-5-1-2), [SNR-8.1.2](#snr-8-1-2), and [ADR-FRONTEND-002](../domains/frontend/DECISIONS/ADR-FRONTEND-002-MODERNIZE-FRONTEND-FOUNDATION.md) Socket.IO retirement). Original statement (retained as history): The system SHALL support real-time bidirectional communication via Socket.IO for chat interactions that require server-initiated updates. | P1 *(Superseded)* | Backend | Frontend | — |
| <a id="sr-5-2-2"></a>SR-5.2.2 | WebSocket reconnection *(Superseded)* | **Superseded** by SSE-only transport ([SR-5.1.2](#sr-5-1-2), [SNR-8.1.2](#snr-8-1-2), and [ADR-FRONTEND-002](../domains/frontend/DECISIONS/ADR-FRONTEND-002-MODERNIZE-FRONTEND-FOUNDATION.md) Socket.IO retirement). Original statement (retained as history): The system SHALL handle client reconnection gracefully when WebSocket connections are interrupted. | P1 *(Superseded)* | Frontend | Backend | — |


> **M-000 transport note:** Client transport is HTTPS + SSE only ([SR-5.1.2](#sr-5-1-2); Product M-000 / [ADR-FRONTEND-002](../domains/frontend/DECISIONS/ADR-FRONTEND-002-MODERNIZE-FRONTEND-FOUNDATION.md): Socket.IO retired). **SR-5.2.1** and **SR-5.2.2** are Superseded by that SSE-only transport, [SNR-8.1.2](#snr-8-1-2) and ADR-FRONTEND-002. **SNR-8.1.2** has already been amended from WebSocket/Socket.IO wording to HTTPS+SSE streaming event contracts. Typed stream events are a follow-up Backend contract (see §8.1).

### SR-6: Model and Provider Selection with Fallback

| ID | Title | Statement | Pri | Primary | Contributing | Spec Coverage |
|----|-------|-----------|-----|---------|-------------|---------------|
| SR-6.1.1 | Multi-provider model support | The system SHALL support multiple LLM providers (OpenAI, xAI Grok) and allow selection of provider and model at runtime. | P0 | Backend | Agent | — |
| SR-6.1.2 | Model fallback | The system SHALL automatically retry with a fallback model when the primary model fails, according to a configured fallback order. | P1 | Agent | Backend | — |
| SR-6.2.1 | Model catalog discovery | The system SHALL expose the list of available models per provider so consumers can enumerate and select models. | P1 | Backend | Frontend | — |
| SR-6.2.2 | Default model configuration | The system SHALL support setting a default model per provider that is used when no explicit model is specified in a request. | P1 | Backend | — | — |

### SR-7: Administration, Support, and Operational Tooling

| ID | Title | Statement | Pri | Primary | Contributing | Spec Coverage |
|----|-------|-----------|-----|---------|-------------|---------------|
| SR-7.1.1 | System health check | The system SHALL expose a health check endpoint that reports the operational status of all critical components (API, database, cache, agent). | P0 | Backend | Data, Agent | — |
| SR-7.2.1 | User profile management | The system SHALL support creating and retrieving user profiles with configurable preferences. | P1 | Backend | Frontend, Data | — |
| SR-7.3.1 | Runtime reconciliation tooling | The system SHALL provide operator tooling to detect and report drift between runtime state (database, cache) and the expected state defined by specifications and configuration. | P2 | Operations | Backend, Data | — |
| SR-7.3.2 | Legacy data migration tooling | The system SHALL provide operator tooling to migrate legacy data structures (e.g., thread-based to conversation-based) with dry-run capability and audit output. | P2 | Operations | Data | — |

### SR-8: Contract Exposure and Integration Compatibility

| ID | Title | Statement | Pri | Primary | Contributing | Spec Coverage |
|----|-------|-----------|-----|---------|-------------|---------------|
| SR-8.1.1 | OpenAPI contract publication | The system SHALL maintain an OpenAPI specification that accurately describes all registered API endpoints, including request/response schemas, error codes, and authentication requirements. | P0 | Backend | — | — |
| SR-8.1.2 | Contract-code alignment | The system SHALL keep the OpenAPI contract synchronized with the implemented API surface; any divergence is treated as a defect. | P0 | Backend | Operations | — |
| SR-8.2.1 | CORS support | The system SHALL support configurable CORS origins so the frontend can communicate with the API from permitted origins. | P1 | Backend | Frontend | — |

### SR-9: Investment Lifecycle Core

> New family for Investment Core objects (Product §4.3, §4.5). SR-9.1 is the Phase 1 pilot for the Insights foundation (evidence capture); later groups will host Working Thesis, Decision gate and Position. The lifecycle position of a symbol's work is the stored `current_stage`/`track` on its `investment_stages` record, which is authoritative (Product §4.6 #7; SR-4.2.1).

| ID | Title | Statement | Pri | Primary | Contributing | References | Spec Coverage |
|----|-------|-----------|-----|---------|-------------|------------|---------------|
| <a id="sr-9-1-1"></a>SR-9.1.1 | Evidence capture as Insights | The system SHALL let the user capture and curate accepted evidence items ([SR-9.1.3](#sr-9-1-3)) as structured, owner-scoped Insights for a symbol, preserving the evidence source and authenticated ownership scope. Provider-fetched and approved user-provided evidence SHALL follow SR-4.4.2–4.4.4. Insights SHALL be authenticated and owner-scoped. | P0 | Backend | Frontend, Data | Product §2.6 (Insights), §4.5; J-TFI-1.1; SR-4.4.2–4.4.4; [SR-9.1.3](#sr-9-1-3); [SNR-3.2.1](#snr-3-2-1); [ADR-SYS-001](../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) (partly accepted). Depends on authenticated identity ([SR-10.1.1](#sr-10-1-1), [OI-4](#oi-4)) | — |
| <a id="sr-9-1-2"></a>SR-9.1.2 | AI-assisted attribution | When the user accepts an AI-suggested Insight, the system SHALL tag it as AI-assisted. | P0 | Backend | Agent, Frontend | Product §3.5 (AI boundary), §4.7 (3) | — |
| <a id="sr-9-1-3"></a>SR-9.1.3 | Basic accepted-evidence record (symbol-linked) | The system SHALL allow storing and listing basic accepted (silver) evidence items — extracted from bronze GridFS landing of accepted upload files and from EODHD provider data per SR-4.4.4 — linked to an attached symbol through its `investment_stages` lifecycle record, preserving source, ingestion/received timestamp, available source/observation timestamp, confidence state, and owner-identifier scope per SR-4.4.2–4.4.4 and [SNR-3.2.2](#snr-3-2-2). Curated Insights modeling, editing, and AI-assisted attribution remain under [SR-9.1.1](#sr-9-1-1) and [SR-9.1.2](#sr-9-1-2). | P0 | Backend | Frontend, Data | Product §2.6 (Knowledge Hub, Insights); J-TFI-1.1; SR-4.2.1; SR-4.4.2–4.4.4; [SNR-3.2.2](#snr-3-2-2); [ADR-SYS-004](../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) | — |


### SR-10: Authentication, Authorization, and Session Identity

> Promoted from [OI-1](#oi-1). Draft family for Product Milestone M-000 Pitch A (identity-and-session). Completes the identity slice with [ADR-SYS-001](../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) (token storage and role mapping still open on that ADR). Owner isolation for Core objects continues to cite [SNR-3.2.1](#snr-3-2-1); full multi-tenant enforcement remains [OI-4](#oi-4).

| ID | Title | Statement | Pri | Primary | Contributing | References | Spec Coverage |
|----|-------|-----------|-----|---------|-------------|------------|---------------|
| <a id="sr-10-1-1"></a>SR-10.1.1 | User authentication | The system SHALL authenticate the user before granting access to owner-scoped workspace, session, conversation, and Investment Core data, except for the scoped pre-auth exception in [SNR-3.2.2](#snr-3-2-2) (Insights, its basic evidence and `investment_stages` only). On first Auth0 sign-in, the system SHALL claim-migrate those pre-auth records to the authenticated account, after which [SNR-3.2.1](#snr-3-2-1) governs them. | P0 | Backend | Frontend | Product §3.5 (Isolation); [ADR-SYS-001](../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) (partly accepted → complete under M-000) | — |
| <a id="sr-10-1-2"></a>SR-10.1.2 | Sign-in and sign-out | The system SHALL provide sign-in and sign-out flows, and SHALL end the authenticated session on sign-out so subsequent requests are unauthenticated. | P0 | Frontend | Backend | [ADR-SYS-001](../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md); Product §5.3 M-000 | — |
| <a id="sr-10-1-3"></a>SR-10.1.3 | Expired or rejected session | When an authenticated session expires or is rejected, the system SHALL require re-authentication and SHALL NOT expose another user's data; where feasible, unsent client input for the same user MAY be preserved across the re-auth step. | P0 | Frontend | Backend | [ADR-SYS-001](../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) | — |

## 6. System Non-Functional Requirements

> **Namespace**: `SNR-` prefix for system-level non-functional requirements. Subordinate domain SRS documents use `NFR-` prefix.

### SNR-1: Performance and Latency

| ID | Title | Statement | Pri | Primary | Contributing |
|----|-------|-----------|-----|---------|-------------|
| SNR-1.1.1 | API response time | The system SHALL return non-streaming API responses within 2 seconds under normal load for health, model catalog, and configuration endpoints. | P1 | Backend | — |
| SNR-1.1.2 | Streaming first-token latency | The system SHALL deliver the first token of a streaming chat response within 5 seconds of request receipt under normal load. | P1 | Backend | Agent |
| SNR-1.2.1 | Cache effectiveness | The system SHALL use caching (Redis) with data-type-appropriate TTLs to reduce redundant external API calls and database queries. | P1 | Data | Backend |

### SNR-2: Availability, Resilience, and Graceful Degradation

| ID | Title | Statement | Pri | Primary | Contributing |
|----|-------|-----------|-----|---------|-------------|
| SNR-2.1.1 | Service health monitoring | The system SHALL expose health check endpoints for all independently deployable components (API, agent, frontend). | P0 | Backend | Agent, Frontend |
| SNR-2.2.1 | Cache failure resilience | The system SHALL continue to operate with degraded performance when Redis is unavailable, falling back to in-memory caching. | P1 | Data | Backend |
| SNR-2.2.2 | LLM provider failure resilience | The system SHALL degrade gracefully when the primary LLM provider is unavailable, using configureed fallback providers. | P1 | Agent | Backend |

### SNR-3: Security, Privacy, and Tenant Isolation

| ID | Title | Statement | Pri | Primary | Contributing | References |
|----|-------|-----------|-----|---------|-------------|------------|
| SNR-3.1.1 | Secret management | The system SHALL NOT store API keys, passwords, or credentials in source code, logs, or version control. | P0 | Operations | Backend, Agent | — |
| SNR-3.1.2 | Environment-based secrets | The system SHALL load secrets from environment variables (local/staging) or Azure Key Vault (production). | P0 | Backend | Operations | — |
| <a id="snr-3-2-1"></a>SNR-3.2.1 | Authenticated user data isolation | The system SHALL scope workspace, session, conversation, and Investment Core data to the authenticated owning user identifier so that users cannot access other users' data. | P0 | Backend | Data | Product §3.5 (Isolation), §4.7 (6); [ADR-SYS-001](../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) (partly accepted). Depends on authenticated identity ([SR-10.1.1](#sr-10-1-1), [OI-4](#oi-4)); not satisfied by unauthenticated header scoping alone |
| <a id="snr-3-2-2"></a>SNR-3.2.2 | Pre-auth owner-identifier partitioning | Prior to authenticated identity, a scoped exception applies to **Insights, its basic accepted-evidence records ([SR-9.1.3](#sr-9-1-3)) and `investment_stages` records only**: the system SHALL partition those records by a simple unauthenticated user identifier (for example a request or local profile user ID) so distinct identifiers do not retrieve each other's records. The exception SHALL NOT extend to any other workspace, session, conversation or Investment Core data. On first Auth0 sign-in, those pre-auth records SHALL be claim-migrated to the authenticated account (`sub`) and thereafter governed by [SNR-3.2.1](#snr-3-2-1); the pre-auth identifier is not a credential and SHALL NOT be used for access after claim. This requirement does not satisfy authenticated multi-tenant security, which is governed by [SNR-3.2.1](#snr-3-2-1). | P0 | Backend | Data | Product §3.5 (Isolation); [ADR-SYS-001](../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) (partly accepted); [OI-4](#oi-4) |
| <a id="snr-3-3-1"></a>SNR-3.3.1 | Input validation | The system SHALL validate and sanitize all user inputs (including manual entries, uploaded files, and submitted URLs/metadata) at the API boundary before processing. | P0 | Backend | — | Product §3.5 (Data ingress) |

### SNR-4: Data Integrity, Consistency, and Recoverability

| ID | Title | Statement | Pri | Primary | Contributing |
|----|-------|-----------|-----|---------|-------------|
| <a id="snr-4-1-1"></a>SNR-4.1.1 | Schema validation | The system SHALL apply schema validation at data ingress and on data persistence layers. Ingress SHALL reject unreadable or unsupported submissions when payloads or files fail accepted machine-readable-format ELT validation checks or when web-link submissions lack a valid URL and required structured metadata; non-accepted payloads SHALL be discarded without bronze landing, silver record, or heavy audit trail in the short term, and only accepted upload files SHALL land in bronze GridFS; persistence SHALL enforce the stored evidence, provenance, symbol, owner-scope and source fields required by the governed evidence contract ([SR-4.4.2](#sr-4-4-2), [SR-4.4.4](#sr-4-4-4)). | P0 | Data | Backend, Frontend |
| SNR-4.1.2 | Index coverage | The system SHALL maintain database indexes on frequently queried fields to ensure query performance within SLA targets. | P1 | Data | — |
| SNR-4.2.1 | Migration safety | The system SHALL provide migrations that are additive and non-destructive; data removal or schema-breaking changes require explicit operator action with dry-run capability. | P1 | Data | Operations |

### SNR-5: Observability and Diagnosability

| ID | Title | Statement | Pri | Primary | Contributing |
|----|-------|-----------|-----|---------|-------------|
| SNR-5.1.1 | Structured logging | The system SHALL use structured logging with appropriate levels (DEBUG, INFO, WARNING, ERROR) and contextual fields (user ID, request ID, conversation ID). | P0 | Backend | Agent, Data |
| SNR-5.2.1 | Conversation processing observability | The system SHALL emit sufficient logs, metrics, and traces to diagnose failures across conversation handling, agent invocation, and persistence boundaries. | P1 | Backend | Agent, Data, Operations |

### SNR-6: Maintainability and Testability

| ID | Title | Statement | Pri | Primary | Contributing |
|----|-------|-----------|-----|---------|-------------|
| SNR-6.1.1 | Layered architecture | The system SHALL maintain separation between route, service, and repository layers so that each can be tested and evolved independently. | P0 | Backend | — |
| SNR-6.1.2 | Dependency injection | The system SHALL use factory-based dependency injection for services and repositories to enable isolated unit testing without live infrastructure. | P0 | Backend | Agent |
| SNR-6.1.3 | Test coverage baseline | The system SHALL maintain a minimum meaningful test coverage of 56% as measured by pytest with coverage reporting. | P1 | Backend | Agent |
| <a id="snr-6-1-4"></a>SNR-6.1.4 | Frontend testability baseline | The Frontend SHALL maintain automated unit/component tests for the presentation shell and critical client seams (workspace context store, streaming client) so regressions are caught without manual-only verification. *(Promoted from OI-3; coverage target TBD when the Vitest baseline lands under M-000 Pitch B.)* | P1 | Frontend | — |
| SNR-6.2.1 | Configuration layering | The system SHALL support hierarchical configuration loading (base YAML → environment overlay → environment variables → cloud secrets) to accommodate local, staging, and production environments without code changes. | P1 | Backend | Operations |

### SNR-7: Usability, Accessibility, and Responsive Behavior

| ID | Title | Statement | Pri | Primary | Contributing |
|----|-------|-----------|-----|---------|-------------|
| SNR-7.1.1 | Responsive layout *(amended)* | The system SHALL render correctly on viewport widths from 768 px to 1920 px, with 1920 px as the primary design and test width. Widths below 768 px (phones) are Future. | P2 | Frontend | — |
| SNR-7.2.1 | Accessibility baseline | The system SHALL target WCAG 2.2 AA compliance for all user-facing UI components. | P2 | Frontend | — |

> **Launch UI language and number format (Product Owner decision, 2026-11-13):** The launch UI is `vi-VN`. Prices use Vietnamese price-board style: thousands of VND with a dot decimal (for example, `25.30` = 25,300 VND). Percent change uses the same dot (`+6.98%`). Volume is a whole number of shares with comma grouping (`1,234,500`). ₫ totals also use comma grouping (`25,300,000 ₫`). Across all numbers, the dot is only ever a decimal and the comma only ever groups thousands. Dates stay standard `vi-VN`.

### SNR-8: Compatibility, Versioning, and Change Safety

| ID | Title | Statement | Pri | Primary | Contributing |
|----|-------|-----------|-----|---------|-------------|
| SNR-8.1.1 | API backward compatibility | The system SHALL not introduce breaking changes to published API endpoints without a versioned migration path (e.g., `/api/v1/` → `/api/v2/`). | P1 | Backend | Frontend |
| <a id="snr-8-1-2"></a>SNR-8.1.2 | Client streaming event compatibility *(amended draft)* | The system SHALL centralize HTTPS+SSE streaming event names and contracts in shared configuration so frontend and backend remain aligned. *(Amends prior WebSocket/Socket.IO wording to match M-000 / ADR-FRONTEND-002 carve-out; SR-5.2.1 / SR-5.2.2 are Superseded.)* | P1 | Backend | Frontend |
| SNR-8.2.1 | Container platform support | The system SHALL run on Docker (local) and Kubernetes/AKS (production) with Helm-managed deployments. | P1 | Operations | Backend |

## 7. Requirement Allocation by Domain

The table below summarizes requirement family ownership. Each requirement entry in Sections 5–6 carries its own primary and contributing domain assignment.

| Domain | Primary Ownership (Families) | Key Contributing Roles |
|--------|------------------------------|----------------------|
| **Frontend** | SR-1 (User Interaction, incl. SR-1.4 modular shell draft — P0; SR-1.3.1, SR-1.3.2, SR-1.3.4, SR-1.3.5 Canvas — P0; SR-1.3.3 generated UI — P2/Future), SR-4.4.3 (P0 provenance display), SR-10.1.2–10.1.3 (sign-in UX, draft), SNR-6.1.4 (FE testability, draft), SNR-7 (Usability/Accessibility) | SR-2 (Workspace UI), SR-4.2.1 (symbol search & attachment UI), SR-4.4.1–4.4.2 and SR-4.4.4 (source approval & evidence submission UI), SR-5 (Streaming display), SR-9.1 (Insights UI), SNR-4.1.1 (client format checks), SNR-8 (Compatibility) |
| **Backend** | SR-2 (Lifecycle), SR-4.1.1–4.1.2 (provider data retrieval, shared with Agent), SR-4.2.1 (P0 symbol search, resolution & attachment), SR-4.3 (Watchlists & portfolio tracking), SR-4.4.1 and SR-4.4.4 (P0 Vietnam-first ingestion & user submission, shared with Data), SR-5 (Streaming delivery), SR-6 (Model selection), SR-7 (Admin), SR-8 (Contracts), SR-9 (Investment Lifecycle Core; SR-9.1 P0), SR-10 (Authentication; SR-10.1.1 P0 draft), SNR-1 (Performance), SNR-2.1.1 (Health monitoring), SNR-3 (Security, user isolation & input validation), SNR-5 (Observability), SNR-6 (Maintainability), SNR-8.1 (API/SSE compatibility) | SR-4.4.2–4.4.3 (Provenance), SNR-4.1.1 (Ingress schema validation), plus cross-domain mediation |
| **Agent** | SR-3 (AI Response), SR-4.1.1–4.1.2 (Data retrieval, shared with Backend), SR-6.1.2 (Fallback), SNR-2.2.2 (LLM resilience) | SR-1.3.3 (proposes generated UI), SR-4.4.1–4.4.2 (consumes approved pipeline data with provenance), SR-5 (Streaming composition), SR-9.1.2 (AI-assisted attribution) |
| **Data** | SR-4.4.1 and SR-4.4.4 (P0 ingestion pipeline & user submission, shared with Backend), SR-4.4.2 (P0 provenance on ingress), SNR-1.2.1 (Caching), SNR-2.2.1 (Cache resilience), SNR-4 (Data Integrity; SNR-4.1.1 P0) | SR-2 (Lifecycle persistence), SR-4.1–4.3 (Market, symbol & portfolio persistence), SR-4.4.3 (Provenance read), SR-9.1.1 and SR-9.1.3 (Insights & basic evidence persistence), SNR-3.2.1–3.2.2 (Owner-scoped persistence) |
| **Operations** | SR-7.3 (Operational Tooling), SNR-3.1 (Secret Management), SNR-8.2 (Container Platform) | SNR-5 (Observability), SNR-4.2.1 (Migration Safety) |

## 8. Owned Contracts and Subordinate Requirement Sets

### 8.1 Executable Contracts

| Contract | Location | Owner | Standard |
|----------|----------|-------|----------|
| OpenAPI Specification | `docs/openapi.yaml` | Backend domain | Conformant to OpenAPI 3.1 |
| SSE stream contract | `docs/openapi.yaml` (`POST /api/chat`, `text/event-stream`) | Backend domain (definition), Frontend domain (consumption) | OpenAPI 3.1; typed stream events are a follow-up Backend contract |

### 8.2 Subordinate Requirement Sets

| Subordinate SRS | Location | Domain | Status |
|-----------------|----------|--------|--------|
| Agent Domain SRS | `docs/domains/agent/SOFTWARE_REQUIREMENTS_SPECIFICATION.md` | Agent | Existing (v2.2, 302 items); pending migration from `docs/langchain-agent/` |

> Additional subordinate SRS documents should only be created when a domain has sustained change pressure that the master SRS plus domain technical design cannot cleanly manage. See [documentation methodology](../study-hub/project-documentation-and-specification-methodology.md) Section 7.4, Rule 6.

## 9. Verification, Traceability, and Change Control

### 9.1 Traceability Model

- Each requirement ID (SR-x.y.z, SNR-x.y.z) is registered in `specs/spec-traceability.yaml`.
- Feature specs reference requirement IDs to establish delivery coverage.
- The traceability registry tracks status gates: `analyzed → planned → implemented → verified`.
- `scripts/sync_spec_status.py` generates forward and reverse traceability reports.
- **Deferred:** registry rows for the remaining pilot and data-hub IDs (SR-1.3.2–SR-1.3.5, SR-4.1.1–4.1.2, SR-4.2.1, SR-4.4.x, SR-9.1.x, SNR-3.2.2, SNR-3.3.1, SNR-4.1.1, widened SNR-3.2.1) and the remaining M-000 draft IDs (SR-10.1.x, SR-1.4.1) are not yet in `specs/spec-traceability.yaml`. `SR-1.3.1` is registered through spec 006 and is verified. New rows are added when a slice first references them. Spec 004 registered SR-5.1.2, SR-1.4.2 (opaque `sessionRef` shape only), SNR-6.1.4, SNR-7.1.1, SNR-7.2.1, and SNR-8.1.2 (frontend part). Those IDs live in this document. The agent reverse report indexes a different SRS and does not emit rows for them. Trace scope rules live in [Requirements Method and Governance](REQUIREMENTS_METHOD_AND_GOVERNANCE.md).

### 9.2 Verification Approach

- Requirements are verified through SDD feature specs, not through isolated SRS-level tests.
- Each feature spec carries its own acceptance scenarios and verification evidence.
- The traceability registry records which requirements have been proven through delivered feature work.

### 9.3 Change Control

This document follows the SRS versioning and change-control mechanism defined in [documentation methodology](../study-hub/project-documentation-and-specification-methodology.md) Section 10.3:

- **Major** — breaking changes, retired requirements, or structural baseline changes
- **Minor** — additive requirements, behavioral clarifications, new domain allocations
- **Patch** — editorial, formatting, or reference-only updates

Changes to approved requirements follow the seven-step change-control flow: trigger → classification → impact assessment → decision → baseline update → downstream sync → verification closeout.

## 10. Open Issues and Deferred Decisions

| ID | Topic | Status | Notes |
|----|-------|--------|-------|
| <a id="oi-1"></a>OI-1 | Authentication and authorization | In progress (promoted) | Draft **SR-10.1.x** added under Product M-000 Pitch A; completion depends on finishing [ADR-SYS-001](../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) (token storage, role mapping still open). Phase 1 Canvas pilot (SR-1.3) stays separate. OI-4 remains dependent on this family. |
| OI-2 | Rate limiting | Deferred | No rate limiting on API or external provider calls; SNR entry to be added when approach is defined |
| <a id="oi-3"></a>OI-3 | Frontend testing coverage | In progress (promoted) | Draft **SNR-6.1.4** added under Product M-000 Pitch B. Spec 004 landed the Vitest baseline for the foundation and the stream seam. Coverage numeric target TBD. Shell, axe, and Playwright stay with spec 005. |
| <a id="oi-4"></a>OI-4 | Multi-tenant isolation enforcement | Deferred (pre-auth split added) | Pre-auth deliveries use the scoped exception in [SNR-3.2.2](#snr-3-2-2) (simple unauthenticated user-ID partitioning for Insights, its basic evidence and `investment_stages` only, for example `X-User-ID` / local profile ID), with claim migration of those records to the Auth0 account on first sign-in; full authenticated multi-tenant isolation remains governed by [SNR-3.2.1](#snr-3-2-1) and closes once SR-10 / OI-1 lands under M-000 |
| OI-5 | Metrics and distributed tracing | Deferred | Logging exists; structured metrics and tracing infrastructure requirements to be defined when observability strategy matures |
| <a id="oi-6"></a>OI-6 | Definition of "confidence" on raw external data | Resolved 2026-12-18 (refined 2026-12-19) | Confidence is a Phase 1 ingress state: an external record is confident only when (a) a provider payload, structured manual entry or uploaded file is valid and machine-readable in an accepted format (for example JSON or Excel/spreadsheet formats), or (b) a submitted web link passes URL validation and includes required user-supplied structured metadata (stored as a validated link reference without remote page fetching or scraping). Invalid, unreadable or incomplete records are low-confidence or unaccepted. The owning ingestion pipeline sets the state; the result is shown with provenance under SR-4.4.2–4.4.3. |

> **Note (non-requirement):** The "Case" object referenced in frontend documents is not yet introduced by any Milestone module.

## 11. Revision History

| Version | Date | Author | Notes |
|---------|------|--------|-------|
| 0.1.0 | 2026-04-03 | GitHub Copilot | Initial draft: seeded all 8 functional and 8 non-functional requirement families with representative requirements based on current system capabilities; established domain allocation model; documented open issues |
| 0.2.0 | 2026-10-16 | Chief of Staff (approved by Phan) | Minor: Phase 1 pilot for Spec §5.3 first three P0 items — added SR-1.3 (Canvas), SR-4.4 (Vietnam-first Data Hub + provenance, initial draft) and new family SR-9 (Investment Lifecycle Core, SR-9.1 Insights); widened SNR-3.2.1 to owner-scope Core objects; EARS-style lines pointing to Spec/IA/Journeys/ADRs; refreshed §4.1 purpose and §3 persona wording; §7 allocation updated; traceability rows deferred; identity noted as separate slice (OI-1) |
| 0.2.1 | 2026-10-16 | Chief of Staff (approved by Phan) | Patch/review fixes (Designer, SAA): References column added to pilot tables and SNR-3; SR-1.3.2 split, new SR-1.3.4 (chart yields at gate, named levels carry to Position); SR-1.3.1 Z1 + W2b; SR-1.3.3 scoped to Z4/draft in Z3, explicit user action, P2/Future; SR-4.4.1 owned by Backend/Data with Agent contributing; SR-4.4.2–3 references retargeted; OI-6 confidence question; SR-9.1.1 and SNR-3.2.1 depend on identity slice; SR-1.3 and SR-4.4 headings demoted to ####; §7 updated |
| 0.2.2 | 2026-10-16 | Chief of Staff (approved by Phan) | Patch: architecture references for SR-4.4 per SAA review |
| 0.2.3 | 2026-10-17 | Chief of Staff (approved by Phan) | Patch: pilot group notes cite roadmap IDs RM-01 to RM-03; SR-1.3 group anchor added. The SRS does not link to pitches; the pitch ranking file is the index |
| 0.4.1 | 2026-12-29 | Requirements and Delivery Lead (approved by Product Owner) | Patch: D1/C5 alignment (Product Owner decision 2026-12-29, superseding the earlier C5 bronze/audit wording) — **SR-4.4.4** accepted uploaded files land as-is in bronze GridFS (`fs.files`/`fs.chunks` + `raw_file_metadata`, per the ELT research), ELT validation is machine-readable-format validation, silver evidence is extracted from bronze (accepted uploads) and from EODHD provider data, non-accepted payloads are discarded with no bronze landing, no silver record and no heavy audit trail short-term, and only accepted evidence persists or is exposed; **SR-9.1.3** basic evidence is the silver record; **SNR-4.1.1** aligned. |
| 0.4.0 | 2026-12-29 | Requirements and Delivery Lead (approved by Product Owner) | Minor: C1–C4 alignment (decisions approved 2026-12-29) — **SR-4.2.1** attachment target is the `investment_stages` lifecycle record with stored `current_stage`/`track` authoritative, and a stale symbol directory may be served only when labelled stale with its as-of date/time; **SR-4.1.1** EOD numbers fail closed (unavailable, never a stale EOD price); SR-4.4 note records the EODHD live-access gate closed (PO-verified 2026-12-28); **SR-9.1.3** evidence links through `investment_stages`; **SNR-3.2.2** pre-auth exception scoped to Insights/evidence/`investment_stages` only with claim migration to Auth0 on first sign-in, cross-referenced from **SR-10.1.1** and OI-4. Pitch alignment handled separately. |
| 0.3.9 | 2026-12-22 | Requirements and Delivery Lead (approved by Product Owner) | Patch: aligned **SR-4.2.1** to explicitly include benchmark indices alongside listed stock symbols in the admitted Vietnam symbol directory, matching the `vietnam-symbol-list` assessment `go` decision (Option B). |
| 0.3.8 | 2026-12-22 | Requirements and Delivery Lead (approved by Product Owner) | Minor: aligned **SR-4.1.1** to market price and end-of-day (EOD) historical retrieval (explicitly marking absent exchange-published reference, ceiling, and floor bands unavailable rather than fabricated when not supplied by an admitted EOD provider) and aligned **SR-4.2.1** from "pre-defined symbol list" to "admitted Vietnam symbol directory" following the `vietnam-market-data-providers` assessment decision. |
| 0.3.7 | 2026-12-19 | Requirements and Delivery Lead (approved by Product Owner) | Minor: baselined SR-4.2.1, SR-4.4.1–4.4.4 (draft tags removed) and SNR-4.1.1 (promoted to P0) for Vietnam-first symbol attachment, approved/out-of-list source ingestion, user-provided manual/file/link+metadata submissions (no remote scraping), ingestion outcomes, and provenance display; split partial requirements into explicit standalone IDs: added **SR-9.1.3** (basic symbol-linked accepted-evidence record) and **SNR-3.2.2** (pre-auth simple user-ID partitioning) so **SR-9.1.1** (matured Insights capture) and **SNR-3.2.1** (authenticated isolation) remain cleanly scoped without partial claims; refined OI-6 confidence for web-link references; moved technical container/protocol topology out of §4.2–§4.3 into `SYSTEM_OVERVIEW_AND_BOUNDARIES.md` (v0.8.10), keeping §4 technology-neutral; reconciled §7 domain ownership and removed Milestone references from SRS statements. |
| 0.3.4 | 2026-11-18 | Software Engineer | Patch: §9.1 names the spec 004 registry row and leaves pilot IDs, SR-10.1.x and SR-1.4.1 unregistered. OI-3 notes that the Vitest foundation baseline has landed. No requirement statement changed. |
| 0.3.3 | 2026-11-13 | Requirements and Delivery Lead (approved by Product Owner) | Patch: SNR-7 launch-UI number-format note — volume and ₫ totals use comma grouping (`1,234,500`, `25,300,000 ₫`); across all numbers the dot is only a decimal and the comma only groups thousands; dates stay standard vi-VN. |
| 0.3.2 | 2026-11-13 | Requirements and Delivery Lead (approved by Product Owner) | Patch: SR-5.2.1 and SR-5.2.2 marked Superseded (SSE-only transport, SNR-8.1.2, ADR-FRONTEND-002 Socket.IO retirement); §4.2 / §4.3 and §8.1 contracts retargeted from WebSocket/Socket.IO to the SSE stream contract in `docs/openapi.yaml` (typed stream events a follow-up Backend contract); all OpenAPI path references corrected to `docs/openapi.yaml`; SR-5.1.2 in-doc anchor fixed (`#sr-5-1-2`); transport note updated (SNR-8.1.2 already amended); SR-1.4.2 clarifies `sessionRef` as the Backend session id plus conversation id (API hierarchy workspace > session > conversation); SNR-7.1.1 amended to supported viewport 768–1920 px with 1920 px primary (below 768 px Future; priority unchanged); launch UI `vi-VN` price-board display note (prices in thousands of VND with a dot decimal; other numbers, dates and VND totals use standard `vi-VN`); non-requirement note that the Case object has no Milestone yet. SNR-7.2.1 priority unchanged. |
| 0.3.1 | 2026-11-10 | Requirements and Delivery Lead (approved by Product Owner) | Patch: new SR-1.3.5 docked price chart proof of concept (P0, Milestone M-001): reference, ceiling and floor as supplied by the Backend; chart library attribution required. Richer charting and chart-yield stay SR-1.3.4 / M-006. Allocation table updated. |
| 0.3.0 | 2026-11-05 | Requirements and Delivery Lead (draft for Product Owner) | Minor: Product M-000 Platform foundation — draft SR-10.1.x (auth/session from OI-1), SR-1.4.x (modular shell + in-session context), SNR-6.1.4 (FE testability from OI-3); amend SNR-8.1.2 toward SSE; flag SR-5.2.x Socket.IO conflict; OI-1/OI-3 in progress; §7 allocation updated. |
| 0.2.5 | 2026-11-05 | Requirements and Delivery Lead (approved by Product Owner) | SR-1.3.2 adds "or track". Status wording: "P0 roadmap deliverables". SR-1.3.4 ownership moves to Milestone M-006 (Product). |
| 0.2.4 | 2026-10-19 | Requirements and Delivery Lead (approved by Product Owner) | Patch: the product doc is now called Product (Product Definition and Specification), so "Spec §" pointers read "Product §". Group notes no longer cite roadmap IDs: Product Milestones (`M-nnn`) link down to SRS IDs, and the SRS links up only to Product sections for meaning |
