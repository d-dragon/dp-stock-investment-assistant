# Documentation and Specification Methodology

## Document Control

| Field | Value |
|---|---|
| Project | DP Stock Investment Assistant |
| Version | 1.0 |
| Status | Core / Authoritative |
| Owner | Product Owner (Phan Duy) |
| Date | 2026-12-29 |
| Scope | Documentation architecture, specification governance, document boundaries, notation, promotion, and conformance for this repository |
| Supersedes | `docs/study-hub/project-documentation-and-specification-methodology.md` v1.3 (2026-10-19) as the governing methodology; the old path is a redirect stub (see §6.3) |
| Review trigger | Constitution amendment; a change to the precedence in §1.1; a new document type or top-level `docs/` area; an SRS baseline major version; or a conformance waiver (§9.2) that recurs |
| Audience | Product, architecture, engineering, and agent contributors who author, review, or cite long-lived documents and delivery specs |

This document states how documentation and specification work in this repository. It is written in the present tense: rules here are in force, not proposals. Historical material is confined to Appendix A, and the transitional section map to Appendix B.

## 1. Authority, Precedence, and Conformance

### 1.1 Precedence

When two governing sources disagree, the higher source prevails and the lower source is reconciled in the same change set or by a recorded follow-up (§9.2). Silent override is prohibited.

| Rank | Source | Governs |
|---|---|---|
| 1 | [Constitution](../../.specify/memory/constitution.md) (v2.9.0) | Non-negotiable principles, golden rules, artifact boundaries, quality gates |
| 2 | Product / IA / Journeys — [Product](PRODUCT_SPECIFICATION.md), [IA map](CONCEPTUAL_IA_MAP.md), [Journeys](USER_JOURNEYS_WITH_WIREFRAMES.md) | Product meaning, ontology, scope, Milestones, user-visible flow |
| 3 | ADRs — `docs/architecture/DECISIONS/`, `docs/domains/*/DECISIONS/` | Architecturally significant decisions and their rationale, at their recorded status |
| 4 | [Requirements Method and Governance](REQUIREMENTS_METHOD_AND_GOVERNANCE.md) ("Governance") | The requirements chain Product → Pitch → SRS → slice → code: layers, authoring rules, templates, change classes, roles |
| 5 | This methodology | Documentation architecture: document types, boundaries, structure, notation, glossary, promotion, SRS document rules |
| 6 | [SDD Spec Kit HOW-TO](SDD_SPECKIT_HOW_TO.md) | SDD operation: phase commands, extensions, troubleshooting |

Rules that follow from the table:

1. This methodology never overrides the constitution, product meaning, an Accepted ADR, or Governance. A rule here that conflicts with a higher source is void to the extent of the conflict and must be corrected, not followed.
2. Governance prevails over this methodology on the requirements chain. Where Governance is silent on documentation architecture, this methodology fills the gap; where this methodology is silent on SDD operation, the HOW-TO fills it.
3. Within their own domains, the master SRS prevails for system outcomes, a domain SRS for domain-local specialization, and executable contracts for schema shape (§8.3). Those are subject-matter rules under, not exceptions to, the table above.
4. Research, study, and proposal material (`docs/research/`, `docs/study-hub/`, `*_PROPOSAL*`) is non-authoritative input at every rank (§6.3). It becomes governing only by promotion into an owning document (§6).
5. `AGENTS.md` and `.github/instructions/` are contributor operating rules that point at the sources above; they do not outrank them. If their docs map disagrees with §1.1, §1.1 governs and the map is corrected.

### 1.2 Related governing documents

| Document | Role relative to this methodology |
|---|---|
| [Product](PRODUCT_SPECIFICATION.md) | Product meaning, ontology, Milestone roadmap; top of the requirement chain |
| [Requirements Method and Governance](REQUIREMENTS_METHOD_AND_GOVERNANCE.md) | Operational rules for the chain Product → Pitch → SRS → slice → code |
| [Master System SRS](SYSTEM_REQUIREMENTS_SPECIFICATION.md) | Upstream requirement pool governed by §7 |
| [Pitches and ranking](../../specs/pitches/README.md) | One pitch per bet on a Milestone, plus the betting order |
| [Constitution](../../.specify/memory/constitution.md) | Rank 1; cited, never restated, by §4.3 |
| [SDD Spec Kit HOW-TO](SDD_SPECKIT_HOW_TO.md) | Rank 6; owns SDD execution detail delegated by §4 |
| [Agent domain SRS](../domains/agent/SOFTWARE_REQUIREMENTS_SPECIFICATION.md) | The justified subordinate SRS (§7.4, §8.4.1) |
| [Frontend ADR-001](../domains/frontend/DECISIONS/ADR-FRONTEND-001-MODULAR-APPLICATION.md), [ADR-002](../domains/frontend/DECISIONS/ADR-FRONTEND-002-MODERNIZE-FRONTEND-FOUNDATION.md) | Decision-record boundary examples under `docs/domains/frontend/DECISIONS/` |
| [OpenAPI specification](../openapi.yaml) | Executable API contract; canonical at `docs/openapi.yaml` until a governed migration (§8.4.3) |
| [Spec traceability registry](../../specs/spec-traceability.yaml) | Machine-readable SRS-to-spec mapping (§4.3) |

### 1.3 Conformance statement

A documentation change conforms to this methodology when it satisfies the checklist in §9.1, or carries a Product Owner-approved waiver recorded per §9.2. Citations of this document name the section (for example "methodology §5.3"), not only the file, following the constitution's cross-reference precision rules.

## 2. Documentation Model

### 2.1 The model

The repository uses a **hybrid, domain-oriented documentation model governed by Spec-Driven Development (SDD)**:

- one master system SRS as the upstream requirement pool that feature specs draw from (§7);
- domain-owned documentation under `docs/domains/` for frontend, backend, agent, and data realization;
- subordinate requirement specifications only where a domain is sufficiently specialized (§7.4) — today, the agent domain;
- the constitution as the non-negotiable governance layer (§4.3);
- the SDD lifecycle (specify → clarify → plan → tasks → implement → verify) as the mechanism by which requirements become delivered, tested, and documented code (§4);
- domain architecture and technical design documents that explain realization, not requirements;
- ADRs that explain architecturally significant decisions, not functional scope;
- contract artifacts that define interfaces directly, without prose duplication;
- feature specs under `specs/` that stay delivery-scoped and traceable to stable requirement IDs;
- automated traceability (`specs/spec-traceability.yaml`, the doc-sync gate) that keeps documentation and code aligned.

Units under `docs/domains/` are **bounded contexts or delivery domains**, not technology stacks. "Frontend", "backend", "agent", and "data" name ownership domains; React, Flask, and LangGraph name implementation choices owned by those domains' design documents and ADRs.

The model avoids two failure modes: a single oversized SRS mixing business intent, API schema, architecture decisions, and technical design; and a fragmented set where every subdomain invents its own structure and terminology without a system-level anchor.

SDD is the documentation governance engine, not only a delivery process: SRS documents define WHAT the system must do, the constitution defines constraints all work must satisfy, feature specs translate approved requirements into delivery-scoped specifications with acceptance scenarios, plans and tasks produce realization artifacts, and verify/sync keep documentation aligned with implementation. Long-lived documentation is authored as stable reference material and kept current through the lifecycle: traceability records each requirement-to-spec mapping, the sync gate detects drift, and backfill analysis surfaces behavior added without a spec.

### 2.2 Long-lived vs. delivery-scoped artifacts

| Lifecycle | Location | Characteristics | Examples |
|---|---|---|---|
| **Long-lived** | `docs/` | Evolve slowly; own stable contracts and cross-domain obligations; updated through SDD traceability when delivery touches their domain | System SRS, architecture docs, domain design, ADRs, owned contracts, runbooks |
| **Delivery-scoped** | `specs/` | Created when a feature is specified; complete when verified; may trigger long-lived updates at sync | `spec.md`, `plan.md`, `tasks.md`, `data-model.md`, `contracts/`, `quickstart.md` |

Long-lived documents are upstream reference material; delivery-scoped artifacts are downstream working documents. The lifecycle connects them through requirement mapping, traceability entries, and post-delivery sync. Stable knowledge is promoted from `specs/` to `docs/` only after verification, subject to the constitution's recorded-deferral and design-reference (Principle VIII / DDR) rules.

### 2.3 Design principles

1. **One primary responsibility per document type** (§5.2, §8.2).
2. **Authoritative source over duplicated prose** — link by ID or section anchor; never restate a higher layer.
3. **Cross-domain consistency** for terminology (§3.2) and IDs (Governance §2.2).
4. **Traceability** from requirement to design, implementation, verification, and maintenance evidence.
5. **Separation of WHAT, WHY, HOW, and HOW TO OPERATE** (§8.1).
6. **Incremental evolution** rather than wholesale document replacement (§6).
7. **Spec-first delivery**: non-trivial change flows through the SDD lifecycle before it modifies long-lived documentation, except under an approved plan for the document itself.
8. **Constitution compliance**: every artifact satisfies the constitution (§4.3).
9. **Automated drift detection**: currency is maintained through tooling (sync gate, link and anchor checks), not manual discipline alone.

### 2.4 Tripartite architecture framework: ISO 42010, arc42, C4

Architecture documentation synthesizes three standards, each with one job:

1. **ISO/IEC/IEEE 42010 (meta-standard)** — every architecture description addresses identified stakeholders and their concerns through viewpoints and views, underpinned by recorded rationale (ADRs).
2. **arc42 (structural canvas)** — the 12-section blueprint is distributed across the repository layers, never forced into one monolithic document:

| arc42 section | Repository location | Content |
|---|---|---|
| §1 Introduction & goals | `docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md` | Use cases, roles, quality goals |
| §2 Architecture constraints | `docs/architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md` + constitution | Non-negotiable limits, golden rules |
| §3 Context & scope | `docs/architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md` | C4 L1 system context, external interfaces |
| §4 Solution strategy | `docs/architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md` | Fundamental decisions and patterns |
| §5 Building block view | System: `docs/architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md`; domain: `docs/domains/*/ARCHITECTURE*.md`, `TECHNICAL_DESIGN.md` | C4 L2 containers; C4 L3 components |
| §6 Runtime view | `docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` | Sequence, activity, and state views |
| §7 Deployment view | Architecture overview until a deployment document passes §6.1 | C4 deployment, environments, network |
| §8 Cross-cutting concepts | Owning domain/architecture documents (e.g. `docs/domains/data/POLICY_AND_CONSTRAINTS.md`) until a cross-cutting document passes §6.1 | Auth, memory, caching, telemetry, provenance |
| §9 Architecture decisions | `docs/architecture/DECISIONS/`, `docs/domains/*/DECISIONS/` | Nygard-style ADRs |
| §10 Quality requirements | `docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md` (SNR families, ISO 25010) | Quality tree and scenarios |
| §11 Risks & technical debt | Owning documents' risk/gap sections until a register passes §6.1 | Trade-offs, limitations, debt |
| §12 Glossary | §3.2 of this methodology, under Product ontology precedence | Canonical taxonomy |

3. **C4 model (visual hierarchy)** — L1 system context and L2 containers in the system overview; L3 components in domain design; L4 code/data seams in `specs/<feature>/data-model.md`, executable schemas, and contracts such as `docs/openapi.yaml`. Notation per document type is fixed by §5.3.

An arc42 section with no dedicated document is not a gap to fill speculatively: its content lives in the owning document named above until §6.1 justifies a separate document.

## 3. Standards Stance and Glossary

### 3.1 Standards stance

Three stances keep the project disciplined without claiming formal compliance it does not need:

| Stance | Meaning | Typical use |
|---|---|---|
| **Conformant** | Complies directly with an external standard or machine-readable schema | OpenAPI and other contract artifacts |
| **Aligned** | Follows the structure, intent, and terminology of a standard without claiming certification | SRS, architecture descriptions, UX process |
| **Practice-based** | Follows an explicit internal template derived from good engineering practice | ADRs, runbooks, feature specs, pitches, study documents |

| Standard / practice | Use in this repository |
|---|---|
| ISO/IEC/IEEE 29148 | Requirements engineering, requirement quality, document layering |
| ISO/IEC/IEEE 42010 | Architecture meta-standard: stakeholders, concerns, viewpoints, views, rationale |
| arc42 | 12-section structural canvas distributed per §2.4 |
| C4 model | Hierarchical visual abstraction (context, container, component, code/deployment) |
| ISO/IEC 25010 | Quality characteristics classifying SNR requirements (arc42 §10) |
| OpenAPI 3.1 | Authoritative HTTP API contract |
| WCAG 2.2 AA | Accessibility baseline for UI/UX specification |
| UML / BPMN / Mermaid | Multi-modeling notation per §5.3; Mermaid is the primary Markdown-diffable authoring format |
| Nygard-style ADRs | Architecture-significant decision capture |
| Spec Kit / SDD | Delivery and documentation governance methodology (§4) |

### 3.2 Canonical glossary (normative taxonomy)

These terms are the canonical vocabulary for SRS, design, ADR, contract, and feature-spec writing. **Product ontology precedence:** where the [Product](PRODUCT_SPECIFICATION.md) defines a product term (its ontology, lifecycle, and object names), the Product definition prevails over this glossary; this glossary governs documentation and delivery taxonomy only. A glossary row that drifts from the Product is corrected to match it, never the reverse.

| Term | Canonical meaning | Use for | Avoid for |
|---|---|---|---|
| **Architecture viewpoint** | Conventions for constructing a view addressing specific stakeholder concerns (ISO 42010) | Framing overview, runtime, deployment, cross-cutting views | Synonym for personal opinion |
| **Architecture view** | Work product expressing the architecture from one viewpoint (ISO 42010) | Static structure, runtime sequence, deployment topology | Unorganized note collections |
| **arc42 canvas** | 12-section blueprint distributed across system, architecture, and domain documents | Complete architectural coverage without bloat | One monolithic 12-section document |
| **C4 hierarchy** | 4-level zoom (context L1, container L2, component L3, code L4) | Diagrams at the right abstraction level | Mixing container and code detail in one diagram |
| **Cross-cutting concept** | Pattern, policy, or mechanism spanning multiple domains (arc42 §8) | Memory, auth, caching, observability, provenance | Domain-internal helpers |
| **Domain** | Delivery ownership unit grouping related responsibilities and artifacts | Requirement allocation, document ownership, design scope | Naming implementation tool choices |
| **Bounded context** | Domain boundary with explicit semantics and responsibilities | Clarifying scope where terms overlap | Synonym for every folder |
| **Layer** | Technical or architectural level within a domain or service | Route/service/repository, presentation/business/data | Cross-domain ownership mapping |
| **Technology stack** | Concrete implementation technologies of a domain or service | React/TypeScript, Flask/Python, LangGraph, MongoDB/Redis | Requirement ownership taxonomy |
| **API boundary / contract** | Backend domain's externally exposed interface, expressed through executable contracts such as OpenAPI | Interface ownership, schema governance | A separate ownership domain |
| **Frontend domain** | User interaction, UX flow, client state, rendering | UI requirements, frontend design and ADRs | Backend API contract ownership |
| **Backend domain** | API surface, orchestration, business workflows, integration mediation | System API obligations, contract publication | Agent reasoning policy |
| **Agent domain** | AI reasoning workflow, tool orchestration, memory behavior, response composition | Subordinate SRS and behavior constraints | Full-system requirement ownership |
| **Data domain** | Persistence, schema/index policy, retention, lineage, migration, cache behavior | Data constraints and recoverability | UI or API interaction behavior |
| **Operations domain** | Release readiness, observability operations, reconciliation, migration safety, runbooks | Operations policy and runbooks | Functional feature behavior |
| **Product** | Short name for the Product Definition and Specification: product meaning, scope, Milestone roadmap | Product intent and delivery plan | "The spec"; "spec" means only a spec-kit `spec.md` |
| **Milestone** | Roadmap row with stable ID `M-nnn`, priority, and the SRS IDs it needs | Delivery planning, pitch ownership | Engineering themes or renumbered IDs |
| **Pitch** | One shaped bet on a Milestone (`specs/pitches/M-nnn-<slug>.md`) translating appetite, cost, and work into SR/SNR lines | Choosing and sizing delivery work | Restating requirements or holding technical design |
| **Slice** | One spec-kit feature (`specs/NNN-<slug>/spec.md`) cut from a pitch, naming the exact SRS lines it delivers | Delivery-scoped behaviour and UX acceptance | Long-lived requirement authority |
| **Master system SRS** | Authoritative cross-domain requirement baseline | SR/SNR requirements, lifecycle obligations | Domain-local implementation detail |
| **Domain SRS** | Subordinate SRS for one domain, justified per §7.4 | Domain-local specialization under the master SRS | Replacing master SRS authority |
| **Executable contract** | Machine-readable interface source of truth (e.g. OpenAPI) | Payload/schema definitions, compatibility checks | Narrative rationale and trade-offs |

The folder name `docs/domains/` is retained for continuity; its contents are domains/bounded contexts in this model, not stacks.

## 4. Lifecycle, Constitution, and Gates

Execution detail for every phase — commands, flags, extensions, troubleshooting, session handling — lives in the [SDD Spec Kit HOW-TO](SDD_SPECKIT_HOW_TO.md) (rank 6). This section fixes only the boundary between the lifecycle and long-lived documentation.

### 4.1 Delivery stages and documentation impact

| Stage | Purpose | Documentation impact |
|---|---|---|
| 1. Requirements & governance | Select the Milestone and pitch; align with the SRS baseline; check constitution constraints | Sources: Product roadmap, `specs/pitches/`, master SRS, domain SRS, constitution |
| 2. Specification & refinement | Translate approved requirements into delivery-scoped specs with acceptance scenarios | `specs/<feature>/spec.md` citing exact SRS IDs; `[NEEDS CLARIFICATION]` blocks planning |
| 3. Planning & review | Technical design, constitution-checked plan, tasks, cross-artifact analysis | `plan.md`, `tasks.md`, `data-model.md`; traceability mapping recorded; affected long-lived docs and anchors named in the plan |
| 4. Implementation & verification | Build to plan; detect phantom completion; verify against spec and constitution | Verification evidence; contract and sync artifacts updated in the same delivery cycle |
| 5. Traceability, promotion & sync | Reconcile gates, detect drift, promote stable deltas into long-lived docs | Doc-sync gate run; smallest owning doc updated (§4.2); reverse-trace reports regenerated |
| 6. Maintenance & evolution | Monitor drift; update baselines; maintain traceability | SRS change control (§7.2); freshness and anchor validity checked (§9.1) |

### 4.2 Upward promotion from delivery specs

A feature directory is a local arc42 delta during delivery. After verification, stable knowledge is promoted into the owning long-lived document — the smallest document that owns the fact:

- context, strategy, container topology → `docs/architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md` (arc42 §3–§5 L1);
- runtime sequences and workflows → `docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` (arc42 §6);
- decisions and trade-offs → `docs/architecture/DECISIONS/` or `docs/domains/*/DECISIONS/` (arc42 §9);
- domain component internals → `docs/domains/*/ARCHITECTURE*.md` / `TECHNICAL_DESIGN.md` (arc42 §5 L2, C4 L3);
- API surface → `docs/openapi.yaml` in the same change set as the API change;
- requirements → master or subordinate SRS under §7.2 change control;
- operating procedures → `docs/operations/` policy or runbooks;
- diagrams → the owning document, normalized to §5.3 notation.

Promotion before verification is prohibited, with two constitution-governed exceptions: decided UX-UI values follow Principle VIII (DDR until D9, or earlier under a Product Owner-approved plan citing the DDR), and a governing spec that forbids `docs/**` edits creates a recorded deferral — named in the plan, discharged by the next change allowed to touch those files. A deferral is never a waiver.

### 4.3 Constitution, quality gates, and traceability

The [constitution](../../.specify/memory/constitution.md) (v2.9.0: eight core principles, nine golden development rules, artifact boundaries, cross-reference precision, status semantics) is rank 1 and is cited, not restated, here. In particular, this methodology inherits from it: `docs/` owns long-lived authority and `specs/` delivery evidence; stable knowledge promotes only after verification (§4.2); `docs/openapi.yaml` is the canonical REST contract pending governed migration; section-anchor cross-references are mandatory and their validity is a sync responsibility; and status labels (Current, Implemented/gated, Target, Planned, Gap) are not interchangeable.

Quality gates apply at the phase boundaries named in the HOW-TO and Governance: constitution check at plan, cross-artifact consistency after tasks, phantom-completion and post-implementation verification after implement, and the doc-sync gate after plan, implement, and verify. The gate (`scripts/sync_spec_status.py --gate`, via `speckit.doc-sync.gate`) regenerates `specs/spec-sync-status.md`, the system and agent reverse-trace reports, and the pitch-trace block; it fails on a must-have row with no spec, a link to a nonexistent row ID, or a spec status differing from the derived status. Generated files are committed with the change that caused them; reverse links are never hand-edited.

Traceability is ID-based and the child names its parent: a slice cites its pitch and SRS lines, tasks carry row IDs, and test names carry row IDs where the convention applies (Governance §4; `specs/pitches/README.md`). Registry scope and status vocabulary are owned by Governance and the constitution, not restated here.

### 4.4 Failure modes and countermeasures

| Risk | How it shows up | Countermeasure |
|---|---|---|
| Document proliferation | Every concern gets a long-lived file nobody maintains | New long-lived docs pass §6.1; default is absorbing into an existing document |
| SRS overload | Master SRS becomes backlog, design spec, and test plan | Lightweight entries (§7.3); detail lives in slices and contracts |
| Spec bureaucracy | Small changes slowed by heavy process | Full SDD for non-trivial change; lightweight handling for small, low-risk fixes with traceability still updated |
| Duplicate authority | Same fact in SRS, design, and ADR with conflicting wording | One owner per concern (§8.2); conflicts reconciled per §8.3 |
| Unverified promotion | Planned behavior copied into long-lived docs before verification | §4.2 promotion timing and recorded deferrals |
| Tooling drift | Registry and sync reports not maintained | Sync is part of the definition of done for requirement-linked work |
| Backward pressure | Older documents act as de facto truth after reclassification | Explicit keep / merge / repurpose / retire classification (§6.3); no parallel replacements without migration intent |

## 5. Repository Documentation Structure

### 5.1 Actual structure

Documents are organized first by ownership scope, then by arc42 viewpoint and artifact type. The tree below is the actual structure; a new top-level area requires the §6.1 test and a methodology revision.

```text
docs/
  openapi.yaml                             # Canonical executable REST contract (§8.4.3)
  system/                                  # Product meaning, requirements, method (arc42 §1, §2, §10, §12)
    PRODUCT_SPECIFICATION.md               # Product: meaning, ontology, Milestone roadmap
    CONCEPTUAL_IA_MAP.md                   # Information architecture
    USER_JOURNEYS_WITH_WIREFRAMES.md       # Journeys and wireframes
    SYSTEM_REQUIREMENTS_SPECIFICATION.md   # Master SRS: SR/SNR requirement pool
    SRS_SPEC_TRACEABILITY.md               # Generated reverse trace (never hand-edited)
    REQUIREMENTS_METHOD_AND_GOVERNANCE.md  # Governance (rank 4)
    DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md  # This methodology (rank 5)
    SDD_SPECKIT_HOW_TO.md                  # SDD operation (rank 6)
  architecture/                            # Whole-system views (arc42 §3–§6, §9)
    SYSTEM_OVERVIEW_AND_BOUNDARIES.md      # Context, strategy, building blocks L1 (C4 L1–L2)
    RUNTIME_AND_INTEGRATION_FLOWS.md       # Runtime view (arc42 §6)
    DECISIONS/                             # System ADRs (ADR-SYS-*)
  domains/                                 # Domain realization (arc42 §5 L2, C4 L3)
    frontend/
      ARCHITECTURE.md  TECHNICAL_DESIGN.md # Boundaries; module realization
      DESIGN_LOCK.md  DESIGN_SYSTEM.md     # Locked design values (constitution Principle VIII)
      UX_UI_DESIGN_WORKFLOW.md             # D1–D9 design workflow
      DECISIONS/  design-decisions/        # Frontend ADRs; DDR index and workflow record
    backend/
      ARCHITECTURE.md  TECHNICAL_DESIGN.md # Boundaries; service/router realization
      api/                                 # Placeholder only; contract stays at docs/openapi.yaml
    agent/
      SOFTWARE_REQUIREMENTS_SPECIFICATION.md  # Subordinate domain SRS (§7.4)
      ARCHITECTURE_DESIGN.md  TECHNICAL_DESIGN.md
      SRS_SPEC_TRACEABILITY.md             # Generated reverse trace
      DECISIONS/                           # Agent ADRs
    data/
      ARCHITECTURE_DESIGN.md  TECHNICAL_DESIGN.md  POLICY_AND_CONSTRAINTS.md
  operations/
    OPERATIONS_AND_RELEASE_POLICY.md       # Release and operations policy
    RUNBOOKS/                              # Incident, migration, reconciliation runbooks
  testing/
    VERIFICATION_AND_TRACEABILITY_STRATEGY.md  # Verification levels and evidence gates
  research/  study-hub/                    # Non-authoritative input (§6.3), incl. redirect stubs
  spec-driven development (SDD)/           # Redirect stub for the superseded HOW-TO path
specs/
  pitches/                                 # README.md betting order; M-nnn-<slug>.md per pitch
  NNN-<slug>/                              # spec.md, plan.md, tasks.md, data-model.md, contracts/
  spec-traceability.yaml                   # Traceability registry
  spec-sync-status.md                      # Generated sync report
```

Legacy and topic areas outside this tree (for example `docs/langchain-agent/`, `docs/data/`, `docs/explorer/`, `docs/figma/`, `docs/sites/`) are non-authoritative unless a document there is explicitly registered in `AGENTS.md`'s docs map; their governing content migrates into the owning domain document under §6, and the legacy copy then becomes a redirect stub or is retired.

### 5.2 Purpose and standards stance by document type

| Document type | Location | Purpose | Stance |
|---|---|---|---|
| Product | `docs/system/PRODUCT_SPECIFICATION.md` | Meaning, ontology, Milestone roadmap; the one document linking down to SRS IDs and pitches | Practice-based |
| IA map / Journeys | `docs/system/CONCEPTUAL_IA_MAP.md`, `USER_JOURNEYS_WITH_WIREFRAMES.md` | Zones, flows, wireframes under Product ownership | Aligned |
| Master system SRS | `docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md` | Cross-domain SR/SNR pool, quality scenarios, domain allocation | Aligned (29148, 25010) |
| Governance | `docs/system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md` | Requirements chain authoring, approval, change, trace, retirement | Aligned |
| This methodology | `docs/system/DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md` | Documentation architecture and boundaries | Practice-based |
| System architecture overview | `docs/architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md` | Context, strategy, L1 building blocks | Aligned (42010, C4 L1–L2) |
| Runtime flows | `docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` | Dynamic interactions and workflows | Aligned (arc42 §6) |
| ADRs | `docs/architecture/DECISIONS/`, `docs/domains/*/DECISIONS/` | Decisions, options, trade-offs, consequences | Practice-based (Nygard) |
| Domain architecture / technical design | `docs/domains/*/ARCHITECTURE*.md`, `TECHNICAL_DESIGN.md` | How a domain realizes allocated requirements | Aligned (C4 L3) |
| Domain SRS | Only where §7.4 justifies it (agent today) | Subordinate specialized requirements | Aligned |
| Executable contracts | `docs/openapi.yaml` | Schemas and payloads without prose duplication | Conformant (OpenAPI 3.1) |
| Operations policy / runbooks | `docs/operations/` | Release, rollback, migration, incident handling | Aligned / practice-based |
| Verification strategy | `docs/testing/VERIFICATION_AND_TRACEABILITY_STRATEGY.md` | Test levels, evidence gates, requirement-to-test trace | Aligned |
| Pitches | `specs/pitches/` | Shaped bets: appetite, cost, covered SRS lines | Practice-based (Shape Up) |
| Feature specs (slices) | `specs/NNN-<slug>/` | Delivery-scoped realization and evidence | Practice-based (Spec Kit) |
| Traceability registry/reports | `specs/spec-traceability.yaml`, generated reports | Bidirectional requirement-to-delivery trace | Practice-based |
| Study / research | `docs/research/`, `docs/study-hub/` | Input that informs decisions; never authority | Practice-based |

### 5.3 Diagram and notation standards

Mermaid is the primary text-based, Git-diffable authoring format. Notation follows the document type:

| Document type | Modeling style | Format | Scope rule |
|---|---|---|---|
| System overview | C4 context (L1) and container (L2) | Mermaid C4 or stylized flowchart | Boundaries and protocols; no internal classes |
| Runtime flows | UML sequence, activity, state | Mermaid `sequenceDiagram`, `stateDiagram-v2` | Critical paths with error branches and timeouts |
| Deployment (when justified, §2.4) | C4 deployment | Mermaid / PlantUML | Environments distinguished explicitly |
| Cross-cutting concepts | Conceptual flow / class | Mermaid, tables | Pattern paired with its implementation rules |
| Domain design | C4 component (L3), UML structural/behavioral, entity views | Mermaid `C4Component`, `classDiagram`, `erDiagram` | Domain internals and local state machines |
| Feature specs | C4 code seams (L4), local flowcharts | Mermaid | Normalized to this table when promoted |
| Operations / runbooks | Swimlane flow | Mermaid flowchart with subgraphs | Decision gateways, rollback, escalation |
| ADRs | Context sketches, impact flows | Tables first; Mermaid selectively | Lightweight; no duplicated architecture diagrams |
| Contracts / registry | Schema-first | OpenAPI YAML, JSON Schema | Normative; diagrams informative only |

Diagram quality rules, for every document type:

1. Precede each non-trivial diagram with a sentence stating its scope and why the visual is needed.
2. Label state explicitly — current, target, planned, transition, or the milestone it belongs to — using the constitution's status semantics; never present target as current.
3. Name actors, systems, boundaries, and stores with §3.2 glossary terms (Product terms per Product precedence).
4. Keep reading direction predictable; split dense visuals rather than crossing lines.
5. Never rely on color alone; distinctions survive in text labels and grouping.
6. Pair a diagram that cannot stay simple with a compact table or interpretation notes.

### 5.4 Functional and non-functional requirements in the domain model

1. System functional requirements live in the master SRS as SR lines; system non-functional requirements live there as SNR lines. Both are cross-domain by default.
2. Each requirement carries domain allocation metadata: one primary owning domain, plus contributing domains (§7.3).
3. Domain documents explain realization of allocated SR/SNR lines; they do not duplicate the SRS.
4. A domain owns a separate requirement document only under §7.4.
5. Feature specs provide delivery detail and verification evidence against SRS IDs; they do not mint system requirements.

## 6. Promotion Rules

### 6.1 Promotion test for a new long-lived document

Start small and promote by need: the long-lived set stays lean, `specs/` stays rich, and stable knowledge moves up only after delivery proves it belongs there. A new long-lived document under `docs/` is created only when the author answers the test in the change description:

1. Does the information apply across multiple features or releases?
2. Does it define a stable requirement, policy, or decision future work must follow?
3. Does more than one engineering area need to reference it?
4. Would keeping it inside one feature spec make maintenance harder?
5. Can an existing system, architecture, or domain document absorb it instead of a new sibling?

Creation requires "yes" to at least one of 1–4 **and** "no" to 5, with the absorbing-document check named explicitly. Otherwise the content stays in the feature spec, the pitch, or a non-authoritative research note.

### 6.2 Promotion process

1. **Classify** the content by owner (§8.2) and lifecycle (§2.2); name the smallest owning document.
2. **Verify first** (§4.2): promote stable, verified knowledge; label anything else with its constitution status.
3. **Impact map before edits** for multi-document change: each affected document and section, the action, and any contradiction escalated to the Product Owner rather than resolved silently.
4. **Update citations in the same change set**: inbound links, section citations, `AGENTS.md` docs map, README, and instruction files move with the document; grep verifies no stale path or section remains outside historical records.
5. **Register authority**: a promoted core document carries a document-control header (version, status, owner, date, review trigger) and its rank in §1.1 terms.
6. **Approve and land as one logical change** under Governance §3; no commit, push, or PR without Product Owner approval for that action.

Worked example — this document: methodology content lived in `docs/study-hub/` (non-authoritative by location) while practice and citations treated it as governing. Promotion moved it to `docs/system/` beside Governance, assigned rank 5 in §1.1, rewrote proposal voice as in-force rules, renumbered sections cleanly with Appendix B mapping every cited old section, left a redirect stub at the old path, and updated inbound citations in the same change set.

### 6.3 Non-authoritative areas, stubs, and retirement

- `docs/research/` and `docs/study-hub/` hold research, comparisons, and proposals. They inform decisions and are cited as input, never as authority; a decision taken from them is recorded in the owning ADR, SRS, or design document.
- A **redirect stub** is a one-paragraph file at a moved document's old path naming the new location and the date of the move. Stubs stay for one release cycle after inbound citations are updated, then are deleted. A stub contains no governing content.
- Retired documents are classified explicitly — keep, merge, repurpose, retire — in the change that retires them. Delivered feature specs under `specs/` are history and are not rewritten to match new locations; stubs and Appendix B keep their citations resolvable.
- Ongoing maintenance asks three questions of every documentation change: stable source under `docs/` or delivery detail under `specs/`? Which existing document absorbs it? Do its diagrams follow §5.3?

## 7. Master System SRS Rules (As Built)

### 7.1 Purpose, outline, and families

The [master system SRS](SYSTEM_REQUIREMENTS_SPECIFICATION.md) is the authoritative upstream requirement pool: cross-domain behaviour as stable SR/SNR IDs, non-functional qualities, domain allocation, and lifecycle obligations. It is not a contract file, a domain design, a backlog, or a delivery artifact.

Its outline is: document control; purpose, scope, and intended use; related documents and governance (including precedence); system context and domain model; SR families; SNR families; allocation by domain; owned contracts and subordinate sets; verification, traceability, and change control; open issues; revision history.

Requirement families are stable namespaces, extended additively and never renumbered: SR-1 user interaction, SR-2 workspace/session/conversation, SR-3 AI-assisted response, SR-4 market/portfolio/data acquisition, SR-5 real-time delivery, SR-6 model/provider selection, SR-7 administration/operations tooling, SR-8 contract exposure, SR-9 investment lifecycle core, SR-10 authentication and session identity; SNR-1 performance, SNR-2 availability/resilience, SNR-3 security/privacy/isolation, SNR-4 data integrity/recoverability, SNR-5 observability, SNR-6 maintainability/testability, SNR-7 usability/accessibility, SNR-8 compatibility/change safety (ISO 25010 classes, arc42 §10). `SR-`/`SNR-` distinguish system lines from subordinate domain `FR-`/`NFR-` lines.

### 7.2 Versioning and change control

The SRS uses three-level versioning (Governance §§3, 5 operationalize approval and baselines):

- **Major** — breaking semantic change to approved requirements, retired or replaced families, changed master/domain precedence, major restructuring.
- **Minor** — additive requirements, approved clarifications changing expected behaviour or verification, new domain allocations, new subordinate references.
- **Patch** — editorial correction, formatting, traceability/reference updates with no meaning change.

Change flow: trigger identification → classification (clarification, additive, breaking, retirement, editorial) → impact assessment (affected IDs, domain SRSs, contracts, active slices, tests, operations docs) → decision and Product Owner approval (breaking changes, retirements, and precedence changes escalate through an ADR or explicit governance decision) → baseline update of SRS, domain SRSs, revision history, and traceability in one logical change set → downstream synchronization → verification closeout in traceability reports and in-flight slices. Retired requirements stay listed as deprecated with the retiring version; IDs are never reused (Governance §2.2).

### 7.3 Requirement entry template

Entries are lightweight, allocatable, and traceable; rationale, acceptance scenarios, sequencing, and evidence live in the delivering slice. Each entry carries:

| Field | Rule |
|---|---|
| Requirement ID | Stable, never reused (`SR-x.y.z`, `SNR-x.y.z`) |
| Title | Concise label; *(draft)* marking while not final (Governance §2.2) |
| Statement | One testable SHALL statement, EARS pattern per Governance §2.2, ending with `→` pointers to Product/IA/Journey/ADR sections where applicable |
| Priority | P0–P3, mirroring Milestone priorities (Governance §2.2) |
| Primary domain | The domain accountable for delivery coordination |
| Contributing domains | Domains participating in delivery or verification |
| Spec coverage | Delivering slice(s) and status, populated by traceability automation — never hand-maintained reverse links |

### 7.4 Subordinate domain SRS rule

A subordinate domain SRS is created only when a domain has sustained change pressure that the master SRS plus domain technical design cannot cleanly manage — the agent domain is the current justified case. It specializes without weakening or contradicting the master SRS (§8.3), uses `FR-`/`NFR-` IDs, and is registered in the master SRS's subordinate-sets section and the traceability registry before slices draw from it.

## 8. Document Boundaries and Conflict Resolution

### 8.1 Boundary rules

1. Requirements live in SRS documents, not in ADRs.
2. Decisions live in ADRs, not in SRS documents.
3. Schemas live in contracts, not in prose requirements documents.
4. Realization lives in technical design, not in the master SRS.
5. Operational steps live in runbooks, not in policy or architecture documents.
6. Delivery scope lives in `specs/`, not in long-lived system documents.
7. Product meaning lives in the Product/IA/Journeys, not in SRS, design, or pitch documents, which cite it by section or ID.

### 8.2 Boundary matrix

| Document | Alignment | Owns | Must not own |
|---|---|---|---|
| Product / IA / Journeys | Rank 2 | Meaning, ontology, Milestones, zones, flows | Requirements detail, mechanisms, delivery scope |
| Master system SRS | arc42 §1, §10 | Cross-domain behaviour, SNR qualities, allocation | API schemas, component internals, backlog |
| Governance | Rank 4 | Requirements chain method and approval | Product meaning, documentation architecture |
| This methodology | Rank 5 | Document types, boundaries, notation, promotion | Requirements, decisions, SDD commands |
| HOW-TO | Rank 6 | SDD operation | Authority or boundary rules |
| System overview | arc42 §3–§5 L1, C4 L1–L2 | Context, strategy, containers, boundaries | Class design, runbook steps |
| Runtime flows | arc42 §6 | Dynamic workflows and sequences | Static models, requirement prose |
| ADRs | arc42 §9 | Decisions, options, consequences | Requirement statements, contracts |
| Domain architecture/design | arc42 §5 L2, C4 L3 | Domain realization of allocated requirements | New system requirements, delivery task lists |
| Executable contracts (`docs/openapi.yaml`) | OpenAPI 3.1 | Schemas, payloads, compatibility | Rationale, delivery scheduling |
| Operations policy / runbooks | `docs/operations/` | Release, rollback, reconciliation, incidents | Feature behaviour, decision rationale |
| Verification strategy | `docs/testing/` | Evidence levels and gates | Behaviour requirements, design internals |
| Pitches / slices | `specs/` | Bets; delivery scope, scenarios, evidence | Long-lived authority |
| Research / study | `docs/research/`, `docs/study-hub/` | Input and analysis | Any governing rule |

### 8.3 Conflict resolution

1. **Master SRS prevails** for system outcomes, cross-domain qualities, shared interfaces, and lifecycle obligations.
2. **Domain SRS prevails** for domain-local specialization that does not weaken or contradict the master SRS.
3. **Executable contracts prevail** for schema shape; prose is reconciled to the contract.
4. **Higher rank prevails** across kinds (§1.1): constitution over Product over ADRs over Governance over this methodology over the HOW-TO.
5. **Conflicts trigger reconciliation, not silent override**: update the prevailing document, add the cross-reference, or record the resolution in an ADR or governance decision, in the same change set where feasible.
6. **No delivery against unresolved competing baselines**: active slices cite the reconciled baseline so traceability stays coherent.

### 8.4 Domain boundaries

#### 8.4.1 Agent domain

The [agent SRS](../domains/agent/SOFTWARE_REQUIREMENTS_SPECIFICATION.md) is the subordinate requirement document for agent reasoning, tool orchestration, and memory behaviour. It carries no implied full-system responsibility; system outcomes stay in the master SRS.

#### 8.4.2 Frontend domain

Frontend authority runs `docs/domains/frontend/ARCHITECTURE.md`, then `DECISIONS/` ADRs, then `TECHNICAL_DESIGN.md`, with `DESIGN_LOCK.md`/`DESIGN_SYSTEM.md` and DDRs governed by constitution Principle VIII. A frontend subordinate SRS exists only if §7.4 pressure appears; user-visible obligations otherwise live in the master SRS, Journeys, and design documents.

#### 8.4.3 Backend domain

The backend domain owns its realization and the external API contract. The canonical contract is `docs/openapi.yaml`; `docs/domains/backend/api/` is an empty placeholder, and any move there is a governed migration updating references, validation paths, CI/scripts, and contributor guidance in one change set. Backend design explains route/service/repository layering and never duplicates contract schemas.

#### 8.4.4 Data domain

The data domain owns persistence realization and policy — consistency, retention, lineage/provenance, migration, checkpoint boundaries — in `ARCHITECTURE_DESIGN.md`, `TECHNICAL_DESIGN.md`, and `POLICY_AND_CONSTRAINTS.md`. A separate data SRS is created only under §7.4.

#### 8.4.5 Operations and maintenance

`docs/operations/OPERATIONS_AND_RELEASE_POLICY.md` is the policy layer — release readiness, rollback, reconciliation, migration safety, observability obligations, deprecation, documentation freshness — and `RUNBOOKS/` holds the executable steps. Policy states expectations; runbooks state procedures; neither defines feature behaviour.

## 9. Conformance Checklist and Exceptions

### 9.1 Agent-runnable conformance checklist

Run against the change set before requesting approval. Every item passes, or §9.2 records the waiver. Evidence is the command output or the named section, not an assertion.

**Authority and placement**

- [ ] The change names its governing sources by rank (§1.1) and section anchor; no research/study document is cited as authority.
- [ ] Each edited fact has one home (§8.2); higher layers are cited by ID/anchor, not restated.
- [ ] Any new long-lived document records the §6.1 test answers, including the absorbing-document check.
- [ ] Status labels (Current / Implemented-gated / Target / Planned / Gap) match the constitution's semantics; target is never written as current.

**Links, citations, and drift**

- [ ] Every relative link in edited files resolves to an existing file; every section citation names a heading that exists.
- [ ] Renamed or moved documents: `grep -rn '<old-path>' docs specs .github README.md AGENTS.md` returns only historical records and the redirect stub.
- [ ] Renumbered sections: inbound `§` citations updated in the same change set (Appendix B for this promotion).
- [ ] No stale counts, versions, or installed-state claims are introduced; volatile facts cite their verifying source or are omitted.

**Requirements and traceability (when SRS, pitch, or slice content changes)**

- [ ] Requirement entries follow §7.3 and Governance §2.2 (EARS, stable IDs, draft marking); change class and version bump follow §7.2.
- [ ] Slice headers list exact SRS IDs; registry rows and statuses follow Governance §4.
- [ ] Doc-sync gate run after plan/implement/verify as applicable; generated reports committed with the change; reverse links not hand-edited.

**Diagrams and terminology**

- [ ] Diagrams follow §5.3 for the document type, carry state labels, and use glossary/Product terms.
- [ ] Glossary use matches §3.2; product terms match the Product ontology.

**Change hygiene**

- [ ] `git diff --check` passes; the diff contains only the approved scope.
- [ ] Impact map (§6.2) was approved before multi-document edits; contradictions found were escalated, not silently resolved.
- [ ] Commit, push, and PR each have explicit Product Owner approval; frontend-touching changes pass the full Frontend CI gate before the approval request.

### 9.2 Exception and waiver path

1. A waiver is requested in the impact map or plan, naming the rule waived (section), the scope, the reason, and the expiry or discharge condition.
2. Only the Product Owner approves a waiver. Approval is recorded where future readers will find it: the affected document's header or revision history, the governing ADR, or the slice plan's complexity tracking.
3. The constitution cannot be waived by this path; constitution exceptions follow the constitution's own amendment and recorded-deferral rules. A recorded deferral (§4.2) is the correct instrument when a governing spec forbids the edit itself.
4. An expired or recurring waiver triggers review of this methodology (document-control review trigger): either the rule changes by revision, or the waiver ends.
5. Unrecorded deviation is non-conformance, however small.

## 10. Revision History

| Version | Date | Author | Notes |
|---|---|---|---|
| 1.0 | 2026-12-29 | Product Owner (Phan Duy) | Promoted to Core/Authoritative at `docs/system/` from `docs/study-hub/project-documentation-and-specification-methodology.md` v1.3: precedence fixed (§1.1), proposal voice removed, sections renumbered cleanly (Appendix B), structure and links updated to the actual repository, lifecycle/constitution material compressed to citations of the constitution and HOW-TO, SRS rules stated as built, conformance checklist and waiver path added |

## Appendix A. Adoption History (Informative)

The methodology began as a proposal (2026-04-01) for a domain-oriented documentation model with the master SRS as upstream requirement pool, and was revised through v1.3 (2026-10-19): SDD lifecycle and quality-gate integration, constitution governance wording, SRS versioning and precedence, the canonical glossary, arc42/C4/ISO 42010 harmonization with notation policy, delegation of SDD execution detail to the HOW-TO, and the Product → Pitch → SRS → slice → code chain. Adoption proceeded by need rather than by generating the full tree: Governance and the master SRS were established first, existing strong documents were reclassified into domain homes, subordinate documents (backend, data, operations, testing) were added where delivery pressure persisted, and stable knowledge was promoted out of feature work after verification. By late 2026 the runtime, backend, and data documents were authored under this methodology while it still lived in the non-authoritative study hub — the contradiction this promotion resolves. Phase plans from the proposal era are history; §6 states the standing rules they produced.

## Appendix B. Section Map From the Superseded Document (Transitional)

Old = `docs/study-hub/project-documentation-and-specification-methodology.md` v1.3. New = this document. Update inbound citations to the new section; this appendix is removed once no citation of the old numbering remains outside historical records.

| Old § | Old heading | New § |
|---|---|---|
| Document Control, §1, §3 | Control, executive summary, objectives | Document Control, §1, §2.1 |
| §2 | Problem statement | Appendix A (history) |
| §4 | Related documents | §1.2 |
| §5, §5.1, §5.2 | Documentation model, SDD role | §2.1 |
| §5.3 | Long-lived vs. delivery-scoped | §2.2 |
| §5.4 | Design principles | §2.3 |
| §5.5 | Tripartite framework (ISO 42010, arc42, C4) | §2.4 |
| §6, §6.1 | Standards stance | §3.1 |
| §6.2 | Canonical glossary | §3.2 |
| §7, §7.1, §7.2 | SDD lifecycle integration, stages | §4, §4.1 |
| §7.3 | arc42 upward promotion engine | §4.2 |
| §7.4 | SRS as upstream pool and baseline lifecycle | §4.1, §7.1, §7.4 (subordinate-SRS rule) |
| §8, §8.1 | Constitution governance | §4.3 |
| §8.2 | Quality gate chain | §4.3 |
| §8.3 | Traceability automation | §4.3 |
| §8.4 | Pitfalls and tradeoffs | §4.4 |
| §9, §9.1 | Target documentation structure, file tree | §5, §5.1 |
| §9.2 | Purpose and stance by document type | §5.2 |
| §9.3 | Diagram and notation standards | §5.3 |
| §9.4 | FR/NFR in the domain model | §5.4 |
| §9.5 | Promotion rules for new long-lived documents | §6.1 |
| §10, §10.1, §10.2 | Master SRS purpose and outline | §7.1 |
| §10.3 | SRS versioning and change control | §7.2 |
| §10.4, §10.5 | SR and SNR families | §7.1 |
| §10.6 | Requirement entry template | §7.3 |
| §10.7 | Example allocation | §7.3 (fields); examples retired |
| §11, §11.1 | Boundary rules | §8, §8.1 |
| §11.2 | Boundary matrix | §8.2 |
| §11.3 | Master/domain SRS conflict resolution | §8.3 |
| §11.4.1–§11.4.5 | Agent, frontend, backend, data, operations boundaries | §8.4.1–§8.4.5 |
| §12.1 | Start small, promote by need | §6.1 |
| §12.2, §12.3, §12.4 | Generation phases 1–3 | Appendix A (history); standing rule §6 |
| §12.5 | Promote stable knowledge out of feature work | §4.2, §6.2 |
| §12.6 | Ongoing maintenance rule | §6.3 |
| §13 | Summary recommendation | §2.1, §6.1 |
| §14 | Revision history | §10, Appendix A |
