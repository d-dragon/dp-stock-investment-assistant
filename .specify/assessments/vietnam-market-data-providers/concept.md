# Concept: On-Demand Vietnam EOD Context & Symbol Intake via EODHD

- **Slug**: vietnam-market-data-providers
- **Created**: 2026-12-22
- **Recommended option**: Option B — On-demand EODHD (`C1` EOD + listed VN symbols) consolidated into `M-002-A`; manual Vietstock `.xlsx` stays in `M-002-B`

## Options

### Option A — Smallest: Manual Vietstock `.xlsx` EOD upload only

- **Sketch**: When researching one Vietnam-listed symbol in Insights, the investor manually downloads a trading-history `.xlsx` export from a free registered `VietstockID Basic` account (`finance.vietstock.vn`) and supplies it on demand to view up to ~1 year of EOD history, latest close, and exchange-published `tham chiếu`/`trần`/`sàn` bands with source and dates. No external API integration is used, and the symbol directory remains a separate static seed.
- **Appetite**: small (days; provisional budget only, not a delivery estimate)
- **Trade-offs**: Wins on \$0 cost, zero API-key setup, and preserving exchange-published Vietnam price bands. Sacrifices single-workspace continuity (manual portal login + export + upload per symbol), inherits `Basic`-tier ~1-year/row caps, and heavily overlaps `M-002-B`'s user-submitted file-upload workflow.
- **Rabbit holes**: Spreadsheet layout variations and missing/stale dates; maintaining a duplicate file-upload experience inside `C1` alongside `M-002-B`; assuming exported files satisfy unattended refresh or multi-user display expectations.

### Option B — On-demand EODHD (`C1` EOD + listed VN symbols) in `M-002-A`; Vietstock `.xlsx` in `M-002-B`

- **Sketch**: Consolidate Vietnam symbol intake and `C1` EOD context around one free, personal-use source inside `M-002-A`. Listed Vietnam exchange symbols are fetched from EODHD and retained locally for symbol search and selection; when the investor attaches a symbol in Insights, up to 1 year of EOD history and the latest daily close are retrieved on demand (next-trading-day freshness, \$0 Free plan, personal single-investor use only) and displayed with source, retrieval time, and trading/observation date. Exchange-published `tham chiếu`/`trần`/`sàn` bands are explicitly shown as unavailable when absent rather than fabricated or replaced silently. Manual Vietstock Finance `.xlsx` exports stay strictly inside `M-002-B`'s user-submitted evidence workflow (no duplicate upload flow). With `C1` moved into `M-002-A` and `C2` fundamentals deferred, `M-002-C` is parked/cut until fundamentals or multi-user/licensed providers return.
- **Appetite**: medium (weeks; provisional budget — existing `M-002-A` 1-week pitch appetite assumes a static repo seed with zero external calls, so moving `C1` + EODHD symbol listing into `M-002-A` requires re-sizing that pitch budget and retiring/parking `M-002-C`'s 1-week slot during handoff)
- **Trade-offs**: Wins by delivering in-workspace EOD research without manual export/upload friction, keeping one authoritative personal-use source in `M-002-A`, eliminating duplication with `M-002-B`, and respecting EODHD's personal storage/caching/self-display terms (\$0 cost). Sacrifices exchange-published `tham chiếu`/`trần`/`sàn` bands on EODHD payloads, caps uncached daily exploration at 20 calls/day and 1 year of history, couples `M-002-A` symbol availability to an external provider/key, and cannot serve multi-user public deployments (`M-000-A`+) on a Free/personal key.
- **Rabbit holes**: EODHD groups Vietnam under a single `VN` (`XSTC`) exchange code—board distinction (`HOSE` vs `HNX` vs `UPCoM`) and coverage of smaller/newer `UPCoM` tickers are unverified on a live Free key; the 20 calls/day cap leaves little room for unstored repeated symbol-list fetches or heavy single-day exploration; reconciling the current `M-002-A` static-seed assumption, `M-002-C` empty pitch, and `PriceSeries` non-null `reference` expectation during follow-up pitch updates; expanding into `C2` fundamentals, intraday quotes, or multi-user licensing.

### Option C — Defer live EOD integration pending empirical check

- **Sketch**: Leave the workspace on its existing mock/empty state while performing a focused check of a live EODHD Free key across target `HOSE`, `HNX`, and `UPCoM` tickers (checking symbol list granularity, board labels, and 1-year EOD completeness) and establishing baseline daily lookup needs before reshaping `M-002-A` and `M-002-C`.
- **Appetite**: small (days; validation budget only, no product build commitment)
- **Trade-offs**: Wins by preventing pitch churn if EODHD's `VN` exchange list misses key `UPCoM` symbols or board labels. Sacrifices delivery momentum and leaves `J-TFI-1.1` dependent on external portals longer.
- **Rabbit holes**: Letting a quick empirical key check balloon into an open-ended comparison of every Vietnam data vendor.

## Recommendation

Recommend **Option B** (`C1` on-demand EODHD EOD/daily-close + EODHD-fetched listed Vietnam symbols consolidated into `M-002-A`, with manual Vietstock `.xlsx` exports remaining in `M-002-B`). It directly satisfies the core problem goals—solo personal-use in-workspace EOD history (up to 1 year) and latest daily close with next-trading-day freshness, clear source/date provenance, explicit unavailability for absent price bands, \$0 recurring cost, and zero silent legacy fallback—while removing manual per-symbol export/upload friction and eliminating duplication with `M-002-B`. **Condition before committing implementation scope:** confirm EODHD's live `VN` symbol list and 1-year EOD coverage on a real Free key (especially `UPCoM` tickers and `HOSE`/`HNX`/`UPCoM` board identification) and reconcile the `M-002-A`/`M-002-C` pitch split, since this concept moves `C1` out of `M-002-C` and replaces `M-002-A`'s static-seed baseline. If the empirical check fails the target-board coverage need, fall back to Option C before starting specification.

## Out of Scope (for the recommended option)

- Company fundamentals and financial ratios (`C2`).
- Manual Vietstock `.xlsx` export/upload inside `M-002-A` (stays in `M-002-B`'s user-submission flow).
- Intraday, delayed live-quote, or sub-second streaming SLAs, and unattended background/bulk-market refresh schedules.
- Multi-user, shared, or public SaaS display and commercial redistribution (blocked on EODHD Free/personal terms until multi-user licensing is addressed).
- Mandatory exchange-published `tham chiếu`/`trần`/`sàn` price bands when absent from EODHD.
- Multi-year (>1 year) EOD history on the initial personal MVP.
- Detailed API contracts, database schemas, caching mechanisms, UI wireframes, and task breakdowns (belong to `/speckit-specify` and downstream SDD stages after `/speckit-assess-decide`).
- Modifying `M-002-A`, `M-002-C`, or roadmap/traceability files inside this assessment stage (deferred to explicit handoff after `decide`).

## Assumptions to Validate

- A live EODHD Free-tier key returns the target `HOSE`, `HNX`, and `UPCoM` Vietnam tickers (with acceptable `UPCoM` coverage and sufficient metadata to distinguish or handle exchange board labels) and up to 1 year of valid EOD OHLCV bars.
- Fetching and locally retaining the EODHD Vietnam symbol list leaves enough headroom within the **20 API calls/day** Free limit for a solo investor's daily uncached symbol lookups.
- EODHD's personal/non-professional terms continue to cover local single-investor storage, caching, transformation, and self-display with zero third-party access.
- Treating `tham chiếu`/`trần`/`sàn` bands as explicitly unavailable when absent (and deciding whether a separately labeled previous close appears for daily-change context) is acceptable across `M-002-A` / `M-001` docked-chart views.
- The Product Owner accepts expanding `M-002-A`'s scope/appetite (replacing its static repo seed with EODHD symbol listing + `C1` EOD context) and parking/cutting `M-002-C` while `C2` remains deferred.
- Unattributed legacy fallback data (`yfinance`) remains strictly excluded from sourced research context.
