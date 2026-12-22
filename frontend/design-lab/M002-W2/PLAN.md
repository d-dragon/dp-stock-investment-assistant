# M-002 W2c-W2g Storybook evaluation — structure proposal (DRAFT)
Base: UX_UI_DESIGN_WORKFLOW D1-D9, design-lab convention, S1-D1 locked
(OptionD.stories.tsx), current src (app/layout DockedWorkbench,
features/canvas InsightStudio/DataSourcesDialog).
Concepts: W2c v6, W2d v2, W2e v2, W2f v2, W2g (S1-D1 based).
Rows: A3-D1/DDR-003 (W2c,W2d), B3-D1/DDR-004 (W2e,W2f,W2g).
## Options
1. Journey-state (recommended): design-lab/A3-D1/Compare.stories.tsx +
   design-lab/B3-D1/Compare.stories.tsx, shared S1-D1 shell fixture,
   one state-switcher arg per file, Final1920/1440 exports.
2. Component-first: SymbolPicker/EvidenceTabs/AddEvidenceDialog stories
   in src, composed later. Faster unit eval, weaker journey feel.
3. Full-frame replicas: one story per W2c-g frame. Best visual compare,
   most duplication, drifts from components.
Hybrid 1+2: journey stories compose small lab components; promote
winners to src at D7.
## Rules
Fixtures as props, no MSW; tokens only; axe serious/critical fail;
1920+1440 (768 if row needs); EN chrome/VI data; screenshots
<ROW>-<option>-r<n>-1920.png into design-decisions/assets.
