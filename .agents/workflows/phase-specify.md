# Workflow Card: Phase 1 — Specify (`speckit.specify`)

## When to Use & Readiness Preconditions
- **Use when:** Starting a new feature slice under `specs/<NNN-slug>/` from a shaped/in-delivery pitch or governed SRS requirement set.
- **Definition of Ready:**
  - Assigned branch and named worktree confirmed (or explicit Product Owner authorization for primary checkout).
  - Governing pitch (`specs/pitches/M-nnn-*.md`) and SRS IDs (`SR-`/`SNR-` or agent `FR-`/`NFR-`) identified.
  - **If claiming UX design rows (`Sn-Dk`):** Pre-spec UX loop D1–D4 (`DDR-nnn`) is decided (or proposed rows explicitly labeled), and you MUST open the live Storybook story in `frontend/design-lab` and its source via `.agents/skills/storybook-design-reference/SKILL.md` **before** writing `spec.md`.

## Must-Read Context (Load Only These)
1. `.agents/memory/state.yaml` + relevant domain section of `.agents/memory/knowledge.md`
2. Governing pitch in `specs/pitches/` and `specs/pitches/README.md#traceability-ids`
3. Exact SRS requirement rows and ADR `#decision` sections being realized
4. `.specify/memory/constitution.md#i-spec-driven-traceable-delivery` and `#document-referencing-in-spec-kit-workflows`
5. If claiming `Sn-Dk` rows: `.specify/memory/constitution.md#viii-ux-ui-design-feeds-specs-and-does-not-replace-them`
6. **Canonical skill:** `.agents/skills/speckit-specify/SKILL.md` (+ `storybook-design-reference` for UX rows)

## Required Outputs
1. `specs/<feature>/spec.md`:
   - **YAML front matter** (for roadmap pitch slices): `pitch`, `slices`, `rows`, `deferred_rows`, and optional `ddr: [DDR-nnn]`.
   - **`**Status**: Draft`** (approved vocabulary: `Draft`, `Clarified`, `Planned`, `Implemented`, `Verified`, `Backfilled`, `Superseded`).
   - **Slice header / `## Governance Context`**: every `docs/` reference MUST carry a section-level `#anchor` (repo-relative path), unless the spec explicitly forbids `docs/` edits and records a deferral.
   - **Scope table** (mandatory when claiming pitch slices): accounts for **every** pitch row in those slices (`acceptance`, `proposed`, or `owned by later spec`). If a row names a Storybook proof, list story title, exports, source path, and state that the story file stays in `frontend/design-lab`.
   - **Size budget:** aim for `<= 25 KB` and `<= 5` user stories; if larger, propose splitting into vertical specs.
2. `specs/<feature>/handoff.md` (from `.agents/workflows/handoff-template.md`).

## Forbidden in This Phase
- Importing `frontend/design-lab` into `frontend/src` or proposing a task that deletes a pitch-named review story.
- Editing `DESIGN_LOCK.md`, `DESIGN_SYSTEM.md`, `tokens/source`, or Accepted ADRs.
- Copying an in-progress reading back into `specs/pitches/*.md`.
- Leaving placeholder links like `link to design doc` without concrete `#anchor` targets.
- Committing without Phan's explicit approval.

## Exit Gate (Definition of Done)
```powershell
python scripts/agent_check.py --scope spec
```
Update `specs/<feature>/handoff.md`, then run `/compact` before `clarify` / `plan`.
