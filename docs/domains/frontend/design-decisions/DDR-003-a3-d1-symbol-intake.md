---
id: DDR-003
rows: [A3-D1]
status: decided
date: 2026-12-22
decided_by: Product Owner
sources:
  product: ["M-002 Vietnam-first Data Hub"]
  requirements: [SR-4.2.1, SR-4.1.1]
  journeys: ["J-TFI-1.1"]
  frames: [W2c, W2d]
  ia: ["§2.3 Z2 · Top chrome", "§3.1 Placement matrix"]
  design_lock: []
  pitch_slice: A3
figma:
lock:
supersedes:
---

# DDR-003 · A3-D1 symbol intake in Z2 (W2c–W2d)

Studio skipped: code first. Judged in Storybook (DWF-039). No separate
A3-D1 locked PNG asset, by Product Owner decision 2026-12-23; A3 evidence
is the final EvidenceDesk story's W2c/W2d states plus the shared B3-D1
locked capture (DDR-004). Final story: `EvidenceDesk/B3-D1` Final1920/Final1440
(state switcher W2c–W2g), `frontend/design-lab/B3-D1/EvidenceDesk.stories.tsx`,
composing the locked S1-D1 OptionD layout (DDR-001/DDR-002).

## Context

A3-D1 (M-002-A pitch, Tier D, proposed pre-spec): attach a Vietnam-listed
symbol/index to Insights (`investment_stages`, stored stage/track
authoritative) and show docked EOD context. Concepts W2c v6 /
W2d v2 evaluated in Storybook 2026-12-22.

## Decision

1. **Z2 symbol picker only.** Clicking the Z2 Symbol picker turns it into a
   typing input; suggestions (ticker, Vietnamese name, exchange/index) drop
   down anchored directly under the picker. Picking attaches the symbol
   by creating/opening its `investment_stages` record; the stored Insights
   stage / Track A is authoritative for Z1 status — the URL is navigation
   state only, and no work-item or session record carries stage/track.
   The single Search ⌘K utility stays; no duplicate search field, no Z3
   search UI. The Z3 empty-state intake prompt is **deferred** (Product
   Owner, 2026-12-22); Journeys v1.0.16 and pitch A3 wording aligned
   2026-12-23. W2c capture shows the picker over the docked chart
   (OptionDLayout) with empty evidence area — accepted.
2. **Attached, no evidence yet (W2d):** compact symbol strip + docked chart,
   tabs [Evidence] left / [Insights] right, Add evidence action, empty
   evidence area with **no table header/title**. No "Active"/"Accepted"
   labels anywhere.
3. Full S1-D1 components/layout kept, including Insight collapse and
   maximize/minimize.

## Rationale

One search surface avoids the duplicate-search confusion seen in concepts;
picker-anchored suggestions keep context in Z2 per IA §2.3. Rejected: Z3
search prompt (deferred, not rejected permanently), inline Z3 intake panel.

## Consequences

- Open, carried to D6: absent tham chiếu/trần/sàn bands readout
  (separately labelled previous close vs unavailable daily change), index
  presentation, ~586-ticker subset / absent-board honesty cue, not-found vs
  unavailable states.
- Degraded cues: the retained symbol directory may serve **stale-labelled**
  with its retrieval timestamp; EOD is **fail-closed** (explicit unavailable,
  no stale numbers). Only accepted silver evidence is exposed in Z3;
  non-accepted submissions are discarded and never listed
  ([ADR-SYS-004](../../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)).
- Attachment writes sit inside the scoped pre-auth visitor-partition
  exception (`investment_stages` + M-002 evidence only), claim-migrated to
  the authenticated Auth0 account at M-000-A
  ([ADR-SYS-001](../../../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md)).
- D6: A3 slice spec lists A3-D1 in `rows:`, cites `ddr: [DDR-003]`.
- Decided values stay here until D9; no DESIGN_LOCK/token edits (DWF-036).

## Evidence

- Final story `EvidenceDesk/B3-D1` Final1920/Final1440, state switcher
  W2c (picker) / W2d (attached, empty):
  `frontend/design-lab/B3-D1/EvidenceDesk.stories.tsx`.
- Shared locked capture `B3-D1-locked-r1.png` (1920) and
  `B3-D1-locked-r1-1440.png` in [assets/](./assets/) (see DDR-004).
  No A3-D1 PNG asset (Product Owner, 2026-12-23).

## Revisions

- 2026-12-22: decided by Product Owner after Storybook evaluation.
- 2026-12-23: no A3-D1 locked PNG asset; evidence points to the final
  EvidenceDesk story W2c/W2d states and the shared B3-D1 capture.
- 2026-12-29: C1–C5 alignment (PO-approved) — `investment_stages` stored
  stage/track authoritative; EODHD gate closed PO-verified 2026-12-28
  (coverage/index codes = Spec 1 evidence, non-blocker); directory
  stale-labelled, EOD fail-closed; scoped pre-auth exception + claim
  migration; provider bronze vs user-evidence discard/audit (superseded
  same day by D1/C5 GridFS-bronze reconciliation). No layout,
  component, or story change.
- 2026-12-29: methodology §9.2 moderate abstraction cleanup — removed
  backend/storage tokens (`GridFS`, `visitor:<id> → sub:<sub>`,
  `owner_migrations`, `as_of`, `sessions`, `D1/C5`, gate-status notes)
  from normative decision/consequence bullets and linked ADR-SYS-001 /
  ADR-SYS-004. No layout, component, or story change.
