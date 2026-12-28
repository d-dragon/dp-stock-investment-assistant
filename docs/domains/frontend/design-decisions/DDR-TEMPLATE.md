---
id: DDR-00n
rows: [S1-D1]            # pitch rows this decision covers
status: open            # open | decided | superseded
date: 2026-12-xx
decided_by: Product Owner
sources:
  product: ["§5.3 M-001", "§2.5 Dual-Track Workspace Paradigm"]
  requirements: [SR-1.3.1]
  journeys: ["J-TFI-1.1", "J-TFI-1.4"]
  frames: [W1, W2b, W6]
  ia: ["§2.1 Zone map", "§2.2 Z1 · Left sidebar", "§2.6 Layout lock (normative)"]
  design_lock: ["§1 Shell geometry (W1)", "§1.1 Viewport and zone width budget (Proposed)"]
  pitch_slice: S1
figma:                  # optional link to the Explore/Decided copy, informational only
lock:                   # optional: { row: S1-D1, rev: r1, sha256: <locked spec JCS SHA-256>, tokens_sha256: <token snapshot SHA-256>, spec: frontend/design-lab/figma/locked/<ROW-ID>.r1.hifi.json }
supersedes:             # DDR-nnn, only if this reverses a decision
---

# DDR-00n · <short title>

## Context

Problem; cite the sources above. Constraints: tokens, patterns, DESIGN_LOCK sections. Gaps from the pitch-vs-docs check that apply.

## Options

A / B / C, each described with its evidence. Keep a PNG (Figma export) or Storybook screenshot of a variant in [assets/](./assets/) when this DDR needs it to show what was rejected; name files `<ROW>-<option>-r<n>-<width>.png`, for example `S1-D1-A-r1-1920.png`. The locked evidence is the Storybook capture of the decided story at each decided viewport (DWF-039, DWF-040): `<ROW>-locked-r<n>.png`, plus `-<width>` for further decided viewports. A locked PNG is for human side-by-side review; when a hi-fi spec exists and is structural only, the decided story plus this DDR bind the look.

## Decision

Chosen option.

## Rationale

Why; what was rejected and why; any departure from a source frame, and why.

## Consequences

Rows, patterns or tokens affected; follow-ups. For DDR-001: the deferred "current stage marked" Lifecycle cue, and whether DESIGN_LOCK §1.1 (width budget, Proposed) moves to Accepted. When the slice `spec.md` is created, it lists the row in `rows:` (the field the doc-sync gate checks), cites this DDR in front matter (`ddr: [DDR-00n]`, informational) and copies the decided row into its UX acceptance criteria. Decided values stay in this DDR until D9; DESIGN_LOCK, DESIGN_SYSTEM and tokens are updated only after the slice is verified (DWF-036).

## Revisions

Dated notes for tweaks that do not reverse the decision.

---

## Story convention

- Variant stories live in `frontend/design-lab/**/*.stories.tsx`, outside `src`, so the Storybook bound test (`b5-story-bound.test.ts`, 11 to 15 story exports in `src`) and the production bundle stay untouched. Full convention and current catalogue: [frontend/design-lab/README.md](../../../../frontend/design-lab/README.md).
- Explore (D2): one `Compare.stories.tsx` per row, title `<Pattern>/<ROW-ID>/Compare`, exports `OptionA|B|C` plus `Compare1920` (and `Compare768` when the narrow layout matters). Stories are fed by props from fixtures; no MSW in stories.
- Finalized stage (D4–D5, DWF-040): after the decision, remove the Compare and losing-option stories; one final story stays under `<Pattern>/<ROW-ID>` with `Final1920` and `Final1440` exports and a state-switcher arg over the journey states, corner states included. Adjacent rows decided as one stage share that story and its locked captures.
- Promote (D7) rebuilds the decided arrangement in `src` as the real story and adds a test named with the row ID; product code never imports `design-lab/`. The final story stays as the design reference. The traceability manifest is not regenerated until after promote.
- Start Storybook with `npm run storybook` from `frontend/` (port 6006).

---

## DDR lite (tweaks and small rows)

Use for tweaks and small rows (DWF-026). New layout or pattern choices use the full template above.

```markdown
---
id: DDR-00n
rows: [S1-D1]
status: open            # open | decided | superseded
date: 2026-12-xx
decided_by: Product Owner
lock:                   # optional, see full template
---

# DDR-00n · <short title>

## Context
## Decision
## Evidence
Locked capture of the decided story in [assets/](./assets/), named `<ROW>-locked-r<n>.png` (DWF-039/DWF-040); option screenshots only where they show what was rejected.
## Revisions
```
