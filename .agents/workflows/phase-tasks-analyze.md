# Workflow Card: Phase 3 — Tasks, Analyze & Cross-Vendor Review (`speckit.tasks` → `speckit.analyze`)

## When to Use & Readiness Preconditions
- **Use when:** `specs/<feature>/plan.md` is complete and passes Constitution Check.

## Must-Read Context (Load Only These)
1. `specs/<feature>/spec.md`, `specs/<feature>/plan.md` (+ `data-model.md`/`research.md`), and `specs/<feature>/handoff.md`
2. `.specify/memory/constitution.md#workflow-and-quality-gates`
3. `specs/pitches/README.md#traceability-ids` (when delivering pitch rows)
4. **Canonical skills:** `.agents/skills/speckit-tasks/SKILL.md`, `.agents/skills/speckit-analyze/SKILL.md` (optional: `speckit-understanding-validate`, `speckit-security-review-tasks`, cross-vendor `speckit-fleet-review`)

## Execution Rules
1. **Generate `tasks.md` (`speckit.tasks`)**:
   - Order tasks by dependency and user-story slice; keep tasks atomic with explicit target file paths.
   - **Row-ID tagging:** every task delivering a roadmap row MUST cite its canonical row ID (e.g., `A1-F1`), and test tasks MUST put those row IDs in test names/files (`DWF-005` `rglob` sort fix must already be in branch history).
   - **Withdrawn tasks:** if a task is withdrawn after clarification, keep it as a plain history note with **no `- [ ]` checkbox** so `implement` never executes it.
   - **Sync & anchor tasks:** include cross-reference anchor verification, `docs/openapi.yaml` sync (if REST changes), `specs/spec-traceability.yaml` / `sync_spec_status.py --gate`, and `docs/` sync tasks — **unless** `plan.md` records a scope deferral forbidding edits to those files (in which case omit them explicitly).
2. **Quality-Gate Cycle (`speckit.analyze` + Cross-Vendor `speckit.fleet.review`)**:
   - Run `speckit-analyze` across `spec.md`, `plan.md`, and `tasks.md`; fix critical/high discrepancies by severity.
   - **Cross-vendor gate:** for non-trivial slices, hand off `speckit.fleet.review` to a **different vendor** than the plan/tasks author (record in `handoff.md`).

## Required Outputs
- `specs/<feature>/tasks.md`
- `specs/<feature>/analysis.md` (when `analyze` / `fleet.review` runs)
- Updated `specs/<feature>/handoff.md` naming the Plan/Tasks author vendor/model and readiness for `implement`

## Exit Gate (Definition of Done)
```powershell
python scripts/agent_check.py --scope spec
```
Run `/compact` before starting Phase 4 (`implement`).
