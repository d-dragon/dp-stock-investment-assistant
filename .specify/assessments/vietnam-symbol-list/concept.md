# Concept: Vietnam-Listed Symbol Lookup, Indices, and Persisted Workspace Attachment

- **Slug**: vietnam-symbol-list
- **Created**: 2026-12-22 *(updated from earlier 2026-12-22 draft with Product Owner overwrite confirmation)*
- **Recommended option**: Option B — Locally retained EODHD `VN` subset (~586 active tickers) + in-scope indices (`asset_type='index'`) + persisted Insights work-item symbol reference

## Options

### Option A — Smallest: Curated static repo-owned directory (equities, ETFs, and indices) + persisted attachment

- **Sketch**: Maintain a small, manually curated repo-owned directory covering priority `HOSE`/`HNX`/`UPCoM` tickers and confirmed benchmark indices (`VNINDEX`, `VN30`, etc.) retained locally for ticker/company-name search and strict resolution. Opening the workspace with no symbol shows an empty intake prompt instead of `/sandbox/VCB`; attaching a resolved instrument persists its reference to the existing Backend Insights work item (while keeping the URL shareable) and distinguishes not-found from lookup failures.
- **Appetite**: small (days to ~1 week; provisional budget only, not a delivery estimate)
- **Trade-offs**: Wins on \$0 cost, zero external key dependency, full manual control over `HOSE`/`HNX`/`UPCoM` board labels and canonical index names (`VNINDEX`, `VN30`), and predictable offline testing. Sacrifices alignment with the `2026-12-22` `vietnam-market-data-providers` `go` decision (which selected EODHD-fetched symbols for `M-002-A`), introduces ongoing manual curation work, and risks listing symbols or indices that EODHD cannot serve for `SR-4.1.1` EOD history.
- **Rabbit holes**: Manual list drift and ongoing curation overhead; mismatch between curated static symbols and EODHD `SR-4.1.1` EOD coverage; deciding how large the initial static seed needs to be.

### Option B — Locally retained EODHD `VN` subset (~586 tickers) + in-scope indices (`asset_type='index'`) + persisted Insights work-item attachment

- **Sketch**: Fetch the Vietnam exchange (`VN` / `XSTC`, ~586 active tickers — accepted for the initial personal MVP if `HOSE` and key target tickers resolve) from EODHD's free `exchange-symbol-list` endpoint (1 API call per refresh, \$0 personal non-commercial plan) and retain it locally alongside confirmed benchmark indices marked explicitly as `asset_type='index'` (e.g., `VNI.VN`/`VNINDEX`, `VN30`, using verified EODHD codes or explicit alias mapping). Interactive ticker/company-name searches run strictly against local records (zero per-search provider calls) and transparently surface coverage limits without fabricating absent `HOSE`/`HNX`/`UPCoM` board labels. Empty workspace shows an intake prompt (no `/sandbox/VCB` redirect); resolving a valid instrument attaches it to the active workspace and persists the symbol reference on an existing Backend Insights work item (exact target record left open for `/speckit-specify`; existing `sessions` symbol fields noted as a candidate), while keeping shareable URL navigation aligned with `ADR-FRONTEND-003`. Unknown tickers and service/quota failures surface distinct feedback.
- **Appetite**: medium (weeks — provisional budget: likely **~1–2 weeks** for directory + indices + persisted attachment itself, pushing the reconciled 2-week `M-002-A` pitch envelope that also includes `C1` EOD context unless trimmed or split during pitch reconciliation; not a delivery estimate)
- **Trade-offs**: Wins full alignment with `vietnam-market-data-providers/decision.md` (single free personal-use source inside `M-002-A`), removes manual equity curation, satisfies both newly confirmed Product Owner needs (indices + persisted work-item link), protects the 20 calls/day Free quota via local retention (1 call per list refresh), and keeps searchable tickers aligned with EODHD-supported EOD bars. Sacrifices full ~1,583–1,604 company `HNX`/`UPCoM` coverage (accepted for initial personal MVP), loses native `HOSE`/`HNX`/`UPCoM` board labels in EODHD's list payload, introduces index normalization ambiguity (`VNI.VN` vs. `VNINDEX` / `INDX`), conflicts with the current `M-002-A` pitch's stateless/no-indices draft and `ADR-FRONTEND-003`'s single-writer boundary (requiring explicit pitch/ADR reconciliation before build), and stays bounded to personal single-investor non-commercial use.
- **Rabbit holes**: `VN30`/`HNX-Index`/`UPCoM-Index` may not exist under `VN` (or require `INDX`, separate alias mapping, or manual index entries); letting persisted work-item attachment pull in `M-003` Ontology/thesis design or clash with `M-002-B` pre-auth visitor identity (`SNR-3.2.2`) and `ADR-FRONTEND-003` URL ownership; letting interactive search trigger remote refreshes and burn the 20 calls/day quota; over-expanding into full ~1,600-company multi-source directory reconciliation.

### Option C — Validation-first / defer directory build pending live-key & persistence-boundary check

- **Sketch**: Keep the current workspace unchanged while running a short live EODHD Free-key check on `exchange-symbol-list/VN` (and `INDX` if needed) to verify exact `HOSE` + key target tickers, `delisted=0|1` behavior, and index presence (`VNI.VN`, `VN30`, `HNX-Index`, `UPCoM-Index`), and confirming the exact target Backend work-item record and `ADR-FRONTEND-003` boundary before committing build scope.
- **Appetite**: small (days; validation-only budget, zero product build commitment)
- **Trade-offs**: Wins zero wasted build effort if key target tickers or indices are missing from EODHD's ~586-ticker subset, or if persisting to an existing Backend record requires larger `M-002-A`/`M-002-B`/`ADR-FRONTEND-003` rework. Sacrifices delivery momentum across `M-002-A` and leaves downstream EOD context and `M-002-B` evidence unanchored longer.
- **Rabbit holes**: Letting a quick live-key check expand into a broad multi-vendor comparison or premature long-lived data-model design.

## Recommendation

Recommend **Option B** (locally retained EODHD `VN` subset ~586 active tickers + in-scope indices marked `asset_type='index'` + persisted symbol reference on an existing Backend Insights work item). It is the only option that simultaneously honors all four confirmed Product Owner decisions (`2026-12-22`): EODHD personal-use consolidation from `vietnam-market-data-providers/decision.md`, acceptance of the ~586-ticker subset for the initial personal MVP, inclusion of benchmark indices, and persisted symbol attachment—while keeping interactive searches at zero external quota burn and \$0 recurring cost.

**Explicit reconciliation conditions before committing implementation scope:**
- Confirm on a live EODHD Free key that `HOSE`, key target tickers, and target indices resolve inside `VN` (`XSTC`) / `INDX` (if critical targets are missing, fall back to **Option C** before build).
- Reconcile the current `M-002-A` pitch draft (stateless URL, no indices, 2-week envelope) and clarify the `ADR-FRONTEND-003` single-writer interaction (e.g., URL navigates while Backend work item persists the symbol reference) and target work-item record (candidate: `sessions.focused_symbols` / `linked_symbol_ids`) during `/speckit-specify`.

## Out of Scope (for the recommended option)

- Full ~1,583–1,604 company `HNX`/`UPCoM` coverage in the initial personal MVP (explicitly deferred).
- Multi-user, shared, or public SaaS display and commercial redistribution rights (blocked on EODHD Free/personal terms until authentication and commercial licensing apply).
- Watchlists, screeners (`SR-4.3.1`), portfolio tracking, or ad-hoc attachment of unlisted/unverified tickers.
- Full `M-003` Ontology/thesis/evidence maturity and new work-item domain modeling beyond persisting the symbol reference on an existing record.
- Company fundamentals/financial ratios (`SR-4.1.2`, moved to `M-014`) and user-submitted evidence/Vietstock `.xlsx` uploads (`M-002-B`).
- Detailed API contracts, database schemas, regex-escaping/error-handling implementation, sync/caching mechanisms, UI layouts, and task breakdowns (belong to `/speckit-specify` and downstream SDD stages).
- Detailed EOD price-history, band-handling, and provenance design (governed by `.specify/assessments/vietnam-market-data-providers/`).

## Assumptions to Validate

- A live EODHD Free-tier key returns `HOSE` and Product Owner's key target tickers inside the ~586 active-ticker `VN` (`XSTC`) subset, with acceptable `Type` and `delisted=0|1` metadata.
- Target Vietnam benchmark indices (`VNI.VN`/`VNINDEX`, `VN30`, etc.) either resolve via EODHD (`VN`/`INDX`) or have an agreed alias/coverage rule for any missing index.
- Fetching `exchange-symbol-list/VN` (1 API call; +1 if `INDX` is fetched) and retaining it locally fits comfortably inside the **20 API calls/day** Free cap alongside solo daily EOD lookups.
- EODHD personal/non-professional terms continue to permit local single-investor storage, caching, transformation, and self-display with zero third-party access.
- An existing Backend Insights work-item record (candidate: `sessions.focused_symbols` / `linked_symbol_ids`) can accept the persisted symbol reference without colliding with `M-002-B` pre-auth visitor identity (`SNR-3.2.2`) or violating `ADR-FRONTEND-003`'s URL-ownership rule.
- Re-scoping `M-002-A` (adding indices + persisted attachment beyond its current 2-week stateless draft) is accounted for before `/speckit-specify` commits a delivery budget.
- Honest omission/labeling of absent `HOSE`/`HNX`/`UPCoM` board tags and explicit `~586` subset framing meet user trust expectations for the initial personal MVP.
