---
pitch: M-001
slices: [S1, S3]
rows: [S1-D1, S1-D2, S1-D3, S1-D4, S1-D5, S1-D6, S1-T1, S1-T2, S1-S1, S3-D1, S3-D2, S3-D3, S3-D4, S3-T1, S3-S1]
deferred_rows: []
ddr: [DDR-001, DDR-002]
---
# Feature Specification: M-001 canvas zones and docked chart (spec 1 of 2)

**Feature Branch**: `features/m001-adaptive-visual-canvas`

**Created**: 2026-12-15

**Status**: Verified

**Lifecycle Status Rule**: `Draft` until the last open question is resolved. `Clarified` once that ambiguity is closed and planning can start. `Planned`, `Implemented`, and `Verified` wait for that phase's evidence. Source: [Spec Persistence and Feature Status Semantics](../../.specify/memory/constitution.md#spec-persistence-and-feature-status-semantics). The 2026-12-16 clarification writes the full S1 and S3 pitch scope into this spec. The same day's adoption of DDR-002 closes the UX-8 marker. The same day's Product Owner correction withdraws the archive reading of User Story 6. The live story `ZoneLayout/S1-D1` stays the layout target. The catalogue restore and the Final1920 insight studio are implemented. Verification on 2026-12-16 closed that parity. The Product Owner set this status to Verified. The marker rests on [review.md](./review.md), `.verify-done`, and complete tasks. The sync gate was not run. FR-012 forbids the docs that gate rewrites, and the plan records that deferral. S3-D2 and S3-D3 stay proposed until the SR-1.3.5 amendment is approved. The lock capture stays a human review. It is not the automated check.

**Input**: Spec 1 of pitch M-001 Adaptive Visual Canvas. One spec, S1 first, then S3. S1 is the locked Insight Studio workbench (DDR-001, lock r1). S3 is the docked chart proof of concept. S3-D1 acceptance is the DDR-002 copy in UX-8. Spec 2 (slice S2, context on switch) is a separate spec. Source of truth: `specs/pitches/M-001-adaptive-visual-canvas.md`.

## Slice header

Source: [Governance §2.4](../../docs/system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md#24-slice-header-template-top-of-each-spec-kit-specmd).

| Field | Value |
|---|---|
| Slice | S1 canvas zones and tracks; S3 docked chart proof of concept (S3-D1 accepted; tasks T015–T021) |
| ID | `specs/006-m001-canvas-zones-and-chart` |
| Status | Verified on 2026-12-16. The live S1-D1 Storybook stays the layout target. Insight-studio parity with Final1920 is implemented. S3-D1 is accepted. The sync gate remains deferred under FR-012. |
| SRS IDs | [SR-1.3.1](../../docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-1-3-1) (S1). [SR-1.3.5](../../docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-1-3-5) is named for S3. S3-D1 acceptance is copied. User Story 6 does not remove the S1-D1 story. |
| Journey step | [W1](../../docs/system/USER_JOURNEYS_WITH_WIREFRAMES.md#32-w1--empty-adaptive-workspace-shell) empty shell, [W2b](../../docs/system/USER_JOURNEYS_WITH_WIREFRAMES.md#34-w2b--insights--chart) Track A, W6 Track B |
| IA zone | Z1–Z4. Z3 chart content is S3. |
| ADRs | [ADR-FRONTEND-001](../../docs/domains/frontend/DECISIONS/ADR-FRONTEND-001-MODULAR-APPLICATION.md#decision), [ADR-FRONTEND-003](../../docs/domains/frontend/DECISIONS/ADR-FRONTEND-003-URL-OWNED-SHAREABLE-STATE.md#decision), [ADR-FRONTEND-004](../../docs/domains/frontend/DECISIONS/ADR-FRONTEND-004-CHART-ENGINE-ADAPTER.md#decision) (S3, not this S1 build), [ADR-FRONTEND-005](../../docs/domains/frontend/DECISIONS/ADR-FRONTEND-005-I18N-READINESS-SEAM.md#decision) as amended 2026-12-15 (English chrome, Vietnamese data). [ADR-SYS-002](../../docs/architecture/DECISIONS/ADR-SYS-002-DECISION-GATE.md#decision) stays proposed; this spec must not look like a working gate. |
| Pitch | [M-001 Adaptive Visual Canvas](../pitches/M-001-adaptive-visual-canvas.md) slices S1 and S3 |
| Appetite | Inside the pitch's 2 weeks for spec 1 |
| Out of scope | Slice S2 and rows S2-D1 through S2-D4 (spec 2, SR-1.3.2), including context that survives a symbol switch inside the session. Chart-gate SR-1.3.4 (M-006). Generated UI (SR-1.3.3). Saved layout presets (M-009). A chart rule on the Execution Portfolio. A working Decision record, Pass, or Fail, including through the Z1 stage dialogs. A detailed Z1 sidebar. A second copy of the Z4 thread in Frontend state. A Backend price endpoint. Licensed market data. Trần/TC/Sàn lines and pinned off-scale tags. Context that survives a reload, another device, or a new session. Light-theme redesign of the locked frame. Token promotion into DESIGN_LOCK, DESIGN_SYSTEM, or the token source (D9, after verification). The 768 px layout and zone states (D7, G-08, G-09). |

### UX acceptance criteria (owned by the UX Designer)

S1 rows are acceptance. S3-D1 is acceptance, copied from DDR-002. S3-D2 and S3-D3 stay proposed until the SR-1.3.5 amendment is approved.

- UX-1 (SR-1.3.1): S1-D1, locked Option D arrangement at 1920×1080 and 1440×768. The 768 px wide layout stays deferred to D7 (G-08). The live design-lab story `ZoneLayout/S1-D1` is the layout target (FR-013, FR-021, FR-022). The docked workspace shows that same arrangement, including the Final1920 insight studio, the top bar, and the assistant sample. The story stays in the catalogue. It is not archived, and it is not copied into the product shell as a second `ZoneLayout/S1-D1`. The studio is rebuilt under `frontend/src` and does not import the design lab. The lock captures stay for human review. There is no detailed Z1 sidebar. Lucide stays at D7.
- UX-2 (SR-1.3.1): S1-D2, four zones, both tracks, active track marked by a filled dot and a border, zones do not stack. The proof is Final1920 and Final1440x768 under `ZoneLayout/S1-D1`, together with the workspace render of the same arrangement.
- UX-3 (SR-1.3.1): S1-D3, click, Enter, or Space expands a collapsed Z1, Z4, or Insight panel; focus returns to its hide button; the last open centre panel stays open. The pane size eases over 180ms. `prefers-reduced-motion` snaps.
- UX-4 (SR-1.3.1): S1-D4, splitters keep Z1 in 200–360 px, Z4 in 320–560 px, and Z3 at 480 px or more. A pointer drag moves the tracks, the chart dock, and the assistant. The keyboard step is 16 px, the large step is 64 px, and Home and End jump to the minimum and maximum. Enter or a double-click toggles that pane. The chart splitter starts at 45% of the studio and stays within 160 px and 70% while Insight is open. When Insight is collapsed, that splitter is unmounted and the chart fills the studio above a 36 px Insight strip, with a minimum of 160 px.
- UX-5 (SR-1.3.1): S1-D5, Lifecycle steps change only the stage mark and the track mark. No Decision record is stored, and no dialog text claims to record a decision.
- UX-6 (SR-1.3.1): S1-D6, chrome strings come from the English catalogue through `t()`, including "AI", "Verified", and "Sample" wherever the shell shows those tags. Market data and content stay Vietnamese. Numbers stay on the vi-VN board format. This wave adds the Sample tag on the chart frame. It does not add a new Verified badge.
- UX-7: S1-T1, S1-T2, and S1-S1 are the carried rows from M-000-B. They stay in this spec. This implementation wave does not build them and does not cut them. If a later pass outgrows the two-week appetite, the pitch cut order for rows this spec owns is: S1-S1, then S1-T1, then S1-T2, then any remaining design-lab variant stories, then S1-D4, S1-D6, and S3-D4. The live S1-D1 story is required. It is not an appetite cut, and it is not removed. Must-have rows, the locked S1-D1 layout, and the chart-adapter rule stay.
- UX-8 (SR-1.3.5): DDR-002 is decided (Product Owner, 2026-12-16). This section copies that S3-D1 decision. The copy is the acceptance. The pitch sentences that ask for price lines and a "Mock data" label are not acceptance.
  - S3-D1 (acceptance): **Given** the Research Sandbox (Z3) on Track A at 1440 px or 1920 px with an active symbol and prepared mock price data, **when** the docked chart renders, **then** it sits at the top of Z3 above Insight, with a horizontal 8 px splitter, at 45% of the Z3 inner height, minimum 160 px, maximum 70% while Insight is open, until D9 reviews the DESIGN_LOCK 55% / 320 px note. When Insight is collapsed, the chart splitter is unmounted and the chart fills the studio above a 36 px Insight strip, with a minimum of 160 px. The header shows the symbol, the board name, the last price, the "Today" change, range pills 1D–1Y with 3M pressed, the English "Sample" tag, a Candle/Line toggle, and a collapse chevron. The OHLC row shows the symbol and interval, the open, high, low, and close of the hovered candle, or of the last candle when nothing is hovered, plus "Candle HH:mm" and that candle's change. Up candles are hollow and down candles are filled, in `market.up` and `market.down`, with volume bars below in the same colours at half strength. The chart draws no Trần, TC, or Sàn line and no pinned off-scale tag. A range pill changes only which pill is pressed. Collapsed, the chart is a 36 px strip with the candle icon and "Chart · {symbol}"; click, Enter, or Space restores it. The sample evidence uses VCB on HOSE. The 768 px viewport named on the pitch row stays at D7 (G-08). Studio was skipped (code first). The design-lab SVG is not this chart.
  - S3-D2 (proposed until the SR-1.3.5 amendment is approved): MSW `GET /api/market/prices/{symbol}`; candlestick (up hollow, down filled) or line, plus volume; the Sample tag; attribution in a fixed corner that does not cover the series.
  - S3-D3 (proposed until the SR-1.3.5 amendment is approved): reference, ceiling, and floor shown as supplied values in the readout. No band line. The Frontend computes no band. These two rows follow the pending SR-1.3.5 amendment.
  - S3-D4 (acceptance for a later task pass): empty, loading, and error show an icon and a label and no stale series. This is the chart frame, not the zone states deferred to D7 (G-09).
  - S3-T1 (acceptance for a later task pass): ChartEngine only. No feature file imports `lightweight-charts` or `chart.js`. The engine loads lazily. The design-lab SVG is not the engine.
  - S3-S1 (acceptance for a later task pass): the price handler and its 13 fixtures. A known symbol in any letter case returns its PriceSeries with source "mock" and the stored reference, ceiling, and floor. An unknown symbol returns 404. The handler is never imported by the application runtime or the production build.

## Clarifications

### Session 2026-12-15

- Q: Which layout is S1-D1? → A: Option D, Insight Studio, locked at r1 (DDR-001, Product Owner 2026-12-15 13:57). Evidence is the Storybook captures, not the Figma structural snapshot.
- Q: Does Z1 stage navigation become a Decision gate? → A: No. It is exploration. Confirming a dialog changes the stage mark and, when the track changes, the URL track. It stores no Decision, Pass, or Fail.
- Q: Where do English chrome strings live? → A: In the existing launch catalogue (`frontend/src/platform/i18n/messages/vi-VN.ts`). A second English file is forbidden by the catalogue test. Chrome values in that file are English. Data and the existing chat strings stay as they are.
- Q: What does the S1 chart dock show before S3? → A: A frame in the locked place: symbol, Sample tag, visual-only range pills, collapse. No chart library, no price fetch, no band lines. The lab SVG is not the engine.
- Q: Can S3 be planned now? → A: No. The marker in UX-8 stays. S1 planning proceeds.
- Q: What happens to the S1-D1 Storybook after the layout is the workspace? → A: Superseded on 2026-12-16. The archive answer is withdrawn. See "User Story 6 correction" below. Options A–C stay archived. Option D does not.

### Session 2026-12-16

- Q: Which pitch scope must spec 006 cover? → A: Every S1 and S3 row in the pitch design acceptance section. S2 stays in spec 2. S3 is written in this spec and stays blocked at SP-1.
- Q: What does the pitch sentence "promoted into src" require beside the archive? → A: Superseded on 2026-12-16. The docked workspace is the product shell and shows the same locked arrangement as the live story. The story stays. See "User Story 6 correction" below.
- Q: Which S3-D1 words are acceptance while DDR-002 is open? → A: None at the time of this question. The next answer closes it.
- Q: What closes the UX-8 marker? → A: The Product Owner adopts the decided chart values in DDR-002 as S3-D1 acceptance. `ddr:` lists DDR-001 and DDR-002. No band lines, no pinned tags, English "Sample", visual-only 1D–1Y pills, and the dock at 45% / 160 px / 70% until D9. The 768 px viewport stays at D7. S3-D2 and S3-D3 stay proposed until the SR-1.3.5 amendment is approved. User Story 6 does not change that chart decision and does not replace the chart with the design-lab drawing.

### Session 2026-12-16 — User Story 6 correction

- Q: What must User Story 6 produce for the S1-D1 Storybook? → A: The spec aims at the current story `ZoneLayout/S1-D1`. Final1920 and Final1440x768 stay in the live catalogue and are the layout target the workspace matches. The reserved Bone story stays. The story is not archived and not removed. This supersedes the archive answers above. The docked workspace remains the product shell. Removing the story does not satisfy the story. This does not build the 768 px layout, zone states, or Lucide icons.
- Q: Which Final1920 controls does the workspace still owe after the zone layout? → A: The same interaction chrome, rebuilt under `frontend/src` and not imported from the design lab. Workspace and Market Watch are underline tabs. Range and Candle/Line are a segmented control whose pressed item uses the cool accent. Notifications is an icon button. Search, Tools, Context, and Send show an inline icon; Send keeps its catalogue label. Scrollable zones use a thin scrollbar that appears on hover. Collapse and restore ease over 180ms unless reduced motion is requested. The tracks, chart, and assistant splitters drag, and they answer Home, End, Enter, and a double-click. Icons are inline SVG. Lucide stays at D7.
- Q: Does the 70% chart cap still apply when Insight is collapsed? → A: The cap applies while Insight is open and the chart splitter is mounted. When Insight is collapsed, the splitter is unmounted and the chart fills the studio above a 36 px Insight strip, with a minimum of 160 px. Product Owner direction, 2026-12-16, recorded in the verification closeout.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See both tracks and the four zones (Priority: P1)

An investor opens the workspace at a wide window and sees Z2 across the top, Z1 on the left, Z3 in the centre, and Z4 on the right. Z1 shows Track A · Research Sandbox and Track B · Execution Portfolio together. The active track has a filled dot and a border. The zones sit side by side.

**Why this priority**: SR-1.3.1 is the shell every later Core feature needs. Rows S1-D1 and S1-D2.

**Independent Test**: Render the shell at a 1920 px window and assert the four zone landmarks, both track names, the dot-and-border mark, and a horizontal arrangement flag. That arrangement is the one Final1920 shows.

**Acceptance Scenarios**:

1. **Given** the workspace at 1920 px in the empty shell, **When** it renders, **Then** Z2, Z1, Z3, and Z4 are present, Z1 is left of Z3, Z4 is right of Z3, and both tracks are visible.
2. **Given** Track A is active, **When** the investor looks at Z1, **Then** Research Sandbox is marked by a filled dot and a border, and Execution Portfolio is not marked that way.
3. **Given** the same shell at 1440 px wide, **When** it renders, **Then** the zones still do not stack.

---

### User Story 2 - Collapse and restore a zone (Priority: P1)

The investor collapses Z1, Z4, or the Insight panel and brings it back by clicking the collapsed strip or pressing Enter or Space. Focus returns to the hide button. The last open centre panel cannot be collapsed.

**Why this priority**: DDR-001 value 2. Row S1-D3.

**Independent Test**: Render the docked workbench, collapse a zone, activate the strip with click and with the keyboard, and assert the last centre panel exposes `aria-disabled`.

**Acceptance Scenarios**:

1. **Given** Z1 is expanded, **When** the investor uses Hide tracks, **Then** Z1 becomes a strip and focus moves to that strip.
2. **Given** Z1 is collapsed, **When** the investor clicks the strip or presses Enter or Space, **Then** Z1 expands and focus is on Hide tracks.
3. **Given** the chart is collapsed and Insight is the only open centre panel, **When** the investor tries to collapse Insight, **Then** it stays open and the control is `aria-disabled`.

---

### User Story 3 - Move the Lifecycle mark without recording a decision (Priority: P1)

The investor moves among Insights, Thesis, Decision, and Portfolio with the step buttons, Previous, Next, or Alt+Arrow. Only the stage mark and the track mark change. Crossing from Track A to Track B, or back, asks for a confirmation that does not claim to record a decision.

**Why this priority**: The locked frame includes the steps, and ADR-SYS-002 forbids a working gate. Row S1-D5.

**Independent Test**: Click through the steps, confirm a cross-track dialog, and assert the workspace store has no decision field and `fetch` was not called.

**Acceptance Scenarios**:

1. **Given** Insights is active on Track A, **When** the investor chooses Thesis, **Then** the stage mark changes and the track stays Track A.
2. **Given** Thesis is active, **When** the investor chooses Decision and confirms, **Then** the track mark follows to Track B and no Decision record is stored.
3. **Given** the confirmation is open, **When** the investor reads it, **Then** the text does not say a decision was recorded, and Cancel leaves the stage unchanged.

---

### User Story 4 - Resize the zones inside the locked bounds (Priority: P2)

The investor drags or uses the keyboard on a splitter. Z1 stays between 200 and 360 px, Z4 between 320 and 560 px, and Z3 keeps at least 480 px when the window is wide enough.

**Why this priority**: DDR-001 value 1. Row S1-D4. The locked frame includes the splitters. It is lower tier than the landmarks.

**Independent Test**: Unit-test the pane math, including the 16 px and 64 px steps.

**Acceptance Scenarios**:

1. **Given** a 1920 px row, **When** the tracks splitter moves by one keyboard step, **Then** Z1 changes by 16 px and stays inside 200–360.
2. **Given** the panes are at their minimums, **When** another shrink is requested, **Then** Z3 is not taken below 480 px by growing a side pane.

---

### User Story 5 - Read English chrome (Priority: P2)

Chrome in the four zones, including "Sample", "AI" where the companion already says it, and the new workbench labels, comes from `t()`. Insight body copy and chat content are not translated into English by this story.

**Why this priority**: ADR-FRONTEND-005 as amended, DWF-029, DWF-038. Row S1-D6.

**Independent Test**: Assert the track labels and the Sample tag equal the English catalogue entries.

**Acceptance Scenarios**:

1. **Given** the shell, **When** it renders, **Then** the track labels are "Research Sandbox" and "Execution Portfolio".
2. **Given** the chart frame, **When** it renders, **Then** it shows the English word "Sample".

---

### User Story 6 - Aim at the current S1-D1 Storybook (Priority: P1)

A reviewer opens the current design-lab story `ZoneLayout/S1-D1` and sees the locked Option D layout at Final1920 and at Final1440x768. That live story is the layout target. The workspace an investor opens at those widths shows the same arrangement, including the Final1920 insight studio. The story stays in the catalogue. Archiving it or removing it fails this story. The reserved Bone story stays available as the reserved accent. The lock captures and the lock record stay. The capture `docs/domains/frontend/design-decisions/assets/S1-D1-locked-r1.png` is the human side-by-side of that lock. An automated check compares the workspace landmarks with the story. It does not diff the PNG. Matching the story does not replace the docked chart with the design-lab drawing.

**Why this priority**: The decided Storybook story and the DDR values bind the look, because the Figma import is structural only. Pitch row S1-D2 names Final1920 and Final1440x768 under `ZoneLayout/S1-D1` as the review surface. Row S1-D1. The Product Owner correction of 2026-12-16 withdraws the archive reading. Options A–C stay archived. Option D does not follow that rule.

**Independent Test**: Open the design-lab catalogue and confirm `ZoneLayout/S1-D1` still offers Final1920, Final1440x768, and the reserved Bone story. Confirm Final1920 shows the four zones, both tracks, the dot-and-border mark, and the insight studio. Confirm the workspace at 1920 px shows that same arrangement and the same studio landmarks. Confirm the chart frame still uses ChartEngine. Confirm the lock captures and the lock record are still present.

**Acceptance Scenarios**:

1. **Given** the locked Option D layout, **When** a reviewer opens the design-lab catalogue, **Then** it offers Final1920, Final1440x768, and the reserved Bone story under `ZoneLayout/S1-D1`.
2. **Given** Final1920, **When** it renders, **Then** Z2, Z1, Z3, and Z4 are present in the locked arrangement, both tracks are visible, and the active track is marked by a filled dot and a border.
3. **Given** Final1440x768, **When** it renders, **Then** the zones still do not stack.
4. **Given** the product workspace at 1920 px on Track A and stage Insights, **When** the investor opens `/sandbox`, **Then** the shell opens the sample symbol VCB, the dock fills the viewport with Z2 as the first row, the four zones match the arrangement Final1920 shows, the insight region shows the studio landmarks Final1920 shows, and the story is still in the catalogue.
5. **Given** the lock, **When** a reviewer looks up S1-D1, **Then** the captures at 1920×1080 and 1440×768 and the lock record are still there. The PNG stays for that human review.
6. **Given** the workspace insight region at 1920 px, **When** it renders on Insights with a symbol, **Then** it shows Sample, Data sources, Maximize, seven KPI tiles, the Vietnamese lead, and five evidence cards in the Final1920 rows: close beside volume, flow beside peers, and earnings across the row. Each card shows its title, its Vietnamese sentence, a Verified or AI badge, and a drawing. The flow drawing shows the legend Ngoại, Tự doanh, and Cá nhân. The peer drawing shows the legend Up, Unchanged, and Down. Data sources opens a dialog that shows Upload, the queue text Needs mapping, and Column mapping.
7. **Given** the workspace chart frame, **When** a series is ready, **Then** it shows the symbol, the last price, the range pills, Candle, Line, and the OHLC letters, volume is drawn by ChartEngine, and the frame does not show the lab string TradingView.
8. **Given** the docked workspace at 1920 px, **When** the investor looks at the top bar, **Then** that bar is the first row and one row high, and it shows the brand, the symbol, the track, the stage, the tabs Workspace and Market Watch, and a search field. Submitting a symbol in search opens that symbol on the current track. Market Watch shows the sample sentence that it is not available. The catalogue title stays in the document and is not a visible row above the bar.
9. **Given** the docked workspace at 1920 px, **When** the investor looks at the assistant, **Then** that column shows the heading AI companion and Sample, then the model selector, then the Vietnamese sample thread, then Tools and Context, then the composer. The model selector stays in that zone.

---

### Edge Cases

- A window under 1440 px keeps the existing shell, including the 768 px rail, until D7 (G-08). The docked workbench is the 1440 and 1920 arrangement.
- Collapsing the chart leaves Insight. Collapsing Insight while the chart is open leaves the chart. Neither control can close the last centre panel.
- Alt+Arrow does not move the stage when a confirmation dialog is open.
- The chart frame has no series and does not request prices in the S1 wave. The S3 task pass adds a series only from the mock handler through ChartEngine.
- The chart frame is the Insights dock on Track A. It is not a chart rule on the Execution Portfolio.
- Keeping the S1-D1 Storybook does not remove the lock captures, the lock record, or the workspace shell. It does not add the 768 px layout. Removing or archiving the story fails User Story 6.
- Session storage from the existing shell is left in place. This spec does not add a second copy of the Z4 thread.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The workspace at 1440 px and 1920 px MUST show Z2, Z1, Z3, and Z4 in the locked arrangement (Z2 on top; Z1 left of Z3; Z4 right of Z3).
- **FR-002**: Z1 MUST show both tracks at the same time. The active track MUST be marked by a filled dot and a border, not by colour alone.
- **FR-003**: Z1, Z4, and the Insight panel MUST collapse and restore. A collapsed strip MUST expand on click, Enter, or Space, and focus MUST return to its hide button. The pane size MUST ease over 180ms. `prefers-reduced-motion` MUST snap.
- **FR-004**: The last open centre panel (chart frame or Insight) MUST stay open. Its collapse control MUST be `aria-disabled` with the catalogue explanation.
- **FR-005**: Splitters MUST keep Z1 within 200–360 px, Z4 within 320–560 px, and Z3 at 480 px or more when the row is wide enough. The tracks, chart, and assistant splitters MUST move by pointer drag. The keyboard step MUST be 16 px and the large step 64 px. Home and End MUST jump to the minimum and maximum. Enter or a double-click MUST toggle that pane. The chart splitter MUST start at 45% of the studio and MUST stay within 160 px and 70% while Insight is open. When Insight is collapsed, that splitter is unmounted and the chart MUST fill the studio above a 36 px Insight strip, with a minimum of 160 px.
- **FR-006**: Lifecycle steps MUST be Insights, Thesis, Decision, and Portfolio. Moving among them MUST change only the stage mark and, when the track changes, the URL track mark.
- **FR-007**: A cross-track move MUST ask for confirmation. The dialog MUST NOT claim that a decision was recorded. Cancel MUST leave the stage unchanged. The client MUST NOT write a Decision, Pass, or Fail, and MUST NOT call the network for the stage change.
- **FR-008**: New chrome strings MUST be read through `t()` from the launch catalogue. The chart frame MUST show the English "Sample" tag.
- **FR-009**: The chart frame MUST sit at the top of Z3 and MUST collapse to a strip. In the S1 wave it MUST NOT import a chart library or request prices. Range pills MUST change only which pill is pressed. DDR-002 decided that behaviour. The S3 task pass is specified separately and does not remove the S1-D1 story.
- **FR-010**: Below 1440 px the existing shell MUST keep the current rail and drawer until a later D7 task. This wave MUST NOT remove the 768 px track icons.
- **FR-011**: User Story 6 MUST NOT be the vehicle for S3 behaviour: the price series, the readout of reference, ceiling, and floor, the chart adapter, or price-handler registration. Those behaviours stay in the S3 requirements.
- **FR-012**: This delivery MUST NOT edit `backend/`, `docs/**`, Accepted ADRs, `main`, DESIGN_LOCK, DESIGN_SYSTEM, or the design-token source.
- **FR-013**: The current S1-D1 design-lab Storybook MUST remain the layout target. The live catalogue MUST offer `ZoneLayout/S1-D1`, including Final1920, Final1440x768, and the reserved Bone story. The delivery MUST NOT archive or remove that story. The product workspace at 1440 px and at 1920 px MUST show the same locked arrangement the story shows, including the insight studio in FR-021. The locked captures and the lock record MUST remain. The capture `docs/domains/frontend/design-decisions/assets/S1-D1-locked-r1.png` MUST remain the human review and MUST NOT be the automated check. This story MUST NOT build the 768 px layout, the zone states, or the Lucide icons, and MUST NOT add a second story on the product shell titled `ZoneLayout/S1-D1`. Matching the story MUST NOT replace the docked chart with the design-lab drawing.
- **FR-014**: This spec MUST cover S3-D1, S3-D2, S3-D3, S3-D4, S3-T1, and S3-S1. S3-D1 is acceptance, copied from DDR-002 into UX-8. S3-D2 and S3-D3 stay proposed until the SR-1.3.5 amendment is approved. S3-D4, S3-T1, and S3-S1 are acceptance for the S3 task pass. User Story 6 does not change them.
- **FR-015**: In the S3 task pass, the Insights dock on Track A MUST show the active symbol from prepared mock data as a candlestick series (up hollow, down filled) or a line series, plus volume. This MUST NOT become a chart rule on the Execution Portfolio.
- **FR-016**: The chart MUST NOT draw Trần, TC, or Sàn lines or pinned off-scale tags. Reference, ceiling, and floor MUST be shown as supplied values in the readout. The Frontend MUST NOT compute those bands. S3-D2 and S3-D3 follow the pending SR-1.3.5 amendment and stay proposed until that amendment is approved.
- **FR-017**: In the S3 task pass, feature code MUST draw the chart only through ChartEngine. No feature file may import `lightweight-charts` or `chart.js`. The engine MUST load lazily. The library attribution MUST sit in a fixed corner that does not cover the series. The design-lab SVG MUST NOT be the engine. Until D9, the dock default is 45% of the Z3 inner height, with a minimum of 160 px and a maximum of 70% while Insight is open. When Insight is collapsed, the chart splitter is unmounted and the chart fills the studio above a 36 px Insight strip, with a minimum of 160 px.
- **FR-018**: In the S3 task pass, prices MUST come from the MSW handler `GET /api/market/prices/{symbol}` and its 13 fixtures. A known symbol in any letter case MUST return its PriceSeries with source "mock" and the stored reference, ceiling, and floor. An unknown symbol MUST return 404. `src/mocks/handlers.ts`, `src/app`, and `src/main.tsx` MUST NOT import that handler, and the production build MUST NOT serve the fixtures. The Vite dev server MUST answer the same path from the fixtures, and the browser mock worker MUST register the handler only when `VITE_USE_MOCKS` is true, so the review page at `localhost` can draw the series. This spec MUST NOT add a Backend price endpoint or a licensed provider.
- **FR-019**: In the S3 task pass, an empty, loading, or error chart frame MUST show that state with an icon and a label and MUST NOT keep a stale series (S3-D4). That state set is not the zone-state work deferred to D7.
- **FR-020**: The 768 px layout named on S1-D1 and on S3-D1 MUST stay at D7 (G-08). It is not an S3 task and not a task of the current S1 wave. Range pills MUST stay visual-only, as DDR-002 decided.
- **FR-021**: At 1440 px and at 1920 px, on Track A and stage Insights with a symbol, the workspace insight region MUST show the Final1920 studio look from `frontend/design-lab/S1-D1` and DDR-001. The look is seven KPI tiles (Price, Day %, Vol / 20D avg, Foreign net, Foreign room left, P/E, P/B), the Vietnamese lead "Khối ngoại mua ròng VCB trong phiên mẫu.", and five evidence cards in two columns: close beside volume, flow beside peers, and earnings across the row. The flow drawing includes the legend Ngoại, Tự doanh, and Cá nhân. The peer drawing includes the legend Up, Unchanged, and Down. Each card has its title, its Vietnamese sentence, a Verified or AI badge, and a drawing: a close line, volume bars, a stacked flow, peer tiles, or earnings bars. Sample, Data sources, and Maximize stay. Data sources opens a dialog titled Data sources that shows Upload, the queue text Needs mapping, and Column mapping. Maximize covers the workbench and restores on Escape. The studio MUST be built under `frontend/src` and MUST NOT import `frontend/design-lab`. It MUST NOT copy `optionD/DockChart.tsx` or `optionD/EvidenceGrid.tsx`. The chart frame MUST keep the symbol, the last price, the range pills, Candle, Line, the OHLC letters, and volume through ChartEngine. The attribution corner MUST stay the engine credit and MUST NOT show the lab string TradingView. An automated check MUST compare these landmarks with the story. It MUST NOT diff the lock PNG.
- **FR-022**: At 1440 px and at 1920 px the docked shell MUST fill the viewport and the top bar MUST be its first row, one row high. The catalogue title MUST stay in the document and MUST NOT be a visible row above that bar. Opening `/sandbox` with no symbol MUST open `/sandbox/VCB`. The top bar MUST show the brand, the symbol, the track, the stage, the tabs Workspace and Market Watch, and a search field. Workspace and Market Watch MUST be underline tabs. Range and Candle/Line MUST be a segmented control whose pressed item uses the cool accent. Notifications MUST be an icon button. Search, Tools, Context, and Send MUST show an inline icon, and Send MUST keep its catalogue label. Scrollable zones MUST use a thin scrollbar that appears on hover. Submitting a symbol in search MUST open that symbol on the current track. Market Watch MUST show that it is not available in this sample. The assistant zone MUST show, in order, the heading AI companion, Sample, the model selector, the Vietnamese sample thread, Tools, Context, and the composer. This chrome is rebuilt under `frontend/src`. It MUST NOT import `frontend/design-lab` and MUST NOT add Lucide.

### Key Entities

- **Stage mark**: One of Insights, Thesis, Decision, Portfolio. It lives in the workbench. It is not a Decision record.
- **Track mark**: Research Sandbox or Execution Portfolio, owned by the URL. The stage follows it: Insights and Thesis on Track A, Decision and Portfolio on Track B.
- **Pane sizes**: Z1, Z3, and Z4 widths for the docked row. They live in the workbench. They are not a saved layout preset.
- **Chart frame**: The dock slot, the pressed range, and whether the frame is collapsed. The S3 task pass holds a mock series through ChartEngine. While Insight is open the dock starts at 45% of the studio and stays within 160 px and 70%. When Insight is collapsed, the chart splitter is unmounted and the chart fills the studio above a 36 px Insight strip. The frame shows the symbol, the last price, the range pills, Candle, Line, and the OHLC letters. Volume is drawn by the engine. The attribution corner stays the engine credit. The S1-D1 story is not removed to make room for that series.
- **Insight studio**: The Sample tag, Data sources, Maximize, seven KPI tiles, the Vietnamese lead, and five evidence cards with Verified or AI badges and their drawings. The Data sources dialog includes Upload, Needs mapping, and Column mapping. It is the Final1920 studio, rebuilt under `frontend/src`. It is not a design-lab import and not the lock PNG.
- **Dock chrome**: The top bar (brand, symbol, track, stage, underline tabs, search, the notifications icon) and the assistant sample (AI companion, Sample, the Vietnamese thread, Tools, Context, model selector, the send icon). It is the Final1920 chrome, rebuilt under `frontend/src`, with inline icons and a thin hover scrollbar.
- **PriceSeries**: The mock payload for S3-S1: source "mock", plus the stored reference, ceiling, and floor. It is not a Decision record. It is out of the S1 wave.

## Success Criteria *(mandatory)*

- **SC-001**: At 1920 px and at 1440 px, a tester can point to all four zones and to both track names without opening a second screen.
- **SC-002**: The active track can be identified with the colour treatment removed, because the dot and the border remain.
- **SC-003**: Collapsing and restoring Z1, Z4, and Insight takes one activation each, and the last centre panel never disappears.
- **SC-004**: After a stage change, a tester can see the new stage and the matching track, and can show that no decision was stored and no request was sent.
- **SC-005**: Chrome labels a tester reads on the workbench match the English catalogue. Vietnamese chat and insight content are unchanged.
- **SC-006**: In the S1 wave, before the S3 task pass, the workbench draws no price series and loads no chart library. In the S3 task pass, a series appears only through ChartEngine, from the mock handler, with no band lines. Either pass still leaves `ZoneLayout/S1-D1` in the catalogue.
- **SC-007**: A reviewer opens Final1920 and Final1440x768 under `ZoneLayout/S1-D1`, sees the locked four-zone arrangement and the insight studio, and sees that same arrangement and those same studio landmarks in the workspace at 1920 px. The chart frame still uses ChartEngine and does not show the lab string TradingView. The story is still in the catalogue. The lock captures are still available for human review. Removing the story fails this criterion. A pixel diff of the lock PNG fails this criterion.
- **SC-008**: A reviewer can point from each S1 and S3 row in the pitch design acceptance section to a UX line in this spec. No S2 row is claimed here.

## Assumptions

- The Product Owner's instruction on 2026-12-15 to work on the current local branch means this delivery stays on `features/m001-adaptive-visual-canvas` in the current checkout. No new branch is created.
- "AI", "Verified", and "Sample" are English chrome when the shell shows them. This wave adds the Sample tag on the chart frame. It does not copy a new Verified badge out of the design-lab studio. The companion already owns assistant provenance.
- The 768 px wide layout, zone states, and Lucide icons stay at D7 and are not tasks in this wave.
- S1-T1, S1-T2, and S1-S1 stay listed and unbuilt. They are not cut.
- Spec 2 (S2) is not this directory.
- Doc-sync stays deferred because FR-012 forbids `docs/**`. The plan records that deferral. This spec does not edit `specs/spec-traceability.yaml` in this wave, because the sync script rewrites the forbidden docs in the same run.
- "Aim at the current S1-D1 Storybook" means Final1920, Final1440x768, and the reserved Bone story stay in the live design-lab catalogue, and the workspace at 1440 px and 1920 px shows the same locked arrangement, including the Final1920 insight studio. Options A–C stay archived. Option D does not. The screenshots already stored as lock evidence stay for human review. This refinement does not add screenshots and does not edit `docs/**`. The lock PNG is not the automated check.
- The pitch cut order lists design-lab variant stories as a later cut if appetite runs out. This refinement does not cut them. The Product Owner required the current S1-D1 story to stay. The archive reading is withdrawn.
- The pitch's done-means sentence that includes SR-1.3.2 is spec 2. User Story 6 is done when the live S1-D1 story remains and the workspace matches it, including the Final1920 insight studio. Removing the story does not finish it. S3-D1 acceptance is already copied. S3-D2 and S3-D3 stay proposed until the SR-1.3.5 amendment is approved.
- The S3-D1 pitch sentence that asks for price lines and a "Mock data" label is reconciled by DDR-002. Those sentences are not acceptance. UX-8 is the acceptance.

## Governance Context *(mandatory)*

Specify obligation: [Document Referencing](../../.specify/memory/constitution.md#document-referencing-in-spec-kit-workflows). This delivery does not edit Accepted ADRs, DESIGN_LOCK, DESIGN_SYSTEM, the token source, or the SRS trace files. The 2026-12-16 resolve sets DDR-002 to decided and updates its index row. Anchor refresh for the other docs is a recorded deferral under [Principle I](../../.specify/memory/constitution.md#i-spec-driven-traceable-delivery).

**Source requirements**:

- [SR-1.3.1 Zoned workspace](../../docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-1-3-1)
- [SR-1.3.5 Docked chart](../../docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-1-3-5) (named; S3-D1 acceptance is copied; User Story 6 does not remove the S1-D1 story)

**Authoritative inputs**:

- [Pitch M-001 solution sketch](../pitches/M-001-adaptive-visual-canvas.md#solution-sketch-ia-zones-no-tech)
- [Pitch M-001 delivery workflow](../pitches/M-001-adaptive-visual-canvas.md#delivery-workflow-agentic)
- [Pitch M-001 design acceptance](../pitches/M-001-adaptive-visual-canvas.md#design-acceptance-criteria-ux--proposed-pre-spec)
- [Pitch M-001 no-gos](../pitches/M-001-adaptive-visual-canvas.md#no-gos) and [cut order](../pitches/M-001-adaptive-visual-canvas.md#cut-order)
- [DDR-001](../../docs/domains/frontend/design-decisions/DDR-001-s1-d1-zone-layout.md)
- [DDR-002](../../docs/domains/frontend/design-decisions/DDR-002-s3-d1-docked-chart.md) (decided 2026-12-16; S3-D1 acceptance is UX-8)
- [IA map §2.1](../../docs/system/CONCEPTUAL_IA_MAP.md#21-zone-map) and [§2.6](../../docs/system/CONCEPTUAL_IA_MAP.md#26-layout-lock-normative)
- [DESIGN_LOCK §1](../../docs/domains/frontend/DESIGN_LOCK.md#1-shell-geometry-w1) and [§2](../../docs/domains/frontend/DESIGN_LOCK.md#2-workspace-context-seam)
- [TECHNICAL_DESIGN §3.1](../../docs/domains/frontend/TECHNICAL_DESIGN.md#31-module-tree) and [§3.3](../../docs/domains/frontend/TECHNICAL_DESIGN.md#33-boundary-enforcement-target-g2)
- [ADR-FRONTEND-005](../../docs/domains/frontend/DECISIONS/ADR-FRONTEND-005-I18N-READINESS-SEAM.md#decision)
