---
id: DDR-004
rows: [B3-D1]
status: decided
date: 2026-12-22
decided_by: Product Owner
sources:
  product: ["M-002 Vietnam-first Data Hub"]
  requirements: [SR-4.4.3, SR-4.4.4, SR-9.1.3]
  journeys: ["J-TFI-1.1"]
  frames: [W2e, W2f, W2g]
  ia: ["§2.4 Z3 · Main workspace"]
  design_lock: []
  pitch_slice: B3
figma:
lock:
supersedes:
---

# DDR-004 · B3-D1 EvidenceDesk in Z3 (W2e–W2g, finalized stage)

Studio skipped: code first. Judged in Storybook; captures are the locked
evidence (DWF-039). B3-D1 is the finalized stage carrying both rows:
final story `EvidenceDesk/B3-D1` Final1920/Final1440 (state switcher
W2c–W2g), `frontend/design-lab/B3-D1/EvidenceDesk.stories.tsx`, composing
the locked S1-D1 OptionD layout (DDR-001/DDR-002). A3-D1 states are
decided in DDR-003.

## Context

B3-D1 (M-002-B pitch, Tier D, proposed pre-spec): one-shot evidence intake
(Manual / File / Link + metadata), source approval before validation, basic
accepted-evidence provenance list. Concepts W2e v2 / W2f v2 / W2g evaluated
in Storybook 2026-12-22; Product Owner satisfied 2026-12-22.

## Decision

1. **Tabs:** [Evidence] left (badge count, e.g. 14), [Insights] right;
   Add evidence action in the tab bar. No "Evidence · N items · …" meta
   text. No "Active"/"Accepted" labels. Full S1-D1 layout kept, including
   Insight collapse and maximize/minimize.
2. **Listed evidence:** dense rows (file, source, added time, check) with
   provenance; empty state has no table header (W2d, DDR-003).
3. **Add evidence pop-up (W2e)** follows the concept UI: navy gradient
   dialog, Manual/File/Link segmented control, dashed JSON/CSV/XLSX
   one-file area with **Upload button and drag-and-drop**, file card,
   Declared source following the method (file upload / link host / manual),
   amber one-shot warning, Back / Submit evidence. Link tab text/boxes
   left-aligned.
4. **Source approval (W2f):** approval pop-up before any validation,
   this-submission-only, Declared source left-aligned, Reject / Approve
   source. Exactly one terminal outcome; only accepted evidence persists.
5. **Insights (W2g):** evidence-derived KPI cards, Vietnamese summary,
   charts/infographics with provenance footers; curation/AI attribution
   remains M-003.

## Rationale

Pop-up intake keeps the evidence list visible behind it and preserves
one-shot semantics; approval-before-validation matches J-TFI-1.1 ordering.
Rejected: inline intake panel, parse-preview/dry-run counts (never adopted),
evidence curation in M-002.

## Consequences

- Open, carried to Spec 2 / D6: manual field set, link metadata fields,
  partial-failure semantics, provenance field labels, provider list.
- D6: B3 slice spec lists B3-D1 in `rows:`, cites `ddr: [DDR-004]`.
- Decided values stay here until D9; no DESIGN_LOCK/token edits (DWF-036).

## Evidence

- `B3-D1-locked-r1.png` (1920, W2e) and `B3-D1-locked-r1-1440.png` in
  [assets/](./assets/): Storybook captures of the final story. This is
  also the shared locked capture for A3-D1/DDR-003 (no separate A3 asset,
  Product Owner 2026-12-23); A3 states are the story's W2c/W2d switcher
  values.

## Revisions

- 2026-12-22: decided by Product Owner after Storybook evaluation.
- 2026-12-23: B3 locked capture is the shared evidence for A3-D1 too.
