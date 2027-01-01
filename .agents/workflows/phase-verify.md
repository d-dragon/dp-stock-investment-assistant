# Workflow Card: Phase 5 — Cross-Vendor Verify (`speckit.verify-tasks.run` → `speckit.verify.run`)

## Cross-Vendor Rule (Mandatory)
- **Reviewer vendor MUST differ from Implementation writer vendor** (check `Writer Vendor/Model` in `specs/<feature>/handoff.md`).
  - *Examples:* Claude Code wrote → Antigravity or Grok Build verifies; Antigravity wrote → Claude Code or Grok Build verifies.
- Record **both** `Implementation Writer: <vendor / model>` and `Verification Reviewer: <vendor / model>` at the top of `specs/<feature>/review.md`.

## Must-Read Context (Load Only These)
1. `specs/<feature>/handoff.md`, `spec.md`, `plan.md`, `tasks.md`
2. `.specify/memory/constitution.md#verification-and-delivery-gates` and `#pre-merge-checklist`
3. Actual changed source & test files (`git status` / `git diff`)
4. **Canonical skills:** `.agents/skills/speckit-verify-tasks-run/SKILL.md`, `.agents/skills/speckit-verify-run/SKILL.md` (optional: `speckit-security-review-branch`, `speckit-architecture-guard-architecture-review`)

## Execution Rules
1. **Phantom-Completion Gate (`speckit-verify-tasks-run`)**:
   - Confirm every `[X]` task in `tasks.md` is backed by real, wired, non-dead code and executable tests (not stubs or skipped assertions).
2. **Specification & Constitution Gate (`speckit-verify-run`)**:
   - Validate every functional requirement, acceptance scenario, edge case, error/degraded path, and `docs/` section `#anchor` (unless under a recorded deferral).
   - **Agent tool slices:** verify route filtering, gateway admission, descriptor integrity, source attribution/freshness, `VisualizationProvenance` non-evidence rule, and STM payload exclusion.
   - **Design slices claiming `Sn-Dk` rows (Principle VIII):** unit landmark tests alone do **not** close verification. Perform and record **one live browser pass** against the story-parity list from the `frontend/design-lab` story source (zone heads, hide/restore, splitters, dock height, chrome controls). Automated checks compare story-to-story, never pixel-diffing a Figma PNG.
3. **Verdict**:
   - If gaps remain: leave `**Status**: Implemented`, list actionable findings by severity in `review.md`, and hand back to Phase 4 in `handoff.md`.
   - If all gates pass: write `review.md`, write `.verify-done`, and set `spec.md` `**Status**: Verified` (subject to sync gate in Phase 6 unless deferred).

## Required Outputs
- `specs/<feature>/review.md` (including `Implementation Writer` and `Verification Reviewer` vendor/model metadata)
- `specs/<feature>/.verify-done` (only on PASS)
- Updated `specs/<feature>/spec.md` and `handoff.md`

## Exit Gate (Definition of Done)
```powershell
python scripts/agent_check.py --scope all
```
Proceed to Phase 6 (`phase-sync.md`) unless `plan.md` records an explicit sync deferral.
