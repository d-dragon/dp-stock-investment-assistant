# Documentation and Specification Methodology

## Document Control

| Field | Value |
|---|---|
| **Document Type** | Authoritative Documentation & Specification Governance Standard (Authority Tier 2) |
| **Status** | Active Baseline (`v2.0.0`) — promoted from `docs/study-hub/` and aligned with Agentic SDD |
| **Owner** | Requirements and Delivery Lead drafts; Product Owner approves |
| **Last Updated** | 2027-01-01 |
| **Applies To** | All long-lived baselines (`docs/`), delivery artifacts (`specs/`), executable contracts (`docs/openapi.yaml`), and AI coding agent surfaces (`AGENTS.md`, `.agents/`) |
| **Companion Authorities** | [Project Constitution](../../.specify/memory/constitution.md) (`v2.10.0`), [Requirements Method and Governance](REQUIREMENTS_METHOD_AND_GOVERNANCE.md), [SDD and Spec Kit Operating Guide](SDD_AND_SPECKIT_OPERATING_GUIDE.md), [UX-UI Design Workflow](../domains/frontend/UX_UI_DESIGN_WORKFLOW.md) |

---

## 1. Purpose, Authority Hierarchy & Conflict Precedence

This document defines **what documentation artifacts exist in this repository, which standard each follows, who owns each concern, how diagrams are modeled, and how verified delivery knowledge promotes into long-lived baselines**. Operational execution mechanics live in [SDD and Spec Kit Operating Guide](SDD_AND_SPECKIT_OPERATING_GUIDE.md) and [`AGENTS.md`](../../AGENTS.md).

### 1.1 Authority Hierarchy

Authority flows strictly top-down across four normative tiers. Non-authoritative material informs exploration only and never overrides Tiers 1–4.

| Tier | Concern | Authoritative Files |
|---|---|---|
| **Tier 1 — Product & System Requirements** | Product meaning, ontology, Milestones (`M-nnn`), IA zones, user journeys, and system requirements (`SR-` / `SNR-`) | [Product](PRODUCT_SPECIFICATION.md), [System SRS](SYSTEM_REQUIREMENTS_SPECIFICATION.md), [IA Map](CONCEPTUAL_IA_MAP.md), [Journeys & Wireframes](USER_JOURNEYS_WITH_WIREFRAMES.md) |
| **Tier 2 — Constitution, Governance & Methodology** | Non-negotiable engineering/AI/UX-UI principles (I–VIII); documentation architecture, requirements method, and SDD operating policy | [Constitution](../../.specify/memory/constitution.md) *(prevails on principle conflicts)*, **this document**, [Requirements Method & Governance](REQUIREMENTS_METHOD_AND_GOVERNANCE.md), [SDD & Spec Kit Operating Guide](SDD_AND_SPECKIT_OPERATING_GUIDE.md) |
| **Tier 3 — System Architecture & ADRs** | Cross-domain boundaries, C4 L1–L2 views, dynamic flows, and accepted system decisions | [System Overview & Boundaries](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md), [Runtime & Integration Flows](../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md), [System ADRs](../architecture/DECISIONS/) |
| **Tier 4 — Domain Design, Contracts & Verification** | Bounded-context architecture, technical design (C4 L3), accepted domain ADRs, UX-UI `DDR-nnn` records, REST/SSE schema, ops & verification policy | `docs/domains/*/{ARCHITECTURE*,TECHNICAL_DESIGN,POLICY_AND_CONSTRAINTS}.md`, `docs/domains/*/DECISIONS/`, [UX-UI Workflow](../domains/frontend/UX_UI_DESIGN_WORKFLOW.md), [`docs/openapi.yaml`](../openapi.yaml), [Ops Policy](../operations/OPERATIONS_AND_RELEASE_POLICY.md), [Verification Strategy](../testing/VERIFICATION_AND_TRACEABILITY_STRATEGY.md) |
| **Operational Execution Layer** | Concise agent rulebook, phase cards, skill router, CLI runbook, and path-scoped coding rules | [`AGENTS.md`](../../AGENTS.md), [`.agents/workflows/`](../../.agents/workflows/README.md), `CLAUDE.md`, `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md` |
| **Non-Authoritative Inputs** | Research, benchmarks, proposals, study notes, assessments, derived 4+1 views, live working memory | `docs/research/`, `docs/study-hub/`, `*_PROPOSAL*`, `.specify/assessments/`, `.specify/memory/architecture*.md`, `.agents/memory/*` |

### 1.2 Conflict Precedence Rules

1. **Constitution prevails on principles:** If any methodology, spec, or design conflicts with [Constitution](../../.specify/memory/constitution.md) Principles I–VIII, Constitution wins until formally amended.
2. **Master System SRS prevails on system outcomes:** End-to-end behavior, cross-domain obligations, and `SNR-` qualities belong to [System SRS](SYSTEM_REQUIREMENTS_SPECIFICATION.md). Subordinate domain SRSs may specialize domain-local rules without contradicting or weakening the master SRS.
3. **Executable contracts prevail on schema shape:** When prose and [`docs/openapi.yaml`](../openapi.yaml) disagree on wire payloads, status codes, or schema fields, the executable contract prevails immediately and prose must be reconciled.
4. **One home per fact — reconcile, never silently override:** Contradictions trigger reconciliation of the authoritative source and dependent cross-references rather than parallel competing truths.
5. **No delivery against conflicting baselines:** Active specs must not advance past planning while unresolved baseline contradictions remain open.

---

## 2. Documentation Architecture & Standards Stance

### 2.1 Standards Stance & arc42 / C4 Mapping

The repository combines **ISO/IEC/IEEE 42010** (stakeholders, concerns, viewpoints, views, decision rationale), **arc42** (12-section canvas distributed across repo folders to avoid monolithic docs), **C4 Model** (L1 Context → L4 Code/Seams), **ISO/IEC/IEEE 29148** (requirements), **ISO/IEC 25010** (quality attributes `SNR-1`–`SNR-8`), **OpenAPI 3.1** (**Conformant** schema contract), and **WCAG 2.2 AA** (accessibility baseline). All non-contract docs are **Aligned** or **Practice-Based** (no formal certification claimed).

| arc42 Section | Visual / Standard Role | Current Authoritative Location | Status |
|---|---|---|---|
| **§1 Introduction & Goals** | Business context, stakeholders, top goals | [Product](PRODUCT_SPECIFICATION.md) + [System SRS](SYSTEM_REQUIREMENTS_SPECIFICATION.md) | Current |
| **§2 Architecture Constraints** | Principles I–VIII, golden rules, governance | [Constitution](../../.specify/memory/constitution.md) + [System Overview](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md) | Current |
| **§3 Context & Scope** | C4 Level 1 (System Context) | [System Overview](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md) | Current |
| **§4 Solution Strategy** | Core patterns, SSE, modular monolith, agent strategy | [System Overview](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md) | Current |
| **§5 Building Block View** | C4 L2 (Container) + C4 L3 (Domain Components) | L1: [System Overview](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md)<br>L2: `docs/domains/*/{ARCHITECTURE*,TECHNICAL_DESIGN}.md` | Current |
| **§6 Runtime View** | UML Sequence / State flows (SSE, agent loops, ELT) | [Runtime & Integration Flows](../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md) | Current |
| **§7 Deployment View** | C4 Deployment, Docker/Helm/Terraform topology | `docs/architecture/DEPLOYMENT_AND_INFRASTRUCTURE.md` *(interim: `IaC/` + [System Overview](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md))* | Planned |
| **§8 Cross-Cutting Concepts** | Auth/isolation, memory LTM/STM, caching, telemetry | [System Overview §4.7](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#47-cross-cutting-concepts) *(dedicated doc planned when size warrants)* | Current (inline) |
| **§9 Architecture Decisions** | Nygard-style ADRs (ISO 42010 rationale) | [System ADRs](../architecture/DECISIONS/) + `docs/domains/*/DECISIONS/` | Current |
| **§10 Quality Requirements** | ISO 25010 quality scenarios (`SNR-1`–`SNR-8`) | [System SRS](SYSTEM_REQUIREMENTS_SPECIFICATION.md) | Current |
| **§11 Risks & Technical Debt** | Architectural risks, constraints, debt register | [System Overview §4.8](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#48-risks) *(dedicated doc planned when size warrants)* | Current (inline) |
| **§12 Glossary** | Normative repository taxonomy | **This document (§3)** + [Product §0.2](PRODUCT_SPECIFICATION.md) | Current |

### 2.2 Repository Structure (Current vs Target)

| Area | Path | Lifecycle & Ownership |
|---|---|---|
| **System baselines** | `docs/system/` | Long-lived: `PRODUCT_SPECIFICATION.md`, `SYSTEM_REQUIREMENTS_SPECIFICATION.md`, `CONCEPTUAL_IA_MAP.md`, `USER_JOURNEYS_WITH_WIREFRAMES.md`, `REQUIREMENTS_METHOD_AND_GOVERNANCE.md`, `DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md`, `SDD_AND_SPECKIT_OPERATING_GUIDE.md` |
| **System architecture** | `docs/architecture/` | Long-lived: `SYSTEM_OVERVIEW_AND_BOUNDARIES.md`, `RUNTIME_AND_INTEGRATION_FLOWS.md`, `DECISIONS/` *(target: split §7/§8/§11 docs only when sustained pressure justifies)* |
| **Bounded-context domains** | `docs/domains/{frontend,backend,agent,data}/` | Long-lived domain realization (`ARCHITECTURE*`, `TECHNICAL_DESIGN.md`, `POLICY_AND_CONSTRAINTS.md`, `DECISIONS/`, frontend `UX_UI_DESIGN_WORKFLOW.md` & `design-decisions/DDR-*.md`, subordinate agent `SOFTWARE_REQUIREMENTS_SPECIFICATION.md`) |
| **Executable contracts** | `docs/openapi.yaml` | Current canonical REST/SSE contract *(target domain move to `docs/domains/backend/api/openapi.yaml` only under a governed migration)* |
| **Operations & Testing** | `docs/operations/`, `docs/testing/` | Long-lived policies, runbooks, and verification strategy |
| **Delivery artifacts** | `specs/` | Delivery-scoped: `pitches/`, `NNN-<slug>/` (`spec.md`, `plan.md`, `tasks.md`, `review.md`, `.verify-done`, `delivery-state.json`, `handoff.md`), `FIX_LOG.md`, `spec-traceability.yaml`, `spec-sync-status.md` |
| **Spec Kit runtime & extensions** | `.specify/`, `tools/speckit-extensions/` | Supporting runtime/workflows (`.specify/`) + project-owned local extensions (`tools/speckit-extensions/`, e.g. `dp-sdd`) |
| **Agent execution & live memory** | `AGENTS.md`, `.agents/workflows/`, `.agents/memory/` | Execution cards/runbooks (`.agents/workflows/`) + non-authoritative 3-file working memory (`state.yaml`, `knowledge.md`, `gotchas.md`) |
| **Research & Study** | `docs/research/`, `docs/study-hub/` | Non-authoritative studies, benchmarks, and proposals |

---

## 3. Canonical Glossary

Contributors and AI agents MUST use these terms consistently across all `docs/` and `specs/`:

| Term | Canonical Meaning | Must Not Be Used For |
|---|---|---|
| **Product** | [Product Definition and Specification](PRODUCT_SPECIFICATION.md): product meaning, ontology, and Milestones (`M-nnn`) | Calling it "the Spec" (`spec` means only a Spec Kit `spec.md`) |
| **Milestone** | Stable roadmap row `M-nnn` with priority, required SRS IDs, and linked pitches | Ad-hoc engineering themes or renumbered IDs |
| **Pitch** | Shaped bet on a Milestone (`specs/pitches/M-nnn-<slug>.md`) bounding appetite, cost, slices, and SRS lines | Restating SRS prose or holding technical design |
| **Slice** | Delivery-scoped Spec Kit feature (`specs/NNN-<slug>/spec.md`) cut from a pitch | Long-lived requirement authority |
| **Master System SRS** | [System SRS](SYSTEM_REQUIREMENTS_SPECIFICATION.md): authoritative `SR-` / `SNR-` pool allocated to domains | Detailed payload schemas or implementation algorithms |
| **Domain SRS** | Subordinate SRS for a complex bounded context (currently Agent `FR-` / `NFR-`) | Overriding Master System SRS |
| **Domain / Bounded Context** | Ownership unit (`frontend`, `backend`, `agent`, `data`, `operations`) grouping coherent responsibilities | Technology stack labels (React, Flask, MongoDB) |
| **Layer** | Technical tier inside a domain (`routes → services → repositories → DB`, `app → features → platform`) | Cross-domain ownership |
| **ADR** | Architecture Decision Record (`ADR-SYS-nnn`, `ADR-FRONTEND-nnn`, `ADR-AGENT-nnn`) capturing durable choices & trade-offs | Functional requirements or UX layout specs |
| **DDR** | UX-UI Design Decision Record (`DDR-nnn` under `docs/domains/frontend/design-decisions/`) governed by Principle VIII | Architecture decisions (ADRs) or SRS requirements |
| **Executable Contract** | Machine-readable interface truth (`docs/openapi.yaml`, JSON Schema) | Narrative trade-off prose |
| **Fix Lane** | Lightweight path (`.agents/workflows/lane-fix.md` + `specs/FIX_LOG.md`) for fixes with zero SRS/contract/ADR/UX-row impact | Requirement, contract, ADR, or UX-row changes |
| **Live Agent Memory** | 3-file working cache (`.agents/memory/{state.yaml,knowledge.md,gotchas.md}`) | Normative requirements, governance, or architecture authority |

---

## 4. Document Ownership & Boundary Matrix

| Artifact | Lifecycle | Owns | Must Not Own |
|---|---|---|---|
| **Product** (`docs/system/PRODUCT_SPECIFICATION.md`) | Long-lived | Product vision, ontology, Milestones (`M-nnn`), roadmap links | Technology stack choices, API schemas, delivery tasks |
| **Master System SRS** (`docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md`) | Long-lived | Cross-domain `SR-` / `SNR-` (ISO 25010), domain allocation, lifecycle obligations | Wire schemas, module internals, feature task lists |
| **System Architecture** (`docs/architecture/*.md`) | Long-lived | C4 L1–L2 boundaries, container topology, dynamic runtime flows, cross-cutting mechanisms, risks | Class/code internals, feature backlogs, runbook steps |
| **ADRs** (`docs/**/DECISIONS/`) | Long-lived | Irreversible / architecture-significant decisions, alternatives, consequences | Requirements prose, API schemas, implementation tutorials |
| **Domain Technical Design** (`docs/domains/*/TECHNICAL_DESIGN.md`) | Long-lived | C4 L3 component realization, module boundaries, state/persistence/interface mapping | New system-wide requirements, competing API schemas |
| **UX-UI DDRs & Locks** (`docs/domains/frontend/design-decisions/`) | Long-lived (UX) | Decided UX-UI options (`D1–D9`), Storybook captures, lock refs | Backend/architecture decisions, SRS authority |
| **Executable Contracts** (`docs/openapi.yaml`) | Long-lived | Normative HTTP/SSE request & response schemas, status codes, validations | Business rationale, architectural trade-off prose |
| **Operations & Verification** (`docs/operations/`, `docs/testing/`) | Long-lived | Release policy, runbooks, test pyramid, traceability & evidence rules | Feature behavior requirements, component internals |
| **Pitches & Feature Specs** (`specs/pitches/`, `specs/NNN-*/`) | Delivery-scoped | Appetite/bets, Given/When/Then acceptance, plan/data-model deltas (C4 L4), tasks, verification & delivery state | Permanent system authority after verification |
| **Fix Log** (`specs/FIX_LOG.md`) | Rolling log | Audit lines for Fix-Lane changes with zero SRS/contract/ADR/UX impact | Feature scope or requirement changes |
| **Research & Study** (`docs/research/`, `docs/study-hub/`) | Supporting | Benchmarks, option comparisons, exploration proposals | Binding requirements, decisions, or governance |

---

## 5. Multi-Modeling Notation & Diagram Quality Policy

Mermaid is the default Markdown-diffable authoring format; notation MUST match the document type and abstraction level.

| Document Type | Primary Notation | Preferred Format | Scope Guidance |
|---|---|---|---|
| **System Overview & Boundaries** | C4 L1 Context & L2 Container | Mermaid (`C4Context`, `C4Container`, clean `flowchart`) | External actors, containers, protocols; no internal classes |
| **Runtime & Integration Flows** | UML Sequence / State | Mermaid (`sequenceDiagram`, `stateDiagram-v2`) | Critical paths, SSE streams, tool loops, timeouts & error branches |
| **Domain Technical Design** | C4 L3 Component + UML / ER | Mermaid (`flowchart`, `classDiagram`, `erDiagram`) | Domain modules, state machines, persistence entities |
| **Operations & Runbooks** | BPMN-style swimlanes / flows | Mermaid `flowchart` with subgraphs | Human gates, rollback triggers, escalation paths |
| **ADRs, SRS & Governance** | Tables first | Markdown tables; small Mermaid flowcharts selectively | Keep visuals lightweight and single-abstraction |
| **Feature Specs (`specs/`)** | Local C4 L4 deltas / flows | Lightweight Mermaid | Rewrite to destination notation policy before promoting into `docs/` |

**Normative Diagram & Reference Quality Rules** (enforced by `scripts/agent_check.py`):
1. Precede every non-trivial diagram with one sentence naming its scope and explicitly label state (`current-state`, `target-state`, `transition-state`) when not obvious.
2. Never place literal `;` inside Mermaid `sequenceDiagram` labels or notes (`GOTCHA-001` — breaks Mermaid parser; use `,` or `—`). Keep `alt`/`opt`/`loop`/`subgraph` blocks balanced with `end`.
3. Use canonical glossary names (§3), predictable flow direction (`LR` or `TB`), and never convey meaning by color alone.
4. Cross-references targeting `docs/` in `specs/` MUST use repo-relative Markdown links with section-level `#anchors` (`Constitution` anchor-precision rule).

---

## 6. Upward Promotion, Subordinate SRS & Change Control

### 6.1 arc42 Upward Promotion Rules

Delivery specs (`specs/NNN-*/`) act as temporary local deltas. Promote knowledge upward into `docs/` **only after implementation and cross-vendor verification pass** (except ADRs / Technical Design coordination updates explicitly approved in-flight):

| Verified Delivery Learning | Target Long-Lived Owner | Preferred Maintenance Skill |
|---|---|---|
| Container / context / cross-cutting / risk change | `docs/architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md` | `research-to-architecture-adr` |
| Cross-domain runtime or streaming flow | `docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` | `research-to-architecture-adr` |
| Durable architectural choice or trade-off | `docs/architecture/DECISIONS/` or `docs/domains/*/DECISIONS/` | `research-to-architecture-adr` |
| Domain module, schema, or state realization | `docs/domains/*/TECHNICAL_DESIGN.md` | `technical-design-manager` |
| REST / SSE payload or endpoint change | `docs/openapi.yaml` | Same delivery cycle (Golden Rule 9) |
| Decided UX-UI tokens / lock promotion (`D9`) | `DESIGN_LOCK.md`, `DESIGN_SYSTEM.md`, `tokens/source` | Only at D9 after verification (Principle VIII) |

**New long-lived doc gate:** Before creating a new file under `docs/`, confirm the content spans multiple features/releases, defines a stable policy/decision/design, and cannot be absorbed cleanly into an existing authority doc.

### 6.2 Subordinate SRS & SRS Entry Schema

- **Subordinate SRS rule:** Create a domain-specific SRS (like `docs/domains/agent/SOFTWARE_REQUIREMENTS_SPECIFICATION.md`) only when sustained domain complexity exceeds what the Master System SRS plus domain `TECHNICAL_DESIGN.md` can cleanly manage.
- **Lightweight SRS entry schema:** Each `SR-x.y.z` / `SNR-x.y.z` entry in [System SRS](SYSTEM_REQUIREMENTS_SPECIFICATION.md) carries: `ID` (stable, never reused), `Type` (FR/NFR), `Title`, `Statement` (EARS `SHALL`/`MUST`), `Priority` (`P0–P3`), `Primary Owning Domain`, `Contributing Domains`, `Linked Domain Docs / Contracts`, and `Spec Coverage Status` (generated via traceability). Acceptance scenarios and task detail stay in `specs/`.

### 6.3 Versioning & Change Control

Authoritative SRS and methodology baselines use three-level SemVer:
- **Major (`X.0.0`)** — breaking semantic changes, retired requirement families, changed precedence rules, or structural baseline overhaul.
- **Minor (`0.X.0`)** — additive requirements, behavior-changing clarifications, new domain allocations, or new governance capabilities.
- **Patch (`0.0.X`)** — editorial cleanup, formatting, or reference/anchor repairs that preserve normative meaning.

**Seven-step change-control flow:** `1. Trigger` → `2. Classification (Major/Minor/Patch)` → `3. Impact Map (point → target doc/section → action)` → `4. Product Owner Approval` → `5. Baseline Update` → `6. Downstream Sync (specs, contracts, traceability, inbound links)` → `7. Verification Closeout` (`python scripts/agent_check.py --scope all` + `python scripts/sync_spec_status.py --gate`).

---

## 7. Governance Alignment & Revision History

- **Non-negotiable principles:** [`.specify/memory/constitution.md`](../../.specify/memory/constitution.md) (`v2.10.0`).
- **Requirements & Pitch templates / roles:** [`docs/system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md`](REQUIREMENTS_METHOD_AND_GOVERNANCE.md).
- **SDD & Spec Kit delivery standard:** [`docs/system/SDD_AND_SPECKIT_OPERATING_GUIDE.md`](SDD_AND_SPECKIT_OPERATING_GUIDE.md).
- **Agent execution surface:** [`AGENTS.md`](../../AGENTS.md) and [`.agents/workflows/README.md`](../../.agents/workflows/README.md).

| Version | Date | Author | Summary |
|---|---|---|---|
| `0.1`–`1.3` | 2026-04-01 – 2026-10-19 | Copilot / Codex / Antigravity / Requirements Lead | Drafted and iterated under `docs/study-hub/project-documentation-and-specification-methodology.md` (ISO 42010/arc42/C4/25010 harmonization, glossary, notation policy, Product → Pitch → SRS → Slice chain). |
| `2.0.0` | 2027-01-01 | Antigravity (approved by Product Owner) | Promoted from `docs/study-hub/` to authoritative Tier 2 baseline under `docs/system/`; converted from proposal tense to ultra-lean normative policy; aligned with Constitution `v2.10.0`, real current-vs-target repo layout, Fix Lane, Dual-Mode Pitch Delivery, UX-UI DDRs, Live Agent Memory, and `agent_check.py` gates. |
