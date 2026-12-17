---
id: DDR-001
rows: [S1-D1]
status: decided
date: 2026-12-15
decided_by: Product Owner
sources:
  product: ["§5.3 M-001", "§2.5 Dual-Track Workspace Paradigm"]
  requirements: [SR-1.3.1]
  journeys: ["J-TFI-1.1", "J-TFI-1.4"]
  frames: [W1, W2b, W6]
  ia: ["§2.1 Zone map", "§2.2 Z1 · Left sidebar", "§2.6 Layout lock (normative)"]
  design_lock: ["§1 Shell geometry (W1)", "§1.1 Viewport and zone width budget (Proposed)", "§8 Translation-ready copy"]
  pitch_slice: S1
figma: "structural snapshot imported by Product Owner 2026-12-15; not lock evidence (see lock)"
lock: { row: S1-D1, rev: 1, sha256: "faa206d942c3", tokens_sha256: "not applicable (token promotion deferred to D9, G-13)", spec: "frontend/design-lab/figma/s1d1-optionD.final.hifi.json" }
supersedes:
---

# DDR-001 · S1-D1 zone layout: Option D, Insight Studio workbench (pilot L1)

Full form (DWF-026): new layout choice.

## Context

S1-D1 (M-001 pitch, Tier `D`, proposed (pre-spec)) asks that the Adaptive Workspace shows the four zones Z1–Z4 as locked in the IA map, with Z1 showing both tracks and the Lifecycle cue as an empty frame of stages (pilot decision 2026-12-14). Zones never stack, and both tracks stay visible at 768 px.

L1 started Figma-first on 2026-12-14 (options A, B and C). The Product Owner then asked for a 1920 focus, higher density and a mixed Option D (A's structure + C's focus), built in Storybook. Option D grew through review rounds r1–r6 on 2026-12-14 and 2026-12-15, including Product Owner requests on 2026-12-15: data ingest in the studio, Z1 navigation between core investment stages, no Trần/Sàn/TC lines on the chart, zone icons instead of Z1–Z4 labels when collapsed, a dark ambient blue-green background, denser type and spacing, a 1440×768 story, click-to-expand on collapsed zones, modern controls and hover highlights.

Constraints: DESIGN_LOCK §1/§1.1 geometry, DESIGN_SYSTEM tokens and provenance (§3.6), the language rule (DWF-029 as refined by DWF-038), and DWF-036 (decided values stay in this DDR until D9).

## Options

All options are Storybook stories in `frontend/design-lab/S1-D1/` unless noted. Screenshots go to [assets/](./assets/) with DWF-027 names. Options A–C are archived after this decision (see Consequences).

| Option | Summary | Evidence |
|---|---|---|
| A | Four-zone shell, Z3 with a candle chart placeholder and insight below | `S1-D1-A-r1-1920.png`; Figma frame 151:1229 |
| B | Tabs in Z3 between insight and evidence; chart type toggle | `S1-D1-B-r1-1920.png`; Figma frame 153:1340 |
| C | Studio card layout with the chart collapsed behind a disclosure | `S1-D1-C-r1-1920.png`; Figma frame 154:1445 |
| A–C together | Compare stack | `S1-D1-Compare-r1-1920.png` |
| **D** | Insight Studio workbench: Z2 top bar, Z1 tracks + Lifecycle, Z3 docked chart over Insight, Z4 AI companion, resizable and collapsible zones | `S1-D1-D-r6-1920.png`, `S1-D1-D-r6-1440.png`; earlier rounds r2–r5 kept in the box archive (not in repo) |

Options A–C use Vietnamese chrome because they were built on 2026-12-14, before the English-chrome rule (DWF-029) was approved. This does not affect the layout comparison.

## Decision

**Option D** is the S1-D1 zone layout, as it stands after round r6 and the final cleanup (Product Owner, 2026-12-15 12:08: "now i happy with option D so far on my local"). Status: decided, Product Owner, 2026-12-15.

Stories: `ZoneLayout/S1-D1/Final1920` (1920×1080) and `ZoneLayout/S1-D1/Final1440x768` (1440×768), both with the Cool accent, plus `ZoneLayout/S1-D1/Final1920Bone` for the reserved Bone accent.

### Decided values (D5): what D9 promotes

Values are read from the final Option D source (`frontend/design-lab/S1-D1/optionD/`, `useResizable.ts`, `optionD.css`) after the final cleanup on 2026-12-15. "Lab" means a design-lab custom property that is not a token yet.

**1. Layout and dimensions**

| Item | Decided value |
|---|---|
| Viewports | 1920×1080 (primary) and 1440×768. 768 px wide layout deferred (G-08) |
| Shell | Z2 one top bar, 44 px high. Below it Z1 left, Z3 centre, Z4 right; vertical splitters between Z1/Z3 and Z3/Z4 |
| Z3 | Docked chart on top, Insight below, horizontal splitter between them |
| Splitters | 8 px (`SPLIT`); pointer and keyboard (step 16 px, large step 64 px) |
| Outer spacing | Zones sit flush to the viewport edges; 1 px hairline borders, 6 px zone radius |
| Z1 width | Default 260 px; min 200 px; max 360 px |
| Z4 width | Default 400 px; min 320 px; max 560 px |
| Z3 width | Min 480 px; expanded Z4 then Z1 shrink toward their minimums to keep it |
| Collapsed rail / strip | Z1, Z4 and Insight 28 px (`RAIL`); collapsed chart strip 36 px |
| Chart height | Default 45 % of the Z3 inner height (≈ 463 px at 1920×1080, ≈ 322 px at 1440×768); min 160 px; max 70 % |
| Resulting widths | 1920: Z1 260 · Z3 1244 · Z4 400. 1440: Z1 260 · Z3 764 · Z4 400 |

**2. Collapse behaviour**

| Item | Decided value |
|---|---|
| Collapsible | Z1, Z4 and Insight 28 px (`RAIL`); collapsed chart strip 36 px |
| Click to expand | A collapsed zone is one button (`role="button"`, `aria-expanded="false"`): clicking anywhere on it expands it; Enter or Space does the same (Product Owner, 2026-12-15) |
| Controls | Show/hide controls for Z1 and Z4 live on the zones (hide icon in the zone header); Ctrl+B toggles Z1. No Z4 toggle in the Z2 corner (G-07) |
| Collapsed icons | Rail icons sit at the top; the collapsed chart strip shows the label "Chart · VCB" |
| Guard | The last open centre panel cannot be collapsed (`aria-disabled`, tooltip "At least one main panel stays open") |
| Focus | Focus moves to the collapsed rail after hiding and back to the hide button after restoring |
| Maximize | Insight can maximize over the workspace; Escape restores |

**3. Type scale** (Be Vietnam Pro; numbers in IBM Plex Mono)

| Role | Size / line height / weight |
|---|---|
| Body, buttons, inputs, bubbles, card body | 12 / 16 px, 400 |
| Labels (`.od-section`, KPI labels, uppercase, letter-spacing 0.06em) | 11 / 16 px, 400 |
| Zone titles, brand, card titles, header price, symbol, track titles, KPI values, insight lead | 13 / 20 px, 600 (lead 400) |
| Density | 8 px panel padding, 6 px gaps, rows about 28 px high |

**4. Spacing and radius**

| Item | Decided value |
|---|---|
| Padding | Zones and panels 8 px; cards 6 px × 8 px; KPI tiles 6 px |
| Gaps | 6 px between cards, KPI tiles, bubbles and Z1 groups; 4 px inside lanes and steps; 8 px in Z2 |
| Radius | Zones and cards 6 px; buttons, icon buttons, pills, chips, tags and search 999 px (pill); inputs and selects 6 px; logo tile and step mark 4 px |
| Borders | 1 px hairline: `--od-hairline` = `surface.text` 9 % on transparent; strong hairline `surface.text` 18 % |
| Scrollbars | 6 px, thumb shown on hover or focus-within |

**5. Colours and tokens**

| Item | Decided value |
|---|---|
| Base | Dark: `surface.bg #0D1014`, `surface.card #15191E`, `surface.text #E6E8EB`, `surface.text2 #9AA3AE`, `surface.line #2A313B` |
| Ambient glow | Three radial blooms on `surface.bg`: top-left (0 %, 0 %) `market.floor #22B8D9` at 35 %; right (100 %, 30 %) `state.success #6ACAA1` at 30 %; bottom (45 %, 110 %) `market.floor` at 26 %. Bloom size about 1000–1100 px (G-10: glow borrows `market.*` / `state.*`) |
| Panels | Translucent over the glow: zones `surface.card` 52 %, cards, KPI tiles, bubbles `surface.card` 50 %, Z2 `surface.card` 45 % |
| Accent (default) | **Cool** `--accent-cool #4E627A` (lab; G-13), Product Owner 2026-12-15 (12:24). Active segmented pills and the Send button are solid `#4E627A` with `surface.text` text (about 5.1:1). The dp logo tile is `#4E627A` with light letters |
| Accent (reserved) | **Bone** `accent #D8CDBB`, reserved alternate (`accent: bone` arg, `Final1920Bone` story) |
| Market colours | `market.up #2EBD6B`, `market.down #F0524A` for price, deltas and candles; up candles hollow, down candles filled |
| Flow chart | Three neutral steps: `surface.text`, `surface.text2`, `surface.text2` 45 % mixed with `surface.card` (G-10) |

**6. Hover and focus**

| Item | Decided value |
|---|---|
| Hover | 140 ms ease. Buttons: border `--od-hover-border` (accent 40 % mixed with hairline). Ghost and icon buttons: background `surface.text` 12 %. Cards: background `surface.text` 9 % over the card, same border tint. Lanes, steps, table rows, menu items: background `surface.text` 11 %; lanes and steps add a 1 px inset ring in the border tint. Collapsed zones: background `surface.text` 10 % over the panel, border accent 60 % |
| Focus | `:focus-visible` outline 2 px solid accent, offset 2 px; splitters and collapsed zones use offset −2 px |
| Motion | `prefers-reduced-motion: reduce` disables transitions |

**7. Provenance and sample tags**

| Item | Decided value |
|---|---|
| AI edge | 1 px dashed `surface.text2` on AI cards and AI bubbles (DESIGN_SYSTEM §3.6). Investor edge stays 1 px solid hairline |
| Badges | "AI" (sparkle icon) and "Verified" (check icon), pill outline |
| Sample tag | One "Sample" tag per zone header: chart, Insight, Z4 |

**8. Fonts**

Be Vietnam Pro 400, 500 and 600 (latin and vietnamese, OFL-1.1, Fontsource) in `frontend/public/fonts/`, with `@font-face` rules in `generated/fonts.css` (DWF-034; Product Owner approved 2026-12-15, 12:26). IBM Plex Mono 400 for numbers.

**9. Language rule**

English chrome, including the short tags "Sample", "AI" and "Verified" and the labels "Today" and "Candle HH:mm" (DWF-038; Product Owner kept "Verified" and chose English for "Today" and the candle label, 2026-12-15). Market data and content (insight text, card titles and bodies, chat) stay Vietnamese. Numbers use the board format shown in Option D (dot decimal, comma grouping).

**10. Z1 content**

Both tracks visible, active track marked by a filled dot and a border (not colour alone). Lifecycle steps Insights, Thesis, Decision, Portfolio are clickable, with Previous/Next and Alt+Arrow navigation; the track follows the stage. Exploration only (see Consequences).

**11. Deferred items and gap-backlog IDs**

| Item | Deferred to | Gap |
|---|---|---|
| 768 px wide layout (Z1 rail, Z4 overlay drawer at 768–1023 px) | D7 | G-08 |
| Zone states (empty, loading, ready, stale, error, interrupted, streaming) and a state switcher | D7 | G-09 |
| Lucide icons instead of custom inline SVGs | D7 | G-11 |
| Glow and decorative colour tokens | D7 review, D9 | G-10 |
| Cool accent as a token | D9 | G-13 |
| Z1 stage navigation and gate dialogs (real gate is M-006) | M-006 | G-05 |
| Zone controls on the zones vs DESIGN_LOCK §1.1 | D9 | G-07 |
| Lifecycle "current stage marked" | D9 | G-03 |
| Chart: no Trần/TC/Sàn lines; time-range pills visual-only | L2 / D9 | G-06, see DDR-002 |

### Lock and studio status (D3)

- Hi-fi spec: `frontend/design-lab/figma/s1d1-optionD.final.hifi.json` (screens 1920×1080 and 1440×768; JCS SHA-256 `faa206d942c3…`).
- Lock record: `frontend/design-lab/figma/locked/S1-D1.r1.lock.json`.
- Locked evidence is the Storybook capture; the Figma frame from the hi-fi plugin is a structural snapshot only, because the plugin can't yet render the glow, translucency, 12px type or the charts (Product Owner, 2026-12-15), per DWF-039 (Accepted, PO 2026-12-15 14:11).

## Rationale

- Option D combines the shell structure of A with the focus of C, at the density the Product Owner asked for.
- The Product Owner evaluated rounds r1–r6 in Storybook and chose D on 2026-12-15.
- A, B and C were superseded by D and are archived, not deleted: screenshots in `assets/`, source in the box archive (not in repo).
- Studio: the later Storybook rounds were judged in code ("studio skipped: code first"). D3 ran on the final Option D through the hi-fi plugin spec (2026-12-15); the PO judged the import a structural snapshot, so the lock evidence is the Storybook captures.

## Consequences

- **Z1 stage navigation and gate dialogs (Product Owner, 2026-12-15).** Option D lets the investor move between Insights, Thesis, Decision and Portfolio from Z1, with a Decision gate dialog when moving to Track B and a "Return to Research Sandbox?" dialog when moving back. This goes beyond S1-D1's "empty frame of stages" and the IA map's "status cues, not clickable chips". It is kept as exploration requested by the Product Owner. The real Decision gate belongs to M-006 (ADR-SYS-002); the S1 slice must not present the dialog as a working gate. The S1-D1 pitch row carries a note.
- **Zone controls (Product Owner, 2026-12-15).** Show/hide controls for Z1 and Z4 live on the zones, and a collapsed zone expands by clicking anywhere on it. DESIGN_LOCK §1.1 places the collapsed-Z4 toggle in the Z2 utilities corner; this departure is recorded here and reviewed at D9.
- **768 px wide layout.** Deferred to promotion (D7) by the Product Owner on 2026-12-15. DESIGN_LOCK §1.1 asks for a Z1 rail and a Z4 overlay drawer at 768–1023 px; Option D has no narrow layout yet. S1-D1 names 768 px, so D7 must add it and capture `S1-D1-promoted-768.png`.
- **Zone states.** Deferred to D7 by the Product Owner on 2026-12-15. Option D has no state switcher; the promoted story shows the zone states.
- **Fonts.** Be Vietnam Pro 500 and 600 (latin and vietnamese subsets, OFL-1.1, same Fontsource files as the existing 400) are added to `frontend/public/fonts/`, with matching `@font-face` rules in `fonts.css` (DWF-034; Product Owner approved 2026-12-15, 12:26).
- **Icons.** Option D uses custom inline SVGs. Switch to Lucide (DESIGN_SYSTEM §7) at D7.
- **Provenance edge.** AI-produced cards and bubbles now use a 1 px dashed `surface.text2` edge, aligned with DESIGN_SYSTEM §3.6. The investor edge stays solid.
- **Chart tokens.** The ambient glow and the flow chart use `state.*` and `market.*` colours for decoration and series. Review token use at D7; a decorative or categorical token may be needed (gap backlog).
- **Lifecycle "current stage marked".** The IA map defers this cue for the pilot; Option D marks the current step. Review at D9.
- **Plugin fidelity.** The hi-fi P0 spike cannot draw the ambient glow, translucent panels, dashed edges, 12 px text or the mini-plots in the evidence cards; see the D3 notes. These values are decided here from the Storybook source, not from the Figma frame.
- **D6 trace.** When the S1 slice `spec.md` is created, it lists S1-D1 in `rows:`, adds `ddr: [DDR-001]`, and copies the decided row into its UX acceptance criteria.
- **D9 promotion.** DESIGN_LOCK §1/§1.1, DESIGN_SYSTEM and tokens are updated from this DDR only after the slice is verified (DWF-036).

## Revisions

- 2026-12-15: created with Option D as the decision (Product Owner, 12:08).
- 2026-12-15: updated for the Product Owner's 12:24 decisions (Cool accent default, Bone reserved; "Verified" kept) and the approved 500/600 fonts, and for the final cleanup (dashed AI edge).
- 2026-12-15: D5 pass. Added the full list of decided values for D9 (layout, collapse, type, spacing, radius, colours and glow, hover and focus, AI edge, fonts, language, deferred items with gap IDs) and the D3 pointers to the hi-fi spec and lock record.
- 2026-12-15 13:57 (UTC+7): r1 locked; evidence is Storybook captures S1-D1-locked-r1.png and S1-D1-locked-r1-1440.png per Product Owner.
