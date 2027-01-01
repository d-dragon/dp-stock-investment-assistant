# Workflow Card: Phase 2 — Clarify & Plan (`speckit.clarify` → `speckit.plan`)

## When to Use & Readiness Preconditions
- **Use when:** `specs/<feature>/spec.md` exists (`Draft` or `Clarified`) and needs ambiguity resolution and/or an implementation `plan.md`.
- **Definition of Ready:** `spec.md` passes front-matter, scope-table, and section-anchor checks (`python scripts/agent_check.py --scope spec`).

## Must-Read Context (Load Only These)
1. `specs/<feature>/spec.md` and `specs/<feature>/handoff.md`
2. Only the specific `docs/` `#anchor` sections cited in `spec.md`'s Slice header / `## Governance Context`
3. `.specify/memory/constitution.md#core-principles` and `#lifecycle-obligations-by-spec-kit-phase`
4. Scoped instruction headers for affected code surfaces (`.github/instructions/*.instructions.md`, `frontend/AGENTS.md`)
5. **Canonical skills:** `speckit.clarify`, `speckit.plan` (see `.agents/workflows/SKILL_ROUTER.md`; optional: `speckit.checklist`, `speckit.security-review.plan`, `speckit.architecture-guard.violation-detection`)

## Execution Rules
1. **Clarify (`speckit.clarify`)**:
   - Ask up to 5 targeted questions for genuine ambiguities; do not invent unspecified product policy.
   - Encode every answer in `spec.md` under `## Clarifications` (`### Session YYYY-MM-DD`) with explicit **decision owner** (`Product Owner` vs `Agent assumption — pending PO confirmation`).
   - Advance `spec.md` `**Status**: Clarified` once open blockers close.
2. **Plan (`speckit.plan`)**:
   - Run the **Constitution Check** across Principles I–VIII, listing affected `docs/` paths + `#anchors` and any requirement IDs touched.
   - **Principle VIII check (if UX rows claimed):** name binding DDR/lock, confirm `rows:` completeness, confirm `frontend/design-lab` story stays untouched and un-imported by `frontend/src`, and confirm `DESIGN_LOCK`/`DESIGN_SYSTEM`/`tokens/source` stay untouched until D9.
   - **Recorded deferral rule:** if `spec.md` forbids edits to `docs/**`, Accepted ADRs, or `specs/spec-traceability.yaml`, record that single deviation in Complexity Tracking so `tasks` and `implement` omit forbidden sync edits cleanly.
   - Name concrete repository paths (`src/...`, `frontend/src/...`, `tests/...`, `docs/...`), offline test strategy, and rollback/migration posture.
   - Advance `spec.md` `**Status**: Planned` when `plan.md` is complete.

## Required Outputs
- Updated `specs/<feature>/spec.md` (`**Status**: Planned`)
- `specs/<feature>/plan.md` (+ `research.md`, `data-model.md`, `quickstart.md` where applicable)
- Updated `specs/<feature>/handoff.md`

## Exit Gate (Definition of Done)
```powershell
python scripts/agent_check.py --scope spec
# When feature is mapped in specs/spec-traceability.yaml and not under a recorded deferral:
python scripts/sync_spec_status.py --gate
```
Run `/compact` before starting Phase 3 (`tasks` & `analyze`).
