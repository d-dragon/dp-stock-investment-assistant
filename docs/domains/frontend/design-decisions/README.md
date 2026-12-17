# Design decisions (DDR)

Design decision records for frontend UX/UI choices: one ADR-lite file per choice, `DDR-NNN-<slug>.md`. Architecture decisions stay in [../DECISIONS/](../DECISIONS/). Each DDR names the pitch acceptance rows it decides (`rows:`) and links back to its sources (product spec, SRS, journeys, frames, IA map, design lock) in its `sources:` block.

- Template: [DDR-TEMPLATE.md](./DDR-TEMPLATE.md). A DDR may be **full** (the template) or **lite** (Context, Decision, Evidence, Revisions) for tweaks and small rows (DWF-026).
- UX-UI design workflow: [../UX_UI_DESIGN_WORKFLOW.md](../UX_UI_DESIGN_WORKFLOW.md) · workflow decisions: [UX_UI_WORKFLOW_DECISIONS.md](./UX_UI_WORKFLOW_DECISIONS.md) (DWF-nnn)
- Evidence (Figma PNG exports, Storybook screenshots of every option, promoted-story screenshots at 1920 and 768): [assets/](./assets/). Names: `<ROW>-<option>-r<n>-<width>.png`, `<ROW>-locked-r<n>.png` (locked PNG, human reference only), `<ROW>-promoted-<width>.png` (DWF-027).
- Presentation contract the DDRs may change: [../DESIGN_LOCK.md](../DESIGN_LOCK.md)
- M-001 design workflow pilot log: [PILOT-LOG.md](./PILOT-LOG.md)

## Index

| DDR | Rows | Title | Status | Date |
|---|---|---|---|---|
| [DDR-001](./DDR-001-s1-d1-zone-layout.md) | S1-D1 | Zone layout Z1–Z4: Option D, Insight Studio workbench (pilot L1) | decided | 2026-12-15 |
| [DDR-002](./DDR-002-s3-d1-docked-chart.md) | S3-D1 | Docked chart in Sandbox Z3 (pilot L2); no band lines; visual-only range pills | decided | 2026-12-16 |
| DDR-003 | S1-D1 | Change request on the L1 decision (pilot L3; only if it supersedes DDR-001) | not started | — |
