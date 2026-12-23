# Design lab

Stories in this folder explore layout variants before a pattern is promoted into `src/`, and keep the decided finals as the design reference after the decision. They are outside `src`, so the story-count bound and the production bundle stay untouched; product code never imports this folder.

Design process: [UX-UI Design Workflow](../../docs/domains/frontend/UX_UI_DESIGN_WORKFLOW.md) (steps D1–D9, design lock, evidence naming). Decisions about the workflow: [UX_UI_WORKFLOW_DECISIONS.md](../../docs/domains/frontend/design-decisions/UX_UI_WORKFLOW_DECISIONS.md). Per-row decisions: the [DDR index](../../docs/domains/frontend/design-decisions/README.md).

Start Storybook from `frontend/` with `npm run storybook` (port 6006). Typecheck the lab with `npx tsc --noEmit -p design-lab/tsconfig.json`.

## Current catalogue

| Story | Exports | Decided by |
|---|---|---|
| `ZoneLayout/S1-D1` (`S1-D1/OptionD.stories.tsx`) | Final1920, Final1440x768, Final1920Bone | DDR-001, 2026-12-15 |
| `EvidenceDesk/B3-D1` (`B3-D1/EvidenceDesk.stories.tsx`) | Final1920, Final1440; state switcher W2c–W2g + corner states | DDR-003 (A3-D1) and DDR-004 (B3-D1), 2026-12-22 |

Both are finalized stages (DWF-040): one final story per decided stage, journey states on a switcher, no Compare stories in the live catalogue. Shared shell code for the M-002 stage lives in `M002-W2/` (`W2Shell.tsx`, `w2.css`) and composes the S1-D1 Option D components; it holds no story of its own.

## Convention

- Stories live only in `frontend/design-lab/**/*.stories.tsx`.
- Explore (D2): one `Compare.stories.tsx` per ROW-ID folder. Title: `<Pattern>/<ROW-ID>/Compare`. Named exports are `OptionA`, `OptionB`, and `OptionC` (or `VariantA`, `VariantB`, and `VariantC` when the author prefers), plus `Compare1920` and `Compare768` when the row needs the narrow viewport.
- Finalized stage (D4–D5, DWF-040): after the Product Owner decides, the Compare and losing-option stories are removed and one final story stays under `<Pattern>/<ROW-ID>` with `Final1920` and `Final1440` exports (S1-D1 names the second export `Final1440x768`). When adjacent rows form one stage, one final story may carry both rows' states, as `EvidenceDesk/B3-D1` carries A3-D1 (W2c–W2d) and B3-D1 (W2e–W2g).
- Evidence follows DWF-039/DWF-040: the locked evidence is the Storybook capture of the decided story at each decided viewport, saved in `docs/domains/frontend/design-decisions/assets/`. Option screenshots are kept only when the DDR needs them to show what was rejected; a row decided inside a shared final story needs no separate locked asset (A3-D1 has none, by Product Owner decision 2026-12-23).
- Each story sets its own `globals.viewport`. Define the viewport options in the story `parameters`. Do not edit `.storybook/preview.tsx`.
- One state-switcher arg per file: a select control over the governing journey's states, including its corner states (for example `EvidenceDesk/B3-D1`: W2c–W2g plus Processing, NeedsAttention, Rejected, Unresolved, Degraded), or over the ZoneFrame states (`empty`, `loading`, `ready`, `stale`, `error`, `interrupted`, `streaming`) for zone patterns. Do not add one export per state.
- Pass fixture data and the loading or error state as props. Do not use MSW in Storybook.
- Layout dimensions (grid tracks, widths, and heights in px) are allowed. Colours come from tokens (no raw hex, rgb, or hsl). `market.*` colours are read only through `PriceCell` and `Delta`, except chart-frame drawing. `ChartPlaceholder` may use `var(--market-up)` and `var(--market-down)`.
- Storybook's viewport option `styles` are a CSS length on the option itself.
- axe must pass. Serious and critical violations fail `npm test` (the `storybook` Vitest project; CI runs it after `npm run build-storybook`).
- Promote (D7) by rebuilding the decided arrangement in `src` as the real story; product code never imports `design-lab/`. The final story stays in the catalogue as the design reference.
- Screenshot names in `docs/domains/frontend/design-decisions/assets/`: `<ROW>-<option>-r<n>-<width>.png`, `<ROW>-locked-r<n>.png` (plus `-<width>` for further decided viewports), `<ROW>-promoted-<width>.png`.

## S1-D1 story

The Product Owner chose Option D as the zone layout on 2026-12-15 (DDR-001). Options A–C stay archived. The live catalogue offers `ZoneLayout/S1-D1` from `frontend/design-lab/S1-D1/OptionD.stories.tsx`, including Final1920, Final1440x768, and the reserved Bone export.

The docked workspace in `src/app/layout` shows the same locked arrangement. Nothing from that studio was copied into `src`.

The lock record and the hi-fi spec stay: `frontend/design-lab/figma/locked/S1-D1.r1.lock.json` and `frontend/design-lab/figma/s1d1-optionD.final.hifi.json`. The lock captures under `docs/domains/frontend/design-decisions/assets/` stay as well.

`fonts.css` loads Be Vietnam Pro weights 400, 500 and 600 (latin and vietnamese subsets), so medium and semibold text uses the real font files instead of browser-synthesised weights.

## EvidenceDesk story (A3-D1 + B3-D1)

The Product Owner decided A3-D1 and B3-D1 on 2026-12-22 (DDR-003, DDR-004) as one finalized stage: `EvidenceDesk/B3-D1` from `frontend/design-lab/B3-D1/EvidenceDesk.stories.tsx`, Final1920 and Final1440, default state W2e. The state switcher walks journey J-TFI-1.1: W2c symbol picker (Z2 typeahead only; the Z3 prompt is deferred), W2d empty desk, W2e add evidence, W2f source approval, W2g insights, plus the corner states Processing, NeedsAttention, Rejected, Unresolved and Degraded. The story composes the S1-D1 Option D layout through `M002-W2/W2Shell.tsx`; fixture data only, no MSW, no fetch.

Studio was skipped, code first; the locked evidence is the Storybook capture `docs/domains/frontend/design-decisions/assets/B3-D1-locked-r1.png` (1920) and `B3-D1-locked-r1-1440.png` (1440), shared by both DDRs. There is no separate A3-D1 locked asset.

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
- Checked at the row's decided viewports (1920 and 1440 for the current finals; 768 when the row needs the narrow layout).
- English chrome and Vietnamese data.
- Journey states, including corner states, are reachable on the switcher.

## Hi-fi specs and locks

- Hi-fi specs for the Figma plugin live in `frontend/design-lab/figma/*.hifi.json`; locked copies go in `frontend/design-lab/figma/locked/`, with the hash tool in `frontend/design-lab/figma/tools/` (RFC 8785 JCS canonical form). The folder exists: it holds `s1d1-optionD.final.hifi.json` and `locked/S1-D1.r1.lock.json`.
- The Storybook stories glob must pick up only `*.stories.tsx`, so hi-fi JSON in this folder is never indexed as a story.
- The locked spec JSON is binding for engineers; the locked PNG is a human reference only. Lock, read-back and stamp are target state until the plugin's P1 passes in real Figma desktop; until then the manual fallback with the PNG is used. Current practice (DWF-039): when the Product Owner judges the Figma import structural only, the locked evidence is the Storybook capture of the decided story at each decided viewport. For S1-D1 r1 the locked evidence is the Storybook capture (DWF-039): `docs/domains/frontend/design-decisions/assets/S1-D1-locked-r1.png` (1920×1080) and `docs/domains/frontend/design-decisions/assets/S1-D1-locked-r1-1440.png` (1440×768). The same capture rule covers a finalized stage decided code-first (DWF-040), as for `EvidenceDesk/B3-D1`.
