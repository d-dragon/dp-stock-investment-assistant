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

A / B / C, each with a PNG (Figma export) or a Storybook screenshot of the variant in [assets/](./assets/). Name files `<ROW>-<option>-r<n>-<width>.png`, for example `S1-D1-A-r1-1920.png`. A locked design's PNG is `<ROW>-locked-r<n>.png` and is for human side-by-side review only; the locked spec JSON is binding. Save a screenshot of **every** variant before promote, because promote deletes the losing variant stories.

## Decision

Chosen option.

## Rationale

Why; what was rejected and why; any departure from a source frame, and why.

## Consequences

Rows, patterns or tokens affected; follow-ups. For DDR-001: the deferred "current stage marked" Lifecycle cue, and whether DESIGN_LOCK §1.1 (width budget, Proposed) moves to Accepted. When the slice `spec.md` is created, it lists the row in `rows:` (the field the doc-sync gate checks), cites this DDR in front matter (`ddr: [DDR-00n]`, informational) and copies the decided row into its UX acceptance criteria. Decided values stay in this DDR until D9; DESIGN_LOCK, DESIGN_SYSTEM and tokens are updated only after the slice is verified (DWF-036).

## Revisions

Dated notes for tweaks that do not reverse the decision.

---

## Story convention (pilot)

- Variant stories live in `frontend/design-lab/**/*.stories.tsx`, outside `src`, so the Storybook bound test (`b5-story-bound.test.ts`, 11 to 15 story exports) and the production bundle stay untouched.
- Names: `<Pattern>/<Row>/Variant A|B|C` plus `<Pattern>/<Row>/Compare1920` and `Compare768`. Stories are fed by props from fixtures; no MSW in stories.
- Promote moves only the winner into `src`, deletes the losing variant stories from design-lab, and adds a test named with the row ID. The traceability manifest is not regenerated until after promote.
- Start Storybook with `npx storybook dev -p 6006` from `frontend/` (no `storybook` script in `package.json`).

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
Screenshots in [assets/](./assets/), named `<ROW>-<option>-r<n>-<width>.png`.
## Revisions
```
