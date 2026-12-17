---
id: DDR-002
rows: [S3-D1]
status: decided
date: 2026-12-15
decided_by: Product Owner
sources:
  product: ["§2.5 Dual-Track Workspace Paradigm"]
  requirements: [SR-1.3.5]
  journeys: ["W2b", "W3b"]
  frames: [W2b]
  ia: ["§2.4 Z3 · Main workspace"]
  design_lock: ["§7 Chart"]
  pitch_slice: S3
figma:
lock:
supersedes:
---

# DDR-002 · S3-D1 docked chart in Sandbox Z3 (pilot L2)

Lite form (DWF-026). Studio skipped: code first. On 2026-12-16 the Product Owner adopted the chart values in this file as the L2 decision for S3-D1. Spec 006 copies that row into UX acceptance. DESIGN_LOCK stays unchanged until D9.

## Context

S3-D1 (M-001 pitch, Tier `D`, proposed (pre-spec)) asks for a docked price chart in the Research Sandbox Z3 with symbol, candlestick or line series, volume, a selectable time range, and the reference, ceiling and floor price lines as supplied. Option D draws this chart with inline SVG (`optionD/DockChart.tsx`) as the S1-D1 workbench chart.

## Decision

Decided for L2: `status: decided`, `decided_by: Product Owner` (2026-12-16). The decision is the chart values below, including the two Product Owner decisions from 2026-12-15:

1. **No Trần/TC/Sàn lines on the chart.** The Product Owner asked for no Trần/Sàn/TC lines on the chart. Option D scales the price axis to the candle range and draws no band lines or pinned off-scale tags. DESIGN_LOCK §7 and the S3-D1 row still describe the lines; they are updated at D9 after verification (DWF-036), citing this DDR. Gap G-06.
2. **Time-range pills are visual-only.** The Product Owner decided on 2026-12-15 to keep 1D / 1W / 1M / 3M / 1Y visual-only. That behaviour is the decision. Pressing a pill changes only which pill is pressed. The plotted bars stay the same. The fixture is one session of 1-minute bars.

### Decided chart values carried by Option D (D5, for D9)

| Item | Decided value |
|---|---|
| Chart placement | Docked at the top of Z3, above Insight, with a horizontal 8 px splitter; default height 45 % of the Z3 inner height, min 160 px, max 70 % |
| Header | "VCB", "Vietcombank · HOSE", last price and "Today" change, range pills 1D–1Y (3M active), "Sample" tag, Candle/Line toggle, collapse chevron |
| OHLC row | "VCB · 1m", O/H/L/C of the hovered candle (last candle otherwise), "Candle HH:mm" and that candle's change |
| Candles | Up candles hollow, down candles filled, `market.up` / `market.down`; volume bars below in the same colours at half strength |
| Band lines | None: no Trần, TC or Sàn lines and no pinned off-scale tags |
| Range pills | Visual-only. Pressing a pill changes only which pill is pressed. |
| Collapsed | 36 px strip with the candle icon and "Chart · VCB"; click anywhere, Enter or Space restores |
| Studio | D3 for S3-D1 is skipped for these notes ("studio skipped: code first"); the chart appears inside the S1-D1 hi-fi spec `frontend/design-lab/figma/s1d1-optionD.final.hifi.json` |

## Evidence

- `S1-D1-D-r6-1920.png` and `S1-D1-D-r6-1440.png` in [assets/](./assets/): Option D with the docked chart, no band lines, range pills 1D–1Y.
- `final-1920-collapsed-chart.png` (box archive (not in repo)): collapsed chart strip.
- Hi-fi spec: `frontend/design-lab/figma/s1d1-optionD.final.hifi.json` (chart node without guides). The S1-D1 locked evidence is the Storybook capture `S1-D1-locked-r1.png` (with `S1-D1-locked-r1-1440.png`); S1-D1 r1 locked 2026-12-15 (Product Owner).

## Revisions

- 2026-12-15: created with the two notes above.
- 2026-12-15: D5 pass. Added the decided chart values carried by Option D, evidence pointers, and `status: open` kept because the L2 choice was not yet adopted.
- 2026-12-16: Product Owner set `status: decided`. The L2 choice is the chart values already in this file. Spec 006 UX-8 copies S3-D1 from this decision and closes the clarification marker. DESIGN_LOCK is not edited.
