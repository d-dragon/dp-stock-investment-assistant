# Pitch-to-Completed SDD Delivery Playbook (`.agents/workflows/deliver-pitch.md`)

End-to-end orchestration contract for delivering a pitch slice (e.g. `Pitch M-002-A, Slices A1+A2`) from intake to **Verified & Synced**, ready for Product Owner commit approval.

Both execution modes share the **exact same deterministic Python core**:
- [`scripts/sdd_pitch_intake.py`](../../scripts/sdd_pitch_intake.py) — parses `specs/pitches/<pitch>.md`, slices, SR/SNR IDs, acceptance rows, DDR/ADR refs, open `[NEEDS CLARIFICATION]` items, scope, forbidden paths, and hard blockers.
- [`scripts/sdd_delivery_state.py`](../../scripts/sdd_delivery_state.py) — persists resumable `specs/<feature>/delivery-state.json` (separate from Companion's `.spec-context.json`), enforces bounded retry budgets, detects secondary vendor CLIs, and renders `specs/<feature>/handoff.md`.
- [`scripts/agent_check.py`](../../scripts/agent_check.py) — enforces static checkers, hard pitch scope-isolation (`--feature <dir>`), `sync_spec_status.py --gate`, tests, and `state.yaml` refresh.

---

## 1. Two Launchers, One Core

| Mode | Best For | How to Launch |
|---|---|---|
| **Mode 1: In-Chat Conductor** *(IDE / interactive chat)* | Antigravity IDE, Claude Code, Grok Build, GitHub Copilot, Muse Code (zero headless CLI setup needed) | Type `/speckit-dp-sdd-deliver pitch=M-002-A slices=A1,A2 mode=checkpoint` (or ask: *"Deliver Pitch M-002-A slices A1+A2"*). Resume with `/speckit-dp-sdd-resume specs/<NNN-feature>`. |
| **Mode 2: Headless Spec Kit Workflow** *(CLI / multi-vendor)* | Hands-off multi-vendor execution with fresh CLI context per phase and crash-resumable `.specify/workflows/runs/<run_id>/state.json` | `.\scripts\run_sdd_delivery.ps1 -Pitch M-002-A -Slices A1,A2 -Mode checkpoint -Writer claude -Reviewer grok` (or `specify workflow run sdd-feature-delivery -i pitch=M-002-A -i slices=A1,A2`). |

---

## 2. Autonomy Modes

| Mode | Human Pauses | Hard Blockers (Always Stop) |
|---|---|---|
| **`checkpoint`** *(default)* | **Gate 1** after `Specify → Clarify → Plan` (validate scope/contracts before coding); **Gate 2** after `Verify → Sync` (final review before `git commit`). | Protected branch (`main`/`master`); `Cut` pitch; Tier `D` UX row missing a decided `DDR-nnn` (Principle VIII); unresolvable PO policy ambiguity (`[NEEDS CLARIFICATION]`); exhausted retry budget; hard scope-isolation violation. |
| **`gated`** | Pause after every major phase (`specify`, `clarify`, `plan`, `tasks/analyze/review`, `implement`, `verify`, `sync`). | Same as above. |
| **`unattended`** | Zero mid-flight pauses; stops only at **Gate 2 (Final Pre-Commit Review)** or on a hard blocker. | Same as above. |

---

## 3. Lifecycle Pipeline & Bounded Retry Budgets

1. **Intake & Guardrails (`intake`):**
   - Run `python scripts/sdd_pitch_intake.py --pitch <pitch> --slices <slices> --mode <mode> --json --fail-on-blockers`.
   - If `has_blockers == true`, **STOP immediately** and report exact blocker codes (`PROTECTED_BRANCH`, `PITCH_CUT`, `UX_DDR_REQUIRED`).
   - Mint feature dir via `.specify/scripts/powershell/create-new-feature.ps1 -Json -ShortName "<suggested_short_name>" "<specify_prompt>"` (never switches git branches).
   - Write `<feature>/delivery-brief.json` and initialize `<feature>/delivery-state.json` + `<feature>/handoff.md` via `scripts/sdd_delivery_state.py init`.
   - If `storybook_reference_required == true`, execute `storybook-design-reference` (`D6`) before writing `spec.md`.
2. **Specify → Clarify → Plan (`specify`, `clarify`, `plan`):**
   - Delegate each phase to an isolated subagent (Mode 1) or fresh CLI step (Mode 2) using the canonical `speckit.specify`, `speckit.clarify`, `speckit.plan` commands.
   - Resolve doc-answerable questions from authoritative `docs/`; pause for PO input on unresolved `[NEEDS CLARIFICATION]` policy decisions.
   - Run `python scripts/agent_check.py --scope spec --feature <feature>` and `python scripts/sync_spec_status.py --gate`.
   - **Gate 1 (`gate_spec_plan`)** in `checkpoint` / `gated` modes: present Spec + Plan summary and wait for PO `approve` / `revise` / `abort`.
3. **Tasks → Analyze → Cross-Vendor Plan Review (`tasks`, `analyze`, `fleet_review`):**
   - Run `speckit.tasks` (row-tagged tasks + `[P]` markers) → `speckit.analyze` → cross-vendor `speckit.fleet.review`.
   - **Retry budget (`review` = max 2):** On CRITICAL/FAIL findings, fix artifacts via `sdd_delivery_state.py retry --loop review`, re-run `analyze`/`fleet.review`, or escalate when budget hits 0.
4. **Implement → Scope Tests → Converge (`implement`, `converge`):**
   - Execute `speckit.implement` wave-by-wave while respecting `forbidden_paths` (enforced by `agent_check.py --feature <feature>`).
   - Run scope tests (`.specify/scripts/powershell/sdd-scope-tests.ps1 -Scope <scope>`) and `python scripts/agent_check.py --scope <agent_scope> --feature <feature>`.
   - **Retry budget (`implement` = max 3):** Self-heal failing tests, lint, or scope violations via `sdd_delivery_state.py retry --loop implement`; stop and escalate if 3 attempts fail.
   - Run `speckit.converge` (max 1 convergence pass) to close any missed spec requirement.
5. **Cross-Vendor Verification (`verify_tasks`, `verify`):**
   - Run `python scripts/sdd_delivery_state.py detect-reviewers --writer <writer_vendor> --feature-dir <feature>`.
   - **Cross-vendor policy:**
     - If a different vendor CLI is installed on PATH (or Mode 2 `reviewer_integration != writer_integration`), dispatch `speckit.verify-tasks.run` + `speckit.verify.run` on that second vendor automatically.
     - Otherwise, unless PO explicitly passed `--same-vendor-fresh-subagent`, transition to `awaiting_vendor_handoff`, render `<feature>/handoff.md`, and **pause with a 1-command copy-paste resume instruction** (`/speckit-dp-sdd-resume <feature>`) for the second vendor.
   - For UX slices (`storybook_reference_required == true`), record one browser Storybook parity pass in `review.md`.
   - **Retry budget (`verify` = max 2):** Remediate CRITICAL/HIGH findings via `sdd_delivery_state.py retry --loop verify` and re-verify; escalate when exhausted.
6. **Sync, Promote & Final Closeout (`sync`, `gate_final_closeout`):**
   - Update `specs/spec-traceability.yaml`, run `python scripts/sync_spec_status.py --gate` (hard gate), promote `docs/` (`openapi.yaml`, `TECHNICAL_DESIGN.md`, pitch progress ONLY after verify + sync gate), refresh `.agents/memory/state.yaml`, and run `python scripts/agent_check.py --scope all --feature <feature>`.
   - **Gate 2 (`gate_final_closeout` — ALWAYS STOP):** Present final summary, gate outputs, writer/reviewer attribution, and diff stat to Product Owner. **NEVER commit, push, open a PR, or delete branches without explicit approval.**
