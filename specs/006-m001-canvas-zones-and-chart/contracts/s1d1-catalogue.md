# Catalogue contract: live S1-D1 Storybook

No new HTTP route. This contract is the design-lab catalogue required by the corrected FR-013.

## Live catalogue

Storybook indexes `frontend/src/**/*.stories.tsx` and `frontend/design-lab/**/*.stories.tsx`.

The current story stays:

| Check | Result |
|---|---|
| `frontend/design-lab/S1-D1/OptionD.stories.tsx` | Present. Title `ZoneLayout/S1-D1`. |
| Exports on that story | `Final1920`, `Final1440x768`, and `Final1920Bone`. |
| `frontend/design-lab/S1-D1/shared.tsx` and `optionD/` | Present. Restored from git. Not rewritten. |
| A story title `ZoneLayout/S1-D1` under `frontend/src` | Absent. |
| `frontend/src/**/*.stories.tsx` | Unchanged. The spec 005 set stays inside 11 to 15 exports. |
| `frontend/.storybook/main.ts` | Unchanged. The design-lab glob stays, so this story stays indexed. |

`Final1920` shows Z2, Z1, Z3, and Z4 in the locked arrangement, both tracks, and the dot-and-border mark. `Final1440x768` keeps the zones from stacking. The workspace at 1920 px shows that same arrangement. The reserved Bone export stays as the reserved accent.

## Kept evidence

| Path | Role |
|---|---|
| `frontend/design-lab/figma/locked/S1-D1.r1.lock.json` | Lock record. Stays. |
| `frontend/design-lab/figma/s1d1-optionD.final.hifi.json` | Structural hi-fi spec. Stays. |
| `docs/domains/frontend/design-decisions/assets/S1-D1-locked-r1.png` | Lock capture at 1920. Stays. This delivery does not edit it. |
| `docs/domains/frontend/design-decisions/assets/S1-D1-locked-r1-1440.png` | Lock capture at 1440. Stays. This delivery does not edit it. |

## Product surface

The workspace at width >= 1440 still renders the docked workbench from `contracts/workbench.md`. That shell shows the arrangement the live story shows. Restoring the catalogue does not remove that shell and does not add a story for it under `src`.

## Out of this contract

- No story under `src` titled `ZoneLayout/S1-D1`.
- No copy of `optionD/DockChart.tsx` into `platform/chart` or a feature.
- No removal of the design-lab story, and no in-repo folder meant to hide it.
- Options A–C stay archived. This contract does not bring them back.
