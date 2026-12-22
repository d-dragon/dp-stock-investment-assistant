# Decision: On-Demand Vietnam EOD Context & Symbol Intake via EODHD

- **Slug**: vietnam-market-data-providers
- **Decided**: 2026-12-22
- **Verdict**: go
- **Artifacts reviewed**: research.md (2026-12-22) | problem.md (2026-12-22) | concept.md (2026-12-22) | `intake.md` not present

## Scorecard

| Criterion | Rating | Justification |
|-----------|--------|---------------|
| Problem validity | adequate | The baseline workspace (`spec 006`) serves only 13 dev-only mock fixtures with no production EOD path and an unattributed legacy `yfinance` fallback; daily lookup volume and user-impact severity remain unmeasured. |
| Evidence strength | adequate | `research.md` (overall confidence: `medium`) cites official `eodhd.com` docs/limits/terms, `vietstock.vn`/`finance.vietstock.vn` terms, open-source GitHub precedents, and repository implementation files; live EODHD Free-key testing against target `HOSE`/`HNX`/`UPCoM` tickers is still pending. |
| Value vs. inaction | adequate | Replaces manual external-portal lookups for a solo investor researching Vietnam symbols inside Insights at \$0 recurring cost and prevents unattributed fallback leakage; empirical drop-off remains unmeasured. |
| Feasibility / appetite | adequate | Option B fits a provisional `medium` (weeks) budget for personal single-investor use (up to 1Y EOD, next-trading-day freshness, optional bands, 20 calls/day with local retention), provided `M-002-A`'s current 1-week static-seed appetite is re-sized during pitch reconciliation. |
| Strategic fit | adequate | Aligns with `ADR-SYS-004`, `SR-4.1.1`/`SR-4.2.1`, personal local MVP scope, and `M-002-B` separation (no duplicate `.xlsx` upload flow); requires reconciling the existing `M-002-A`/`M-002-C` pitch split and roadmap links. |
| Risk posture | adequate | Personal/non-commercial license boundaries, absent-band handling, and non-fallback rules are explicitly bounded (multi-user SaaS display deferred). Remaining risks—untested `UPCoM`/board distinction under EODHD `VN`/`XSTC` and the 20 calls/day quota—are documented and carried forward as pre-implementation checks. |

## Verdict & Rationale

**Verdict: `go`** (conditional handoff, Product Owner approved 2026-12-22). All six scorecard criteria reach `adequate`: official EODHD personal-use terms permit local storage, caching, and self-display at \$0 recurring cost (20 calls/day, 1 year EOD depth), manual Vietstock `.xlsx` stays cleanly inside `M-002-B` without duplicating file-upload flows, and absent Vietnam price bands (`tham chiếu`, `trần`, `sàn`) are explicitly bounded as optional/unavailable rather than fabricated. Evidence gaps that are **not** yet closed—specifically live EODHD Free-key empirical checks across `HOSE`/`HNX`/`UPCoM`, unmeasured daily lookup baselines, and reconciling the current `M-002-A`/`M-002-C` pitch documents and `PriceSeries` contract—are carried forward below as mandatory Phase 0 reconciliation and specification items. Per repository SDD governance, this `go` verdict does not auto-modify pitches, SRS, or code, and does not bypass pitch/roadmap reconciliation before invoking `/speckit-specify`.

## If needs-clarification

- **Not applicable** — verdict is `go`. Unresolved empirical and pitch-reconciliation checks are tracked under *Carried-forward open questions* below.

## If go — Handoff to `/speckit-specify`

- **Problem**: A solo investor researching a single Vietnam-listed symbol (`HOSE`, `HNX`, or `UPCoM`) inside a personal, local Insights workspace cannot inspect dependable, attributable EOD price history (up to 1 year) and latest daily close context without leaving the workspace or encountering mock/unattributed data under a \$0 personal-use constraint.
- **Chosen approach**: **Option B (`concept.md`)** — Consolidate on-demand EODHD (`C1` EOD history + latest daily close) and EODHD-fetched listed Vietnam exchange symbols (retained locally for search/selection) into **`M-002-A`**. Display source, retrieval time, and trading/observation date on all EOD context, and mark absent exchange-published price bands (`tham chiếu`, `trần`, `sàn`) explicitly unavailable. Keep manual Vietstock Finance `.xlsx` exports strictly inside **`M-002-B`**'s user-submitted evidence workflow. Park/cut **`M-002-C`** while `C2` fundamentals remain deferred.
- **In scope / out of scope**:
  - *In scope*: Personal single-investor local MVP; EODHD-fetched & locally retained Vietnam exchange symbol list for search/attachment; on-demand retrieval of up to 1 year of EOD OHLCV + latest daily close (next-trading-day freshness); provenance display (source, retrieval timestamp, trading/observation date); explicit unavailable cues for missing price bands; \$0 recurring cost; zero silent unattributed `yfinance` fallback.
  - *Out of scope*: Company fundamentals (`C2`); manual Vietstock `.xlsx` upload inside `M-002-A` (`M-002-B` owns it); intraday/live quotes or streaming; unattended background/bulk refresh schedules; multi-user/public SaaS display or commercial redistribution (blocked on EODHD personal/Free terms); multi-year (>1 year) EOD depth; mandatory exchange-published price bands when absent from EODHD.
- **Success metrics**: Next-trading-day EOD freshness for completed sessions; up to 1 year EOD history for supported symbols; 100% provenance completeness (source, retrieval time, trading/observation date) with explicit unavailable cues for absent bands; 0% unattributed fallback leakage; \$0 recurring cost within personal non-commercial terms; single-investor uncached lookups stay within 20 calls/day free headroom; investor no longer leaves the workspace solely for basic EOD history/daily close.
- **Carried-forward open questions (reconcile before or during specification)**:
  - Empirical live-key check: on a real EODHD Free API key, what percentage of target `HOSE`, `HNX`, and `UPCoM` tickers resolve with valid 1-year EOD bars, and how are exchange boards (`HOSE`/`HNX`/`UPCoM`) distinguished (or labeled) given EODHD's single `VN` (`XSTC`) exchange grouping? (If coverage fails target-board needs, revisit Option C before committing build scope.)
  - Quantitative thresholds: what minimum acceptable percentages apply for symbol coverage, field completeness, and retrieval reliability in the personal MVP?
  - Baseline demand & quota headroom: confirm expected daily uncached lookup volume (ensuring symbol-list retention + lookups fit within 20 calls/day) and cost-of-inaction baseline.
  - Daily-change / band UX rule: where exchange-published `tham chiếu`, `trần`, and `sàn` bands are absent and marked unavailable, should a separately labeled previous close be shown for daily-change context, or stay unavailable? Also reconcile `PriceSeries`'s currently non-null `reference: number` contract (`SR-1.3.5` / `DDR-002`).
  - Operations role: confirm whether a separate ongoing operations role exists beyond the solo Product Owner/maintainer.
  - **Repository Phase 0 reconciliation (required before `/speckit-specify`)**: update [M-002-A pitch](../../../specs/pitches/M-002-A-vietnam-symbol-directory-and-attachment.md) (scope: static seed → EODHD VN symbols + `C1` EOD, add `SR-4.1.1`, re-size 1-week appetite), park/cut [M-002-C pitch](../../../specs/pitches/M-002-C-admitted-provider-market-and-fundamentals.md) (`C2` / `SR-4.1.2` deferred), update [PRODUCT_SPECIFICATION.md](../../../docs/system/PRODUCT_SPECIFICATION.md) §5.3 and [specs/pitches/README.md](../../../specs/pitches/README.md), and run `python scripts/sync_spec_status.py --gate`.
