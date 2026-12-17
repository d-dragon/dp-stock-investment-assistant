# Verification Report: M-001 canvas zones and docked chart

**Date**: 2026-12-16
**Command**: `/speckit-verify-run`
**Git branch**: `features/m001-adaptive-visual-canvas` (`53420bd` plus uncommitted delivery work)
**Feature directory**: `specs/006-m001-canvas-zones-and-chart`
**Prerequisite script**: exit 0. Its `BRANCH` label is `006-m001-canvas-zones-and-chart`. `FEATURE_BRANCH` is true.
**Config**: `max_findings=50`
**Scope**: post-implementation review of S1 and S3. No commit, push, or pull request.
**Lifecycle Status**: Verified

## Result

The feature is implemented. On 2026-12-16, 36 of 36 checkbox tasks were marked done. 22 of 22 functional requirements have implementation evidence. This pass found no CRITICAL issues. The earlier E1, E2, G1, and G2 findings are closed. Three residual notes remain (one MEDIUM, two LOW). They do not block the marker. On 2026-12-17, T011 through T014 left the checkbox list and became a history note. The gate then counts the remaining 32 tasks. This report does not record a browser pass against a story-parity list. That pass was not run.

Lifecycle status is Verified as of 2026-12-16. The Product Owner directed that marker after this verification pass. It rests on this report, `.verify-done`, and complete tasks. `python scripts/sync_spec_status.py --gate` was not run. FR-012 forbids the docs that gate rewrites, and the plan's Complexity Tracking records that deferral. The constitution treats the deferral as the in-delivery substitute. A later change that may edit `docs/**` and `specs/spec-traceability.yaml` runs the gate. This marker does not promote DESIGN_LOCK, DESIGN_SYSTEM, or the token source, and it does not edit `specs/spec-traceability.yaml`.

Phan can review this checkout. A commit still needs Phan's explicit approval.

## Remediation wrap-up (closed)

These findings were open on the first verification pass and are closed on this pass.

| ID | Was | What changed | Evidence this pass |
|---|---|---|---|
| E1 | HIGH. `spec.md` still said Clarified and that Final1920 insight-studio parity was not implemented. | Status is Verified. The lifecycle paragraph and the slice header say the studio parity is implemented. | `spec.md` status, lifecycle paragraph, and slice header. |
| E2 | MEDIUM. FR-005 and UX-4 capped the chart at 70% with no exception for a collapsed Insight pane. The workbench fills the studio in that state. | UX-4, UX-8, FR-005, FR-017, the chart-frame entity, the data model, and the S3 contract now say the 70% cap applies while Insight is open. When Insight is collapsed, the splitter is unmounted and the chart fills the studio above a 36 px strip, with a minimum of 160 px. | `DockedWorkbench.tsx` chart frame style. The open path keeps `CHART_DEFAULT_RATIO` 0.45 and `CHART_MAX_RATIO` 0.7. |
| G1 | MEDIUM. `plan.md` still said T035–T039 were open. | The summary says T001–T039 are done and points at this report. | `plan.md` Summary. |
| G2 | MEDIUM. `data-model.md` said this wave held no price series and did not set the dock height. | PriceSeries and the S3 dock are marked built. The S3 contract title no longer says "not implemented". | `data-model.md`, `contracts/s3-blocked.md`. |

## Proof

From `frontend/` on Node v26.13.1, started 18:34:26:

- `npm test -- --project unit` on the twelve files in `quickstart.md`: 12 files, 32 tests, all passed (64.19s).
- `npx tsc --noEmit`: exit 0.
- `npx eslint` on the quickstart file list: exit 0.
- `npx tsc --noEmit -p design-lab/tsconfig.json`: exit 0.

The quickstart leaves Playwright for a later pass. The e2e files named by T007 are present and were not executed in this gate.

Implementation evidence carried forward:

- `/sandbox` with no symbol opens `/sandbox/VCB`. Search submits the symbol on the current track.
- The insight studio shows Sample, Data sources, Maximize, seven KPI tiles, the Vietnamese lead, five evidence cards, and the flow and peer legends. The lab string TradingView is absent.
- The chart uses ChartEngine. `lightweight-charts` appears only in `frontend/src/platform/chart/lightweightEngine.ts`. No `chart.js` and no `createPriceLine`. Empty, loading, and unknown symbol states show an icon and a label and do not keep a stale series. Track B does not mount the engine.
- `frontend/src/mocks/handlers.ts` does not contain `/api/market/prices`. `browser.ts` adds `priceHandlers` only through `startBrowserMocks`, and `main.tsx` calls that only when `VITE_USE_MOCKS` is true. The Vite dev plugin answers the same GET path and does not run in the production build.
- Hide controls keep the catalogue accessible names. Collapse eases over 180ms, and `prefers-reduced-motion` snaps. Pane sizes stay in component state.
- `src` does not import `frontend/design-lab`. `ZoneLayout/S1-D1` still exports Final1920, Final1440x768, and Final1920Bone.

## Verification Report

| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| F1 | Constitution alignment | MEDIUM | Staged `docs/spec-driven development (SDD)/spec-kit HOW-TO.md` | FR-012 forbids `docs/**` edits. The plan's recorded deviation covers DDR-002 and the design-decisions index only. A staged one-line HOW-TO edit sits outside that deviation. | Keep that line out of this delivery, or record it as its own deviation. Do not unstage it inside this closeout. |
| D1 | Scenario and test coverage | LOW | `PaneSplitter.tsx`; `WorkspaceShell.s1.test.tsx` | Keyboard step, Home, and End are tested. Pointer drag, the 64 px step, Enter, and double-click are implemented and have no unit assertion. | Leave the keyboard test. Cover drag in a saved browser check. |
| G3 | Design and structure | LOW | `plan.md` Project Structure | The tree omits later modules that exist and are tasked: `PaneSplitter.tsx`, `marks.tsx`, `evidencePlots.tsx`, `AssistantSample.tsx`, `route-views.tsx`. | Add those paths on a later doc pass. |

No overflow. Findings shown: 3. Configured cap: 50. Critical issues: 0. High issues: 0.

## Task Summary

On 2026-12-16 this inventory was 36 checkbox tasks, all `[x]`. On 2026-12-17, T011 through T014 became a history note with no checkbox, so they are no longer tasks. T022–T025 are the live catalogue contract, and the story files are present.

| Task ID | Status | Referenced files | Notes |
|---------|--------|------------------|-------|
| T001 | Done | `vi-VN.ts` | Locked catalogue keys unchanged. |
| T002–T003 | Done | `paneLayout.ts`, `stages.ts`, and their tests | Bounds and stage rules. Unit tests passed. |
| T004–T006 | Done | `DockedWorkbench.tsx`, `WorkspaceShell.tsx`, S1 tests | Four zones, collapse, focus return. Tests passed. |
| T007 | Done | three `frontend/e2e` specs | Files present. Playwright was not run. |
| T011 through T014 | History note, no checkbox | catalogue removal, withdrawn | Do not restore or re-run. Superseded by T022–T025. |
| T015–T021 | Done | `platform/chart`, `marketPrices.ts`, `DockedChart.test.tsx` | ChartEngine proof passed. |
| T022–T025 | Done | `s1d1-catalogue.test.ts`, `design-lab/S1-D1/` | Catalogue proof passed. |
| T026–T034 | Done | `InsightStudio.tsx`, top bar, assistant | Studio landmarks passed. |
| T035–T039 | Done | `route-views.tsx`, search, viewport, `vite.config.ts`, `browser.ts` | Sample symbol and dev price fixtures. Tests passed. |

## Constitution

- Principle I: the doc-sync skip is the recorded deferral. This closeout does not edit the forbidden docs.
- Principle II: `app/layout` composes `features/canvas`. The engine stays in `platform/chart`.
- Principles III–VII: no backend, agent, secret, or Decision-record change. Mock prices keep source `"mock"`.
- Principle VIII: `rows:` lists every S1 and S3 row. `ddr:` is `[DDR-001, DDR-002]`. The studio test does not diff the lock PNG. DESIGN_LOCK, DESIGN_SYSTEM, and token source are untouched.
- Anchors checked for SR-1.3.1, SR-1.3.5, the cited ADR Decision headings, journeys W1 and W2b, governance §2.4, and the constitution status, referencing, and Principle I headings.

## Next action

The implementation is verified for this feature's governed scope. Traceability refresh stays with the later change that is allowed to edit `docs/**`. A commit of this checkout still needs Phan's explicit approval.
