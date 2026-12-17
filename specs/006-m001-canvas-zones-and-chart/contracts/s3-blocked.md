# UI contract: S3 docked chart (accepted and implemented)

This contract records FR-014 through FR-020. SP-1 is met: DDR-002 is decided, `ddr: [DDR-001, DDR-002]` is listed, and UX-8 copies the decided S3-D1 row. T015–T021 implement the accepted rows. S3-D2 and S3-D3 stay untasked.

## In force

The Insights chart frame uses ChartEngine for the mock series and volume. While Insight is open the dock default is 45% of the Z3 inner height, minimum 160 px, maximum 70%. When Insight is collapsed, the chart splitter is unmounted and the chart fills the studio above a 36 px Insight strip. Range pills stay visual-only. Empty, loading, and error show an icon and a label. The frame still shows the symbol and the English "Sample" tag.

## Accepted rows

| Row | Behaviour |
|---|---|
| S3-D1 | The UX-8 copy of DDR-002. Docked at the top of Z3, 45% / 160 px / 70% until D9, series plus volume, visual-only range pills, English "Sample", no band lines, library attribution, room for the active Core object. The pitch sentences that ask for price lines and a "Mock data" label are not acceptance. |
| S3-D2 | MSW `GET /api/market/prices/{symbol}`. Candlestick (up hollow, down filled) or line, plus volume. Sample tag. Attribution in a fixed corner that does not cover the series. |
| S3-D3 | Reference, ceiling, and floor as supplied values in the readout. No band line. The Frontend computes no band. Proposed against the pending SR-1.3.5 amendment. |
| S3-D4 | Empty, loading, and error show an icon and a label and no stale series. Not the zone states deferred to D7. |
| S3-T1 | ChartEngine only. No feature file imports `lightweight-charts` or `chart.js`. The engine loads lazily. The design-lab SVG is not the engine. |
| S3-S1 | Price handler and 13 fixtures. A known symbol in any letter case returns PriceSeries with source "mock" and the stored reference, ceiling, and floor. An unknown symbol returns 404. The handler is never imported by the application runtime or the production build. |

Carried until a later decision changes them:

- No Trần, TC, or Sàn lines and no pinned off-scale tags.
- Range pills are visual-only. DDR-002 decided that.
- Dock default is 45% of the Z3 inner height, minimum 160 px, maximum 70% while Insight is open, until D9 reviews the DESIGN_LOCK 55% / 320 px note. When Insight is collapsed, the chart fills the studio above a 36 px Insight strip.
- The 768 px viewport named on S3-D1 is D7 (G-08), not an S3 task.
- No Backend price endpoint and no licensed provider.
- Not a chart rule on the Execution Portfolio.

## Out of this contract

- Slice S2.
- Editing DESIGN_LOCK, DESIGN_SYSTEM, `tokens/source`, `docs/**`, or Accepted ADRs.
- Using the User Story 6 correction to change the rows above. That correction restores the live S1-D1 story and leaves this chart contract as it is.
