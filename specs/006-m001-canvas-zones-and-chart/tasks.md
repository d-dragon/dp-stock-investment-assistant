# Tasks: M-001 canvas zones (S1 story target, S3 chart)

**Input**: `specs/006-m001-canvas-zones-and-chart/` (plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md)

**Prerequisites**: plan.md and spec.md. Constitution 2.8.0 Principle VIII. Pitch tests are required.

**Tests**: The pitch requires tests. Completed S1 tests stay. T022–T025 restored the live story. The open studio test must fail before the insight studio is built. Do not put a row ID in that test's name. DWF-005 is a precondition for row-ID test names, and this studio test does not need one. The studio test compares landmarks with the story. It does not diff the lock PNG.

**S3**: SP-1 is met. DDR-002 is decided, `ddr: [DDR-001, DDR-002]` is listed, and UX-8 copies S3-D1. T015–T021 are already done and stay checked. They deliver S3-D1, S3-D4, S3-T1, and S3-S1 (FR-015, FR-017, FR-018, FR-019, FR-020). T022–T025 are done. The open wave is T026–T029. It builds the Final1920 insight studio in the workspace and must not rebuild the chart. S3-D2 and S3-D3 stay proposed until the SR-1.3.5 amendment is approved and are not checkboxes. DESIGN_LOCK still says a 55% dock and price lines. That file stays unchanged until D9. Do not put a row ID in a new test name.

**Do not edit**: `backend/`, `docs/**`, Accepted ADRs, `main`, DESIGN_LOCK, DESIGN_SYSTEM, or `tokens/source`.

## Format

- `[P]` means a different file and no unfinished dependency
- `[USn]` is the spec user story. `[S3]` is the S3 task pass. The spec has no User Story 7.
- Design rows and lock `r1` are named in the task text

## Phase 1: Setup

No new project setup. The Vite app and `frontend/src/features/canvas/` already exist. No task.

## Phase 2: Foundational (done)

These rules block the workbench stories. They are already in the tree.

- [x] T002 Add the S1-D4 pane bounds and the 16/64 step in `frontend/src/features/canvas/paneLayout.ts` and `frontend/src/features/canvas/paneLayout.test.ts`.
- [x] T003 Add the S1-D5 stage-mark rules in `frontend/src/features/canvas/stages.ts` and `frontend/src/features/canvas/stages.test.ts`.

**Checkpoint**: Pane math and stage rules are unit-tested. User-story work can proceed.

## Phase 3: User Story 1 - Four zones and both tracks (Priority: P1)

**Goal**: The docked workspace at 1440 px and 1920 px shows Z2, Z1, Z3, and Z4, both tracks, and the filled-dot plus border mark (S1-D1 r1, S1-D2).

**Independent Test**: Render `frontend/src/app/layout/WorkspaceShell.s1.test.tsx` at 1920 px and assert the four landmarks, both track names, and a horizontal arrangement. The live design-lab story is the layout target. This shell test is the workspace proof.

### Implementation for User Story 1

- [x] T004 [US1] Build the S1-D1 r1 / S1-D2 shell, including S1-D3 collapse and the S1 chart frame, in `frontend/src/app/layout/DockedWorkbench.tsx` and `frontend/src/app/layout/dockedWorkbench.module.css`.
- [x] T005 [US1] Render that workbench from `frontend/src/app/layout/WorkspaceShell.tsx` at width >= 1440, and keep the existing rail below that width (S1-D1 r1).

**Checkpoint**: User Story 1 is in the tree. The User Story 6 correction does not remove this shell.

## Phase 4: User Story 2 - Collapse and restore (Priority: P1)

**Goal**: Z1, Z4, and Insight collapse and restore. Focus returns to the hide button. The last centre panel stays open (S1-D3).

**Independent Test**: `frontend/src/app/layout/WorkspaceShell.s1.test.tsx` collapses a zone and asserts `aria-disabled` on the last centre panel.

### Implementation for User Story 2

- [x] T006 [US2] Cover S1-D2, S1-D3, S1-D5, and S1-D6 in `frontend/src/app/layout/WorkspaceShell.s1.test.tsx`, and point the landmark count in `frontend/src/app/layout/WorkspaceShell.test.tsx` at the four stage buttons.

**Checkpoint**: Collapse is proved. The shell file is the one from T004.

## Phase 5: User Story 3 - Lifecycle mark without a Decision (Priority: P1)

**Goal**: Insights, Thesis, Decision, and Portfolio change only the stage mark and, on a cross-track move, the URL track. The dialog does not claim a decision was stored (S1-D5).

**Independent Test**: `frontend/src/features/canvas/stages.test.ts` and the stage cases in `frontend/src/app/layout/WorkspaceShell.s1.test.tsx`.

### Implementation for User Story 3

Delivered by T003 and T006. No further file.

**Checkpoint**: No Decision field and no stage-change request.

## Phase 6: User Story 4 - Locked pane bounds (Priority: P2)

**Goal**: Z1 stays in 200–360 px, Z4 in 320–560 px, Z3 at 480 px or more, with a 16 px step and a 64 px large step (S1-D4).

**Independent Test**: `frontend/src/features/canvas/paneLayout.test.ts` and the keyboard spec below.

### Implementation for User Story 4

- [x] T007 [US4] Update `frontend/e2e/*keyboard.spec.ts`, `frontend/e2e/*widths.spec.ts`, and `frontend/e2e/*axe.spec.ts` for the English assistant label, the longer tab walk, and the 16 px splitter step. Each glob matches one existing shell spec.

**Checkpoint**: Pane rules are tested. Playwright itself stays for a later verification pass.

## Phase 7: User Story 5 - English chrome (Priority: P2)

**Goal**: New chrome, including the Sample tag, comes from `t()` in the launch catalogue. No second English catalogue file (S1-D6).

**Independent Test**: `frontend/src/platform/i18n/catalogue.test.ts` and the Sample assertion in `frontend/src/app/layout/WorkspaceShell.s1.test.tsx`.

### Implementation for User Story 5

- [x] T001 [US5] Put English workbench chrome for S1-D6 in `frontend/src/platform/i18n/messages/vi-VN.ts` without adding an `en` catalogue file.

**Checkpoint**: "Research Sandbox", "Execution Portfolio", and "Sample" read from the catalogue.

## Phase 8: User Story 6 - Aim at the current S1-D1 Storybook (Priority: P1)

**Goal**: The live catalogue offers `ZoneLayout/S1-D1` (FR-013, FR-021). Final1920, Final1440x768, and Final1920Bone stay. The workspace at 1440 px and 1920 px shows the same locked arrangement and the Final1920 insight studio. The lock record, the hi-fi spec, and the lock captures stay. The PNG is human review. Nothing in `src` imports the design lab. The S3 chart stays ChartEngine.

**Independent Test**: `frontend/src/test/s1d1-catalogue.test.ts` reads the design lab from disk and does not import it. It fails if `ZoneLayout/S1-D1` is missing, if `Final1920`, `Final1440x768`, or `Final1920Bone` is missing, or if the lock record or the hi-fi spec is missing. `frontend/src/app/layout/insightStudio.test.tsx` renders the workspace at 1920 px and requires the studio landmarks. It does not read the lock PNG. `frontend/src/test/b5-story-bound.test.ts` still sees 11 to 15 stories under `src` only. `frontend/src/app/layout/WorkspaceShell.s1.test.tsx` at 1920 px still shows four zones, both tracks, and the dot-and-border mark.

### Withdrawn. Do not repeat.

These tasks removed the story. T022 restores it. Leave the boxes checked. Do not run them again.

- [x] T011 [US6] Add a failing filesystem test in `frontend/src/test/s1d1-catalogue.test.ts` for S1-D1 r1. It must not import `frontend/design-lab`. It fails while `frontend/design-lab/S1-D1/OptionD.stories.tsx` still exports `Final1920`, `Final1440x768`, and `Final1920Bone` under `ZoneLayout/S1-D1`. It also fails if `frontend/design-lab/figma/locked/S1-D1.r1.lock.json` or `frontend/design-lab/figma/s1d1-optionD.final.hifi.json` is missing, if `frontend/.storybook/main.ts` drops the `design-lab/**/*.stories.tsx` glob, or if a new story file under `frontend/src` is titled `ZoneLayout/S1-D1`. Do not use a row ID in the test name.
- [x] T012 [US6] After T011 fails, remove `frontend/design-lab/S1-D1/OptionD.stories.tsx`, `frontend/design-lab/S1-D1/shared.tsx`, and `frontend/design-lab/S1-D1/optionD/`. Leave `frontend/design-lab/figma/` and `frontend/.storybook/main.ts` in place. Do not add a story under `frontend/src`.
- [x] T013 [P] [US6] Update `frontend/design-lab/README.md` so it no longer presents `ZoneLayout/S1-D1` or `OptionD.stories.tsx` as live. Keep the sentences for `frontend/design-lab/figma/locked/S1-D1.r1.lock.json` and `frontend/design-lab/figma/s1d1-optionD.final.hifi.json`.
- [x] T014 [US6] Run the proof in `specs/006-m001-canvas-zones-and-chart/quickstart.md` from `frontend/`: the unit command (including `frontend/src/test/s1d1-catalogue.test.ts` and `frontend/src/test/b5-story-bound.test.ts`), `npx tsc --noEmit`, eslint on the touched files, and `npx tsc --noEmit -p design-lab/tsconfig.json`. FR-012: the same pass must leave `backend/`, `docs/**`, Accepted ADRs, `main`, DESIGN_LOCK, DESIGN_SYSTEM, and `tokens/source` unchanged.

### Tests for User Story 6

- [x] T022 [US6] Rewrite `frontend/src/test/s1d1-catalogue.test.ts` so it fails while `frontend/design-lab/S1-D1/OptionD.stories.tsx` is absent or does not export `Final1920`, `Final1440x768`, and `Final1920Bone` under the title `ZoneLayout/S1-D1`. It must not import `frontend/design-lab`. It also fails if `frontend/design-lab/figma/locked/S1-D1.r1.lock.json` or `frontend/design-lab/figma/s1d1-optionD.final.hifi.json` is missing, if `frontend/.storybook/main.ts` drops the `design-lab/**/*.stories.tsx` glob, or if a story file under `frontend/src` is titled `ZoneLayout/S1-D1`. Do not use a row ID in the test name. Do not change the story-count bound in `frontend/src/test/b5-story-bound.test.ts`.

### Implementation for User Story 6

- [x] T023 [US6] After T022 fails, restore the tracked tree `frontend/design-lab/S1-D1/` (`OptionD.stories.tsx`, `shared.tsx`, and `optionD/`) from git on this branch. The files are at `53420bd` and the deletion is uncommitted. Use `git restore` of `frontend/design-lab/S1-D1`. Do not rewrite the studio. Leave `frontend/design-lab/figma/` and `frontend/.storybook/main.ts` in place. Do not add a story under `frontend/src`. Do not import the lab from `src`. Do not replace `frontend/src/platform/chart` with `frontend/design-lab/S1-D1/optionD/DockChart.tsx`.
- [x] T024 [P] [US6] Update the S1-D1 section of `frontend/design-lab/README.md` so it presents `ZoneLayout/S1-D1` and `OptionD.stories.tsx` as live. Keep the sentences for `frontend/design-lab/figma/locked/S1-D1.r1.lock.json` and `frontend/design-lab/figma/s1d1-optionD.final.hifi.json`. Do not rewrite the general lab convention. Options A–C stay archived.
- [x] T025 [US6] Run the proof in `specs/006-m001-canvas-zones-and-chart/quickstart.md` from `frontend/`: the unit command (including `frontend/src/test/s1d1-catalogue.test.ts`, `frontend/src/test/b5-story-bound.test.ts`, and the existing S3 tests), `npx tsc --noEmit`, eslint on the touched files, and `npx tsc --noEmit -p design-lab/tsconfig.json`. FR-012: the same pass must leave `backend/`, `docs/**`, Accepted ADRs, `main`, DESIGN_LOCK, DESIGN_SYSTEM, and `tokens/source` unchanged. Do not run `python scripts/sync_spec_status.py --gate`. Do not undo T015–T021.

**Checkpoint**: The catalogue offers `ZoneLayout/S1-D1` with Final1920, Final1440x768, and Final1920Bone. The four-zone workspace at 1920 px still renders. The S3 chart is unchanged. The insight studio is the open work below.

### Insight studio parity (open)

- [x] T026 [US6] Add a failing test in `frontend/src/app/layout/insightStudio.test.tsx`. Render the workspace the way `frontend/src/app/layout/WorkspaceShell.s1.test.tsx` does, at 1920 px, Track A, stage Insights, symbol VCB. The insight region must show Sample, a button named Data sources, a button named Maximize, the labels Price, Day %, Vol / 20D avg, Foreign net, Foreign room left, P/E, and P/B, the lead "Khối ngoại mua ròng VCB trong phiên mẫu.", and the titles Giá đóng cửa, Khối lượng khớp, Cơ cấu dòng tiền, Nhóm cổ phiếu cùng ngành, and Lợi nhuận bốn quý. Activating Data sources opens a dialog titled Data sources. Activating Maximize sets `aria-pressed` and Escape returns focus to Maximize. No text node is TradingView. The test must not import `frontend/design-lab`. It must not read `docs/domains/frontend/design-decisions/assets/S1-D1-locked-r1.png`. Do not use a row ID in the test name.

- [x] T027 [US6] After T026 fails, add `frontend/src/features/canvas/InsightStudio.tsx` and `frontend/src/features/canvas/insightStudio.module.css`. Export the studio from `frontend/src/features/canvas/index.ts`. Render it from `frontend/src/app/layout/DockedWorkbench.tsx` in the insight region when the stage is Insights and the width is at least 1440. English chrome goes through `t()` in `frontend/src/platform/i18n/messages/vi-VN.ts`. The five card sentences stay Vietnamese. Maximize covers the workbench and Escape restores it. Data sources opens a dialog titled Data sources. Do not import `frontend/design-lab`. Do not copy `frontend/design-lab/S1-D1/optionD/DockChart.tsx` or `EvidenceGrid.tsx`. Do not add Lucide. Leave ChartEngine, the symbol, the last price, the range pills, Candle, Line, the OHLC letters, and the engine attribution in place. Do not render the string TradingView.

- [x] T028 [P] [US6] Add the English studio keys used by T027 to `frontend/src/platform/i18n/messages/vi-VN.ts`. Reuse `shell.sample` for Sample. Do not add another catalogue file. Do not change `stream.retry`, `value.missing`, `ai.suggested`, `ai.confirmed`, `app.send`, or `app.title`.

- [x] T029 [US6] Add `frontend/src/app/layout/insightStudio.test.tsx` to the unit command in `specs/006-m001-canvas-zones-and-chart/quickstart.md`. From `frontend/`, run that command, including `frontend/src/app/layout/DockedChart.test.tsx`, `npx tsc --noEmit`, and eslint on the touched files. FR-012: the same pass must leave `backend/`, `docs/**`, Accepted ADRs, `main`, DESIGN_LOCK, DESIGN_SYSTEM, and `tokens/source` unchanged. Do not run `python scripts/sync_spec_status.py --gate`. Do not undo T015–T025.

**Checkpoint**: The workspace at 1920 px shows the Final1920 insight-studio landmarks. The live story is still in the catalogue. The chart frame still uses ChartEngine. The lock PNG is unchanged.

### Final1920 look (open)

- [x] T030 [US6] Extend `frontend/src/app/layout/insightStudio.test.tsx` so it fails while the insight region has no drawing on the five cards, no Verified badge, and no AI badge. Opening Data sources must show a dialog that contains Upload, Needs mapping, and Column mapping. The top bar must contain a search field named Search symbols or names and the tabs Workspace and Market Watch. The assistant region must show the heading AI companion, the sentence "VCB phiên mẫu đang quanh giá tham chiếu.", and the buttons Tools and Context. The test must not import `frontend/design-lab` and must not read the lock PNG. Do not use a row ID in the test name. No text node is TradingView.

- [x] T031 [US6] After T030 fails, rebuild the studio look in `frontend/src/features/canvas/InsightStudio.tsx`, `frontend/src/features/canvas/insightStudio.module.css`, and new modules under `frontend/src/features/canvas/` for the five drawings and the Data sources dialog. KPI labels are tiles. Investor cards show Verified. AI cards show AI. Each card draws its series: close line, volume bars, stacked flow, peer tiles, earnings bars. The dialog shows Upload, the seed queue including Needs mapping, and Column mapping. Do not import `frontend/design-lab`. Do not copy `DockChart.tsx` or `EvidenceGrid.tsx`. Do not add Lucide. Do not read `var(--market-*)` outside PriceCell and Delta. Leave ChartEngine in place. Do not render TradingView.

- [x] T032 [US6] In `frontend/src/app/layout/DockedWorkbench.tsx` and `frontend/src/app/layout/dockedWorkbench.module.css`, rebuild the top bar and the assistant chrome. The top bar shows the brand, symbol, track, stage, Workspace, Market Watch, and search. Market Watch shows that it is not available in this sample. The assistant shows AI companion, Sample, the Vietnamese sample thread, Tools, and Context, and still renders the model selector passed in `companion`. Do not import `frontend/design-lab`. Do not add Lucide. Keep the banner name and keep the model combobox out of the banner.

- [x] T033 [P] [US6] Add the English keys used by T031 and T032 to `frontend/src/platform/i18n/messages/vi-VN.ts`. Reuse `shell.sample`. Do not add another catalogue file. Do not change `stream.retry`, `value.missing`, `ai.suggested`, `ai.confirmed`, `app.send`, or `app.title`.

- [x] T034 [US6] From `frontend/`, run the unit command in `specs/006-m001-canvas-zones-and-chart/quickstart.md`, including `insightStudio.test.tsx` and `DockedChart.test.tsx`, then `npx tsc --noEmit` and eslint on the touched files. Leave `backend/`, `docs/**`, Accepted ADRs, `main`, DESIGN_LOCK, DESIGN_SYSTEM, and `tokens/source` unchanged. Do not run `python scripts/sync_spec_status.py --gate`. Do not undo T015–T029.

**Checkpoint**: The workspace at 1920 px shows the Final1920 studio drawings, the top bar, and the assistant sample. The chart frame still uses ChartEngine. The lock PNG is unchanged.

### Review surface (open)

- [x] T035 [US6] Extend `frontend/src/app/layout/insightStudio.test.tsx` and `frontend/src/app/router.chart-slot.test.tsx` so they fail while `/sandbox` leaves the insight studio unmounted, while the earnings card does not span the row, while the flow legend lacks Ngoại, Tự doanh, and Cá nhân, while the peer legend lacks Up, Unchanged, and Down, while search does not open a symbol, and while Tools sits above the sample sentence or the model selector sits below that sentence. Do not use a row ID in the test name. Do not import `frontend/design-lab`.

- [x] T036 [US6] After T035 fails, open `/sandbox` on the sample symbol VCB from `frontend/src/app/route-views.tsx`. Make search in `frontend/src/app/layout/DockedWorkbench.tsx` open the typed symbol on the current track. Make the docked shell fill the viewport in `frontend/src/app/layout/shell.module.css` and `frontend/src/app/layout/dockedWorkbench.module.css`, with Z2 as the first row. Keep the catalogue title in the document and out of that row. Leave the rail below 1440 px. Do not import `frontend/design-lab`.

- [x] T037 [US6] In `frontend/src/features/canvas/InsightStudio.tsx`, `frontend/src/features/canvas/evidencePlots.tsx`, and `frontend/src/features/canvas/insightStudio.module.css`, place close beside volume, flow beside peers, and earnings across the row. Add the flow legend Ngoại, Tự doanh, and Cá nhân, and the peer legend Up, Unchanged, and Down. Do not read `var(--market-*)` outside PriceCell and Delta. Do not import `frontend/design-lab`. Do not copy `EvidenceGrid.tsx`.

- [x] T038 [US6] In `frontend/src/app/layout/DockedWorkbench.tsx`, `frontend/src/app/layout/WorkspaceShell.tsx`, and `frontend/src/features/canvas/AssistantSample.tsx`, keep the top bar one row high and order the assistant as heading, Sample, model selector, sample thread, Tools, Context, then the composer. Keep the model combobox in the assistant and out of the banner. Do not add Lucide.

- [x] T039 [US6] Serve `GET /api/market/prices/{symbol}` from the Vite dev server in `frontend/vite.config.ts`, and register `priceHandlers` from `frontend/src/mocks/browser.ts` only on the worker that `VITE_USE_MOCKS` starts. Leave `frontend/src/mocks/handlers.ts`, `frontend/src/app`, and `frontend/src/main.tsx` free of that import. From `frontend/`, run the unit command in `quickstart.md`, then `npx tsc --noEmit` and eslint on the touched files. Do not run `python scripts/sync_spec_status.py --gate`. Do not undo T015–T034.

**Checkpoint**: `/sandbox` at 1920 px fills the viewport with the VCB studio, a priced ChartEngine frame, the story card rows, and the assistant column. The lock PNG is unchanged.

## Phase 9: Carried rows, recorded and not tasks

UX-7 keeps S1-T1, S1-T2, and S1-S1. They are not cut. They are not checkboxes, so an implement pass cannot pick them up. A later wave adds the tasks.

- S1-T1: a `data-theme` switch between `dark` and `light` on `frontend/src/app/layout/WorkspaceShell.tsx`, without a light redesign of Option D and without editing `tokens/source`.
- S1-T2: a contrast script for DESIGN_SYSTEM text pairs and the 10 dE2000 gap on `state.*` and `market.*`. That wave must not edit `docs/domains/frontend/DESIGN_SYSTEM.md` before verification.
- S1-S1: non-blocking theme snapshots of ZoneFrame states. Zone states themselves wait for D7. Do not add a snapshot test under `frontend/src` in the User Story 6 correction.

## Phase 10: S3 docked chart (already done)

**Goal**: On Track A at 1440 px or 1920 px, the Insights dock shows the active symbol from the mock handler through ChartEngine (S3-D1, S3-T1, S3-S1, FR-015, FR-017, FR-018). Empty, loading, and error are the chart frame (S3-D4, FR-019). Range pills stay visual-only (FR-020). The 768 px layout is not this phase.

**Independent Test**: `frontend/src/app/layout/DockedChart.test.tsx` renders the dock with a fake engine and `server.use(...priceHandlers)`. `frontend/src/platform/chart/chartEngine.test.ts` checks the lazy import boundary. `frontend/src/platform/api/marketPrices.test.ts` checks the fetch path. The live catalogue test still passes.

### Tests for the S3 pass

- [x] T015 [P] [S3] Add a failing seam test in `frontend/src/platform/chart/chartEngine.test.ts`. It fails until `loadChartEngine` exists in `frontend/src/platform/chart/index.ts`. Assert that `frontend/src/platform/chart/lightweightEngine.ts` is the only file under `frontend/src` whose source mentions `lightweight-charts`, that the import there is dynamic, that `frontend/src/features` and `frontend/src/app` do not mention `lightweight-charts` or `chart.js`, and that `lightweightEngine.ts` does not call `createPriceLine`. Do not use a row ID in the test name. Do not add `chart.js`.

- [x] T016 [P] [S3] Add a failing UI test in `frontend/src/app/layout/DockedChart.test.tsx`. Render `DockedWorkbench` at 1920 px on Track A, stage Insights, symbol VCB, with `server.use(...priceHandlers)` from `frontend/src/mocks/market/prices.ts` and a fake ChartEngine. Assert `setSeries` receives the fixture bars and volume; the English Sample tag comes from `t('shell.sample')`; 3M starts pressed; pressing 1D does not change those bars; the header shows VCB and HOSE; the last price uses `fmt.price`; a Candle/Line control is present; the OHLC row uses the last bar; collapse and restore work. No node is a Trần, TC, or Sàn line. An empty symbol, a loading series, and unknown symbol NOPE each show an icon and a label and do not call `setSeries` with bars. A prior series is not left up after the 404. Track B does not mount the engine. Do not use a row ID in the test name. Do not cover the 768 px layout.

- [x] T017 [P] [S3] Add a failing fetch test in `frontend/src/platform/api/marketPrices.test.ts` for `loadPriceSeries` in `frontend/src/platform/api/marketPrices.ts`. With `server.use(...priceHandlers)`, VCB and vcb return source `"mock"` plus the stored reference, ceiling, and floor. NOPE returns 404. Assert `frontend/src/platform/api/client.ts` and `frontend/src/mocks/handlers.ts` still do not contain `/api/market/prices`, and that `frontend/src/main.tsx` and `frontend/src/app` do not import `frontend/src/mocks/market`. Do not use a row ID in the test name.

### Implementation for the S3 pass

- [x] T018 [S3] After T015 fails, add `lightweight-charts` to `frontend/package.json` and `frontend/package-lock.json`. Do not add `chart.js`. Implement `ChartEngine` and `loadChartEngine` in `frontend/src/platform/chart/types.ts`, `frontend/src/platform/chart/lightweightEngine.ts`, and `frontend/src/platform/chart/index.ts`. The dynamic import of `lightweight-charts` lives only in the engine file. Map bars to up-hollow and down-filled candles using `market.up` and `market.down`, and volume at half strength. `setRange` must not change the plotted bars. Do not call `createPriceLine`. Do not implement markers or `setLevels`. Leave the library attribution inside `[data-chart-attribution]` in a fixed corner of the mount element.

- [x] T019 [P] [S3] After T017 fails, add `loadPriceSeries` in `frontend/src/platform/api/marketPrices.ts`. It uses `fetch` for `GET /api/market/prices/{symbol}` and does not call `createApiClient`. It returns the payload's reference, ceiling, and floor unchanged. Do not register `priceHandlers` on `frontend/src/mocks/handlers.ts`. Do not import this loader from `frontend/src/main.tsx`.

- [x] T020 [S3] After T016, T018, and T019, mount the engine from `frontend/src/app/layout/DockedWorkbench.tsx` and `frontend/src/app/layout/dockedWorkbench.module.css` only when the stage is Insights, the width is at least 1440, and a symbol is present. Size the dock with `CHART_DEFAULT_RATIO`, `CHART_MIN`, and `CHART_MAX_RATIO` from `frontend/src/features/canvas/paneLayout.ts` (45% / 160 px / 70%). Add English keys for Today, Candle, Line, and the empty, loading, and error labels in `frontend/src/platform/i18n/messages/vi-VN.ts`. Do not change `stream.retry`, `value.missing`, `ai.suggested`, `ai.confirmed`, `app.send`, or `app.title`. Do not add another catalogue file. Format prices with `fmt` from `frontend/src/platform/format/format.ts`. Candle/Line changes only the series type. Range pills change only which pill is pressed. Empty, loading, and error render an icon and a label and pass no bars. Do not import `lightweight-charts`, `chart.js`, or `mocks/market` from the dock file. Leave `data-chart-slot` in `frontend/src/app/route-views.tsx` as it is.

- [x] T021 [S3] Add `frontend/src/platform/chart/chartEngine.test.ts`, `frontend/src/platform/api/marketPrices.test.ts`, and `frontend/src/app/layout/DockedChart.test.tsx` to the unit command in `specs/006-m001-canvas-zones-and-chart/quickstart.md`. From `frontend/`, run that command, `npx tsc --noEmit`, and eslint on the touched files. Leave `backend/`, `docs/**`, Accepted ADRs, `main`, DESIGN_LOCK, DESIGN_SYSTEM, and `tokens/source` unchanged. Do not run `python scripts/sync_spec_status.py --gate`.

**Checkpoint**: A 1920 px Insights dock shows VCB from the mock handler through ChartEngine, with no band lines. Track B has no chart. The price handler is still absent from the shared MSW list and from the app entry.

## Phase 11: Proposed S3 rows, recorded and not tasks

S3-D2 and S3-D3 stay proposed until the SR-1.3.5 amendment is approved. They are not checkboxes.

- S3-D2: the pitch row that restates the MSW path, the series, the Sample tag, and attribution. Those behaviours are already covered by T015–T021 under S3-D1, S3-T1, and S3-S1. Do not add a second task that promotes this row to acceptance.
- S3-D3: a readout of reference, ceiling, and floor. Do not render those three values as a readout, and do not draw them as lines. The stored numbers may travel inside the payload from T019.

## Dependencies and execution order

### Phase dependencies

- Phases 2 through 7 are already done.
- Phase 10 (T015–T021) is already done. The open correction does not rebuild it and does not depend on re-running it.
- User Story 6 depends on that shell and that chart staying in place. It does not depend on the carried rows.
- T011–T014 are withdrawn history. They removed the story. Do not repeat them. Their old order was T012 after T011, T013 in parallel with T012, and T014 after both.
- T023 depends on T022 failing because the story is missing.
- T024 edits a different file and can run in parallel with T023 after T022.
- T025 depends on T022, T023, and T024. That wave is done.
- T027 depends on T026 failing because the studio landmarks are missing.
- T028 edits a different file and can run in parallel with T027 after T026.
- T029 depends on T026, T027, and T028.
- Phase 9 is a record, not a task list.
- Phase 11 is a record, not a task list.

### User story order

- User Stories 1 through 5 are complete.
- The S3 pass (T015–T021) is complete.
- The catalogue restore (T022–T025) is complete.
- The insight-studio parity (T026–T029) is the only open increment.
- User Story 6 does not change pane math, stage rules, or the locked catalogue strings named on T020.
- The S3 pass may have added catalogue keys. It must not change the locked catalogue values named on T020.

### Parallel example: User Story 6

```text
Task: "T027 build frontend/src/features/canvas/InsightStudio.tsx"
Task: "T028 add the studio keys in frontend/src/platform/i18n/messages/vi-VN.ts"
```

### Parallel example: S3

```text
Task: "T015 chartEngine.test.ts"
Task: "T016 DockedChart.test.tsx"
Task: "T017 marketPrices.test.ts"
```

## Implementation strategy

1. Treat Phases 2 through 7, Phase 10, and T022–T025 as done. Do not rebuild them.
2. Do not repeat T011–T014. Those tasks removed the story.
3. Write T026 and confirm it fails while the insight region has no studio landmarks.
4. Build the studio (T027) and add its catalogue keys (T028).
5. Run T029. Stop.
6. Do not turn Phase 9 or Phase 11 into tasks. Do not draw band lines. Do not add the 768 px layout. Do not diff the lock PNG. Do not render the string TradingView.

## Notes

- Options A–C stay archived. Option D stays restored from git at `53420bd`. The lab studio is the reference. There is no task to copy it into `src`.
- Lock captures under `docs/domains/frontend/design-decisions/assets/` stay, including `S1-D1-locked-r1.png`. No task edits them. No task diffs that PNG.
- Doc-sync stays deferred. No task runs `python scripts/sync_spec_status.py --gate`.
