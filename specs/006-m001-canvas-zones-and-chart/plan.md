# Implementation Plan: M-001 canvas zones (S1 story target, S3 chart)

**Branch**: `features/m001-adaptive-visual-canvas` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/006-m001-canvas-zones-and-chart/spec.md`

## Summary

S1 puts the locked Insight Studio arrangement on the existing workspace shell at 1440 px and 1920 px. Z1 shows both tracks with a filled dot and a border. Lifecycle steps change a stage mark and, when the track changes, the URL. They do not store a Decision. A chart frame holds the Sample tag and visual-only range pills. It does not load a chart library. Widths below 1440 px keep the current rail and drawer.

This pass catches up constitution 2.8.0 (Principle VIII), the 2026-12-16 clarification, the DDR-002 decision, and the Product Owner correction of User Story 6. Spec 006 covers every S1 and S3 pitch row (SC-008). S3-D1 is acceptance. The S3 chart (T015–T021) is already in the tree. S3-D2 and S3-D3 stay untasked until the SR-1.3.5 amendment is approved. S2 stays in spec 2.

The 2026-12-16 review of `http://localhost:5173/sandbox` against Final1920 is implemented. `/sandbox` opens the sample symbol VCB. The Vite dev server and the `VITE_USE_MOCKS` worker serve the mock price series. The dock fills the viewport, with Z2 as the first row. Evidence cards sit in the story rows, with the flow and peer legends. The assistant column places the model selector, the sample thread, Tools and Context, and the composer in that order. The lock PNG stays human review. Nothing in `src/app` or `src/main.tsx` imports `frontend/design-lab` or the price fixtures. The chart frame keeps ChartEngine and does not show the lab string TradingView.

T011 through T014 are a history note with no checkbox. The remaining tasks, T001–T010 and T015–T039, are done. Verification on 2026-12-16 is recorded in [review.md](./review.md).

## Technical Context

**Language/Version**: TypeScript on the existing Vite frontend. Node >= 26.13.0.

**Primary Dependencies**: React 18, React Router, the existing `t()` catalogue, the workspace store. The S3 pass adds `lightweight-charts` and loads it only from `frontend/src/platform/chart` through `loadChartEngine`. No `chart.js`. No feature file imports either library.

**Storage**: Stage mark and pane sizes live in the workbench component. The URL still owns the track. Existing session storage for layout and context is left in place.

**Testing**: Vitest and Testing Library for S1-D2, S1-D3, S1-D5, and S1-D6. Pure tests for S1-D4 pane math and the stage rules. `npx tsc --noEmit` and ESLint on the touched files.

**Target Platform**: The Vite SPA. Docked workbench at `window.innerWidth >= 1440`.

**Project Type**: Web frontend, `app` composing `features/canvas` and `platform`.

**Performance Goals**: The workbench renders with the shell. No extra network call on a stage change.

**Constraints**: FR-012. Do not edit `backend/`, `docs/**`, Accepted ADRs, `main`, DESIGN_LOCK, DESIGN_SYSTEM, or the token source. English chrome stays in the launch catalogue. The cool accent stays a local stylesheet value until D9 (G-13).

**Scale/Scope**: One docked shell, four zones, four stage marks, two splitters, one chart frame, and one insight studio. The catalogue correction T022–T025 is done: `frontend/design-lab/S1-D1/` stays live. The open work rebuilds the Final1920 insight studio inside `frontend/src`. S3 scope is [contracts/s3-blocked.md](./contracts/s3-blocked.md), already tasked as T015–T021. The 768 px layout and zone states stay at D7.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Design rows: DDR-001 is decided. Lock r1 is `frontend/design-lab/figma/locked/S1-D1.r1.lock.json`. The spec cites it. `rows:` lists every S1 and S3 row. `ddr:` is `[DDR-001, DDR-002]`. DDR-002 is decided. S3-D1 acceptance is the UX-8 copy. S3 tasks are T015–T021 (Principle VIII).

| Principle | Result |
|---|---|
| I. Spec-driven delivery | Pass for S1 artifacts. The doc-sync gate is a recorded deferral: this spec forbids `docs/**`, and the gate rewrites `docs/domains/agent/SRS_SPEC_TRACEABILITY.md` and `docs/system/SRS_SPEC_TRACEABILITY.md` in the same run. This wave does not edit those files and does not edit `specs/spec-traceability.yaml`. A later change that is allowed to touch `docs/**` refreshes anchors and the pitch-trace register. |
| II. Layered boundaries | Pass. `app/layout` composes the workbench. Pane math, stage rules, and the insight studio live in `features/canvas`. The S3 engine stays in `platform/chart`. The design-lab story stays outside `src`. Nothing in `src` imports `frontend/design-lab`. See the architecture alignment below. |
| III–VII | No backend, agent, contract, or secret change. The stage change does not call the network. |
| VIII. UX-UI feeds specs | Pass. The DDR is not the requirement source. UX acceptance in the spec is the S1 copy plus the S3-D1 copy from DDR-002. S3-D2 and S3-D3 stay proposed until the SR-1.3.5 amendment is approved. This plan does not edit DESIGN_LOCK, DESIGN_SYSTEM, or `tokens/source`. The binding look for S1-D1 is the live story `ZoneLayout/S1-D1` plus DDR-001, because the Figma import is structural only (DWF-039). The lock captures stay for human review and are not the automated check. The workspace test compares studio landmarks with the story. It does not diff `S1-D1-locked-r1.png`. The new test name does not use a row ID. The pitch records DWF-005 as present on the pilot branch before row-ID tests. |

### Architecture alignment

Checked against [ARCHITECTURE.md](../../docs/domains/frontend/ARCHITECTURE.md) and [TECHNICAL_DESIGN.md](../../docs/domains/frontend/TECHNICAL_DESIGN.md). This plan does not edit those files (FR-012).

| Rule | How the corrected story complies |
|---|---|
| ARCHITECTURE §4.3 and TECHNICAL_DESIGN §3.1–§3.3 | `app` → `features` → `platform` / `design-system` stays as built. The design lab is outside that tree. Nothing in `src` imports `frontend/design-lab`. |
| ARCHITECTURE §4.4 M-001 | The canvas module is already `features/canvas`. The chart engine is `platform/chart`. `app/layout` composes it. No feature file imports the library. Restoring the lab story does not change that. |
| TECHNICAL_DESIGN §8.2 and ADR-FRONTEND-008 | Spec 005 keeps its dark compact catalogue (zone states, `PriceCell`, `Delta`, `StatusBadge`, `MessageBody`). The story-count bound is 11 to 15 exports under `src` only (`b5-story-bound.test.ts`). No new `src` story is added. Storybook stays out of the production bundle. The design-lab glob keeps indexing `ZoneLayout/S1-D1`. |
| ADR-FRONTEND-004 | `optionD/DockChart.tsx` is lab SVG. It stays in the lab. It is not promoted into `platform/chart` or into a feature. |
| Layout target | The live Final1920 story and the docked workbench in `src/app/layout` show the same locked arrangement and the same insight-studio landmarks. `features/canvas` owns the studio. `app/layout` composes it. The shell tests are that proof. The story is not replaced by a second title under `src`. |
| Lock evidence | `frontend/design-lab/figma/locked/S1-D1.r1.lock.json` and the hi-fi spec stay. The captures under `docs/domains/frontend/design-decisions/assets/` stay, and this plan does not edit them. |

No constitution violation needs a Complexity Tracking exception beyond the recorded deferral below.

### Complexity Tracking

| Deviation | Why | Later change |
|---|---|---|
| Doc-sync gate not run | `python scripts/sync_spec_status.py --gate` rewrites the agent and system SRS reverse reports under `docs/`. | The next delivery allowed to edit those reports runs the gate and registers this spec. |
| DDR-002 status set to decided | The Product Owner directed the A1 resolve. The edit is the status, the decision lead, the range-pill row, the revision note, and the design-decisions index row. DESIGN_LOCK, DESIGN_SYSTEM, tokens, and Accepted ADRs stay unchanged. | D9 still promotes the dock height and the price-line wording. |
| `specs/spec-traceability.yaml` not edited | The same gate is the writer for the `pitch-trace` block. Hand-editing that block is not the source of truth. Constitution 2.8.0 does not lift that ban. | Register `006` when a later change may edit `docs/**`. |
| Earlier archive of `ZoneLayout/S1-D1` | T011–T014 removed the tracked story. T022–T025 restored it from git at `53420bd`. | Leave that tree in the catalogue. Do not rewrite the lab studio. Rebuild the insight-studio landmarks in `frontend/src/features/canvas`. |

## Project Structure

### Documentation (this feature)

```text
specs/006-m001-canvas-zones-and-chart/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/workbench.md
├── contracts/s1d1-catalogue.md
├── contracts/s3-blocked.md
├── tasks.md
├── analysis.md
└── checklists/requirements.md
```

### Source Code

```text
frontend/src/features/canvas/
├── paneLayout.ts
├── stages.ts
├── index.ts
├── InsightStudio.tsx
├── insightStudio.module.css
├── paneLayout.test.ts
└── stages.test.ts
frontend/src/app/layout/
├── DockedWorkbench.tsx
├── dockedWorkbench.module.css
├── WorkspaceShell.tsx
├── WorkspaceShell.test.tsx
├── WorkspaceShell.s1.test.tsx
└── insightStudio.test.tsx
frontend/src/platform/i18n/messages/vi-VN.ts
frontend/e2e/b3-d2-keyboard.spec.ts
frontend/e2e/b3-d3-widths.spec.ts
frontend/e2e/b5-s2-axe.spec.ts
frontend/src/test/s1d1-catalogue.test.ts
frontend/design-lab/README.md
```

Restored to the live catalogue, not moved into `src`:

```text
frontend/design-lab/S1-D1/OptionD.stories.tsx
frontend/design-lab/S1-D1/shared.tsx
frontend/design-lab/S1-D1/optionD/
```

Kept:

```text
frontend/design-lab/figma/locked/S1-D1.r1.lock.json
frontend/design-lab/figma/s1d1-optionD.final.hifi.json
frontend/.storybook/main.ts
frontend/src/**/*.stories.tsx
```

`.storybook/main.ts` keeps the glob `../design-lab/**/*.stories.tsx`, which is how `ZoneLayout/S1-D1` stays in the catalogue. Options A–C stay archived. Option D is restored from git. It is not rewritten and not copied under `src`. `InsightStudio.tsx` rebuilds the Final1920 studio landmarks. It does not import the lab.

## Phase 0

See [research.md](./research.md). S1 unknowns are closed. The corrected FR-013 keeps `ZoneLayout/S1-D1` live. FR-021 is the open studio parity. The 2026-12-16 clarification is closed for coverage. The UX-8 marker is closed. S3 tasks already exist and this correction does not reopen them.

## Phase 1

- [data-model.md](./data-model.md) names the stage mark, pane sizes, the S1 chart frame, and the blocked S3 PriceSeries.
- [contracts/workbench.md](./contracts/workbench.md) is the UI contract for this wave. There is no new HTTP contract.
- [contracts/s1d1-catalogue.md](./contracts/s1d1-catalogue.md) is the catalogue contract for the live `ZoneLayout/S1-D1` story.
- [contracts/s3-blocked.md](./contracts/s3-blocked.md) records FR-014 through FR-020. The design gate is met. T015–T021 implement the accepted rows. S3-D2 and S3-D3 stay untasked. User Story 6 does not change that contract's chart behaviour.
- [quickstart.md](./quickstart.md) is the proof command for the shell, the live catalogue, and the S3 chart.

Post-design constitution check: the same gates hold, including Principle VIII. This correction adds no chart library, no new ChartEngine, no new price handler, no docs edit, no decision write, no design-lab import into `src`, no new story under `src`, and no DESIGN_LOCK or token edit. The story stays in the design lab. The insight studio is a new module under `frontend/src/features/canvas`, composed by `frontend/src/app/layout/DockedWorkbench.tsx`.

The agent-context script is not run. `AGENTS.md` is the instruction set for this repo. The script would rewrite it. There is no `<!-- SPECKIT START -->` marker. The plan reference is this file. Constitution 2.8.0 is already cited from `AGENTS.md` item 8.

## Out of this plan

- Rebuilding the S3 chart inside the story correction. T015–T021 stay. S3-D2 and S3-D3 stay proposed until the SR-1.3.5 amendment is approved. The 768 px layout stays at D7.
- Slice S2 and rows S2-D1 through S2-D4. That is spec 2.
- S1-T1, S1-T2, and S1-S1. They stay recorded in `tasks.md` Phase 9 and are not checkboxes. They are not cut. If a later pass outgrows the two-week appetite, the pitch cut order applies. This plan does not cut them.
- The 768 px wide layout, zone states, and Lucide icons (D7, G-08, G-09). The 768 px viewport on S3-D1 is the same deferral.
- A new `ZoneLayout/S1-D1` story under `src`. The live story stays in the design lab. A second title would press the spec 005 story bound.
- Copying `optionD/` into `src`, including `optionD/DockChart.tsx`. The insight studio is re-implemented in `frontend/src/features/canvas`. The lab files stay the reference.
- A pixel diff against `docs/domains/frontend/design-decisions/assets/S1-D1-locked-r1.png`. That file stays the human review.
- Painting the lab string TradingView onto the ChartEngine frame.
- A chart rule on the Execution Portfolio, a detailed Z1 sidebar, generated UI, and saved layout presets.
