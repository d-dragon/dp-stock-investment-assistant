---
name: speckit-dp-sdd-deliver
description: Deliver a Pitch + Slice(s) end-to-end from intake through Verified & Synced with deterministic guardrails, bounded retries, and cross-vendor verification.
compatibility: Requires spec-kit project structure with .specify/ directory
metadata:
  author: dp-stock-investment-assistant
  source: dp-sdd:commands/deliver.md
  version: 1.0.0
---

# DP Stock SDD — End-to-End Pitch Delivery Conductor

## User Input

```text
$ARGUMENTS
```

Parse the user input (accepts either structured key=value arguments like `pitch=M-002-A slices=A1,A2 mode=checkpoint` or natural language like `"Pitch M-002-A slices A1+A2, unattended, --same-vendor-fresh-subagent"`):

- **`pitch`** (required): Pitch ID (e.g. `M-002-A`, `M-002-B`, `M-001`, `M-000-B`, `M-000-A`) or path under `specs/pitches/`. If missing, ask the Product Owner which pitch and slice(s) to deliver and stop.
- **`slices`** (optional): Comma/plus-separated slice IDs (e.g. `A1,A2`, `A3`, `S2`). If omitted, `sdd_pitch_intake.py` defaults to unclaimed slices; confirm if ambiguous.
- **`mode`** (default: `checkpoint`): `checkpoint` | `gated` | `unattended`.
- **`scope`** (default: `auto`): `auto` | `agent-tool` | `backend-api` | `frontend` | `full`.
- **`--same-vendor-fresh-subagent`** (default: `false`): Opt-in flag allowing a fresh isolated subagent of the same vendor to run `fleet.review` / `verify.run` when no secondary vendor CLI is on PATH.

## Operating Contract (Non-Negotiable)

1. **Follow `AGENTS.md` and `.agents/workflows/deliver-pitch.md`:**
   - Never touch `main`/`master`. Work only in the assigned named worktree/branch.
   - **Never run `git commit`, `git push`, `gh pr create`, branch deletions, or `speckit.taskstoissues` without explicit Product Owner approval.** Always stop at Gate 2 (`gate_final_closeout`).
   - Respect `forbidden_paths` enforced by `.specify/extensions/dp-sdd/scripts/agent_check.py --feature <feature_dir>`.
2. **Conductor, not improviser:**
   - Invoke each canonical Spec Kit phase (`speckit.specify`, `speckit.clarify`, `speckit.plan`, `speckit.tasks`, `speckit.analyze`, `speckit.fleet.review`, `speckit.implement`, `speckit.converge`, `speckit.verify-tasks.run`, `speckit.verify.run`, `speckit.doc-sync.gate`) faithfully.
   - Where your host supports subagents (e.g. Antigravity `invoke_subagent`, Claude Code subagents), delegate heavy authoring/verification phases to **fresh subagents** so the conductor's context stays compact and uncorrupted. Pass only the feature path, `delivery-brief.json` / `handoff.md`, and governing `#anchor` references.
3. **Own `delivery-state.json`, never fight Companion:**
   - Persist phase status, retries, writer/reviewer models, and gate verdicts exclusively via `python .specify/extensions/dp-sdd/scripts/sdd_delivery_state.py`. Never hand-edit `.spec-context.json`.

---

## Execution Pipeline

### Step 0 — Deterministic Pitch Intake & Blocker Gate

Run intake first (fail-closed on blockers):

```powershell
python .specify/extensions/dp-sdd/scripts/sdd_pitch_intake.py --pitch "<pitch>" --slices "<slices>" --mode "<mode>" --scope "<scope>" --json --fail-on-blockers
```

- **If exit code is `2` (`has_blockers: true`):** STOP immediately. Report every blocker code (`PROTECTED_BRANCH`, `PITCH_CUT`, `UX_DDR_REQUIRED`) and remediation step to the Product Owner. Do NOT create any spec directory.
- **Mint the numbered feature directory** (never switches git branches):
  ```powershell
  .\.specify\scripts\powershell\create-new-feature.ps1 -Json -ShortName "<suggested_short_name>" "<specify_prompt>"
  ```
- Persist the intake artifacts inside `<feature_dir>` and initialize delivery state:
  ```powershell
  python .specify/extensions/dp-sdd/scripts/sdd_pitch_intake.py --pitch "<pitch>" --slices "<slices>" --mode "<mode>" --scope "<scope>" --write-json "<feature_dir>/delivery-brief.json" --write-md "<feature_dir>/delivery-brief.md"
  python .specify/extensions/dp-sdd/scripts/sdd_delivery_state.py init --feature-dir "<feature_dir>" --brief "<feature_dir>/delivery-brief.json" --mode "<mode>" --writer "<your_vendor>" --writer-model "<your_model>"
  ```
  *(Add `--same-vendor-fresh-subagent` if explicitly requested by the user.)*
- **UX-UI Principle VIII pre-spec check:** If `storybook_reference_required == true`, load and execute `storybook-design-reference` (`D6`) on the DDR's live `frontend/design-lab` story BEFORE drafting `spec.md`.

### Step 1 — Specify → Clarify → Plan (`specify`, `clarify`, `plan`)

1. **`specify`:** Transition `specify -> in_progress`. Run `speckit.specify` using `<feature_dir>/delivery-brief.md` + governing `docs/` `#anchors` so `spec.md` includes complete front matter (`pitch`, `slices`, `rows`, `deferred_rows`, optional `ddr`), Given/When/Then acceptance criteria (copying decided UX rows if `storybook_reference_required`), and test-first requirements. Run `python .specify/extensions/dp-sdd/scripts/agent_check.py --scope spec --feature "<feature_dir>"`. Transition `specify -> passed`.
   - In `gated` mode: pause for PO approval before Clarify.
2. **`clarify`:** Transition `clarify -> in_progress`. Run `speckit.clarify`.
   - Resolve technical/design ambiguities directly from authoritative `docs/` and ADRs (citing exact `#anchors`).
   - **If genuine Product Owner policy/scope ambiguities remain** (including unresolved `[NEEDS CLARIFICATION]` items from `delivery-brief.json`), pause and ask the Product Owner targeted questions before continuing (in ALL modes, including `unattended` — never silently invent PO policy).
   - Transition `clarify -> passed`.
3. **`plan`:** Transition `plan -> in_progress`. Run `speckit.plan` (producing `plan.md` plus `research.md`, `data-model.md`, `contracts/` as required, Constitution Check Principles I–VIII, concrete repo paths, offline test strategy, and any recorded deferrals).
   - Run `python .specify/extensions/dp-sdd/scripts/agent_check.py --scope spec --feature "<feature_dir>"` and `python .specify/extensions/dp-sdd/scripts/sync_spec_status.py --gate`.
   - Transition `plan -> passed`.
4. **Gate 1 — Spec + Plan Approval (`gate_spec_plan`):**
   - In `checkpoint` or `gated` mode: transition `gate_spec_plan -> awaiting_gate`, summarize `spec.md` (slices, rows, clarifications) and `plan.md` (architecture, contracts, test strategy, forbidden paths), and ask the Product Owner to **Approve**, **Revise**, or **Abort**. Record verdict via `python .specify/extensions/dp-sdd/scripts/sdd_delivery_state.py gate --feature-dir "<feature_dir>" --gate gate_spec_plan --verdict <approve|revise|abort>`.
   - In `unattended` mode (zero unresolved blockers): proceed directly to Step 2.

### Step 2 — Tasks → Analyze → Cross-Vendor Plan Review (`tasks`, `analyze`, `fleet_review`)

1. **`tasks`:** Transition `tasks -> in_progress`. Run `speckit.tasks` ensuring every task tags its delivered row/slice ID, names exact files, groups independent tasks with `[P]`, and respects `forbidden_paths`. Transition `tasks -> passed`.
2. **`analyze` + `fleet_review` (bounded retry loop, max 2 via `sdd_delivery_state.py retry --loop review`):**
   - Run `speckit.analyze` and `python .specify/extensions/dp-sdd/scripts/agent_check.py --scope spec --feature "<feature_dir>"`.
   - Check cross-vendor reviewer availability:
     ```powershell
     python .specify/extensions/dp-sdd/scripts/sdd_delivery_state.py detect-reviewers --writer "<writer_vendor>" --feature-dir "<feature_dir>"
     ```
   - Dispatch `speckit.fleet.review` via a secondary vendor CLI if detected; otherwise in `gated` mode pause for handoff, or in `checkpoint`/`unattended` run a fresh isolated reviewer subagent for pre-implementation plan review while keeping **cross-vendor enforcement strict at Step 4 (Verify)**.
   - If CRITICAL/FAIL findings occur: call `python .specify/extensions/dp-sdd/scripts/sdd_delivery_state.py retry --feature-dir "<feature_dir>" --loop review`. If exit code is `0`, fix the artifacts and re-run; if exit code is `1` (budget exhausted), STOP and escalate to the Product Owner.
   - Transition `analyze -> passed`, `fleet_review -> passed`.
   - In `gated` mode: pause for PO approval before Implement.

### Step 3 — Implement → Scope Tests → Bounded Self-Heal → Converge (`implement`, `converge`)

1. **`implement` (bounded self-heal loop, max 3 via `sdd_delivery_state.py retry --loop implement`):**
   - Transition `implement -> in_progress`. Execute `speckit.implement` wave-by-wave (respecting `forbidden_paths` and `AGENTS.md` architecture/testing rules).
   - Run proving gates:
     ```powershell
     .\.specify\scripts\powershell\sdd-scope-tests.ps1 -Scope "<scope>"
     python .specify/extensions/dp-sdd/scripts/agent_check.py --scope "<agent_scope>" --feature "<feature_dir>"
     ```
     *(Map `scope`: `frontend` → `--scope frontend`; `backend-api`/`agent-tool` → `--scope backend`; `full` → `--scope all`.)*
   - If tests, lint, or `scope_isolation` fail: consume a retry slot (`python .specify/extensions/dp-sdd/scripts/sdd_delivery_state.py retry --feature-dir "<feature_dir>" --loop implement`), repair the exact failures, and re-run. If exit code is `1` (3 retries exhausted), STOP and report exact failures to the Product Owner.
   - Transition `implement -> passed`.
2. **`converge`:** Transition `converge -> in_progress`. Run `speckit.converge` once to verify no spec requirement was missed; if it appends tasks, implement and re-test within remaining budget (max 1 convergence pass). Transition `converge -> passed`.

### Step 4 — Cross-Vendor Verification (`verify_tasks`, `verify`)

1. Probe secondary vendor CLIs:
   ```powershell
   python .specify/extensions/dp-sdd/scripts/sdd_delivery_state.py detect-reviewers --writer "<writer_vendor>" --feature-dir "<feature_dir>"
   ```
2. **Routing rule:**
   - **Case A — Secondary vendor CLI is on PATH** (e.g. `claude` or `grok` when writer is `agy`): invoke `speckit.verify-tasks.run` and `speckit.verify.run` through that second vendor CLI, recording both `Writer:` and `Reviewer:` vendor/model at the top of `<feature_dir>/review.md`.
   - **Case B — No secondary CLI on PATH AND `--same-vendor-fresh-subagent` was NOT set:**
     - Transition `verify_tasks -> awaiting_vendor_handoff` (this automatically refreshes `<feature_dir>/handoff.md`).
     - **PAUSE cleanly** and give the Product Owner the exact 1-command copy-paste handoff prompt to run in a second vendor (e.g. Claude Code / Grok Build / Antigravity):
       ```text
       /speckit-dp-sdd-resume <feature_dir>
       ```
     - Also note that if they prefer continuing in this window with an isolated fresh subagent instead, they can reply with `--same-vendor-fresh-subagent`.
   - **Case C — `--same-vendor-fresh-subagent` explicitly authorized:** spawn a **fresh, zero-history adversarial subagent** to execute `speckit.verify-tasks.run` + `speckit.verify.run`, and record `(same-vendor fresh subagent — PO authorized)` in `<feature_dir>/review.md`.
3. **UX Principle VIII browser check:** When `storybook_reference_required == true`, perform and record one live browser parity pass against the design-lab story checklist in `<feature_dir>/review.md`.
4. **Bounded remediation loop (max 2 via `sdd_delivery_state.py retry --loop verify`):** If CRITICAL/HIGH findings appear, remediate, re-run scope tests + `agent_check.py`, and re-verify (max 2 rounds; escalate if exhausted).
5. Ensure `<feature_dir>/review.md` and `<feature_dir>/.verify-done` exist. Transition `verify_tasks -> passed`, `verify -> passed`.

### Step 5 — Sync, Promote & Final Pre-Commit Gate (`sync`, `gate_final_closeout`)

1. Transition `sync -> in_progress`.
2. Update `specs/spec-traceability.yaml` (if not deferred), run hard sync gate `python .specify/extensions/dp-sdd/scripts/sync_spec_status.py --gate`, promote verified changes to `docs/` (`docs/openapi.yaml`, domain `TECHNICAL_DESIGN.md`, and pitch progress ONLY now that `verify` + sync gate passed), refresh `.agents/memory/state.yaml`, and run final:
   ```powershell
   python .specify/extensions/dp-sdd/scripts/agent_check.py --scope all --feature "<feature_dir>"
   ```
3. Transition `sync -> passed` and `gate_final_closeout -> awaiting_gate`.
4. **STOP (Gate 2 — Final Pre-Commit Review):** Present to the Product Owner:
   - Pitch/slice summary, delivered rows, and `spec.md` status (`Verified`)
   - Writer + Reviewer vendor/model attribution from `review.md`
   - Test, `sync_spec_status.py --gate`, and `agent_check.py` results
   - Changed-file summary
   - Explicit prompt asking whether to commit, request changes, or hold. **Do NOT commit or push without approval.**