# Live Agent Knowledge — DP Stock Investment Assistant

> **NON-AUTHORITATIVE WORKING MEMORY.** Owner / maintainer: coding agents; authority: Phan Duy (Product Owner).
> Cited source documents (`docs/`, `.specify/memory/constitution.md`, `specs/`) and current repository code always win.

## Memory Layout & Protocol (3-File Split)

Live agent memory in `.agents/memory/` is split by rate of change so durable facts never mix with stale branch snapshots:

| File | Role | How it updates |
|---|---|---|
| `.agents/memory/knowledge.md` *(this file)* | Durable product ontology, IA zones, lifecycle, roadmap milestones, key requirement semantics, and operating rules | Hand-updated when durable domain understanding or rules change |
| `.agents/memory/state.yaml` | Volatile repo state: branch, HEAD, dirty-file count, live doc versions, feature spec statuses/next phases, and pitch ranking | **Generated only** via `python scripts/agent_state.py` (also run by `agent_check.py`). Never hand-edit |
| `.agents/memory/gotchas.md` | Concise `symptom -> rule -> check` lessons learned | Append when a non-obvious trap is hit; promote to an automated check after repeats |

*(Archived snapshot: `.agents/memory/archive/PROJECT_MEMORY_EXPORT_2026-12-22.md` is historical only; the former `wt-lead-agent-memory` fallback mirror is retired.)*

### Start-of-session load protocol
1. Read `.agents/memory/state.yaml` (or run `python scripts/agent_state.py` to refresh it) for current doc versions, active specs, and pitch ranking.
2. Read the relevant sections of `.agents/memory/knowledge.md` and scan `.agents/memory/gotchas.md` for your target surface.
3. Open the matching workflow card in `.agents/workflows/` and the governing `docs/` anchors it names. If this file conflicts with an authoritative doc or code reality, follow the authority and fix this file.

### End-of-session update protocol
1. Run `python scripts/agent_state.py` (or `python scripts/agent_check.py`) so `state.yaml` reflects current repo artifacts.
2. Record new durable domain knowledge here (supersede wrong statements; never copy authoritative prose at length; never store secrets or `.env` values).
3. Record reusable traps in `.agents/memory/gotchas.md`. Keep the change log below to the last 5 one-line entries (full history lives in git).
4. Never commit or push without Phan's explicit approval.

---

## Authoritative Document Roots

*(Live version numbers are tracked in `.agents/memory/state.yaml` under `document_versions`.)*

- **Product** (working product SSOT, glossary §0.2, normative ontology §4.6, roadmap §5.3): `docs/system/PRODUCT_SPECIFICATION.md` *(Note: `docs/system/PRODUCT_CAPABILITIES[Reserved].md` is north-star charter material, not a parallel backlog.)*
- **Master System SRS**: `docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md`
- **Conceptual IA Map** (zones + layout lock §2.6): `docs/system/CONCEPTUAL_IA_MAP.md`
- **User Journeys with Wireframes**: `docs/system/USER_JOURNEYS_WITH_WIREFRAMES.md`
- **Requirements Method & Governance**: `docs/system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md`
- **Documentation & Specification Methodology (Tier 2)**: `docs/system/DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md`
- **SDD & Spec Kit Operating Guide (Tier 2)**: `docs/system/SDD_AND_SPECKIT_OPERATING_GUIDE.md`
- **Project Constitution (Tier 2 — prevails on principles)**: `.specify/memory/constitution.md`

---

## 1. What the Product Is

Cognitive AI-powered Investment Workspace for Vietnamese retail investors and active traders. Two cooperating layers:

- **Platform**: Workspace + UX/UI, AI Agents + Memory + Tools, Data/Information. Enables work; **never owns investment meaning**.
- **Investment Core**: Insights, Thesis + Principles, Decision + Journal, Portfolio, Monitoring. Holds investment meaning.

Lifecycle: `Insights -> Thesis -> Decision -> Portfolio -> Monitoring -> Journal`.
An optional **Investment Case** can bind Core objects into one narrative thread; it owns no lifecycle stage.
Outcomes + Journal feed Thesis and Memory through the **Intelligence Loop**.

- **Primary persona — TFI (Techno-Fundamental Investor)**: fundamentals decide *what* to own; technicals time entries/adds/stops; deliberately AI-native. Secondary: Active Retail Investor; later: Learning Investor, Mentor/Reviewer.
- **Core principles**: Vietnam-first, globally extensible; process over prediction; Platform enables, Core means; evidence over opinion; Dual-Track workspace; Multi-stance Thesis; AI is advisory (final stances, Decisions, and Journal are user-owned; accepted AI output is tagged `AI-assisted`; market facts carry provenance); User Memory Profile is private to the user.

---

## 2. Core Ontology (`Product §4.6` — Normative, Frozen)

1. **Decision gate**: explicit promotion gate (pre-mortem checklist) between Track A Research Sandbox and Track B Execution Portfolio. Not a state of the Thesis. Checklist is fixed when the gate opens; Pass requires every mandatory item met; Fail lists unmet items.
2. **Outcomes**: **Pass** and **Fail**. Pass creates a **Position** together with its Decision record. Fail = checklist not met; user action is **Revise** -> back to Working Thesis (no separate Fail button; gate offers `Pass -> Position` and `Revise`).
3. **Position**: Track B execution-risk object (size, stop, official book), created **only** by Pass. Fail never creates a Position and never mutates Portfolio risk.
4. **Thesis states**: Working Thesis (Sandbox, before Pass); attaches to Position after Pass as "why we hold". **Living Thesis** is the capability name (versioned, parallel Bull/Bear), not a stage. Multi-stance lives *inside* the Thesis, never as a track.
5. **Investment Case**: optional narrative binder / dossier thread; can start anytime; not born at Pass; not the Position; never required. Case-on / Case-off is independent of Pass/Fail.
6. **Distinctness**: `Thesis != Position != Case`. Dual-Track is Sandbox vs Portfolio only.

---

## 3. Lifecycle & Workspace Zones (`IA §2.6` — Normative)

- **6 Product stages vs 4 Phase-1 Workspace stages**: Insights (P1), Thesis / Working Thesis (P1), Decision / Decision gate (P1), Portfolio / Position (P1), Monitoring (light status on Position in P1; full view P2), Journal (P2). Backward moves allowed with a recorded reason.
- **Z1 Left sidebar** (left of Z3): narrow single zone, no sub-zones. Shows Dual-Track (Track A Research Sandbox / Track B Execution Portfolio, both always visible, active marked) and the 4 Lifecycle stages as conceptual status. Track != stage.
- **Z2 Top chrome**: symbol/instrument, active Core domain, Position cue after Pass, Case chip only when Case-on, right-corner utilities slot. Thin strip; never holds main work; never includes Z1.
- **Z3 Main workspace** (wide): active Core object or Decision gate; on Track A also the docked price chart. Stage transitions happen via Z3 CTAs (`Continue to Working Thesis`, `Go to Decision gate`, `Pass -> Position`, `Revise`).
- **Z4 AI companion**: explains/drafts/retrieves; never replaces Core objects or turns the product back into chat-only.
- **Sandbox chart lock**: on Track A, Z3 docks an exploratory price-chart market anchor sharing Z3 with Insights / Working Thesis. Yields at Decision gate (`SR-1.3.4`, owned by M-006); Track B does not auto-apply the chart rule.

---

## 4. Scope Boundaries & Roadmap Milestones (`Product §5.3`)

- **Out of scope through v1.5**: automated order execution / direct brokerage; guaranteed performance / alpha claims; social/copy trading; full multi-broker aggregation beyond optional import; tax/formal financial advice; non-equity asset classes first-class early; ultra-low-latency trading infra.
- **Phase 1 (MVP) P0**: `M-000` Platform foundation (identity + FE shell) -> `M-001` Adaptive Visual Canvas -> `M-002` Vietnam-first symbol intake & sourced evidence with provenance -> `M-003` Insights foundation -> `M-004` Dual-Track Workspace IA -> `M-005` Living Thesis Builder v1 + Multi-stance -> `M-006` Basic Decision gate + checklist -> `M-007` Basic Portfolio view + Position after Pass. **P1**: `M-008` Basic AI Reasoning Assistant; `M-009` Saved layout presets.
- **Phase 2 (v1)**: `M-010` Monitoring signals + drift; `M-011` Event briefings; `M-012` Journal foundation; `M-013` AI Memory; `M-014` Enhanced company-level 360 (incl. deferred P1 company fundamentals `SR-4.1.2`).
- **Phase 3 (v1.5)**: `M-015`..`M-019`. **Phase 4 (v2+)**: `M-020`..`M-024`. Milestone IDs are stable and never renumbered.

---

## 5. Requirements & Delivery Mechanics

- **Authority & traceability chain**: `Product (M-nnn)` -> `Pitch (specs/pitches/M-nnn-<slug>.md)` -> `SRS (SR-/SNR-, domain FR-/NFR-)` -> `Spec Kit slice (specs/NNN-<slug>/spec.md -> plan -> tasks)` -> `code + tests`. Children name parents; reverse links (`specs/spec-traceability.yaml` `pitch-trace`, `specs/spec-sync-status.md`, SRS traceability reports) are generated by `python scripts/sync_spec_status.py --gate` and never hand-edited.
- **Terminology**: `Product` = `docs/system/PRODUCT_SPECIFICATION.md`. `spec` = only a Spec Kit `spec.md`.
- **Key requirement invariants**:
  - `SR-1.3.1` 4 zones Z1–Z4 + both tracks visible; `SR-1.3.2` context preserved on switch (M-001 S2); `SR-1.3.4` chart yields at gate (M-006); `SR-1.3.5` Sandbox docked chart POC (Frontend SHALL NOT compute reference/ceiling/floor price bands; attribution required).
  - `SR-1.4.1` modular 4-slot shell; `SR-1.4.2` in-session context (`sessionRef` = Backend session + conversation ID, no duplicate backend thread in FE state).
  - `SR-4.1.1` / `SR-4.2.1` Vietnam symbol directory + indices + persisted work-item attachment + on-demand EOD context (`M-002-A`); `SR-4.4.1`–`4.4.4`, `SR-9.1.3`, `SNR-3.2.2`, `SNR-3.3.1`, `SNR-4.1.1` user-submitted evidence, source approval, pre-auth `HttpOnly` cookie isolation, and Z3 provenance desk (`M-002-B`).
  - `SR-5.1.2` HTTPS + SSE streaming delivery (`SR-5.2.x` WebSocket requirements are **Superseded**).
  - `SNR-6.1.3` backend pytest coverage >= 56%; `SNR-7.1.1` viewport 768–1920 px (1920 primary); `SNR-7.2.1` WCAG 2.2 AA.
- **Language & formatting (`Constitution Principle VIII`)**: UI chrome defaults to English through `t()` (incl. `"AI"`, `"Verified"`, `"Sample"`, `"Today"`, `"Candle HH:mm"`). Market data, insight/evidence content, and AI answers stay Vietnamese. Prices in thousands of VND with dot decimal (`25.30` = 25,300 VND), percentages `+6.98%`, share volume and VND totals comma-grouped (`1,234,500`), standard `vi-VN` dates.
- **Journeys**: `J-TFI-1` Pass -> Position (`W2b -> W3b -> W4 -> W6`); `J-TFI-2` Fail -> Revise (`W2b -> W3b -> W4 -> W5`, no Position); `J-TFI-1.1` M-002 intake & evidence frames (`W2b–W2g`).

---

## 6. Operating Rules Digest (`AGENTS.md` is authoritative)

- **Worktree discipline**: Default to a named git worktree on the assigned branch. Edit the primary worktree **only** when Phan explicitly requests and authorizes it for the current task (inspect `git status`/diff first, preserve pre-existing changes, touch only requested files). Never touch `main`/`master`.
- **Approval gates**: No commits, pushes, PRs, branch deletions, or GitHub issue generation without Phan's explicit approval for that action. Cross-vendor review is required for `fleet.review` and `verify.run` (record reviewer model in `review.md`).
- **Backend**: `routes -> services -> repositories -> DB` wired through factories; absolute imports from `src` root; `db.command("listCollections")` (never `list_collection_names()`); config cascade `config.yaml -> config.{APP_ENV}.yaml -> env -> Key Vault`; structured logging (never `print`).
- **Frontend**: Vite + Vitest; `VITE_*` only; `fetch` only in `platform/api` and `platform/stream`; no `socket.io-client`/WebSocket/EventSource; `app -> features -> platform / design-system`; no sibling-feature/deep imports; never import `frontend/design-lab` into product code; leave Accepted ADRs, `DESIGN_LOCK`, `DESIGN_SYSTEM`, and `tokens/source` untouched until D9 (or PO-approved plan).
- **Done gate**: Run `python scripts/agent_check.py --scope <scope>` before closing a phase or Fix-lane change.

---

## 7. Recent Change Log (Last 5 Entries; Full History in Git)

| Date | Rev | Summary |
|---|---|---|
| 2026-12-22 | v11 | Closed `vietnam-symbol-list` & `vietnam-market-data-providers` assessments `go` (Option B); reconciled `M-002-A` and `M-002-B` shaped-draft pitches (`M-002-C` cut). |
| 2026-12-30 | v12 | Aligned AI Agent in-process runtime and advisory Model Providers across `RUNTIME_AND_INTEGRATION_FLOWS.md` v1.4 and domain architecture/design docs. |
| 2026-12-30 | v13 | Established `SYSTEM_OVERVIEW_AND_BOUNDARIES.md` as governing architectural parent of `backend/ARCHITECTURE.md` v0.6; fixed `investment_stages` and BFF cookie diagrams. |
| 2026-12-30 | v14 | Matured `SYSTEM_OVERVIEW_AND_BOUNDARIES.md` to v1.0 (`AP-1`–`AP-8`, full `arc42 §4` Solution Strategy, symmetric 4-domain registration). |
| 2026-12-30 | v15 | Split `lead.md` into `knowledge.md` + generated `state.yaml` + `gotchas.md`, retired `wt-lead-agent-memory` fallback, archived `PROJECT_MEMORY_EXPORT.md`, and wired `.agents/workflows/` + `agent_check.py`. |
