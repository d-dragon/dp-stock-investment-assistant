# Frontend instructions

These rules apply to `frontend/` and override the repository root for this package. Governing sections: `docs/domains/frontend/TECHNICAL_DESIGN.md` — "3.1 Module tree (Target M-000)" and "3.3 Boundary enforcement (Target G2)".

## Target stack

- Vite and Vitest.
- `VITE_*` environment variables only.
- No `socket.io-client`, WebSocket, or EventSource.
- `fetch` only inside `platform/api` and `platform/stream`.
- Module folders are `features/` and `platform/`. The shell is `app/` and shared UI is `design-system/`.
- Lint rules 1–3, as B1 enables them: dependency direction `app` → `features` → `platform` / `design-system`; no sibling-feature or deep imports; only `platform` talks to the Backend.

Do not recommend Create React App, Jest, `REACT_APP_*`, or Socket.IO.

Design rows and `design-lab/` variants follow the [UX-UI Design Workflow](../docs/domains/frontend/UX_UI_DESIGN_WORKFLOW.md) and Constitution Principle VIII. Code and specs do not depend on Figma. DESIGN_LOCK, DESIGN_SYSTEM, and `tokens/source` change at D9 after verification, or earlier only under a Product Owner-approved plan. Start Storybook with `npx storybook dev -p 6006`.
