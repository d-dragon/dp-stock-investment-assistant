# Data model: S1 workbench, S3 records blocked

No new persisted record in this wave. Nothing here is a Decision or a Position. The chart frame holds a mock PriceSeries through ChartEngine. That series is not a persisted workspace record.

## Stage mark

| Field | Values |
|---|---|
| id | `insights`, `thesis`, `decision`, `portfolio` |
| track | Insights and Thesis → `sandbox`. Decision and Portfolio → `portfolio` |
| owner | `DockedWorkbench` state |
| transition | Same-track moves apply at once. Cross-track moves wait for confirm. Cancel applies nothing. |

## Pane sizes

| Field | Rule |
|---|---|
| z1 | 200–360 px, default 260. Collapsed strip is 28 px. |
| z4 | 320–560 px, default 400. Collapsed strip is 28 px. |
| z3 | At least 480 px when the row is wide enough |
| step | 16 px, or 64 px with Shift |
| owner | Component state. Not `localStorage`. |

## Chart frame

| Field | Rule |
|---|---|
| visible | Only while the stage is Insights |
| range | `1d`, `1w`, `1m`, `3m`, `1y`. Default `3m`. Pressed state only. |
| collapsed | The strip shows Chart and the symbol. It cannot collapse while Insight is collapsed. |
| series | A mock series through ChartEngine when the stage is Insights, the width is at least 1440, and a symbol is present. Empty, loading, and error pass no bars. |
| track | Insights on Track A. Not a Portfolio chart rule. |

## PriceSeries (S3, built in this spec)

Not a workspace field. The S3 task pass owns it through ChartEngine. User Story 6 does not remove the S1-D1 story to make room for it.

| Field | Rule |
|---|---|
| source | `"mock"` |
| bands | Stored reference, ceiling, and floor. Shown as readout values. The Frontend does not compute them. No Trần, TC, or Sàn line and no pinned off-scale tag. |
| fetch | MSW `GET /api/market/prices/{symbol}` and 13 fixtures. Known symbol, any letter case. Unknown symbol returns 404. |
| runtime | The handler is not imported by the application runtime or the production build. |
| owner | ChartEngine in the S3 task pass. Not the design-lab SVG. Not a Decision. |

## S3 dock (accepted and built)

DDR-002 sets the dock at the top of Z3. While Insight is open, the default height is 45% of the Z3 inner height, the minimum is 160 px, and the maximum is 70%, until D9 reviews the DESIGN_LOCK 55% / 320 px note. The chart splitter enforces that cap. When Insight is collapsed, the splitter is unmounted and the chart fills the studio above a 36 px Insight strip, still at least 160 px. Range pills are visual-only. Empty, loading, and error (S3-D4) are chart-frame states, separate from the zone states at D7.

## S1-D1 catalogue entry

| Field | Rule |
|---|---|
| title | `ZoneLayout/S1-D1` |
| exports | Final1920, Final1440x768, Final1920Bone |
| state | Live. The design-lab catalogue offers this title. The workspace at 1440 px and 1920 px shows the same locked arrangement. Removing the story fails FR-013. |
| remains | The lock record and the hi-fi spec under `frontend/design-lab/figma/`. The lock captures under `docs/` stay and are not edited. |
| not a record | This is not a workspace store field and not a Decision. |

## Left unchanged

The workspace store still holds the URL mirrors, `lastRouteByTrack`, per-symbol context, and the pre-canvas layout slice. This wave does not add a decision field to that store.
