# Spec-Driven Development (SDD) & Spec Kit Operating Guide

## Document Control

| Field | Value |
|---|---|
| **Document Type** | Authoritative SDD & Spec Kit Operating Standard (Authority Tier 2) |
| **Status** | Active Baseline (`v2.0.0`) — promoted from `docs/spec-driven development (SDD)/spec-kit HOW-TO.md` and aligned with Agentic SDD |
| **Owner** | Requirements and Delivery Lead drafts; Product Owner approves |
| **Spec Kit Baseline** | `specify-cli >= 1.5.1` (default integration `agy`; multi-agent pool: Antigravity, Claude Code, Grok Build, GitHub Copilot, Muse Code) |
| **Last Updated** | 2027-01-01 |
| **Companion Authorities** | [Project Constitution](../../.specify/memory/constitution.md) (`v2.10.0`), [Documentation & Specification Methodology](DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md), [Requirements Method & Governance](REQUIREMENTS_METHOD_AND_GOVERNANCE.md), [UX-UI Design Workflow](../domains/frontend/UX_UI_DESIGN_WORKFLOW.md) |
| **Operational Runbooks** | [`AGENTS.md`](../../AGENTS.md), [`.agents/workflows/deliver-pitch.md`](../../.agents/workflows/deliver-pitch.md), [`.agents/workflows/SKILL_ROUTER.md`](../../.agents/workflows/SKILL_ROUTER.md), [`.agents/workflows/SPECKIT_CLI_RUNBOOK.md`](../../.agents/workflows/SPECKIT_CLI_RUNBOOK.md) |

---

## 1. Purpose, Scope & Artifact Authority Map

This document defines the **normative Spec-Driven Development (SDD) operating standard** for `dp-stock-investment-assistant`: how work enters the right change lane, how pitches become verified slices, which quality and cross-vendor gates block advancement, and how Spec Kit is customized without breaking upgrades. Day-to-day CLI commands, prompt invocation syntax, and troubleshooting live in [`.agents/workflows/SPECKIT_CLI_RUNBOOK.md`](../../.agents/workflows/SPECKIT_CLI_RUNBOOK.md).

| Location | Role | Authority Level | Governance Rule |
|---|---|---|---|
| `specs/NNN-<slug>/` | Governed feature delivery slices (`spec.md`, `plan.md`, `tasks.md`, `review.md`, `.verify-done`, `delivery-brief.json`, `delivery-state.json`, `handoff.md`) | **Canonical (delivery)** | Primary record for all feature work; never store governed specs under `.specify/specs/`. |
| `specs/pitches/` | Shaped bets (`M-nnn-<slug>.md`) & betting-table order (`README.md`) | **Canonical (bets)** | Owned by [Governance §2.3](REQUIREMENTS_METHOD_AND_GOVERNANCE.md#23-pitch-template-l15); pitch progress updates only after `verify` + sync gate. |
| `specs/FIX_LOG.md` | Rolling Fix-Lane audit log | **Canonical (Fix Lane)** | One line per Fix-Lane change with zero SRS/contract/ADR/UX-row impact. |
| `specs/spec-traceability.yaml` & `specs/spec-sync-status.md` | Machine-readable RTM & generated sync status | **Canonical (traceability)** | Never hand-edit `# BEGIN/END GENERATED: pitch-trace` or `spec-sync-status.md`; regenerate via `sync_spec_status.py --gate`. |
| [`docs/openapi.yaml`](../openapi.yaml) | Public REST / SSE contract | **Canonical (schema)** | Mandatory sync target whenever API payloads or routes change. |
| `tools/speckit-extensions/` | Project-owned local Spec Kit extensions (e.g. `dp-sdd`) | **Canonical (extensions)** | Installed via `specify extension add --dev`; source of truth for custom SDD commands. |
| `.specify/` | Spec Kit runtime, templates, workflows, registries, `.specify/assessments/` | **Supporting (runtime)** | Supports tooling & Phase 0 discovery; never overrides `docs/` or `specs/`. |
| `.agents/workflows/` & `.agents/memory/` | Progressive-disclosure phase cards & 3-file working cache | **Operational / Non-authoritative** | Guides agent execution; live memory never overrides `docs/` or Constitution. |

---

## 2. Change Lanes & Entry Routing

Not every change needs a full Spec Kit feature folder. Agents MUST classify incoming work into one of four lanes before editing:

```mermaid
flowchart LR
    IN["Incoming Work"] --> Q{"Touches SRS, OpenAPI,<br/>ADR, or UX row?"}
    Q -->|No| FIX["Fix Lane<br/>lane-fix.md + specs/FIX_LOG.md"]
    Q -->|Long-lived docs / ADR only| DOC["Docs / ADR Propagation<br/>research-to-architecture-adr /<br/>technical-design-manager"]
    Q -->|New idea needs discovery| P0["Phase 0 Optional<br/>speckit.assess.* / UX-UI D1-D5"]
    P0 --> FULL["Full SDD Delivery<br/>Pitch + Slice -> Verified & Synced"]
    Q -->|Feature / UX slice| FULL
```

| Lane | Eligibility | Required Artifacts & Exit Gate |
|---|---|---|
| **1. Fix Lane** | Bug fix, typo, test hardening, or tooling change with **zero** impact on SRS (`SR-`/`SNR-`), `docs/openapi.yaml`, Accepted ADRs, or pitch UX rows (`Sn-Dk`). | Code + regression test + 1 row in `specs/FIX_LOG.md` + `python scripts/agent_check.py --scope <affected>`. |
| **2. Docs / Architecture Propagation** | Promoting research/proposals or syncing verified implementation into `docs/` without new feature code. | Impact map first + `research-to-architecture-adr` or `technical-design-manager` + `agent_check.py --scope docs`. |
| **3. Phase 0 Discovery & Pre-Spec UX-UI** | Optional idea validation (`speckit.assess.*` under `.specify/assessments/<slug>/`, verdict `go`/`needs-clarification`/`kill`) OR pre-spec UX-UI loop (`D1–D5` producing decided `DDR-nnn` under [UX-UI Workflow](../domains/frontend/UX_UI_DESIGN_WORKFLOW.md)). | Discovery/DDR records only; `go` informs Product/Pitch/SRS and never bypasses Phase 1–6 governance. |
| **4. Full Governed SDD Delivery** | Any feature slice, contract change, or UX design row (`Sn-Dk`) under a Pitch or quick slice (`<= 2 days`). | Full `specs/NNN-<slug>/` lifecycle (§3) through Cross-Vendor Verify, Sync Gate, and PO Pre-Commit Gate. |

---

## 3. Governed SDD Lifecycle & Dual-Mode Pitch Delivery

### 3.1 End-to-End SDD Lifecycle

Every governed feature slice moves through eight ordered phases. `speckit.converge` runs **after implementation and before cross-vendor verification** so verification evaluates a complete, converged build.

```mermaid
flowchart LR
    P0["0. Intake &<br/>Pre-Spec Gates"] --> P1["1. Specify &<br/>Clarify"]
    P1 --> P2["2. Plan &<br/>Post-Plan Sync"]
    P2 --> G1{{"Gate 1:<br/>Spec + Plan"}}
    G1 --> P3["3. Tasks, Analyze<br/>& Fleet Review"]
    P3 --> P4["4. Implement,<br/>Tests & Converge"]
    P4 --> P5["5. Cross-Vendor<br/>Verify"]
    P5 --> P6["6. Sync &<br/>Promote docs/"]
    P6 --> G2{{"Gate 2:<br/>PO Pre-Commit"}}
```

| Phase | Canonical Commands / Scripts | Required Artifacts | Hard Exit Gate |
|---|---|---|---|
| **0. Intake & Pre-Spec** | `scripts/sdd_pitch_intake.py`, `create-new-feature.ps1`, `scripts/sdd_delivery_state.py init`, `storybook-design-reference` *(if UX `Sn-Dk`)* | `delivery-brief.json`, `delivery-state.json`, `handoff.md` | Blocks on `main`/`master`, `Cut` pitch, or Tier `D` UX row without decided `DDR-nnn` (Principle VIII). |
| **1. Specify & Clarify** | `speckit.specify`, `speckit.clarify` | `spec.md` (front matter `pitch`, `slices`, `rows`, `deferred_rows`, optional `ddr`; `## Clarifications`) | `agent_check.py --scope spec`; PO policy `[NEEDS CLARIFICATION]` items resolved or explicitly deferred. |
| **2. Plan & Post-Plan Sync** | `speckit.plan`, `speckit.doc-sync.gate` | `plan.md` (+ `research.md`, `data-model.md`, `contracts/` as needed; Constitution Check I–VIII) | `agent_check.py --scope spec --feature <dir>` + `sync_spec_status.py --gate`; **Gate 1** in `checkpoint`/`gated`. |
| **3. Tasks, Analyze & Review** | `speckit.tasks`, `speckit.analyze`, `speckit.fleet.review` *(cross-vendor)* | Row-tagged `tasks.md` (`[P]` markers), analysis & review output | Bounded review fix loop (max 2); zero CRITICAL/FAIL findings; `agent_check.py --scope spec`. |
| **4. Implement & Converge** | `speckit.implement`, `sdd-scope-tests.ps1`, `speckit.converge` | Scoped code & offline tests, checked `tasks.md` | Bounded self-heal loop (max 3); scope tests + `agent_check.py --scope <scope> --feature <dir>` (hard scope-isolation guard). |
| **5. Cross-Vendor Verify** | `speckit.verify-tasks.run`, `speckit.verify.run` *(different vendor)* | `review.md` (Writer + Reviewer models; browser Storybook pass if UX), `.verify-done` | Bounded remediation loop (max 2); zero phantom tasks; zero unaccepted CRITICAL/HIGH findings. |
| **6. Sync & Upward Promote** | `speckit.doc-sync.gate`, `technical-design-manager`, `research-to-architecture-adr` | Updated `spec-traceability.yaml`, `spec-sync-status.md`, `docs/openapi.yaml`, promoted `docs/`, pitch progress, refreshed `state.yaml` | `sync_spec_status.py --gate` + `agent_check.py --scope all --feature <dir>`. |
| **7. Final Pre-Commit Gate** | `handoff.md` summary + diff stat | Complete evidence package | **Gate 2 (UNCONDITIONAL):** Stop before any `git commit`, `git push`, PR, or branch delete without explicit PO approval. |

### 3.2 Dual-Mode Pitch-to-Completed Delivery

Both execution modes share one deterministic Python core (`scripts/sdd_pitch_intake.py`, `scripts/sdd_delivery_state.py`, `scripts/agent_check.py`) so behavior, guardrails, and state remain identical across IDE and CLI workflows:

| Dimension | Mode 1 — In-Chat Conductor | Mode 2 — Headless Spec Kit Workflow |
|---|---|---|
| **Entrypoint** | Local Spec Kit extension `speckit.dp-sdd.deliver` / `speckit.dp-sdd.resume` | Native workflow `.specify/workflows/sdd-feature-delivery/workflow.yml` (`v2.0.0`) via `scripts/run_sdd_delivery.ps1` or `specify workflow run sdd-feature-delivery` |
| **Best For** | Interactive IDE sessions (Antigravity, Claude Code, Grok Build, Copilot, Muse) with isolated subagents per phase | Hands-off CLI automation with fresh process context per phase and crash-resumable `.specify/workflows/runs/<run_id>/state.json` |
| **Autonomy Modes** | `checkpoint` *(default: Gate 1 + Gate 2)*, `gated` *(every phase)*, `unattended` *(Gate 2 only; hard blockers still pause)* | Same three modes (`checkpoint` default) |
| **State & Retries** | `specs/<feature>/delivery-state.json` + auto-rendered `handoff.md` (separate from Companion `.spec-context.json`); caps `review=2`, `implement=3`, `verify=2` | Same state file & retry caps via `do-while` steps |
| **Scope Isolation** | `agent_check.py --feature <dir>` hard-fails if changed files violate pitch `forbidden_paths` (e.g. `frontend/` in Backend Spec 1; `src/` or `docs/` in Frontend Spec 2) | Same deterministic gate inside `implement-loop` and `sync-final` |

---

## 4. Quality Gates, Cross-Vendor Verification & Command Normalization

### 4.1 Quality Gate & Cross-Vendor Policy

- **Cross-vendor invariant (mandatory):** The agent vendor that authors a plan/tasks or implementation MUST NOT be the sole verifier for `speckit.fleet.review` or `speckit.verify.run`. Both `Writer: <vendor/model>` and `Reviewer: <vendor/model>` MUST be recorded at the top of `specs/<feature>/review.md`.
- **In-chat cross-vendor resolution:** `sdd_delivery_state.py detect-reviewers` checks PATH for a second vendor CLI; if present, it dispatches Verify automatically. Otherwise the conductor pauses cleanly at `awaiting_vendor_handoff` with `/speckit-dp-sdd-resume <feature>` for a second vendor (unless the PO explicitly authorizes `--same-vendor-fresh-subagent` for an isolated zero-history subagent).
- **Mandatory deterministic gates:** `scripts/agent_check.py` (anchors, Mermaid, spec front matter, frontend boundaries, scope isolation, `git diff --check`) and `python scripts/sync_spec_status.py --gate` (`speckit.doc-sync.gate`) are hard blockers; `speckit.understanding.validate`, `speckit.security-review.*`, `speckit.architecture-guard.*`, and `speckit.harness.*` are optional confidence gates unless promoted for a risky change.

### 4.2 Canonical Command Normalization

Always invoke the **Canonical Command** (exact host syntax differs by integration: hyphenated `/speckit-*` in Antigravity/Claude/Grok vs dotted `speckit.*` in Copilot/workflow YAML; full router in [`.agents/workflows/SKILL_ROUTER.md`](../../.agents/workflows/SKILL_ROUTER.md)):

| Concern | Canonical Command | Retired / Non-Canonical Alias |
|---|---|---|
| End-to-end pitch delivery / resume | `speckit.dp-sdd.deliver` / `speckit.dp-sdd.resume` | Ad-hoc multi-phase prompts |
| Document-spec sync gate | `speckit.doc-sync.gate` (`python scripts/sync_spec_status.py --gate`) | `speckit.sync` / `speckit.sync.analyze` *(not enabled)* |
| Pre-implementation plan review | `speckit.fleet.review` | `speckit.review` |
| Phantom completion / final verification | `speckit.verify-tasks.run` / `speckit.verify.run` | `speckit.verify-tasks` / `speckit.verify` |
| Health / traceability / resume helpers | `speckit.doctor`, `speckit.validate`, `speckit.companion.resume` | `speckit.speckit-utils.{doctor,validate,resume}` |
| Git & issue write commands | **Approval-gated / Disabled** (`git` disabled via `specify extension disable git`) | Never auto-invoke `speckit.git.*` or `speckit.taskstoissues` |

---

## 5. Feature Status Taxonomy & Spec Persistence Policy

### 5.1 Approved Feature Status Vocabulary

Every `specs/NNN-<slug>/spec.md` MUST carry `**Status**: <Status>` using only this vocabulary (validated by `agent_check.py`):

| Status | Meaning | Minimum Required Evidence |
|---|---|---|
| `Draft` | Initial specification authored; clarification incomplete | `spec.md` with valid front matter and `#anchor` links |
| `Clarified` | Blocking ambiguities resolved or explicitly deferred | `## Clarifications` recorded with decision owner |
| `Planned` | Technical plan accepted and synced | `plan.md` with Constitution Check + post-plan sync gate pass |
| `Implemented` | Tasks and tests complete; final verification pending | All `tasks.md` boxes `[x]` + passing scope tests + `agent_check.py` |
| `Verified` | Passed cross-vendor verification and final sync gate | `review.md` (Writer + Reviewer) + `.verify-done` + `sync_spec_status.py --gate` PASS |
| `Backfilled` | Spec authored retroactively to restore governance on existing code | Cites source implementation evidence; reconciled before new scope |
| `Superseded` | Historical record replaced by a newer spec | Links replacement spec and documents traceability transfer |

### 5.2 Spec Persistence Policy (`Flow-back` → `Flow-forward`)

- **While active (`Draft` → `Implemented`) — Flow-back:** Implementation and planning discoveries may refine `tasks.md`, `plan.md`, and `spec.md`, provided all artifacts are reconciled before the next gate and never silently violate accepted SRS or Constitution rules.
- **After `Verified` — Flow-forward:** Completed `specs/NNN-<slug>/` folders become immutable historical evidence. New requirements open a new linked slice spec; enduring architecture, contract, and design truth flows forward into `docs/` per [Methodology §6.1](DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md#61-arc42-upward-promotion-rules).

---

## 6. Spec Kit Upgrade-Safe Customization & Multi-Agent Governance

- **Regular agent pool:** Antigravity (`agy`, current default), Claude Code (`claude`), Grok Build (`grok`), GitHub Copilot (`copilot`), and Muse Code (`muse`), all anchored on root [`AGENTS.md`](../../AGENTS.md) with thin vendor shims (`CLAUDE.md`, `.github/copilot-instructions.md`).
- **Managed skill-tree rule (mandatory):** **NEVER hand-edit or script-sync `.agents/skills/`, `.github/skills/`, `.grok/skills/`, or `.claude/skills/`.** Those directories are owned by `specify` CLI and manifest-tracked under `.specify/integrations/*.manifest.json` and `.specify/extensions/.registry`.
- **Four official upgrade-safe customization surfaces:**
  1. **Templates:** `.specify/templates/overrides/` or local Presets (`specify preset add --dev`).
  2. **Project SDD commands & hooks:** Local extensions under `tools/speckit-extensions/<id>/` installed via `specify extension add --dev` (e.g. `dp-sdd`).
  3. **Workflows:** Project-owned `.specify/workflows/sdd-feature-delivery/workflow.yml` or workflow overlays (`.specify/workflows/overlays/`).
  4. **Disabling unwanted hooks:** Native `specify extension disable <id>` (e.g. `specify extension disable git`; never hand-edit `.specify/extensions.yml`).
- **Named worktree & commit safety:** Agent edits use a named git worktree on the assigned branch (`main`/`master` is strictly protected; `create-new-feature.ps1` in `1.5.1` does not switch git branches). Commits, pushes, PRs, and branch deletions always require explicit Product Owner approval.
- **Live agent memory:** Agents bootstrap from the 3-file cache in `.agents/memory/` (`state.yaml` generated via `scripts/agent_state.py`, `knowledge.md`, `gotchas.md`), re-checking authoritative `docs/` before edits.
- **CLI setup, upgrades & troubleshooting:** See [`.agents/workflows/SPECKIT_CLI_RUNBOOK.md`](../../.agents/workflows/SPECKIT_CLI_RUNBOOK.md).

---

## 7. Revision History

| Version | Date | Author | Summary |
|---|---|---|---|
| `1.x` | 2026-03 – 2026-12 | Copilot / Codex / Antigravity | Maintained as `docs/spec-driven development (SDD)/spec-kit HOW-TO.md` (18-step SDD reference, Spec Kit `0.12.0`, Codex/Copilot integration runbooks). |
| `2.0.0` | 2027-01-01 | Antigravity (approved by Product Owner) | Promoted to authoritative Tier 2 baseline under `docs/system/SDD_AND_SPECKIT_OPERATING_GUIDE.md`; refactored to ultra-lean normative standard (`specify 1.5.1`, Fix Lane, Dual-Mode Pitch Delivery `dp-sdd` + `sdd-feature-delivery` v2.0.0, `converge` before cross-vendor `verify`, upgrade-safe customization surfaces, hard `agent_check.py` scope isolation); extracted CLI commands & troubleshooting to `.agents/workflows/SPECKIT_CLI_RUNBOOK.md`. |
