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

## S1-D1 story

The Product Owner chose Option D as the zone layout on 2026-12-15 (DDR-001). Options A–C stay archived. The live catalogue offers `ZoneLayout/S1-D1` from `frontend/design-lab/S1-D1/OptionD.stories.tsx`, including Final1920, Final1440x768, and the reserved Bone export.

The docked workspace in `src/app/layout` shows the same locked arrangement. Nothing from that studio was copied into `src`.

The lock record and the hi-fi spec stay: `frontend/design-lab/figma/locked/S1-D1.r1.lock.json` and `frontend/design-lab/figma/s1d1-optionD.final.hifi.json`. The lock captures under `docs/domains/frontend/design-decisions/assets/` stay as well.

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
