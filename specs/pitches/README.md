# Pitches — ranking

This is the ordered list of pitches chosen at the betting table (rules: [Requirements Method and Governance §2.3](../../docs/system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md#23-pitch-template-l15)). It is an ordering decided by the Product Owner, not a weighted score. Each Milestone in the [product roadmap](../../docs/system/PRODUCT_SPECIFICATION.md#product-roadmap) links to its pitches; this file holds the betting order across them. The SRS does not link to pitches. Rows are ordered by Rank only (1 = next to bet on), not grouped by Milestone.

> **Review note.** Row 1 is the shaped M-000 Frontend foundation pitch, ready for implementation (Product Owner, 2026-11-17). Row 2 is M-001, in delivery: spec 1 (S1 + S3) is Verified and spec 2 (S2) is not started (2026-12-17). Rows 3–4 are the two active **draft (shaped-draft)** M-002 pitches (`M-002-A` and `M-002-B`), reconciled on 2026-12-22 from the `vietnam-market-data-providers` and `vietnam-symbol-list` assessment decisions (`go`, Option B) to run pre-auth ahead of Row 5 (`M-000-A` Identity and session); former `M-002-C` is retained at Row 10 as **cut** (`C1` `SR-4.1.1` consolidated into `M-002-A`; `C2` `SR-4.1.2` P1 moved to `M-014`). Rows marked **EXAMPLE — no pitch file yet** remain placeholders for review, not decisions. Every RICE value in this table is an example estimate.

## Fields

| Field | Meaning |
|---|---|
| Rank | Position in the betting order (1 = next to bet on) |
| Pitch | Link to `specs/pitches/M-nnn-<slug>.md` |
| Milestone + priority | The Milestone the pitch serves (linked to the Product roadmap) and its P0–P3 |
| Status | draft (shaped-draft) / shaped / bet / in delivery / delivered / cut |
| Appetite | Weeks the bet is worth |
| Why now | One line |
| Readiness | Ready / Partly ready / Not ready, plus what blocks the rest: ADR status, identity slice, or open item (OI-n) |
| RICE *(optional)* | Reach × Impact × Confidence ÷ Effort |
| Last re-ranked | Date of the last betting table that touched the row |

**Ranking rule.** At each betting table, order by value to the Phase 1 lifecycle path first, then pull forward rows that are architecture-ready and unblocked; a blocked row cannot be ranked above the item that unblocks it. Re-rank only at a betting table and update "Last re-ranked".

## Ranking

| Rank | Pitch | Milestone + priority | Status | Appetite | Why now | Readiness | RICE *(optional)* | Last re-ranked |
|---|---|---|---|---|---|---|---|---|
| 1 | [M-000 Frontend foundation](M-000-B-frontend-foundation.md) | [M-000](../../docs/system/PRODUCT_SPECIFICATION.md#m-000) Platform foundation — P0 | shaped | 1 wk (agentic, Product Owner 2026-11-17) | Modern FE shell + tokens + SSE client so Canvas can land | Ready for implementation (Product Owner, 2026-11-17; Node 26 pinned): fresh, clean Frontend rebuild in six thin slices B0–B5 under the 2026-11-17 cut line (chart interfaces, price mocks, light theme, contrast script, token Storybook pages, F6 tests and visual snapshots move to M-001); ADR-FRONTEND-001–005, 007 and 008 Accepted; Backend stream headers / heartbeat / HTTP/2 deferred to a later Backend pitch (client proven on an MSW fixture, 60 s configurable idle timeout); OI-3 closes when the Vitest baseline lands | *example TBD* | 2026-12-21 |
| 2 | [M-001 Adaptive Visual Canvas](M-001-adaptive-visual-canvas.md) | [M-001](../../docs/system/PRODUCT_SPECIFICATION.md#m-001) — P0 | in delivery | 3 wk | Every Core feature needs a shell with both tracks visible | Spec 1 (S1 + S3) verified in spec 006 (gate 2026-12-17). S2 not started. SR-1.3.4 stays on M-006. Context beyond one session waits on M-000 Pitch A (ADR-SYS-001) | *example:* 10 × 3 × 0.8 ÷ 3 = 8.0 | 2026-12-21 |
| 3 | [M-002 Vietnam symbol intake, indices, persisted attachment, and on-demand EOD context](M-002-A-vietnam-symbol-directory-and-attachment.md) | [M-002](../../docs/system/PRODUCT_SPECIFICATION.md#m-002) Vietnam-first Data Hub — P0 | draft (shaped-draft) | 2–3 wk *(provisional, re-sized 2026-12-22)* | Consolidates EODHD `VN` ~586-ticker symbol directory + indices (`SR-4.2.1`), persisted work-item attachment, and on-demand 1Y EOD + daily-close context (`SR-4.1.1`) in one bet | Ready (with pre-spec live EODHD Free-key check + target work-item/`ADR-FRONTEND-003` check): `vietnam-market-data-providers` & `vietnam-symbol-list` `go` (Option B, 2026-12-22); SR-4.2.1 and SR-4.1.1 aligned in SRS 0.3.9; \$0 EODHD Free personal local MVP (~586 active tickers accepted if `HOSE` + targets resolve; 1 call/list refresh, 20 calls/day cap; indices `asset_type='index'` in scope; persisted reference on existing Backend work item, candidate `sessions.focused_symbols`/`linked_symbol_ids`; absent Vietnam price bands marked unavailable; fail-closed without silent `yfinance`); A3 UX row A3-D1 enters D1–D6 (`DDR-003`) | *example TBD* | 2026-12-22 |
| 4 | [M-002 User-submitted evidence and Z3 provenance desk](M-002-B-user-evidence-and-provenance-desk.md) | [M-002](../../docs/system/PRODUCT_SPECIFICATION.md#m-002) Vietnam-first Data Hub — P0 | draft (shaped-draft) | 2 wk (agentic, Product Owner 2026-12-22) | Delivers J-TFI-1.1 one-shot user evidence (manual, `.json`/`.csv`/`.xlsx` incl. Vietstock exports, `https://` link+metadata), source approval, and `vi-VN` provenance desk | Ready after M-002-A: ADR-SYS-004 Accepted and OI-6 resolved; SR-4.4.1–4.4.4, SR-9.1.3, SNR-3.2.2, SNR-3.3.1, and SNR-4.1.1 baselined; silent `HttpOnly` pre-auth cookie partitions visitors before M-000-A; B3 UX row B3-D1 enters D1–D6 (`DDR-004`) | *example TBD* | 2026-12-22 |
| 5 | [M-000 Identity and session](M-000-A-identity-and-session.md) | [M-000](../../docs/system/PRODUCT_SPECIFICATION.md#m-000) Platform foundation — P0 | draft (shaped-draft) | 2 wk *(proposed, to confirm by Product Owner)* | Sequenced after M-002; unblocks authenticated Core (M-003) and Canvas cross-reload context | Partly ready: ADR-SYS-001 token storage Accepted (2026-11-13), role mapping still Proposed; SR-10.1.x drafted; OI-4 waits; explicitly sequenced after M-002 (Product Owner, 2026-12-19/22; note EODHD Free personal-use restriction before multi-user external display) | *example TBD* | 2026-12-22 |
| 6 | **EXAMPLE — no pitch file yet** | [M-003](../../docs/system/PRODUCT_SPECIFICATION.md#m-003) Insights foundation — P0 | *example:* shaped | *example:* 2 wk | Mature basic M-002 evidence into curated, authenticated Insights | Partly ready: ADR-SYS-003 proposed; blocked by M-002 basic evidence and the identity slice (ADR-SYS-001 / M-000 Pitch A, OI-4) | *example:* 10 × 3 × 0.5 ÷ 2 = 7.5 | — |
| 7 | **EXAMPLE — no pitch file yet** | [M-006](../../docs/system/PRODUCT_SPECIFICATION.md#m-006) Decision gate — P0 | *example:* shaped | *example:* 2 wk | Gate closes the Phase 1 commit path; covers SR-1.3.4 (chart yields at the gate) | Not ready: blocked by ADR-SYS-002 (proposed) and the identity slice | *example:* 10 × 3 × 0.3 ÷ 2 = 4.5 | — |
| 8 | **EXAMPLE — no pitch file yet** | [M-007](../../docs/system/PRODUCT_SPECIFICATION.md#m-007) Position after Pass — P0 | *example:* shaped | *example:* 2 wk | Position is the outcome of Pass; Case remains optional | Not ready: blocked by the gate (M-006) and ADR-SYS-002 | *example:* 10 × 3 × 0.3 ÷ 2 = 4.5 | — |
| 9 | **EXAMPLE — no pitch file yet** | [M-009](../../docs/system/PRODUCT_SPECIFICATION.md#m-009) Saved layout presets — P1 | *example:* shaped | *example:* 1 wk | Speed across work once the Canvas exists | Partly ready: blocked until Adaptive Visual Canvas is delivered; per-user state needs M-000 Pitch A (ADR-SYS-001) | *example:* 6 × 1 × 0.5 ÷ 1 = 3.0 | — |
| 10 | [M-002 Admitted provider market, EOD and fundamentals](M-002-C-admitted-provider-market-and-fundamentals.md) | [M-002](../../docs/system/PRODUCT_SPECIFICATION.md#m-002) Vietnam-first Data Hub — P0 | cut | 0 wk (cut 2026-12-22) | Cut after `vietnam-market-data-providers` assessment consolidated EOD into M-002-A and deferred fundamentals | Cut (2026-12-22): `C1` (`SR-4.1.1`) folded into `M-002-A`; `C2` (`SR-4.1.2`, P1 fundamentals) moved to Phase 2 Milestone `M-014` | — | 2026-12-22 |

*RICE is optional and advisory: with only a few pitches it gives false precision; the betting order above is what counts.* Example RICE scales: Reach 1–10, Impact 0.5–3, Confidence 0–1, Effort in weeks.

## Traceability IDs

Convention adopted by the Product Owner, 2026-11-18 (hybrid approach). The docs are the source of truth, and each child names its parent. A script generates the reverse links (pitch to slices, specs, rows, tasks and tests) into the generated section of [`specs/spec-traceability.yaml`](../spec-traceability.yaml). Nobody writes that section by hand, and CI fails on orphans. GitHub issues may mirror these IDs later, but they never own them.

| Level | Format | Example | Defined in | Names its parent by |
|---|---|---|---|---|
| Pitch | `M-nnn-X` (Milestone + pitch letter) | `M-000-B` | Pitch file name and title | Its Milestone link in the Ranking table |
| Slice | `Bn`, unique within its pitch | `B2` | Pitch "Solution sketch" | The pitch file it sits in |
| Acceptance row | Slice + kind + number. Kinds: `D` design and UX, `F` format, `P` format edge case, `T` tokens and type, `S` Storybook, MSW and CI | `B3-D4`, `B4-P2` | Pitch acceptance tables | Its slice prefix |
| Spec | Spec Kit folder number | `004` | `specs/nnn-<slug>/` | Front matter `pitch:` and `slices:` (a list, so one spec may cover several slices and one slice may span specs) |
| Requirement, success criterion, user story | `FR-nnn`, `SC-nnn`, `USn`, scoped to the spec | `004/FR-001` | `spec.md` | Front matter `rows:` plus row IDs written inline |
| Task | `Tnnn`, scoped to the spec | `004/T005` | `tasks.md` | The slice or row ID written in the task line |
| Test | The row ID appears in the file or test name | `it('B4-F1 ...')` | Test code | That row ID |

**Rules**

1. IDs are stable. An ID already used in a task or test is never renamed or reused; a cut row keeps its ID and is marked cut or moved.
2. Write canonical IDs outside their home table. Pitch B lists `P1`-`P4` without a prefix inside the B4 table; everywhere else write `B4-P1`-`B4-P4`.
3. Pitch steps are not rows. Pitch B's migration steps `T0`-`T8` are written as "step T3" in new text. Existing `Bn-Tn` uses of a step in `tasks.md` and test names (for example `B1-T0`) stay as they are, and the script resolves them through an alias list. In `rows:` and in new text, `Bn-Tn` means a tokens-and-type acceptance row only.
4. Orphan check, in both directions:
   - **Fail:** a must-have (M) row in the current Milestone with no spec, task or test, or a spec, task or test that names an ID that does not exist.
   - **Warn:** a row of a lower tier that has no link yet.
   - **Deferred, not checked:** rows marked "Moved to M-nnn" (in Pitch B: `B4-T5`, `B4-T6`, `B5-S4`). They are checked under the Milestone they moved to. "Deferred" means only "Moved to M-nnn"; a design row that is put off until a later step (for example promotion, D7) is not deferred in this sense.
5. Design rows (`Sn-Dk`, Tier `D`) may be marked **proposed (pre-spec)** in a pitch during pre-spec UX-UI exploration ([UX-UI Design Workflow](../../docs/domains/frontend/UX_UI_DESIGN_WORKFLOW.md)). Their Given/When/Then text is a draft, not acceptance, until the slice `spec.md` copies the decided row into its UX acceptance criteria and lists the row in `rows:` ([Governance §2.3](../../docs/system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md#23-pitch-template-l15)). A slice spec may also cite the design decision record in front matter as `ddr: [DDR-nnn]`; `ddr:` is informational, and the doc-sync gate does not read it. The gate checks `rows:`.
6. Pitch progress during delivery is updated from the sync gate and from the corrected spec after verify. Do not copy an in-progress reading back into the pitch during specify or implement. Betting-table Status in the ranking table stays a separate vocabulary from the gate's slice status.
