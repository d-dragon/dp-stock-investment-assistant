# GitHub Copilot Instructions — dp-stock-investment-assistant

> **Canonical Rulebook:** Read and follow [`AGENTS.md`](../AGENTS.md) at the repository root first. This file is a lightweight GitHub Copilot shim that routes to `AGENTS.md`, `.agents/workflows/`, and path-scoped `.github/instructions/*.instructions.md` files without duplicating rules.

## 1. Priority & Context Routing

1. **Safety & repo-wide invariants:** [`AGENTS.md`](../AGENTS.md) (Product Owner: Phan Duy; worktree rules; no commits/pushes/PRs/issues without explicit approval; target stack; SDD lanes).
2. **Path-scoped coding conventions** (loaded automatically by `applyTo` glob; read before editing):

| Instruction file | `applyTo` | Scope |
|---|---|---|
| [`.github/instructions/frontend-react.instructions.md`](instructions/frontend-react.instructions.md) & [`frontend/AGENTS.md`](../frontend/AGENTS.md) | `frontend/**` | Vite + Vitest, `features/` & `platform/` boundaries, `fetch` SSE only (no Socket.IO / Jest / CRA / `design-lab` imports) |
| [`.github/instructions/backend-python.instructions.md`](instructions/backend-python.instructions.md) | `**/*.py` | Flask blueprints, `routes -> services -> repositories -> DB`, factories, MongoDB/Redis, pytest |
| [`.github/instructions/langchain-python.instructions.md`](instructions/langchain-python.instructions.md) | `**/*.py` | LangChain/LangGraph ReAct agent, `ToolRegistry`, `ToolGateway`, STM boundaries |
| [`.github/instructions/testing.instructions.md`](instructions/testing.instructions.md) | `tests/**` | Offline pytest & Vitest mocking, protocol stubs, coverage gate (`>=56%`) |
| [`.github/instructions/infrastructure-deployment.instructions.md`](instructions/infrastructure-deployment.instructions.md) | `IaC/**` | Docker Compose overrides, Helm chart (`IaC/helm/dp-stock`), Terraform AKS/ACR |
| [`.github/instructions/documentation-and-specification.instructions.md`](instructions/documentation-and-specification.instructions.md) | `docs/**,specs/**,.github/instructions/*.md,.github/copilot-instructions.md` | ISO/arc42/C4 boundaries, Mermaid quality, section-anchor precision, Spec Kit promotion |
| [`.github/instructions/architecture.instructions.md`](instructions/architecture.instructions.md) | `**` | System topology & IaC probes *(note: Frontend transport is HTTPS + SSE; `SR-5.2.x` WebSocket is Superseded)* |

3. **Workflow phase cards & Pitch delivery:** [`.agents/workflows/README.md`](../.agents/workflows/README.md) (`deliver-pitch.md`, `lane-fix.md`, and `phase-*.md`).
4. **Live working memory:** [`.agents/memory/state.yaml`](../.agents/memory/state.yaml) (generated), [`.agents/memory/knowledge.md`](../.agents/memory/knowledge.md), and [`.agents/memory/gotchas.md`](../.agents/memory/gotchas.md).
5. **Skill router & Spec Kit hygiene:** [`.agents/workflows/SKILL_ROUTER.md`](../.agents/workflows/SKILL_ROUTER.md) (never hand-edit `.agents/skills/`, `.github/skills/`, or `.grok/skills/`; customize Spec Kit via local extensions in `tools/speckit-extensions/`, `.specify/templates/overrides/`, and `.specify/workflows/`).

## 2. Essential Commands (Windows PowerShell)

```powershell
# Python environment (.venv)
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Backend fast tests & coverage gate
$env:PYTHONPATH = "$PWD\src"
pytest -m "not performance and not slow"
pytest tests/ --cov=src --cov-fail-under=56 -q

# Frontend (Node >=26.13.0, Vite + Vitest — never npm start or Jest)
cd frontend
npm ci
npm test
npm run lint
npm run build
cd ..

# Unified done-command & Spec traceability gate
python scripts/agent_check.py --scope all
python scripts/sync_spec_status.py --gate
```

## 3. Copilot-Specific Notes

- **Phase compaction:** Run `/compact` between Spec Kit phases (`specify -> clarify/plan -> tasks/analyze -> implement -> verify -> sync`) or when a chat exceeds ~8–15 turns.
- **Handoff & cross-vendor review:** Record phase outputs and writer vendor/model in `specs/<feature>/handoff.md`. `speckit.fleet.review` and `speckit.verify.run` require a reviewer from a different vendor than the writer, recorded in `specs/<feature>/review.md`.
- **Commit message generation:** When asked for a commit message, inspect current `git diff --staged` first (never rely on stale turn history) and use `.agents/skills/commit-message-storyteller/SKILL.md`. Do not commit without Phan's explicit approval.

<!-- SPECKIT START -->
For additional context about technologies to be used, project structure,
shell commands, and other important information, read the current plan
at specs/006-m001-canvas-zones-and-chart/plan.md
<!-- SPECKIT END -->
