# UI contract: docked workbench

No new HTTP route. `GET /api/market/prices/{symbol}` stays unregistered.

## Landmarks at width >= 1440

| Zone | Role | Name (`t`) | id |
|---|---|---|---|
| Z2 | `banner` | `shell.zone.z2` | `zone-z2` |
| Z1 | `navigation` | `shell.zone.z1` | `zone-z1` |
| Z3 | `main` | `shell.zone.z3` | `zone-z3` |
| Z4 | `complementary` | `shell.zone.z4` | `zone-z4` |

The row exposes `data-arrangement="side-by-side"` and `data-layout="horizontal"`.

## Track mark

The active track link has `data-mark="dot-border"` and a child `[data-track-dot]`. The inactive link has neither. Colour is not the only mark.

## Collapse

| Control | Result |
|---|---|
| Hide tracks / Hide assistant / Hide insight | The zone becomes a `button` with `aria-expanded="false"`. Focus moves to that button. |
| Show tracks / Show assistant / Show insight | The zone returns. Focus moves to the hide button. |
| Last open centre panel | The hide control is `disabled` and `aria-disabled="true"`. |

## Stage dialog

Shown only while a cross-track move is pending. The body is `shell.switch.body` or `shell.return.body`. Neither string says a decision was recorded. Confirm navigates to the track for the target stage. Cancel closes the dialog and leaves the stage.

## Chart frame

`data-chart-frame` on the Insights stage only. It shows `shell.sample`. Range buttons use `aria-pressed`. The frame imports no chart package. It is not a chart rule on the Execution Portfolio. The S3 series, readout, and handler are specified in [s3-blocked.md](./s3-blocked.md) and are not part of this contract yet.

## S1-D1 catalogue

The design-lab catalogue offers `ZoneLayout/S1-D1`. The docked workbench above shows the same locked arrangement. See [s1d1-catalogue.md](./s1d1-catalogue.md).

## Below 1440 px

The previous shell remains, including `[data-track-icon]` on the rail below 1024 px and the Show assistant control for the drawer.
