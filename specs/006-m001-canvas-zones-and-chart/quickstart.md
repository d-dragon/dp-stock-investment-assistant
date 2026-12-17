# Quickstart: S1 workbench and S3 docked chart

From `frontend/` on Node >= 26.13.0:

```powershell
npm test -- --project unit src/app/layout/WorkspaceShell.test.tsx src/app/layout/WorkspaceShell.s1.test.tsx src/app/router.chart-slot.test.tsx src/features/canvas/paneLayout.test.ts src/features/canvas/stages.test.ts src/platform/i18n/catalogue.test.ts src/test/s1d1-catalogue.test.ts src/test/b5-story-bound.test.ts src/platform/chart/chartEngine.test.ts src/platform/api/marketPrices.test.ts src/app/layout/DockedChart.test.tsx src/app/layout/insightStudio.test.tsx
npx tsc --noEmit
npx eslint src/app/layout/DockedWorkbench.tsx src/app/layout/WorkspaceShell.tsx src/app/layout/DockedChart.test.tsx src/app/layout/insightStudio.test.tsx src/features/canvas src/platform/chart src/platform/api/marketPrices.ts src/platform/api/marketPrices.test.ts src/platform/i18n/messages/vi-VN.ts src/test/s1d1-catalogue.test.ts
npx tsc --noEmit -p design-lab/tsconfig.json
```

The catalogue proof is `src/test/s1d1-catalogue.test.ts`. It reads the design lab from disk. It does not import the lab into `src`. It fails if `ZoneLayout/S1-D1` is missing, if Final1920, Final1440x768, or the reserved Bone export is missing, or if the lock record is missing. It also fails if a story under `src` uses that title.

The chart proof is `src/platform/chart/chartEngine.test.ts`, `src/platform/api/marketPrices.test.ts`, and `src/app/layout/DockedChart.test.tsx`. The seam test checks the lazy engine import. The price test checks the mock series. The dock test checks the Insights chart, the visual-only range pills, and the empty, loading, and error states.

`npm run dev` serves the shell at http://localhost:5173/. At a window of 1440 px or wider the four zones use the docked workbench. Narrower windows keep the existing rail. Storybook, when started with `npx storybook dev -p 6006`, lists `ZoneLayout/S1-D1` with Final1920 and Final1440x768. The spec 005 stories remain.

This wave does not run `python scripts/sync_spec_status.py --gate`. That command rewrites docs this spec forbids. Constitution 2.8.0 records that skip as a deferral, not a waiver. Verification, including Playwright, is left for a later pass.
