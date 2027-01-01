# Workflow Card: Fix Lane (No Spec Kit Overhead)

## Eligibility Gate (Check All 4 First)
A change may use the **Fix Lane** if and only if **all four** answers are **NO**:
1. Does it add, remove, or change meaning of an SRS requirement (`SR-`, `SNR-`, `FR-`, `NFR-`)? → **Must be NO**
2. Does it change a public REST/SSE contract (`docs/openapi.yaml`, stream event union, persisted DB schema)? → **Must be NO**
3. Does it alter or contradict an Accepted ADR (`docs/architecture/DECISIONS/`, `docs/domains/*/DECISIONS/`)? → **Must be NO**
4. Does it alter a locked UX design row (`Sn-Dk`), `DESIGN_LOCK`, `DESIGN_SYSTEM`, or `tokens/source`? → **Must be NO**

*(If any answer is **YES**, stop and use the Slice lane `phase-specify.md` or Docs/Architecture workflow instead.)*

**Typical Fix-Lane tasks:** bug fixes within existing contracts, broken test or mock fixes, typo/anchor/Mermaid fixes in docs, build/tooling script fixes, and non-behavioral refactors inside one module.

## Execution Steps
1. **Check worktree & instructions:** Confirm branch/worktree rules in `AGENTS.md`, check `.agents/memory/gotchas.md`, and read the matching `.github/instructions/*.instructions.md` file for the target path.
2. **Implement minimal fix + test:** Keep the diff surgical and reversible. Add or update an offline unit/regression test when executable code changes.
3. **Log in `specs/FIX_LOG.md`:** Append one row to the rolling table in `specs/FIX_LOG.md` (Date, Scope/Files, Reason, Verification run). If the bug revealed a recurring repo trap, also add a row to `.agents/memory/gotchas.md`.
4. **Run Done Gate:**
   ```powershell
   python scripts/agent_check.py --scope <backend|frontend|docs|spec|all>
   ```
   (And run `git diff --check` when git metadata is accessible.)
5. **Await approval:** Present the concise summary and test output to Phan; do **not** commit without explicit approval.
