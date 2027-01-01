# AGENTS.md: dp-stock-investment-assistant

An AI stock investment assistant: a Flask API with SSE streaming, a React + TypeScript SPA on Vite and Vitest,
a LangChain/LangGraph agent with MongoDB short-term memory, and MongoDB/Redis persistence.
Models are multi-provider, from OpenAI with fallbacks via `ModelClientFactory`.
Layering is **routes → services → repositories → DB**, with dependencies wired through service and repository factories.

## Project ownership
- **Product Owner for this project scope: Phan Duy.** Long-lived product docs name the Product Owner role; this file is the bot rulebook and names Phan explicitly as that Product Owner.
- **Regular agent pool:** Antigravity, Claude Code (`CLAUDE.md`), and Grok Build, plus GitHub Copilot (`.github/copilot-instructions.md`). All agents follow this file as the single root rulebook.

## Live agent memory (`.agents/memory/`)
- Load on demand at the start of development work on a working branch:
  1. `.agents/memory/state.yaml` — script-generated volatile state (branch, HEAD, live doc versions, active specs + next phase, pitch ranking). Refresh via `python scripts/agent_state.py`; never hand-edit.
  2. `.agents/memory/knowledge.md` — durable product ontology, zones, lifecycle, milestones, and requirement invariants. Re-check against authoritative docs before acting and update when durable facts change.
  3. `.agents/memory/gotchas.md` — short `symptom → rule → check` traps.
- Live memory is never a requirement, design, or governance authority and never overrides this file, `.specify/memory/constitution.md`, or `docs/`.

## Safety rules (read first)
- **Default: edit in a named worktree.** The primary worktree may contain uncommitted changes, so agent edits MUST use a named git worktree on the assigned branch unless owner (Phan) explicitly requests and authorizes editing the primary worktree for the current task.
- **Explicit primary-worktree exception:** When Phan gives that authorization, the agent MAY edit only the requested files in the primary worktree. Before writing, inspect `git status` and the target-file diff; preserve all pre-existing changes and do not stage or modify unrelated files. This exception does not override the assigned-branch rule or the prohibition on touching `main`/`master`.
- **No commits, pushes, PRs or branch deletions without Phan's explicit approval** given for that action.
- **Never touch `main`/`master`.** Work only on the branch Phan assigns for the task; if none is named, ask before writing.
- Don't stage unrelated changes. In particular, leave the existing `.github/prompts` deletions out unless Phan asks for them.
- Keep secrets out of code, logs and output. `.env` is local only; use `.env.example` for keys.
- Before closing a phase or asking to commit, run `python scripts/agent_check.py --scope <backend|frontend|docs|spec|all>` (and `git diff --check`).

## Repo map
| Path | Contents |
|---|---|
| `src/` | Backend: Flask app (`src/main.py`), services, agent, `src/data/` (repositories, schema, migration), `src/utils/config_loader.py` |
| `frontend/` | React + TypeScript SPA on Vite and Vitest. Module folders are `features/` and `platform/`. |
| `tests/` | pytest suite |
| `config/` | `config.yaml` plus `config.{APP_ENV}.yaml` overlays |
| `IaC/` | Docker, Kubernetes/Helm, Terraform, CI/CD |
| `docs/` | Long-lived requirements, architecture, ADRs, technical design, OpenAPI (`docs/openapi.yaml`), and policy |
| `specs/` | Pitches (`specs/pitches/`), Spec Kit feature slices (`spec.md`, `plan.md`, `tasks.md`, `review.md`, `handoff.md`), `specs/FIX_LOG.md`, and `specs/spec-traceability.yaml` |
| `.specify/` | Spec Kit runtime: templates, extensions, scripts, and `memory/constitution.md` (`.specify/memory/architecture*.md` are derived/non-authoritative) |
| `.agents/workflows/` | One-page SDD phase cards, Skill Router (`SKILL_ROUTER.md`), Pitch-to-Completed playbook (`deliver-pitch.md`), and Fix-lane workflow (`lane-fix.md`) |
| `.agents/skills/` | Spec Kit CLI-managed skills (`specify integration` / `specify extension`) — **never hand-edit** `.agents/skills/`, `.github/skills/`, or `.grok/skills/` |
| `tools/speckit-extensions/` | Project-owned local Spec Kit extensions (e.g. `dp-sdd`, installed via `specify extension add --dev`) |
| `.agents/memory/` | `knowledge.md` (durable), `state.yaml` (generated), `gotchas.md` (lessons) |
| `.github/instructions/` | Path-scoped coding conventions (read matching file before editing) |

## Frontend target stack

Sessions that touch `frontend/` follow `frontend/AGENTS.md` and `.github/instructions/frontend-react.instructions.md`.

Before writing or changing frontend code, open the documents that govern that change. Nearby code shows what exists. It is not permission to copy a drift.

- `docs/domains/frontend/ARCHITECTURE.md` — boundaries, zones, dependency rules (§4.3), state ownership (§6.1), and the stack baseline (§5).
- `docs/domains/frontend/TECHNICAL_DESIGN.md` — module tree (§3.1), boundary enforcement (§3.3), contracts (§3.4–§3.5), and §3.6 when the change touches the wide studio. **Target** is what new code moves toward. **Current** records what is already built.
- `docs/domains/frontend/DECISIONS/` — the Accepted ADR for the change: ADR-FRONTEND-001 through 005, 007, and 008. ADR-FRONTEND-006 is Proposed and Future.

When the code and those documents disagree, follow the documents. Do not extend the divergent pattern. Stop when the task would break an Accepted ADR or a Target rule, and name the document that blocks it. Leave Accepted ADRs, DESIGN_LOCK, DESIGN_SYSTEM, and `tokens/source` unchanged unless the task says to edit them.

- Vite and Vitest (`VITE_*` environment variables only).
- No `socket.io-client`, WebSocket, or EventSource. `fetch` stays only inside `platform/api` and `platform/stream`.
- Module folders are `features/` and `platform/`. The shell is `app/` and shared UI is `design-system/`.
- The wide Research Sandbox (spec 006, 1440 px and wider) is `app/layout/DockedWorkbench` plus `features/canvas`. Prices go through `platform/chart` `ChartEngine`. `frontend/design-lab` is the reference; product code does not import it.
- Lint rules 1–3: dependency direction `app` → `features` → `platform` / `design-system`; no sibling-feature or deep imports; only `platform` talks to the Backend.

Do not recommend Create React App, Jest, `REACT_APP_*`, or Socket.IO.

## Setup & commands (Windows / PowerShell)
```powershell
python -m venv .venv; .\.venv\Scripts\Activate.ps1; pip install -r requirements.txt  # Python 3.10+
docker-compose up -d mongodb redis          # Windows may need docker-compose.override.yml (27034:27017)
python src\data\migration\db_setup.py       # schema, collections, indexes
python src\main.py --mode web               # API on :5000
cd frontend; npm ci; npm run dev            # Vite UI (Node >=26.13.0)
```
**Verification & done gates**
```powershell
python scripts/agent_check.py --scope all     # unified done gate (anchors, Mermaid, spec front matter, frontend rules, sync gate, state)
.\scripts\agent_check.ps1 -Scope spec         # PowerShell wrapper (-Scope backend|frontend|docs|spec|all)
python scripts/sync_spec_status.py --gate     # spec traceability gate (also enforced in CI)
python scripts/agent_state.py                 # regenerate .agents/memory/state.yaml
$env:PYTHONPATH = "$PWD\src"; pytest -m "not performance and not slow"  # fast backend test loop
$env:PYTHONPATH = "$PWD\src"; pytest tests/ --cov=src --cov-fail-under=56 -q  # coverage gate (SNR-6.1.3)
cd frontend; npm test; npm run lint; npm run build                      # Vitest, ESLint, Vite build
```
**Python lint/format:** none beyond `scripts/agent_check.py`. Follow PEP 8 and don't add third-party tools without asking Phan.

## Coding conventions (distilled; scoped files in `.github/instructions/` are the authority)
- Use absolute imports from the `src` root, ordered stdlib → third-party → local. Avoid circular imports.
- Give public APIs and contracts type hints or TS interfaces. Comments explain *why*.
- Extend rather than mutate: add new modules and register them in factories. Prefer composition, except for established bases `BaseService`, `MongoGenericRepository`, and `CacheBackend`.
- All data access goes through `src/data/repositories/`. Use `db.command("listCollections")`, not `list_collection_names()`.
- Config load order: base YAML → `config.{APP_ENV}.yaml` → env vars → Key Vault. Respect `CONFIG_ENV_OVERRIDE_MODE`.
- The API returns JSON with standard status codes. Use one blueprint per domain. SSE uses `Response` + `stream_with_context`.
- Use structured logging, never `print`. Don't fail silently. Degrade gracefully (e.g., model fallbacks).
- Tests mock the network, LLMs, and DBs. Test behaviour, not implementation. A change isn't done until relevant tests and `agent_check.py` are green.

## Scoped instructions & skills (load on demand, don't copy)
| Scoped instruction (`.github/instructions/`) | Applies to |
|---|---|
| `architecture.instructions.md` | `**` *(note: SSE superseded Socket.IO for Frontend per SR-5.2.x)* |
| `backend-python.instructions.md`, `langchain-python.instructions.md` | `**/*.py` |
| `frontend-react.instructions.md` (and `frontend/AGENTS.md`) | `frontend/**` |
| `testing.instructions.md` | `tests/**` |
| `infrastructure-deployment.instructions.md` | `IaC/**` |
| `documentation-and-specification.instructions.md` | `docs/**`, `specs/**`, instruction files |

- **Skill router & Spec Kit upgrade hygiene:** open `.agents/workflows/SKILL_ROUTER.md` to pick the 1–3 canonical commands/skills for your phase and avoid duplicate aliases. Never hand-edit `.agents/skills/`, `.github/skills/`, or `.grok/skills/` — customize Spec Kit via `.specify/templates/overrides/`, local extensions (`tools/speckit-extensions/`, `specify extension add --dev`), `.specify/workflows/`, and `specify extension disable <id>`.
- **Approval-gated commands:** never run `speckit.git.commit`, `speckit.git.initialize`, `speckit.git.feature`, or `speckit.taskstoissues` without Phan's explicit approval (`git` extension is disabled natively via `specify extension disable git`).

## Spec-Driven Development (Spec Kit) — Lanes & Core Rules

Pick the lane matching the task and open its workflow card in `.agents/workflows/` before editing:

| Lane / Phase | When to use | Workflow card |
|---|---|---|
| **End-to-End Pitch Delivery** | Deliver a pitch + slice(s) from intake to Verified & Synced (`speckit.dp-sdd.deliver` in-chat or `specify workflow run sdd-feature-delivery` headless) | `.agents/workflows/deliver-pitch.md` |
| **Fix lane** | Bug/typo/test/tooling fix with **no** SRS requirement, contract (`openapi.yaml`), ADR, or UX design-row (`Sn-Dk`) impact | `.agents/workflows/lane-fix.md` (+ log line in `specs/FIX_LOG.md`) |
| **1. Specify** | New or updated feature slice spec (`specs/<feature>/spec.md`) | `.agents/workflows/phase-specify.md` |
| **2. Clarify & Plan** | Resolve ambiguities and produce `plan.md` | `.agents/workflows/phase-clarify-plan.md` |
| **3. Tasks & Analyze** | Generate `tasks.md`, run `analyze`, and run cross-vendor `fleet.review` | `.agents/workflows/phase-tasks-analyze.md` |
| **4. Implement** | Execute `tasks.md` with offline tests | `.agents/workflows/phase-implement.md` |
| **5. Verify** | Cross-vendor `verify-tasks.run` + `verify.run` (`review.md` + `.verify-done`) | `.agents/workflows/phase-verify.md` |
| **6. Sync & Promote** | Update `spec-traceability.yaml`, run `sync_spec_status.py --gate`, promote to `docs/` | `.agents/workflows/phase-sync.md` |

### Core SDD invariants
1. **Authority & naming:** Authority order is `Tier 1: Product & System SRS` → `Tier 2: Constitution (.specify/memory/constitution.md), Documentation Methodology, Requirements Governance & SDD Operating Guide (docs/system/)` → `Tier 3: System Architecture & Accepted ADRs` → `Tier 4: Domain TECHNICAL_DESIGN & openapi.yaml` (full map in `.agents/workflows/README.md#authority-docs-map`; Constitution prevails on principle conflicts). "Product" means `docs/system/PRODUCT_SPECIFICATION.md` (Milestones `M-nnn`); "spec" means only a Spec Kit `spec.md`. Research/proposals (`docs/research/`, `docs/study-hub/`, `*_PROPOSAL*`) are non-authoritative.
2. **Anchor precision & traceability:** Every `docs/` reference in `specs/` artifacts MUST include a section-level `#anchor` (unless a recorded deferral applies). Children name parents: roadmap `spec.md` front matter lists `pitch`, `slices`, `rows`, `deferred_rows` (and optional `ddr`); tasks and test names include delivered row IDs; reverse links are generated by `python scripts/sync_spec_status.py --gate` and never hand-edited.
3. **Handoff & session compaction:** Keep sessions compact between phases (`/compact`). Record phase completion, gate output, open questions, writer vendor/model, and next command in `specs/<feature>/handoff.md` (template: `.agents/workflows/handoff-template.md`) so any vendor can resume cleanly without chat history.
4. **Cross-vendor review (mandatory):** The agent vendor that writes the plan/tasks or implementation MUST NOT be the sole reviewer for `speckit.fleet.review` or `speckit.verify.run` (e.g., Claude writes → Antigravity or Grok verifies). Record both writer and reviewer vendor/model in `specs/<feature>/review.md`.
5. **UX-UI Principle VIII design-reference gate:** Pre-spec design rows (`Sn-Dk`, Tier `D`, marked `proposed (pre-spec)`) go through the UX-UI workflow (`docs/domains/frontend/UX_UI_DESIGN_WORKFLOW.md`) before `specify`. Before writing a spec or UI for a claimed design row, run `storybook-design-reference` to open the live story in `frontend/design-lab` and its source. Keep the story in the catalogue, rebuild in `frontend/src` without importing `design-lab`, write a complete scope table in `spec.md`, turn withdrawn tasks into history notes with **no checkbox**, record one browser pass against the story-parity list in `review.md`, keep `DESIGN_LOCK` / `DESIGN_SYSTEM` / `tokens/source` untouched until D9, and update pitch progress only after `verify` and the sync gate.
