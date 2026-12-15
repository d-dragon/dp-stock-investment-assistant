# Design lab

Stories in this folder try layout variants before a pattern is promoted into `src/`. They are outside `src`, so the story-count bound and the production bundle stay untouched.

Design process: [UX-UI Design Workflow](../../docs/domains/frontend/UX_UI_DESIGN_WORKFLOW.md) (steps D1–D9, design lock, evidence naming). Decisions about the workflow: [UX_UI_WORKFLOW_DECISIONS.md](../../docs/domains/frontend/design-decisions/UX_UI_WORKFLOW_DECISIONS.md).

## Convention

- Stories live only in `frontend/design-lab/**/*.stories.tsx`.
- One `Compare.stories.tsx` per ROW-ID folder. Title: `<Pattern>/<ROW-ID>/Compare`. Named exports are `OptionA`, `OptionB`, and `OptionC` (or `VariantA`, `VariantB`, and `VariantC` when the author prefers), plus `Compare1920` and `Compare768` when the row needs the narrow viewport.
- After the Product Owner decides a row, the losing options are archived: screenshot every option into `docs/domains/frontend/design-decisions/assets/` first, keep a copy of the source outside the repo, then remove the losing stories. The winner stays under a final title, for example `<Pattern>/<ROW-ID>/Final1920`.
- Each compare story sets its own `globals.viewport`. Define the viewport options in the story `parameters`. Do not edit `.storybook/preview.tsx`.
- One state-switcher arg per file: a select control over the ZoneFrame states (`empty`, `loading`, `ready`, `stale`, `error`, `interrupted`, `streaming`). Do not add one export per state.
- Pass fixture data and the loading or error state as props. Do not use MSW in Storybook.
- Layout dimensions (grid tracks, widths, and heights in px) are allowed. Colours come from tokens (no raw hex, rgb, or hsl). `market.*` colours are read only through `PriceCell` and `Delta`, except chart-frame drawing. `ChartPlaceholder` may use `var(--market-up)` and `var(--market-down)`.
- Storybook's viewport option `styles` are a CSS length on the option itself.
- axe must pass. Serious and critical violations fail `npm test`.
- Promote by moving the winning variant into `src` as the real story. Before archiving or promoting, screenshot every variant into `docs/domains/frontend/design-decisions/assets/`.
- Start Storybook with `npx storybook dev -p 6006`.
- Screenshot names in `docs/domains/frontend/design-decisions/assets/`: `<ROW>-<option>-r<n>-<width>.png`, `<ROW>-locked-r<n>.png`, `<ROW>-promoted-<width>.png`.
- Typecheck the lab with `npx tsc --noEmit -p design-lab/tsconfig.json`.

## S1-D1 final: Option D

The Product Owner chose Option D as the S1-D1 zone layout on 2026-12-15 (DDR-001). Options A–C and `Compare.stories.tsx` are archived.

`S1-D1/OptionD.stories.tsx` holds the final stories: title `ZoneLayout/S1-D1`, exports `Final1920` (1920×1080) and `Final1440x768` (1440×768), plus `Final1920Bone` for the reserved Bone accent. Option D is the Insight Studio workbench: a dark theme with a blue-green ambient glow behind translucent panels and hairline borders; dense type (about 12px body, 11px labels, 13px titles); pill segmented controls; thin scrollbars shown on hover; hover highlight and a 2px focus ring. Cool, a solid blue (`--accent-cool`), is the default accent by the Product Owner's decision on 2026-12-15; Bone is a reserved alternate. AI-produced cards and bubbles have a 1px dashed edge.

Layout: Z2 is one top bar with the dp mark and "Stock Assistant", the symbol, track and stage, the Workspace and Market Watch tabs, search, notifications and the avatar. Z1 shows both tracks and the Lifecycle steps; the steps can be clicked, with Previous/Next, as exploration requested by the Product Owner (DDR-001). Z3 holds the docked chart above the Insight panel, split by a horizontal splitter. Z4 is the AI companion.

Collapsing: Z1, Z4, the chart and Insight collapse to a rail or strip. A collapsed zone is one button, so clicking anywhere on it expands it, and Enter or Space does the same. The show/hide controls live on the zones. The last open centre panel cannot be collapsed. Ctrl+B toggles Z1.

Chart: `optionD/DockChart.tsx` scales the price axis to the candle range. It draws no Trần, TC or Sàn lines (Product Owner, 2026-12-15; DDR-002). The 1D / 1W / 1M / 3M / 1Y pills are visual-only for now (DDR-002). The chart header shows the last price and the session change labelled "Today"; the OHLC row labels the hovered or last candle "Candle HH:mm". Both labels are English chrome (Product Owner, 2026-12-15 13:57, DWF-038).

Tags: one "Sample" tag per zone header that carries sample content; provenance tags "AI" and "Verified" on evidence cards and AI messages. These short tags are English chrome (DWF-038).

Not yet in Option D, deferred to promotion (D7): the 768 px wide layout (Z1 rail, Z4 overlay drawer) and the zone states.

`shared.tsx` stays because Option D imports the VCB fixture values and formatters from it.

`fonts.css` loads Be Vietnam Pro weights 400, 500 and 600 (latin and vietnamese subsets), so medium and semibold text uses the real font files instead of browser-synthesised weights.

## Viewport parameters

```tsx
parameters: {
  viewport: {
    options: {
      '1920': { name: '1920', styles: { width: '1920px', height: '1080px' }, type: 'desktop' },
      '1440': { name: '1440', styles: { width: '1440px', height: '768px' }, type: 'desktop' },
      '768': { name: '768', styles: { width: '768px', height: '1024px' }, type: 'tablet' },
    },
  },
}

export const Final1920: Story = {
  globals: { viewport: { value: '1920', isRotated: false } },
}

export const Final1440x768: Story = {
  globals: { viewport: { value: '1440', isRotated: false } },
}
```

## Review checklist (before options go to the Product Owner)

The UX Designer role checks each round (DWF-030):

- axe passes; serious and critical violations fail.
- Tokens only; no raw colour values.
- Helper-text contrast is readable.
- One sample-data tag per zone.
- Values are labelled.
- The chart scale fits the data.
- Fonts render Vietnamese diacritics.
- Keyboard and focus order work.
- Checked at 1920 and 768 (1440 when relevant).
- English chrome and Vietnamese data.
- Zone states are reachable.

## Hi-fi specs and locks

- Hi-fi specs for the Figma plugin live in `frontend/design-lab/figma/*.hifi.json`; locked copies go in `frontend/design-lab/figma/locked/`, with the hash tool in `frontend/design-lab/figma/tools/` (RFC 8785 JCS canonical form). The folder exists: it holds `s1d1-optionD.final.hifi.json` and `locked/S1-D1.r1.lock.json`.
- The Storybook stories glob must pick up only `*.stories.tsx`, so hi-fi JSON in this folder is never indexed as a story.
- The locked spec JSON is binding for engineers; the locked PNG is a human reference only. Lock, read-back and stamp are target state until the plugin's P1 passes in real Figma desktop; until then the manual fallback with the PNG is used. Current practice (DWF-039): when the Product Owner judges the Figma import structural only, the locked evidence is the Storybook capture of the decided story at each decided viewport. For S1-D1 r1 the locked evidence is the Storybook capture (DWF-039): `docs/domains/frontend/design-decisions/assets/S1-D1-locked-r1.png` (1920×1080) and `docs/domains/frontend/design-decisions/assets/S1-D1-locked-r1-1440.png` (1440×768).
