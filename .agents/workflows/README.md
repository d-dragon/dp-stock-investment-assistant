# Agentic SDD Workflow Cards (`.agents/workflows/`)

Progressive-disclosure cards for executing work on **dp-stock-investment-assistant** across Antigravity, Claude Code, Grok Build, and Copilot.

Instead of loading hundreds of kilobytes of methodology docs into context, **pick your lane below, open one card, load only the anchors and 1–3 canonical skills it names, run `agent_check.py`, and update `handoff.md`**.

---

## 1. Change Lanes & Phase Cards

```mermaid
flowchart LR
    T["Incoming Task"] --> Q{"Changes SRS, OpenAPI, ADR, or UX row?"}
    Q -->|No| FIX["Fix Lane (lane-fix.md) -> Implement + Test + specs/FIX_LOG.md + agent_check"]
    Q -->|Docs / ADR only| DOC["Docs / Architecture -> governing skill + anchor/Mermaid check + sync gate"]
    Q -->|Feature / UX slice| S1["1. Specify (phase-specify.md)"]
    S1 --> S2["2. Clarify & Plan (phase-clarify-plan.md)"]
    S2 --> S3["3. Tasks & Analyze (phase-tasks-analyze.md)"]
    S3 --> S4["4. Implement (phase-implement.md)"]
    S4 --> S5["5. Cross-Vendor Verify (phase-verify.md)"]
    S5 --> S6["6. Sync & Promote (phase-sync.md)"]
```

| Card | Purpose | Exit Artifact(s) | Exit Gate |
|---|---|---|---|
| [`deliver-pitch.md`](deliver-pitch.md) | End-to-end Pitch + Slice delivery (in-chat `speckit.dp-sdd.deliver` or headless `specify workflow run sdd-feature-delivery`) | `delivery-brief.json`, `delivery-state.json`, full spec→sync artifacts, `handoff.md` | `python scripts/agent_check.py --scope all --feature <dir>` |
| [`SKILL_ROUTER.md`](SKILL_ROUTER.md) | Canonical skill router, duplicate alias resolution, danger classes, and Spec Kit upgrade-hygiene rules | — | — |
| [`SPECKIT_CLI_RUNBOOK.md`](SPECKIT_CLI_RUNBOOK.md) | Spec Kit `1.5.1` CLI setup, upgrades, multi-agent integrations, `assess` commands, and troubleshooting | — | — |
| [`lane-fix.md`](lane-fix.md) | Bug, typo, test, or tooling fix with zero requirement/contract/ADR/UX-row impact | Code + regression test + 1 row in `specs/FIX_LOG.md` | `python scripts/agent_check.py --scope <affected>` |
| [`phase-specify.md`](phase-specify.md) | Draft slice `spec.md` from pitch + SRS (+ Storybook ref if UX rows claimed) | `specs/<feature>/spec.md`, `handoff.md` | `python scripts/agent_check.py --scope spec` |
| [`phase-clarify-plan.md`](phase-clarify-plan.md) | Close ambiguities with attributed decisions and author `plan.md` | Updated `spec.md`, `plan.md` (+ `research.md`/`data-model.md`), `handoff.md` | `python scripts/agent_check.py --scope spec` (+ sync gate if mapped) |
| [`phase-tasks-analyze.md`](phase-tasks-analyze.md) | Produce row-tagged `tasks.md`, run `analyze`, and run cross-vendor `fleet.review` | `tasks.md`, `analysis.md`, `handoff.md` | `python scripts/agent_check.py --scope spec` |
| [`phase-implement.md`](phase-implement.md) | Implement tasks respecting layer seams and offline tests | Code + tests + checked `tasks.md` + `handoff.md` | `python scripts/agent_check.py --scope <backend\|frontend\|all>` |
| [`phase-verify.md`](phase-verify.md) | **Different vendor** runs `verify-tasks.run` + `verify.run` (+ browser parity pass for UX) | `review.md` (with reviewer model), `.verify-done`, `handoff.md` | `python scripts/agent_check.py --scope all` |
| [`phase-sync.md`](phase-sync.md) | Refresh `spec-traceability.yaml`, sync reports, `openapi.yaml`, `docs/`, pitch progress | Synced reports + promoted `docs/` + refreshed `state.yaml` | `python scripts/agent_check.py --scope all` |
| [`handoff-template.md`](handoff-template.md) | Template for `specs/<feature>/handoff.md` | Copy into `specs/<feature>/handoff.md` on phase close | — |

---

## 2. Authority Docs Map

Authority flows strictly top-down: **Product & System SRS → Constitution → System Architecture & Accepted ADRs → Domain Architecture / Technical Design & Executable Contracts**.

| Tier | Domain / Concern | Authoritative Files |
|---|---|---|
| **1. Product & System Requirements** | Product ontology (§4.6), glossary (§0.2), roadmap Milestones `M-nnn` (§5.3) | `docs/system/PRODUCT_SPECIFICATION.md` *(called **Product**; `PRODUCT_CAPABILITIES[Reserved].md` is non-authoritative north-star material)* |
| | Workspace zones Z1–Z4 & layout lock (§2.6) | `docs/system/CONCEPTUAL_IA_MAP.md` |
| | User journeys (`J-TFI-1`, `J-TFI-2`, `J-TFI-1.1`) & wireframes (`W1–W6`, `W2b–W2g`) | `docs/system/USER_JOURNEYS_WITH_WIREFRAMES.md` |
| | Master functional (`SR-`) & non-functional (`SNR-`) requirements | `docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md` |
| | Requirements chain, pitches, slice headers, bot roles (§6) | `docs/system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md` |
| **2. Constitution, Governance & Methodology** | Non-negotiable engineering, AI-safety, memory/tool, anchor, & UX-UI rules (Principles I–VIII; prevails on principle conflicts) | `.specify/memory/constitution.md` |
| | Documentation architecture, ISO 42010/arc42/C4/25010 stances, Canonical Glossary, boundary matrix, upward promotion, & diagram policy | `docs/system/DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md` |
| | Requirements chain (`Product → Pitch → SRS → Slice`), EARS rules, pitch/slice templates, betting table, & roles | `docs/system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md` |
| | SDD change lanes, Dual-Mode Pitch Delivery, cross-vendor verification, status taxonomy, persistence policy, & Spec Kit `1.5.1` hygiene | `docs/system/SDD_AND_SPECKIT_OPERATING_GUIDE.md` |
| **3. System Architecture & ADRs** | System principles (`AP-1`–`AP-8`), solution strategy, C4 containers, security | `docs/architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md` |
| | Dynamic sequence flows, SSE streaming, agent/tool runtime lifecycles | `docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` |
| | System ADRs (`ADR-SYS-001` Accepted in part; `004` Accepted; `002`, `003`, `005` Proposed) | `docs/architecture/DECISIONS/` |
| **4. Domain Design & Contracts** | **Frontend** (read ahead of local code): boundaries → ADRs `001–005, 007, 008` → technical design → UX workflow & DDRs | `docs/domains/frontend/ARCHITECTURE.md`, `docs/domains/frontend/DECISIONS/`, `docs/domains/frontend/TECHNICAL_DESIGN.md`, `docs/domains/frontend/UX_UI_DESIGN_WORKFLOW.md`, `docs/domains/frontend/design-decisions/` |
| | **Backend** & canonical REST schema | `docs/domains/backend/ARCHITECTURE.md`, `docs/domains/backend/TECHNICAL_DESIGN.md`, `docs/openapi.yaml` |
| | **Agent** architecture, SRS (`FR-`/`NFR-`), ADRs `001–005`, memory & technical design | `docs/domains/agent/ARCHITECTURE_DESIGN.md`, `docs/domains/agent/SOFTWARE_REQUIREMENTS_SPECIFICATION.md`, `docs/domains/agent/DECISIONS/`, `docs/domains/agent/TECHNICAL_DESIGN.md`, `docs/domains/agent/AGENT_MEMORY_TECHNICAL_DESIGN.md` |
| | **Data** architecture, policy/constraints, technical design | `docs/domains/data/ARCHITECTURE_DESIGN.md`, `docs/domains/data/POLICY_AND_CONSTRAINTS.md`, `docs/domains/data/TECHNICAL_DESIGN.md` |
| | **Operations & Testing** | `docs/operations/OPERATIONS_AND_RELEASE_POLICY.md`, `docs/testing/VERIFICATION_AND_TRACEABILITY_STRATEGY.md` |
| **Non-Authoritative** | Research, benchmarks, study-hub, proposals, derived `.specify/memory/architecture*.md`, `.agents/memory/*` | Inform exploration only; never override Tiers 1–4 |

*(Operational CLI commands, multi-agent install flags, and troubleshooting: [`.agents/workflows/SPECKIT_CLI_RUNBOOK.md`](SPECKIT_CLI_RUNBOOK.md).)*

---

## 3. Cross-Vendor Review Policy

To prevent single-model blind spots, **the vendor that writes an artifact MUST NOT verify it**:

| Phase Gate | Rule | Suggested Pairings (Pool: Antigravity, Claude Code, Grok Build) |
|---|---|---|
| `speckit.fleet.review` (after `tasks.md`, before `implement`) | Reviewer vendor != Plan/Tasks author vendor | Claude writes → Antigravity or Grok reviews (or vice-versa) |
| `speckit.verify.run` (after `implement`, before `Verified`) | Reviewer vendor != Implementation author vendor | Record `Writer: <vendor/model>` and `Reviewer: <vendor/model>` at top of `specs/<feature>/review.md` |

---

## 4. Maintenance After a Spec Kit CLI Upgrade

If `specify` CLI or an extension upgrade modifies `.specify/` or managed skill directories:
1. Never hand-edit `.agents/skills/`, `.github/skills/`, `.grok/skills/`, or `.claude/skills/`. Use `specify integration upgrade <key>` and `specify extension update`.
2. Confirm `git` extension remains disabled (`specify extension list`; if re-enabled, run `specify extension disable git`).
3. Confirm local extension `dp-sdd` (`tools/speckit-extensions/dp-sdd/`) and `verify` are enabled and healthy (`specify extension list`), and `specify workflow info sdd-feature-delivery` passes.
4. Run `python scripts/agent_check.py --scope all`.
