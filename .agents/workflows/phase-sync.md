# Workflow Card: Phase 6 — Sync & Promote (`speckit.doc-sync.gate` & Upward Promotion)

## When to Use & Readiness Preconditions
- **Use when:** A feature slice has passed Phase 5 (`review.md` + `.verify-done`), **or** a dedicated doc-sync task is clearing a recorded deferral from an earlier delivery.
- **Skip / defer only when:** The governing `spec.md` explicitly forbids edits to `docs/**`, Accepted ADRs, or `specs/spec-traceability.yaml` (ensure the deferral is recorded in `plan.md` and `handoff.md`).

## Must-Read Context (Load Only These)
1. `specs/<feature>/spec.md`, `plan.md`, `review.md`, `handoff.md`
2. `.specify/memory/constitution.md#delivery-sync-gates` and `#architecture-currenttarget-status-semantics`
3. `.github/instructions/documentation-and-specification.instructions.md`
4. `specs/spec-traceability.yaml`
5. **Canonical skills:** `.agents/skills/speckit-doc-sync-gate/SKILL.md`, `.agents/skills/technical-design-manager/SKILL.md` (and `research-to-architecture-adr` if ADR/architecture boundaries move)

## Execution Steps
1. **Traceability Manifest (`specs/spec-traceability.yaml`)**:
   - Register or update the feature under `features:` with `srs_mapping.srs` (`system` or `agent`), `baseline_version` matching `srs_documents`, mapped requirement IDs, and evidence paths (`spec.md`, `plan.md`, `tasks.md`, `review.md`). Never hand-edit the `# BEGIN GENERATED: pitch-trace` block.
2. **Run Doc-Sync Gate**:
   ```powershell
   python scripts/sync_spec_status.py --gate
   ```
   Confirm regenerated `specs/spec-sync-status.md`, SRS reverse reports (`docs/system/SRS_SPEC_TRACEABILITY.md`, `docs/domains/agent/SRS_SPEC_TRACEABILITY.md`), and `pitch-trace` pass with zero errors.
3. **Contracts & Long-Lived Docs Promotion**:
   - Update `docs/openapi.yaml` if REST routes/schemas changed (and run `npm run gen:api` in `frontend/` if frontend types consume it).
   - Promote verified, durable realization facts into the smallest owning `docs/` artifact (e.g., domain `TECHNICAL_DESIGN.md` or `docs/architecture/`), preserving explicit `Current` vs `Target` status semantics and updating any renamed `#anchor` inbound links across `specs/` and `docs/`.
   - Update pitch progress in `specs/pitches/*.md` from the sync gate output and verified spec.
   - **UX D9 promotion (only when at D9 / PO-approved):** promote DDR values into `DESIGN_LOCK.md`, `DESIGN_SYSTEM.md`, and `tokens/source` citing `DDR-nnn`.
4. **Refresh Live Agent Memory**:
   - Run `python scripts/agent_state.py` to update `.agents/memory/state.yaml`.
   - Update `.agents/memory/knowledge.md` or `.agents/memory/gotchas.md` only if durable domain facts or new traps emerged.

## Exit Gate (Definition of Done)
```powershell
python scripts/agent_check.py --scope all
```
Summarize all touched & regenerated files for Phan and wait for explicit commit approval.
