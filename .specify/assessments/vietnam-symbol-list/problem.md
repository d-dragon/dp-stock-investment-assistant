# Problem Definition: Vietnam-Listed Symbol Lookup, Indices, and Persisted Workspace Attachment

- **Slug**: vietnam-symbol-list
- **Created**: 2026-12-22 *(updated from earlier 2026-12-22 draft with Product Owner overwrite confirmation)*
- **Inputs used**: `intake.md` (2026-12-21) | `research.md` (refreshed 2026-12-22, overall confidence: `medium`) | Product Owner clarifications (2026-12-22) | sibling context: `.specify/assessments/vietnam-market-data-providers/decision.md` (2026-12-22)

## Problem Statement

A solo investor researching a Vietnam-listed company or benchmark index (`HOSE`, `HNX`, `UPCoM`, and indices such as `VNINDEX`/`VN30`) inside a personal, local Insights workspace cannot deterministically search, verify, and attach one canonical instrument—with a persisted reference on the active Insights work item—before inspecting sourced research evidence. Today, the workspace redirects to a hardcoded sample ticker, accepts arbitrary unverified uppercase strings with no directory-backed resolution, and cannot reliably distinguish valid listings, indices, unknown tickers, or lookup failures.

## Affected Users & Stakeholders

- **Users**: Solo retail investor (personal, single-investor local MVP) — needs to search Vietnam-listed instruments and benchmark indices by ticker or company name, attach the canonical symbol persistently to an Insights work item, and see clear empty, resolved, unresolved, and unavailable states.
- **Stakeholders**: Product Owner (Phan Duy) — owns Milestone `M-002` scope, the \$0 personal-use constraint, and the `2026-12-22` decisions confirming (a) EODHD `VN` subset (~586 active tickers) acceptance for the initial personal MVP if `HOSE` + key targets resolve, (b) indices in scope (`asset_type='index'`), and (c) persisted symbol reference on an existing Backend Insights work item (target record left open for `/speckit-specify`).
- **Stakeholders**: Workspace maintainer / operator — accountable for keeping directory records truthful, distinguishing not-found from lookup failures, and staying inside personal non-commercial usage limits. `[NEEDS CLARIFICATION: Confirm whether a separate ongoing operations/maintenance role exists beyond the solo Product Owner/maintainer.]`

## Goals

- Enable ticker- and company-name search plus unambiguous resolution to a single canonical Vietnam-listed instrument or benchmark index (`asset_type='index'`) from a locally retained directory—initially accepting EODHD's `VN` (`XSTC`) subset (~586 active tickers) if `HOSE` and key target tickers resolve.
- Explicitly separate four workspace states: no symbol attached yet (replacing the hardcoded `/sandbox/VCB` redirect), resolved canonical instrument attached, unresolved/unknown ticker, and lookup/directory unavailable (never swallowing failures as not-found).
- Persist the attached symbol reference on an existing Backend Insights work item (candidate record to confirm during `/speckit-specify`, keeping URL shareability aligned with `ADR-FRONTEND-003`).
- Stay strictly within a \$0 recurring cost and personal single-investor non-commercial terms, drawing zero external provider calls during interactive searches.
- Be transparent about directory limitations: never fabricate missing `HOSE`/`HNX`/`UPCoM` board labels or imply full ~1,583–1,604 company market coverage when operating on the ~586-ticker EODHD `VN` subset.

## Non-Goals

- Full ~1,583–1,604 company coverage across every `HNX`/`UPCoM` issuer in the initial personal MVP (explicitly deferred since Product Owner accepted the ~586-ticker EODHD `VN` subset provided `HOSE` + key targets resolve).
- Multi-user, shared, or public SaaS deployment and commercial redistribution rights (blocked on personal/Free terms until authentication and commercial licensing apply).
- Company fundamentals and financial ratios (`SR-4.1.2`, moved to `M-014`).
- Watchlists, screeners (`SR-4.3.1`), portfolio tracking, or ad-hoc attachment of unlisted/unverified tickers.
- User-submitted file/evidence intake and manual Vietstock `.xlsx` uploads (owned exclusively by `M-002-B`).
- Full Ontology/thesis/evidence maturity delivered by `M-003`.
- Detailed API contracts, database schemas, sync/caching mechanisms, UI layouts, or task breakdowns (belong to `/speckit-specify` and downstream SDD stages).
- EOD price-history, price-band, and provenance trade-offs (governed by `.specify/assessments/vietnam-market-data-providers/`).

## Success Metrics

- **Unambiguous canonical resolution**: 100% of attached instruments (equities, ETFs, and in-scope indices) resolve to exactly one entry in the locally retained directory; 0% of unknown/unlisted tickers attach as valid instruments (baseline: 0% directory-backed verification — route parser currently accepts any non-lowercase string).
- **Empty, unresolved & failure state clarity**: 0% silent redirect to `/sandbox/VCB` on empty workspace; distinct feedback for `not found` vs. `service unavailable` (baseline: `/sandbox` redirects to `/sandbox/VCB`, and existing service/repo methods swallow errors as `None`/`[]`).
- **Initial subset coverage check**: `HOSE` and Product Owner's key target tickers (plus confirmed benchmark indices) resolve inside the accepted ~586-ticker EODHD `VN` subset, with transparent exchange/coverage status (target %: `[NEEDS CLARIFICATION]`; baseline: unknown pending live-key check).
- **Persisted attachment continuity**: attaching a canonical symbol persists cleanly to the chosen Insights work-item record across reloads/sessions without contradicting URL-owned navigation (baseline: no Backend symbol-attachment write wired to the workspace).
- **Recurring cost & search quota protection**: \$0 recurring cost under personal non-commercial terms; interactive ticker/name searches make zero per-keystroke external provider calls; directory refresh fits within EODHD's 20 calls/day cap (1 call per exchange-symbol-list request) (baseline: unmeasured; no public lookup endpoint exists yet).
- **Lookup reliability, freshness & latency**: truthful lookup completion rate, listing-change refresh lag, and interactive search responsiveness (targets: `[NEEDS CLARIFICATION]`; baseline: unknown — no usage telemetry identified).
- **Qualitative — research anchor trust**: the investor can open Insights, pick an exact Vietnam company or benchmark index, see it durably anchored to their work item, and inspect truthful coverage/status cues without guessing whether a missing ticker is invalid or unsupported (baseline: free-form entry + hardcoded sample).

## Cost of Inaction

Based on `research.md`, the workspace currently redirects `/sandbox` to `/sandbox/VCB`, accepts any non-lowercase route segment as a symbol, has no public symbol lookup endpoint, and leaves `SymbolsService` searching names only while swallowing errors as `None`/`[]` (and `SymbolRepository.search_by_name` using unescaped `$regex` input). If nothing is built, invalid tickers, missing `HNX`/`UPCoM` issuers, indices, and outages cannot be separated, Insights cannot durably anchor research to a chosen canonical instrument, and downstream `M-002-A` EOD context and `M-002-B` evidence remain unanchored. Quantitative drop-off remains unmeasured because no demand telemetry exists.

## Open Questions

- [NEEDS CLARIFICATION: **Live EODHD Free-key verification** — confirm which `HOSE` + key target tickers, `Type` values, `delisted=0|1` flags, and Vietnam indices (`VNI.VN`/`VNINDEX`, `VN30`, `HNX-Index`, `UPCoM-Index`) actually appear inside EODHD's ~586 active-ticker `VN` (`XSTC`) subset (and `INDX` if needed).]
- [NEEDS CLARIFICATION: **Target Backend Insights work-item record (deferred to `/speckit-specify`)** — confirm whether persistence targets the existing `sessions` collection (`focused_symbols` / `linked_symbol_ids` in `src/data/schema/sessions_schema.py`) or another existing record, how it interacts with `M-002-B`'s pre-auth visitor identity (`SNR-3.2.2`), and how URL-owned navigation (`ADR-FRONTEND-003`) stays single-writer without conflicting with persisted state.]
- [NEEDS CLARIFICATION: **Index canonical code & status semantics** — for in-scope indices (`asset_type='index'`), what canonical ticker/alias mapping (e.g., `VNI.VN` vs. `VNINDEX`), `listing.exchange`, `listing.status`, and EOD price expectations apply?]
- [NEEDS CLARIFICATION: **Quantitative MVP thresholds** — what minimum `HOSE`/target-ticker coverage %, lookup reliability %, listing refresh cadence, and search latency apply for the initial personal MVP?]
- [NEEDS CLARIFICATION: **Demand evidence & ongoing maintenance role** — confirm whether any observed demand artifact exists and whether a separate operations/maintenance role exists beyond the solo Product Owner/maintainer.]
