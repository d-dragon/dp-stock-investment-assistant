---
name: speckit-dp-sdd-resume
description: Resume an in-progress or paused Pitch + Slice delivery from specs/<feature>/delivery-state.json (including cross-vendor Verify handoffs).
compatibility: Requires spec-kit project structure with .specify/ directory
metadata:
  author: dp-stock-investment-assistant
  source: dp-sdd:commands/resume.md
  version: 1.0.0
---

# DP Stock SDD — Resume Pitch Delivery

## User Input

```text
$ARGUMENTS
```

Accepts an optional `<feature_dir>` (e.g. `specs/007-m002a-a1-a2-eodhd`) and optional flags (`--same-vendor-fresh-subagent`, `verdict=approve|revise|abort`). If omitted, resolve the active feature directory from `.specify/feature.json`.

## Steps

1. **Load delivery state and handoff context:**
   ```powershell
   python .specify/extensions/dp-sdd/scripts/sdd_delivery_state.py status --feature-dir "<feature_dir>"
   ```
   Read `<feature_dir>/handoff.md` and `<feature_dir>/delivery-brief.json`.

2. **Handle pending human gate (if `next_phase` is `gate_spec_plan` or `gate_final_closeout`):**
   - If the user passed a verdict (`approve` / `revise` / `abort`), record it with:
     ```powershell
     python .specify/extensions/dp-sdd/scripts/sdd_delivery_state.py gate --feature-dir "<feature_dir>" --gate "<next_phase>" --verdict "<verdict>"
     ```
   - Otherwise, present the pending gate summary and wait for Product Owner confirmation.

3. **Handle cross-vendor Verify handoff (if `next_phase` is `verify_tasks` or `verify`):**
   - Compare your active vendor (`agy` / `claude` / `grok` / `copilot` / `muse`) against `writer_vendor` in `delivery-state.json`.
   - If your vendor **differs** from `writer_vendor`: proceed directly with `speckit.verify-tasks.run` → `speckit.verify.run` (plus live browser parity pass if `storybook_reference_required == true`), write `Writer:` and `Reviewer:` attribution in `<feature_dir>/review.md`, write `<feature_dir>/.verify-done`, transition `verify_tasks` and `verify` to `passed` with `--vendor "<your_vendor>" --model "<your_model>"`, and continue into `sync` → `gate_final_closeout`.
   - If your vendor is the **same** as `writer_vendor`:
     - Only proceed if `--same-vendor-fresh-subagent` is explicitly authorized (either passed now or recorded in `delivery-state.json`); if authorized, spawn a **fresh, zero-history adversarial subagent** for `verify-tasks.run` + `verify.run`.
     - Otherwise, stop and remind the Product Owner that cross-vendor review requires running `/speckit-dp-sdd-resume <feature_dir>` in a different vendor (or explicitly passing `--same-vendor-fresh-subagent`).

4. **Resume all remaining phases:**
   - Continue executing the pipeline defined in `speckit.dp-sdd.deliver` (and `.agents/workflows/deliver-pitch.md`) starting from `next_phase` until the next configured gate or `gate_final_closeout`.
   - **Never run `git commit`, `git push`, or `gh pr create` without explicit Product Owner approval.**