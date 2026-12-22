# Pitch: M-002 Admitted provider market, EOD and fundamentals (Cut)

| Field | Value |
|---|---|
| Milestone | [M-002 Vietnam-first symbol intake and sourced evidence with provenance](../../docs/system/PRODUCT_SPECIFICATION.md#m-002) |
| Priority | P0 (from M-002; cut on 2026-12-22) |
| Requirements covered | None active in this pitch — [SR-4.1.1](../../docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-1-1) consolidated into [M-002-A](M-002-A-vietnam-symbol-directory-and-attachment.md); [SR-4.1.2](../../docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-1-2) (P1 fundamentals) moved to Phase 2 Milestone [M-014](../../docs/system/PRODUCT_SPECIFICATION.md#m-014) |
| Status | Cut (Product Owner, 2026-12-22; file retained with cut reason per [Governance §2.3](../../docs/system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md#23-pitch-template-l15)) |
| Appetite | 0 weeks (cut; former 1-week budget absorbed into [M-002-A](M-002-A-vietnam-symbol-directory-and-attachment.md)'s 2-week appetite) |
| Cost | None (cut) |
| Slices | None active — former slice `C1` (`SR-4.1.1` on-demand EOD + latest daily close) moved to [M-002-A](M-002-A-vietnam-symbol-directory-and-attachment.md) as `A2` / `A3`; former slice `C2` (`SR-4.1.2` P1 secondary company fundamentals) deferred to Milestone [M-014](../../docs/system/PRODUCT_SPECIFICATION.md#m-014) |
| Last re-ranked | 2026-12-22 |
| References | Assessment decision: [vietnam-market-data-providers decision.md](../../.specify/assessments/vietnam-market-data-providers/decision.md) (`go` for Option B, 2026-12-22) · Architecture: [ADR-SYS-003](../../docs/architecture/DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md) (Proposed), [ADR-SYS-004](../../docs/architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) (Accepted) · Active M-002 pitches: [M-002-A](M-002-A-vietnam-symbol-directory-and-attachment.md), [M-002-B](M-002-B-user-evidence-and-provenance-desk.md) |

## Problem (original framing, 2026-12-21)
This pitch was originally drafted on 2026-12-21 as the third vertical bet of Milestone [M-002](../../docs/system/PRODUCT_SPECIFICATION.md#m-002) to deliver automatic Vietnam market/EOD retrieval ([SR-4.1.1](../../docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-1-1)) and secondary P1 fundamental financial enrichment ([SR-4.1.2](../../docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-1-2)) after a static symbol directory (`M-002-A`) and user-submitted evidence (`M-002-B`).

## Why this pitch was cut (2026-12-22)
During the Phase 0 Spec Kit Idea Assessment for Vietnam market-data providers ([`decision.md`](../../.specify/assessments/vietnam-market-data-providers/decision.md), approved by the Product Owner on 2026-12-22), the scope was evaluated and reshaped into **Option B**:
1. **Single-provider symbol + EOD consolidation into [M-002-A](M-002-A-vietnam-symbol-directory-and-attachment.md):** Rather than maintaining a separate static symbol seed in `M-002-A` and deferring EOD market prices to a third pitch, `M-002-A` now fetches and locally retains listed Vietnam exchange symbols from EODHD ([SR-4.2.1](../../docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-2-1)) and delivers on-demand up to 1-year EOD OHLCV + latest daily close context ([SR-4.1.1](../../docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-1-1)) within a combined 2-week appetite (\$0 EODHD Free plan, personal single-investor local MVP).
2. **Manual spreadsheet exports kept in [M-002-B](M-002-B-user-evidence-and-provenance-desk.md):** User-exported Vietstock Finance `.xlsx` spreadsheets enter through `M-002-B`'s one-shot `.xlsx` user-upload and source-approval ELT path ([SR-4.4.4](../../docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-4)) without duplicating upload flows.
3. **Secondary fundamentals (`SR-4.1.2`, P1) deferred out of M-002:** Company fundamentals and financial ratios were excluded from the initial personal MVP (`problem.md` / `concept.md` Non-Goals) and moved to Phase 2 Milestone [M-014 Enhanced company-level 360°](../../docs/system/PRODUCT_SPECIFICATION.md#m-014), leaving no remaining independent slices in `M-002-C`.

## Appetite
0 weeks (`Cut`). Former 1-week appetite reallocated to [M-002-A](M-002-A-vietnam-symbol-directory-and-attachment.md).

## Solution sketch (IA zones, no tech)
Superseded. See [M-002-A](M-002-A-vietnam-symbol-directory-and-attachment.md) (`A1`–`A3`) for EODHD symbol intake and Z3 EOD/chart market context, and [M-002-B](M-002-B-user-evidence-and-provenance-desk.md) (`B1`–`B3`) for user-submitted `.xlsx`/manual/link evidence in Z3.

## Rabbit holes
- **[ADR-SYS-003](../../docs/architecture/DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md) (Proposed).** Carried to [M-002-A](M-002-A-vietnam-symbol-directory-and-attachment.md) and [M-002-B](M-002-B-user-evidence-and-provenance-desk.md).
- Do not open Spec Kit slices against `M-002-C`; future P1 fundamental provider work under Milestone `M-014` should shape a new `M-014-*` pitch when commercial or multi-year fundamental sources are evaluated.

## No-gos
- All implementation under `M-002-C` (pitch is `Cut`).

## Done means
- Closed as `Cut` (2026-12-22); file retained for auditability per [Requirements Method and Governance §2.3](../../docs/system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md#23-pitch-template-l15).

## Open questions
- None (pitch cut 2026-12-22).
