# Live agent memory - DP Stock Investment Assistant (lead)

> **LIVE MEMORY of the lead agent.** Owner / maintainer: lead agent; authority: Phan Duy.
> This is my own working memory, not project documentation and not an authority. The
> cited source documents and the current repo/code win. Created 2026-12-17 from a
> read-only product study; updated as the project develops.

## Live memory protocol (load + update)

**Load it at the start of every task on a working branch** (on demand, not for show):

1. Read `.agents/memory/lead.md` at the root of the working tree you are working in.
   If that branch predates the file, read the fallback copy at
   `C:\Users\Dell 7470\Documents\dphan\wt-lead-agent-memory\.agents\memory\lead.md`.
2. Pick the relevant sections (product / ontology, requirements, delivery state, operating rules).
3. Re-check volatile facts against the real source before acting: branch, `git status`,
   `git log -1`, and the pitch/spec/ADR it names. If memory conflicts with the repo or an
   authoritative doc, the repo/doc wins and I fix this file.
4. For a large task or a new worktree, also load the matching skills and scoped instructions
   from the repo. This memory never replaces AGENTS.md, the constitution or the docs.

**Update it as part of the work** (keep it live):

- After each task/session that changes state, a decision, a constraint or a lesson: update
  this file in place in the working tree you are working in. It is versioned with the repo
  (`.agents/memory/lead.md`) so branches cut from main carry it; the `wt-lead-agent-memory`
  copy is the fallback for branches that predate it. Keep the fallback in sync when it changes.
- Update: current delivery state, new durable knowledge, gotchas, next step; add a dated
  line to the Change log. Mark volatile facts with "as of <date> / commit".
- Supersede or remove statements proven wrong; do not accumulate contradictions.
- Never store secrets, credentials or `.env` values. Keep it concise; link to sources
  instead of copying authoritative text at length.
- Do not commit or push this file without Phan's explicit approval.
- Record only what is useful for future work - the project docs own the requirements.

## Sources studied (and their versions)

| Doc | Version | Path |
|---|---|---|
| Product Definition and Specification ("Product") | v1.8.8 | `docs/system/PRODUCT_SPECIFICATION.md` |
| Master System SRS | Draft 0.3.9 (2026-12-22) | `docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md` |
| Conceptual IA Map | v1.0.4 | `docs/system/CONCEPTUAL_IA_MAP.md` |
| User Journeys with Wireframes | v1.0.14 | `docs/system/USER_JOURNEYS_WITH_WIREFRAMES.md` |
| Requirements Method and Governance | Draft 0.6 | `docs/system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md` |
| Capabilities charter | reserved / complementary, not truth | `docs/system/PRODUCT_CAPABILITIES[Reserved].md` |

`docs/system/PRODUCT_SPECIFICATION.md` is the working product source of truth.
The charter is north-star material to merge later; never treat it as a parallel backlog.
Product owns the glossary (Product section 0.2) and the normative ontology (Product section 4.6).
IA map owns zones + layout lock (IA section 2.6). Journeys owns flows + frames.

## 1. What the product is

Cognitive AI-powered Investment Workspace for Vietnamese retail investors and active traders.
Two cooperating layers:

- **Platform**: Workspace + UX/UI, AI Agents + Memory + Tools, Data/Information.
  Enables work, does not own investment meaning.
- **Investment Core**: Insights, Thesis + Principles, Decision + Journal, Portfolio, Monitoring.
  Holds investment meaning.

Lifecycle: Insights -> Thesis -> Decision -> Portfolio -> Monitoring -> Journal.
An optional Investment Case can bind Core objects into one narrative; it owns no lifecycle stage.
The system improves through the Intelligence Loop (outcomes + Journal feed Thesis and Memory).

Problems solved: information asymmetry, cognitive overload, single-lens myopia, emotional/process drift.

Vision (short): build the Cognitive AI Workspace where Platform capabilities enable the
multi-domain Investment Core along one visible, disciplined lifecycle.

### Goals

- Near-term (MVP): a user can work Insights -> Working Thesis -> Decision gate -> Portfolio,
  with the section 4.6 outcomes.
- Medium-term (v1-v1.5): Monitoring, Journal and learning signals close the loop; domains complement.
- Long-term (v2+): proactive partner across Cases/domains; Memory compounds user skill.

### Strategy / principles (must remember)

- Vietnam-first, globally extensible; process over prediction; progressive intelligence.
- Complement over containment; Platform enables, Core means; Case is a thread, not a god;
  lifecycle integrity; evidence over opinion; Dual-Track workspace; Multi-stance Thesis;
  closed-loop learning; cognitive respect; lean delivery.
- AI is advisory. Final stances, Decisions, Journal are user-owned; accepted AI output is
  tagged AI-assisted; evidence/AI contributions carry provenance.
- Memory isolation: User Memory Profile is private to the user.

### Personas

- **TFI - Techno-Fundamental Investor** (primary): fundamentals decide what to own,
  technicals time entries/adds/stops; deliberately AI-native. "Techno" has both meanings.
- Active Retail Investor: same path, process variant, heavier Thesis/Decision writing, more Case use.
- Learning Investor: later; guidance and bias flags later.
- Mentor / Reviewer: future secondary.

## 2. Core ontology (Product section 4.6 - the ONLY normative statement, frozen 2026-09-24)

1. **Decision gate** = explicit promotion gate (pre-mortem checklist) between Track A
   Research Sandbox and Track B Execution Portfolio. It is NOT a state of the Thesis.
   Checklist is fixed when the gate opens; Pass needs every mandatory item met;
   Fail lists the unmet items. Who authors items / default set: still open.
2. **Outcomes**: Pass and Fail. **Pass creates a Position.** **Fail** = checklist not met;
   the user action is **Revise** -> back to Working Thesis. There is no separate Fail button;
   the gate offers "Pass -> Position" and "Revise". Parking/archiving is an optional later step.
3. **Position** = Track B execution-risk object (size, stop, official book), created ONLY by Pass.
   Fail never creates a Position and never mutates Portfolio risk.
4. **Thesis states**: before Pass it is the Working Thesis (Sandbox); after Pass it attaches
   to the Position as "why we hold". **Living Thesis** = capability name (versioned,
   parallel Bull/Bear), not a state or stage.
5. **Investment Case** = optional narrative binder / dossier thread; can start anytime
   (often at Thesis); not born at Pass; not the Position; never required. Pass may attach
   a Position to an existing Case, or UI may offer "Start a Case for this Position".
   Case-on / Case-off is independent of Pass/Fail.
6. **Distinctness**: Thesis != Position != Case.

Also: gate outcome is recorded WITH its Decision record; Pass never creates a Position
without the Decision record. Multi-stance (Bull/Bear) lives INSIDE the Thesis, never a track.
Dual-Track is Sandbox vs Portfolio ONLY. Research must not silently mutate Portfolio risk.

## 3. Lifecycle: 6 product stages vs 4 workspace stages

| Product (6) | Workspace (4, Phase 1) | Phase |
|---|---|---|
| Insights | Insights | P1 |
| Thesis | Thesis (Working Thesis) | P1 |
| Decision | Decision (Decision gate) | P1 |
| Portfolio | Portfolio (Position) | P1 |
| Monitoring | light status on the Position; full view later | P1 light / P2 |
| Journal | Decision + Journal | P2 |

Backward moves allowed with a recorded reason. Journal + Memory are learning sinks.
The 6-stage lifecycle is a path across domains, not one entity's state machine.

## 4. Zones and layout lock (IA section 2.6, normative)

- **Z1 Left sidebar** (left of Z3): one narrow zone, no sub-zones. Shows Dual-Track
  (Track A Research Sandbox / Track B Execution Portfolio, both always visible, active marked)
  and the 4 Lifecycle stages as conceptual status. NOT clickable chips / no hotspots;
  detailed sidebar design deferred. Track != stage.
- **Z2 Top chrome**: symbol/instrument, active Core domain, Position cue after Pass,
  Case chip only when Case-on, plus right-corner utilities slot (search/notifications/account, detail TBD).
  Thin strip; never holds main work; never includes Z1.
- **Z3 Main workspace** (wide): the active Core object or the Decision gate; on Track A
  also the docked price chart. Stage moves via Z3 CTAs only (e.g. "Continue to Working Thesis",
  "Go to Decision gate").
- **Z4 AI companion**: helps explain/draft/retrieve; never replaces Core objects.
  If Z4 becomes the whole product, IA slid back to chat-as-product.
- Default landing: Insights. One Adaptive Workspace serves research and Position work;
  the Case is an overlay, never a second layout.

**Sandbox chart lock**: on Track A, Z3 includes a docked price-chart market anchor sharing
the workspace with the active Core object (Insights / Working Thesis). Exploratory charting,
not a Core domain, not a stage. At the Decision gate the chart yields (collapses/thins);
named levels travel on Pass into the Position. Track B does NOT auto-apply the chart rule.

## 5. Scope

**In scope (Core Product)**: Adaptive Workspace; AI Agents + Memory; Data/Information with
provenance; Core domains Insights / Thesis+Principles / Decision+Journal / Portfolio / Monitoring;
Decision gate outcomes; lifecycle path + Intelligence Loop foundation; Vietnam-first Knowledge Hub;
Dual-Track as IA contract; Living Thesis + Multi-stance; decision support (scorecard, checklist,
basic sizing); monitoring linked to Positions; outcome capture, Journal, foundation of Memory.

**Explicitly out of scope at least through v1.5**: automated order execution / direct brokerage;
guaranteed performance / "alpha" claims; social/copy trading; full multi-broker aggregation
(beyond optional import); tax reporting / formal financial advice; non-equity asset classes
first-class early; ultra-low-latency trading infrastructure.

**Phase 1 conceptual cut line**: user moves Insights -> Working Thesis -> Decision gate ->
Portfolio; Pass/Fail per section 4.6; Case optional; provenance first-class; Multi-stance inside Thesis.
Deferred: full Gen-UI artifact set, Behavioral Mentor, proactive long-term memory/autonomy,
full 360-degree knowledge graph, community, global/US depth beyond Vietnam-first.

**Gate for any capability ask**: does it make Insights -> ... -> Portfolio more completable
and understandable for a Vietnamese retail user in this phase? If not, it stays on the charter backlog.

**Delivery governance rule**: prefer capabilities that strengthen Platform enablement or
Investment Core complementarity and the lifecycle path. Isolated tools are deferred.

## 6. Roadmap milestones (Product section 5.3) - stable IDs, never renumbered

Phase 1 (MVP) P0: M-000 Platform foundation (identity + FE shell) -> M-001 Adaptive Visual Canvas
-> M-002 Vietnam-first symbol intake and sourced evidence with provenance -> M-003 Insights foundation -> M-004 Dual-Track
Workspace IA -> M-005 Living Thesis Builder v1 + Multi-stance -> M-006 Basic Decision gate +
checklist -> M-007 Basic Portfolio view + Position after Pass (+ optional Case link).
P1: M-008 Basic AI Reasoning Assistant; M-009 Saved layout presets.

Phase 2 (v1): M-010 Monitoring signals + drift; M-011 event briefings; M-012 Journal foundation;
M-013 AI Memory; M-014 Enhanced company-level 360.
Phase 3 (v1.5): M-015 industry 360; M-016 Behavioral Mentor; M-017 richer Thesis versioning;
M-018 position sizing + risk overlay; M-019 selected macro drivers.
Phase 4 (v2+): M-020 stronger autonomous drift/invalidation; M-021 micro-to-macro continuum;
M-022 custom multi-factor scoring; M-023 active long-term memory; M-024 global data extensibility.

Success metrics: adoption (active work threads, retention), process quality (Thesis updates before
Decision, explicit rationale), learning signal (revisits, repeated error reduction, memory utilization).

## 7. Requirements system

- **Chain**: Product (Milestones) -> Pitch (`specs/pitches/M-nnn-<slug>.md`) -> SRS lines
  (SR- / SNR-) -> spec-kit slice (`specs/NNN-<slug>/spec.md` -> plan -> tasks) -> code + tests.
  Intent flows down, evidence flows up. SRS never cites pitches/milestones; only Product
  roadmap links down. `spec` means only a spec-kit slice spec.
- **IDs**: SR- = system functional, SNR- = system non-functional; domain SRS uses FR-/NFR-;
  EARS "SHALL" sentences; P0-P3; stable, never reused. Acceptance lives in slices (Given/When/Then).
  Every capability declares Platform / Core / Case-linking.
- **Pitch**: one page per bet; statuses shaped -> bet -> in delivery -> delivered / cut;
  appetite is a fixed time budget, not an estimate; each SR/SNR line belongs to at most one
  active pitch ("partly"/"closes"); ranking file `specs/pitches/README.md`; slices may be shaped
  during delivery. Pitch's Milestone field is authoritative over roadmap Pitches cell.
- **Traceability**: P0/P1 requirement rows live in `specs/spec-traceability.yaml`
  (statuses analyzed -> planned -> implemented -> verified); children name parents;
  reverse links are script-generated, never hand-edited; `python scripts/sync_spec_status.py --gate`;
  doc-sync gate regenerates `specs/spec-sync-status.md`, reverse reports and pitch-trace.
- **Spec Kit flow**: specify -> clarify -> plan -> tasks -> analyze -> implement -> verify.
  After spec->plan and plan->tasks run the quality-gate cycle. Constitution:
  `.specify/memory/constitution.md`. Skills in `.agents/skills/` - load on demand.
- **Roles** (Requirements governance section 6): Product Owner = Phan Duy; Requirements &
  Delivery Lead = Chief of Staff (bot); Software Architect, UX Designer, Software Engineer
  (Coding Orchestrator), Traceability Manager (Task Keeper), Research Analyst = bots.
- **Design workflow gates**: pre-spec design rows Sn-Dk are proposed until a slice spec lists
  `rows:`; DDR is a recorded design decision, not a requirement source. Do not change
  DESIGN_LOCK / DESIGN_SYSTEM / tokens/source before D9 (or approved plan).

### Requirement lines to remember for current work

- **SR-1.3.1** zoned workspace: 4 zones Z1-Z4 and both tracks visible at once in Z1 (P0, M-001).
- **SR-1.3.2** context preserved on switching symbol, work object or track (P0, M-001; S2).
- **SR-1.3.3** AI-generated UI stays in Z4 or draft Z3; never writes Core; explicit user action
  to promote. P2/Future.
- **SR-1.3.4** chart yields at Decision gate, named levels carry to Position; owned by **M-006**,
  NOT M-001.
- **SR-1.3.5** docked price chart POC in Sandbox Z3 (P0, M-001): candlestick or line + volume +
  selectable time range; reference / ceiling / floor prices "as supplied by the Backend";
  Frontend SHALL NOT compute price bands; chart library attribution required.
  (Pitch 2026-12-17 says a wording amendment - shown as values, not drawn lines - is pending approval.)
- **SR-1.4.1** modular zone shell (4 slots); **SR-1.4.2** in-session workspace context
  (active track, focused symbol, open Core-object ref, Z4 `sessionRef` = Backend session id +
  conversation id per API hierarchy workspace > session > conversation). No duplicate backend state.
- **SR-10.1.x** auth; **SR-9.1.1** evidence capture as owner-scoped Insights; **SR-9.1.2** AI-assisted
  attribution; **SR-4.4.x** Vietnam-first data + provenance (draft); **SR-5.1.2** SSE delivery (only);
  SR-5.2.x WebSocket are Superseded. **SR-2.x** workspace/session/conversation lifecycle.
- **SNR-3.2.1** user data isolation (still depends on identity; X-User-ID alone not enough);
  **SNR-6.1.3** backend coverage >= 56%; **SNR-6.1.4** frontend testability baseline (Vitest landed);
  **SNR-7.1.1** viewport 768-1920 px, 1920 primary, below 768 Future; **SNR-7.2.1** WCAG 2.2 AA;
  **SNR-1.1.1** non-streaming API < 2 s; **SNR-1.1.2** first stream token < 5 s;
  **SNR-8.1.2** shared HTTPS+SSE event contract (typed stream events a later Backend contract).
- **Launch UI language** vi-VN. Number format: prices in thousands of VND with dot decimal
  (25.30 = 25,300 VND); percentage +6.98%; volume whole shares comma grouping (1,234,500);
  VND totals comma grouping (25,300,000 dong). Dot only decimal, comma only grouping; dates standard vi-VN.
- **Open issues**: OI-1 auth in progress; OI-2 rate limiting deferred; OI-3 FE coverage promoted
  (in progress); OI-4 multi-tenant enforcement deferred; OI-5 metrics/tracing deferred;
  OI-6 "confidence" resolved: Phase 1 ingress is confident only when valid and machine-readable,
  not financially accurate. Licensing/redistribution remains deferred. Note: the "Case" object
  is not yet introduced by any Milestone implementation.

## 8. Journeys and frames (Phase 1)

- **J-TFI-1 Pass -> Position**: Insights (W2b) -> Working Thesis (W3b) -> Decision gate (W4)
  -> Portfolio Position (W6). CTAs: "Continue to Working Thesis", "Go to Decision gate",
  "Pass -> Position", "Revise".
- **J-TFI-2 Fail -> Revise**: same path; at the gate Pass unavailable while mandatory items
  are unmet -> Revise records Fail + unmet items -> back to Working Thesis (W5), no Position.
- Frames: W1 empty shell, W2/W2b Insights (+chart), W3/W3b Working Thesis + Multi-stance (+chart),
  W4 Decision gate, W5 Fail/Revise, W6 Portfolio Position after Pass.
- Branches named but no frames: B1 screener/watchlist -> Insights; B2 peer/sector compare;
  B3 event/news interrupt -> reopen Thesis/monitoring (later); B4 post-Pass Journal stub.
- Normative frame layout/text lives in `frames.json` -> Figma, not Markdown copies.

## 9. Current delivery state (snapshot 2026-12-22, from pitches + assessment + repo)

- Current task branch: `features/m002-data-hub-ingestion`; HEAD `c788e56`. Phan explicitly
  authorized writing the M-002 pitch, roadmap/SRS/journey/report-header, and sync-gate files
  in this primary checkout for this task only. Do not generalize against AGENTS.md's
  named-worktree rule.
- **Spec Kit Idea Assessments `vietnam-market-data-providers` & `vietnam-symbol-list` closed `go` (Option B, 2026-12-22)**
  (`.specify/assessments/{vietnam-market-data-providers,vietnam-symbol-list}/{research,problem,concept,decision}.md`):
  - **M-002 reconciled into two active vertical `Draft (shaped-draft)` pitches + one `Cut` pitch**
    (`Product v1.8.8`, `SRS Draft 0.3.9`, `Journeys v1.0.14`, `specs/pitches/README.md` Ranks 3–4
    ahead of `M-000-A` at Rank 5, `M-002-C` `cut` at Rank 10) with zero cross-pitch `partly`/`closes`
    splits:
    - **`M-002-A`** (`specs/pitches/M-002-A-vietnam-symbol-directory-and-attachment.md`, 2–3 wk provisional):
      `SR-4.2.1`, `SR-4.1.1` (`A1`, `A2`, `A3`; UX row `A3-D1` -> `DDR-003`). Consolidates
      EODHD-fetched & locally retained Vietnam exchange symbol directory (`VN`/`XSTC`, ~586 active
      tickers accepted for initial personal MVP if `HOSE` + key targets resolve; 1 API call/refresh,
      `delisted=0|1`; vs ~1,583–1,604 total VN companies; no native `HOSE`/`HNX`/`UPCoM` board tags)
      + **benchmark indices (`asset_type='index'`, e.g., `VNI.VN`/`VNINDEX`, `VN30`)** + **persisted
      symbol reference on an existing Backend Insights work item** (target record left open for Spec 1;
      candidate: `sessions.focused_symbols`/`linked_symbol_ids`; reconcile `ADR-FRONTEND-003` interaction
      & `M-002-B` `SNR-3.2.2` owner scoping without mutating Accepted ADR) + `SymbolsService`/`SymbolRepository`
      hardening (escaped `$regex`, distinct `not-found` 404 vs `unavailable` 503) + on-demand up to 1-year
      EOD OHLCV and latest daily close via Backend `GET /api/market/prices/{symbol}` ($0 EODHD Free personal
      single-investor local MVP; absent Vietnam `tham chieu`/`tran`/`san` bands explicitly marked unavailable;
      fail-closed without silent `yfinance`).
    - **`M-002-B`** (`specs/pitches/M-002-B-user-evidence-and-provenance-desk.md`, 2 wk):
      `SR-4.4.1`-`SR-4.4.4`, `SR-9.1.3`, `SNR-3.2.2`, `SNR-3.3.1`, `SNR-4.1.1` (`B1`, `B2`, `B3`;
      UX row `B3-D1` -> `DDR-004`). Silent auto-issued Backend `HttpOnly` SameSite pre-auth cookie
      (preserves `frontend/src/platform/api/client.ts` `headers.delete('X-User-ID')` + `same-origin`
      cookie rule; coordinates owner scoping with `M-002-A`'s persisted work-item symbol reference),
      per-submission Backend out-of-list source approval gate, one-shot structured
      manual / `.json`/`.csv`/`.xlsx` (including manual Vietstock Finance `.xlsx` exports) /
      `https://` link+metadata (no scraping, no PDFs), `Rejected` vs `Needs attention`, and `vi-VN`
      Z3 provenance desk replacing mock `DataSourcesDialog`.
    - **`M-002-C`** (`specs/pitches/M-002-C-admitted-provider-market-and-fundamentals.md`, `Cut`):
      `C1` (`SR-4.1.1`) folded into `M-002-A`; `C2` (`SR-4.1.2`, P1 company fundamentals) moved to
      Phase 2 Milestone `M-014`.
- **M-001 in delivery** (P0). Pitch ranking: 1) M-000-B frontend foundation (shaped),
  2) M-001 (in delivery), 3-4) M-002-A/B (draft shaped-draft), 5) M-000-A identity & session
  (draft shaped-draft, sequenced after M-002), 6-9) examples, 10) M-002-C (cut).
- **Spec 006** (`specs/006-m001-canvas-zones-and-chart`) = M-001 spec 1 covering slices S1 + S3:
  status Verified (gate 2026-12-17). **S2 (context on switch) is spec 2, not started.**
  Pitch says T001-T039 complete; docked workspace + ChartEngine + MSW mock prices exist in
  `frontend/src`; live story `ZoneLayout/S1-D1` stays the layout target in `design-lab`
  (product code must not import design-lab).
- M-001 design: DDR-001 decided (Option D "Insight Studio" workbench, Cool accent `#4E627A`
  default, English chrome + Vietnamese data, Be Vietnam Pro 500/600). DDR-002 decided for S3-D1.
  S3-D2 / S3-D3 stay proposed until the SR-1.3.5 amendment is approved.
  DESIGN_LOCK still says a 55% dock and price lines; it changes only at D9 - do not edit.
- 768 px layout, zone states, Lucide icons deferred at D7; glow tokens, cool accent token,
  zone controls, lifecycle status at D9 review. Screenshots/locks not edited by tasks.
- M-001 excludes SR-1.3.4 (chart-gate stays M-006). Chart uses MSW fixtures
  (`frontend/src/mocks/market/`, 13 PriceSeries fixtures), no production data feed.
- Spec 006 `tasks.md` counts 32 checked / 0 unchecked but prose still mentions open T026-T029 -
  the working tree has uncommitted edits; trust git diff not stale prose.
- Constitution 2.8.0 / doc-sync gate was deferred for spec 006; do not run it unless the task says so.

## 10. My operating rules (project, from AGENTS.md)

- Never edit the main working tree. Every edit goes in a named git worktree on the
  branch Phan assigns; if none is named, ask before writing.
- No commits, pushes, PRs or branch deletions without Phan's explicit approval for that action.
  Never touch main/master. Leave `.github/prompts` deletions alone; never stage unrelated changes.
- Keep secrets out of code/logs/output; `.env` is local only.
- Layers: routes -> services -> repositories -> DB, factories for wiring; all data access via
  `src/data/repositories/`; `db.command("listCollections")`, not list_collection_names().
- Config loader order: base YAML -> config.{APP_ENV}.yaml -> env -> Key Vault;
  respect CONFIG_ENV_OVERRIDE_MODE. Structured logging, never print.
- Frontend: Vite + Vitest; VITE_* only; fetch only in platform/api and platform/stream;
  no socket.io-client/WebSocket/EventSource; modules `features/` + `platform/`; shell `app/`;
  shared UI `design-system/`; dependency direction app -> features -> platform/design-system;
  no sibling-feature/deep imports; only platform talks to Backend.
- Change is done only when relevant tests are green; before commit run tests + `git diff --check`.
- Scoped instruction files under `.github/instructions/` must be read before editing matching files.
- Product PRs/review gate: ask "does this make the path more complete, the domains more
  coherent, or the Intelligence Loop tighter?"

### AGENTS.md refresh record (2026-12-17, after the v1 of this memory)

- Frontend governing docs now include `docs/domains/frontend/TECHNICAL_DESIGN.md`
  "3.6 Wide insight studio (Current, spec 006)".
- Wide Research Sandbox (spec 006, 1440 px and wider) = `app/layout/DockedWorkbench` +
  `features/canvas`; prices go through `platform/chart` `ChartEngine`; `frontend/design-lab`
  is the reference and product code does not import it.
- New skill: `storybook-design-reference` - open the live story a pitch design row names
  before specify or UI work.
- Constitution Principle VIII design-reference gate: before specify/UI work on a claimed
  design row, open the live story the pitch names and its source; scope table + story that
  stays + withdrawn task with no checkbox + browser pass against the story-parity list.
  Update pitch from the sync gate and the corrected spec after verify; do not copy an
  in-progress reading into the pitch during specify or implement.
- Working tree additionally shows `docs/domains/frontend/ARCHITECTURE.md` and
  `docs/domains/frontend/TECHNICAL_DESIGN.md` changed.

### Gotchas / lessons learned

- **Mermaid `sequenceDiagram` semicolons (2026-12-30):** Never use literal `;` inside
  Mermaid `sequenceDiagram` message labels, `Note` text, or transition labels. Mermaid
  treats `;` as a statement delimiter (`NEWLINE`), breaking the parser on the remainder of
  the line (e.g., `docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md` §2 line 34:
  `AI-assisted; never mutates Core`). Use `,` or `—` instead (or `#59;` only if a literal
  semicolon is required). After editing Mermaid blocks in Markdown, scan all `mermaid`
  fences in the edited file for `;` and balanced `alt`/`opt`/`loop`/`end` blocks.

## 11. Where this live memory lives

- **Canonical (versioned):** `.agents/memory/lead.md` at the repository root. It first goes
  onto `features/m001-adaptive-visual-canvas` (local commit; Phan brings it to `main` by PR).
  Branches cut from `main` after that carry it automatically.
- **Fallback mirror (older branches):** `C:\Users\Dell 7470\Documents\dphan\wt-lead-agent-memory\.agents\memory\lead.md`
  - worktree `wt-lead-agent-memory`, branch `wt/lead-agent-memory`.
- **Rulebook pointer:** `AGENTS.md` section "Lead agent live memory".

## 12. Change log

| Date | Revision | What changed |
|---|---|---|
| 2026-12-17 | v1 | Created from product study: Product v1.8.3, SRS 0.3.4, IA v1.0.3, Journeys v1.0.4, Governance 0.6; current delivery snapshot. |
| 2026-12-17 | v2 | Declared live memory; added load/update protocol; recorded AGENTS.md refresh (TECHNICAL_DESIGN 3.6 wide insight studio, DockedWorkbench/ChartEngine, storybook-design-reference skill, design-reference gate); refreshed worktree state to 15 modified + 1 untracked. |
| 2026-12-17 | v3 | Added a short "Lead agent live memory" pointer to `AGENTS.md` in this worktree (`wt-lead-agent-memory`), approved by Phan. Uncommitted; fresh sessions loading the main-tree AGENTS.md will see it only after the change lands there. |
| 2026-12-17 | v4 | Memory moved into the repo: `.agents/memory/lead.md` added on `features/m001-adaptive-visual-canvas` with the AGENTS.md pointer (Phan-directed local commit, to be PR'd to main). Protocol now repo-relative with the `wt-lead-agent-memory` copy as fallback. |
| 2026-12-18 | v5 | Recorded M-002's clarified symbol-intake and user-provided data scope, J-TFI-1.1 provisional flow/wireframe, existing SRS coverage gaps, selected Approach C, and task-only PO authorization for the current local checkout. |
| 2026-12-18 | v6 | Resolved OI-6 in the SRS and ADR-SYS-004: confidence means valid and machine-readable ingress, providers use a pre-defined list with user approval outside it, and licensing/redistribution is deferred. |
| 2026-12-19 | v7 | Refined M-002 SRS baseline to 0.3.7: SR-4.2.1 symbol attachment, SR-4.4.1–4.4.4 provider/user ingress and outcomes, SR-9.1.1 evidence capture, and SNR-4.1.1 ingress/persistence validation. Updated Journeys v1.0.11 and traceability baselines. |
| 2026-12-19 | v8 | Reconciled the M-002 documentary baseline: Product v1.8.5, Journeys v1.0.12, IA v1.0.4 and SRS 0.3.7; removed the stale coverage-gap note and explicit M-002 boundaries. Restored the SRS 0.3.4 revision entry and aligned metadata. |
| 2026-12-21 | v9 | Shaped M-002 into three vertical shaped-draft pitches (`M-002-A`, `M-002-B`, `M-002-C`) with PO approval, updated Product v1.8.6 and `specs/pitches/README.md` ranking (M-002-A/B/C ahead of M-000-A), and recorded `client.ts` pre-auth `HttpOnly` cookie and free Vietnam quote+EOD decisions. |
| 2026-12-22 | v10 | Reconciled M-002 pitches, Product v1.8.7, SRS 0.3.8, Journeys v1.0.13, and `specs/pitches/README.md` with the `vietnam-market-data-providers` assessment `go` decision (Option B): consolidated EODHD Vietnam symbol directory (`SR-4.2.1`) + on-demand 1Y EOD/daily close (`SR-4.1.1`) into `M-002-A` (2 wk), kept manual Vietstock `.xlsx` uploads in `M-002-B` (2 wk), marked `M-002-C` `Cut`, and moved deferred `SR-4.1.2` (P1 fundamentals) to `M-014`. |
| 2026-12-22 | v11 | Closed `vietnam-symbol-list` assessment `go` (Option B; refreshed `research.md` `medium`, `problem.md`, `concept.md`, `decision.md`) and reconciled `M-002-A` (provisional 2–3 wk), `M-002-B` cross-ref, `specs/pitches/README.md`, Product v1.8.8, SRS Draft 0.3.9, Journeys v1.0.14, and `specs/spec-traceability.yaml`: accepted ~586-ticker EODHD `VN` subset for initial personal MVP if `HOSE` + key targets resolve, added benchmark indices (`asset_type='index'`), added persisted symbol reference on an existing Backend work item (candidate `sessions.focused_symbols`/`linked_symbol_ids`; `ADR-FRONTEND-003` unchanged), and flagged `SymbolsService`/`SymbolRepository` regex/error hardening in `A1`. |
| 2026-12-30 | v12 | On worktree `wt-m002-doc-refinement`: elevated AI Agents (in-process runtime) and AI Model Providers (advisory-only via `ModelClientFactory`) into the generic request lifecycle and aligned cross-domain architecture/realization views (`RUNTIME_AND_INTEGRATION_FLOWS.md` v1.4, `backend/ARCHITECTURE.md` v0.5, `SYSTEM_OVERVIEW_AND_BOUNDARIES.md` v0.8.14, `agent/ARCHITECTURE_DESIGN.md` v1.4, `backend/TECHNICAL_DESIGN.md` v0.6), reconciling retiring `[Current]` direct tool reads (`SymbolRepository`/`DataManager`) against `[Target]` service-mediated governed tool reads. |
| 2026-12-30 | v12 | Recorded Mermaid syntax gotcha in §10 (no literal `;` inside `sequenceDiagram` labels/notes; scan edited `mermaid` fences for `;` and balanced blocks) after fixing parse errors in `docs/architecture/RUNTIME_AND_INTEGRATION_FLOWS.md`. |
| 2026-12-30 | v13 | Established `docs/architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md` (v0.8.15) as scoped governing architectural parent of `docs/domains/backend/ARCHITECTURE.md` (v0.6) (`Product/SRS > Accepted ADRs > SYSTEM_OVERVIEW_AND_BOUNDARIES.md > backend/ARCHITECTURE.md > backend/TECHNICAL_DESIGN.md`, `docs/openapi.yaml` for REST schemas); added symmetric §1.6 registration and §4 5-layer-to-C4-L3 correspondence table; fixed two parent-doc drifts uncovered during audit (`investment_stages` stored authoritative `stage`/`track` in §4.2, and `ADR-SYS-001` BFF `HttpOnly` cookie flow replacing stale browser `Bearer JWT` in §4.9 Figures 7–8). |
| 2026-12-30 | v14 | Matured `docs/architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md` from v0.8.15 to **v1.0**: established enduring System Architectural Principles (`AP-1`–`AP-8`) in §1.5 distinct from Settled Decisions and `.specify/memory/constitution.md` Principles I–VIII; expanded §4.5 into full `arc42 §4` Solution Strategy (`§4.5.1` Phase 1 thesis + Goal-to-Strategy matrix with ADR ratification gates, `§4.5.2` role-grouped system pattern catalog, `§4.5.3` Phase 1 strategic tradeoffs, strangler roadmap Figure 7, and extraction triggers, renumbering §4.9 Figures to 8–9); symmetrically registered all four domain architectures (`backend`, `frontend`, `agent`, `data`), Constitution, and `docs/openapi.yaml` in §1.4/§1.6/§5.2; deduplicated §6 to meta-document rationale; normalized canonical `Product` terminology across normative sections; preserved 100% of §1–§8 section anchors. |
