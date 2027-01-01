# Workflow Card: Phase 4 — Implement (`speckit.implement`)

## When to Use & Readiness Preconditions
- **Use when:** `specs/<feature>/tasks.md` is analyzed and ready for execution on the assigned branch/worktree.

## Must-Read Context (Load Only These)
1. `specs/<feature>/handoff.md`, `tasks.md`, `plan.md`, and the relevant acceptance sections of `spec.md`
2. `.agents/memory/gotchas.md`
3. Path-scoped instructions for every surface you will touch:
   - Python (`src/**`): `.github/instructions/backend-python.instructions.md` (+ `langchain-python.instructions.md` for `src/core/`)
   - Frontend (`frontend/**`): `frontend/AGENTS.md` + `.github/instructions/frontend-react.instructions.md` + governing `docs/domains/frontend/{ARCHITECTURE,TECHNICAL_DESIGN}.md` sections
   - Tests (`tests/**`): `.github/instructions/testing.instructions.md`
   - IaC (`IaC/**`): `.github/instructions/infrastructure-deployment.instructions.md`
4. **Canonical skills:** `.agents/skills/speckit-implement/SKILL.md` (+ `storybook-design-reference` before UI work on `Sn-Dk` rows; `create-react-component` or `langchain-agent-development` as needed)

## Execution Rules
- **Respect seams:**
  - Backend: `routes -> services -> repositories -> DB` via factories; absolute imports from `src` root; `db.command("listCollections")`; structured logging (never `print`); exclude `AgentStructuredOutput` from STM checkpointer (`FR-1.2.8`).
  - Frontend: `app -> features -> platform / design-system`; `fetch` only in `platform/api` & `platform/stream`; no `socket.io-client`/WebSocket/EventSource/Jest; never import `frontend/design-lab` into `frontend/src`; keep live `design-lab` review stories intact.
- **Offline tests:** mock all external HTTP, LLMs, MongoDB, and Redis; include claimed pitch row IDs in test names.
- **Task hygiene:** check off `- [X] Tnnn` only when code **and** tests actually pass (no phantom completions). Never execute or re-checkbox withdrawn history notes.
- **Respect recorded deferrals:** do not touch `docs/**`, Accepted ADRs, `DESIGN_LOCK`, `DESIGN_SYSTEM`, `tokens/source`, or `specs/spec-traceability.yaml` if `spec.md`/`plan.md` defers them. Never copy in-progress status back into `specs/pitches/*.md`.

## Required Outputs
- Implemented code & passing offline tests
- Updated `specs/<feature>/tasks.md` (completed checkboxes) and `spec.md` (`**Status**: Implemented` once all tasks pass)
- Updated `specs/<feature>/handoff.md` recording `Writer Vendor/Model` so a **different vendor** performs Phase 5 (`verify`)

## Exit Gate (Definition of Done)
```powershell
# Run narrowest scope during iteration, then full affected scope before closing:
python scripts/agent_check.py --scope backend   # or --scope frontend / --scope all
```
Do **not** self-verify (`verify.run`) with the same vendor that wrote the implementation, and do **not** commit without Phan's explicit approval.
