# Frontend instructions

These rules apply to `frontend/` and override the repository root for this package.

## Read before you edit

Open the governing documents before writing or changing frontend code. Nearby code shows what exists. It is not permission to copy a drift.

| Document | Read for this change |
|---|---|
| `docs/domains/frontend/ARCHITECTURE.md` | Boundaries, zones, dependency rules (§4.3), state ownership (§6.1), stack baseline (§5) |
| `docs/domains/frontend/TECHNICAL_DESIGN.md` | Module tree (§3.1), boundary enforcement (§3.3), contracts (§3.4–§3.5). §3.6 when the change touches the wide studio |
| `docs/domains/frontend/DECISIONS/` | The Accepted ADR that governs the change |

Accepted frontend ADRs are ADR-FRONTEND-001 through 005, 007, and 008. ADR-FRONTEND-006 is Proposed and Future.

**Target** in those documents is what new code moves toward. **Current** records what is already built. When a file in `frontend/` disagrees with an Accepted ADR or a Target rule, follow the document. Do not add another caller of the divergent pattern. Stop and name the blocking document when the task cannot be done without breaking that rule.

Leave Accepted ADRs, DESIGN_LOCK, DESIGN_SYSTEM, and `tokens/source` unchanged unless the task says to edit them.

## Target stack

- Vite and Vitest.
- `VITE_*` environment variables only.
- No `socket.io-client`, WebSocket, or EventSource.
- `fetch` only inside `platform/api` and `platform/stream`.
- Module folders are `features/` and `platform/`. The shell is `app/` and shared UI is `design-system/`.
- The wide Research Sandbox (spec 006, 1440 px and wider) is `app/layout/DockedWorkbench` plus `features/canvas`. Prices go through `platform/chart` `ChartEngine`.
- Lint rules 1–3, as B1 enables them: dependency direction `app` → `features` → `platform` / `design-system`; no sibling-feature or deep imports; only `platform` talks to the Backend.

Do not recommend Create React App, Jest, `REACT_APP_*`, or Socket.IO.

Design rows and `design-lab/` variants follow the [UX-UI Design Workflow](../docs/domains/frontend/UX_UI_DESIGN_WORKFLOW.md) and Constitution Principle VIII. Code and specs do not depend on Figma. DESIGN_LOCK, DESIGN_SYSTEM, and `tokens/source` change at D9 after verification, or earlier only under a Product Owner-approved plan. `frontend/design-lab` is the reference. Product code does not import it. Open the live story the pitch names, and its source, before writing the spec or the UI. Start Storybook with `npm run storybook` from `frontend/`. The current catalogue and the design-lab convention are in [design-lab/README.md](design-lab/README.md).
