> [!WARNING]
> **ARCHIVED ONE-OFF SNAPSHOT (2026-12-22) — NON-AUTHORITATIVE.**
> Superseded by .agents/memory/knowledge.md, .agents/memory/state.yaml, and .agents/memory/gotchas.md.
> Do not load or update this file during active development.

# Project Memory Export — DP Stock Investment Assistant

> Memory last updated: 2026-12-22 · Live snapshot refreshed: 2026-12-22

> Portable long-term memory for Muse (or another AI agent). Prepared 2026-12-22
> from a full context sweep starting at the repository root `README.md`.
> Repository: `d-dragon/dp-stock-investment-assistant` (GitHub, public)
> Branch at export: `features/m002-data-hub-ingestion` @ `c788e56`
> (3 commits ahead of `main` @ `88d7621`, clean tree)
> Product Owner: Phan Duy. GitHub account: `d-dragon`.
>
> **How to import:** give this file to the new Muse account and say:
> "Remember this as the categorized project memory (long-term + short-term layers) for dp-stock-investment-assistant.
> Treat dated delivery facts as a 2026-12-22 snapshot and re-verify volatile facts
> (branch, HEAD, PR/issue state, doc versions) against the repo before acting.
> The repository documents named in §2 outrank this export; this export outranks
> your general assumptions about the project."
>
> This file contains no secrets. Never add credentials, `.env` values, or tokens to it.

---

## Memory categories — long-term vs short-term

This memory is categorized into two layers (Emily's instruction, 2026-12-22).
Every section below is tagged with its category. When importing, keep both
layers and keep them distinct.

### Long-term memory — durable, slow-changing
What the project *is* and how work on it is governed. Changes only when a
verified, durable decision lands (PO-approved doc baseline, Accepted ADR,
verified delivery, changed operating rule). Sections: **§1 product/ontology,
§2 document authority, §3 roadmap, §4 requirements & governance + agent
rules, §5 ADRs, §6 codebase & stack, §9 stale-doc warnings, §10 working
agreements.** Doc *versions* inside long-term sections are dated references —
re-check them, but the structure they describe is durable.

### Short-term memory — volatile, dated, expires
What is true *right now*: active branch/HEAD, delivery snapshot, GitHub
counts, current milestone focus, open decisions, next-step queue, live
snapshot, dated updates log. Sections: **§7 delivery state, §8 M-002 active
focus** (its scope/decisions are durable candidates; its branch state, open
decisions and queue are short-term). Every short-term fact carries a date;
re-verify before acting. Short-term entries expire when superseded — replace
them, don't accumulate contradictions.

### Promotion, demotion, expiry rules
- **Promote short-term → long-term** when a fact becomes durable: a pitch is
  bet/placed, a spec is verified, an ADR is Accepted, a PO decision is made,
  a doc baseline is approved. Rewrite it into the owning long-term section and
  remove/close the short-term entry.
- **Demote long-term → short-term (or §9)** when a durable statement is proven
  stale or superseded: mark it in §9 with the date and what replaced it; never
  silently keep both versions as active.
- **Expire short-term** entries that are resolved or older than their review
  point: the daily memory sync refreshes §7/§8 snapshot facts and the live
  snapshot; unresolved items stay with their original date so staleness is
  visible.
- The daily sync updates short-term memory freely; it touches long-term
  memory only for verified durable changes, and reports those to Emily.

---

## 1. [Long-term] What the product is

A **Cognitive AI-powered Investment Workspace** for Vietnamese retail investors
and active traders. Vietnam-first (HOSE/HNX/UPCoM), globally extensible.
Process over prediction: no "beat the market" / alpha claims, no automated
order execution, no social/copy trading, no tax or formal financial advice
(out of scope at least through v1.5).

Two cooperating layers:

- **Platform** — Adaptive Workspace + UX/UI, AI Agents + Memory + Tools,
  Data/Information with provenance. Enables work; owns no investment meaning.
- **Investment Core** — Insights, Thesis + Principles, Decision + Journal,
  Portfolio, Monitoring. Holds investment meaning.

Lifecycle (a path across domains, not one entity's state machine):
**Insights → Thesis → Decision → Portfolio → Monitoring → Journal**, with an
Intelligence Loop (outcomes + Journal feed Thesis and Memory). Backward moves
allowed with a recorded reason.

Primary persona: **TFI — Techno-Fundamental Investor**. Fundamentals decide
*what* to own (moats, pricing power, solvency, capital allocation); technicals
(structure, VSA/Wyckoff, Volume Profile, VWAP, stage analysis) time
entries/adds/stops. "Techno" also means deliberately AI-native. Secondary:
Active Retail Investor (process variant, heavier writing/Case use). Learning
Investor later; Mentor/Reviewer future.

Problems solved: information asymmetry, cognitive overload, single-lens
myopia, emotional/process drift.

Product principles: complement over containment; Platform enables / Core
means; Case is a thread, not a god; lifecycle integrity; evidence over opinion
(provenance + confidence first-class); Dual-Track; Multi-stance Thesis;
closed-loop learning; cognitive respect; lean delivery; progressive
intelligence (skeleton first).

**Capability gate:** does it make Insights → Working Thesis → Decision gate →
Portfolio more completable/understandable for a Vietnamese retail user in this
phase? If not, it stays on the reserved charter backlog
(`docs/system/PRODUCT_CAPABILITIES[Reserved].md` — north-star, never a
parallel backlog or truth).

Trust boundaries: AI is advisory only. Final stances, Decisions and Journal
are user-owned; accepted AI output is tagged AI-assisted and carries
provenance. Per-user Memory is private. Research must never silently mutate
Portfolio risk.

### Ontology (Product §4.6 — the only normative statement, frozen 2026-09-24)

1. **Decision gate** = explicit pre-mortem checklist promotion gate between
   Track A Research Sandbox and Track B Execution Portfolio. Not a Thesis
   state. Checklist fixed when the gate opens; Pass needs every mandatory
   item met; Fail lists unmet items. Open: who authors items / default set.
2. **Pass / Fail** are outcomes; **Revise** is the action after Fail. There is
   no Fail button — the gate offers "Pass → Position" and "Revise". Fail keeps
   a Decision record (outcome + unmet items) and returns to Working Thesis.
3. **Position** = Track B execution-risk object (size, stop, official book),
   created **only** by Pass, always with its Decision record. Fail never
   creates a Position and never mutates Portfolio risk.
4. **Thesis:** before Pass = **Working Thesis** (Sandbox, incl. after
   Fail→Revise); after Pass it attaches to the Position as "why we hold".
   **Living Thesis** is a capability name (versioned, parallel Bull/Bear
   Multi-stance), not a state or stage.
5. **Investment Case** = optional narrative binder / dossier thread. Can start
   anytime (often at Thesis); not born at Pass; not the Position; never
   required. Pass may attach a Position to an existing Case or offer
   "Start a Case for this Position". Case-on/off is independent of Pass/Fail.
6. **Thesis ≠ Position ≠ Case.**

### Dual-Track and zones

- **Track A Research Sandbox** (screen/chart/model/draft; never mutates
  official risk) vs **Track B Execution Portfolio** (holdings, P&L, risk
  budget, sizing). Both always visible; promotion only via the Decision gate.
  Dual-Track ≠ Multi-stance (Bull/Bear lives inside the Thesis).
- **Z1 Left sidebar:** narrow, status only, no hotspots/chips. Shows Dual-Track
  A/B (active marked) + 4 lifecycle stages (current marked). Track ≠ stage.
  Stage moves via Z3 CTAs ("Continue to Working Thesis", "Go to Decision gate").
- **Z2 Top chrome:** thin context strip — compact symbol switcher, active Core
  domain, Position cue after Pass, Case chip only when Case-on, right-corner
  utilities slot (TBD). Never holds main work; never includes Z1.
- **Z3 Main workspace (wide):** the active Core object (Insight, Working
  Thesis + Multi-stance, Decision gate, Position). On Track A a docked
  price-chart market anchor shares Z3 (exploratory, not a domain/stage); at
  the gate the chart yields/collapses and named levels travel on Pass; Track B
  does not auto-apply the chart rule.
- **Z4 AI companion:** explain/draft/retrieve; never replaces Core objects.
  Generated UI only in Z4 or draft Z3, never writes Core; promotion only by
  explicit user action (SR-1.3.3, P2/Future).
- Default landing: Insights. One Adaptive Workspace pre/post-Pass; Case is an
  overlay, never a second layout. Zones are conceptual rooms, not
  screens/routes/components. Layout lock: IA map §2.6 (PO-locked 2026-09-23).
- Journeys: J-TFI-1 Pass→Position (W2b Insights+chart → W3b Working
  Thesis+chart → W4 gate → W6 Position); J-TFI-2 Fail→Revise (W5, no
  Position). M-002 adds J-TFI-1.1 / W2b symbol-intake concept (provisional,
  not a Figma frame or design lock).

### Language, locale, formats

- **UI chrome in English** via `t()` (buttons, tabs, zone titles, tooltips,
  placeholders, status, "AI"/"Verified"/"Sample" tags, chart "Today").
  **Market data/labels, insight/evidence content, AI answers and descriptive
  sample sentences in Vietnamese.** (PO decision 2026-12-15, ADR-FRONTEND-005
  amended, Constitution VIII. Older SRS text saying "launch UI is vi-VN" is
  superseded — see §9.)
- Numbers/dates `vi-VN`, timezone `Asia/Ho_Chi_Minh`: prices in thousands of
  VND, two decimals, dot decimal (`25.30` = 25,300 ₫); percent with dot
  (`+6.98%`); volume whole shares with comma grouping (`1,234,500`), never
  the price formatter; ₫ totals comma grouping (`25,300,000 ₫`); dot is only
  decimal, comma only thousands grouping; dates standard vi-VN. One formatter
  owns the rules. Fonts must cover Vietnamese diacritics (Be Vietnam Pro
  500/600 in the design pilot).
- Frontend must not compute VN price bands (reference/ceiling/floor shown "as
  supplied by the Backend"); chart library attribution required (SR-1.3.5).

## 2. [Long-term] Document authority — one home per fact

Fix the owning document, not the copy. Conflicts trigger reconciliation,
never silent override.

| Document | Version at export | Owns |
|---|---|---|
| `README.md` | unversioned Developer Portal | Entry point only; **not** authority |
| `docs/system/PRODUCT_SPECIFICATION.md` ("Product") | v1.8.5, 2026-12-19 | Vision, model, personas, lifecycle, only glossary (§0.2), only normative ontology (§4.6), roadmap Milestones (§5.3). No tech detail |
| `docs/system/CONCEPTUAL_IA_MAP.md` | v1.0.4, 2026-12-19 | Zones, layout lock (§2.6), domain placement |
| `docs/system/USER_JOURNEYS_WITH_WIREFRAMES.md` | v1.0.12, 2026-12-19 | Journey/step/frame IDs and flow; frame layout/text = `frames.json` → Figma |
| `docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md` (Master SRS) | Draft 0.3.7, 2026-12-19 | System outcomes, cross-domain qualities (SR-/SNR-) |
| `docs/system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md` | Draft 0.6 header / 0.5 control | Requirements method, roles, change control |
| `docs/architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md` | 0.8.10, 2026-12-19 | Container topology, boundaries, transport, ELT boundary |
| `docs/architecture/DECISIONS/` (ADR-SYS-001..005) | see §5 | Architecture decisions |
| `docs/domains/frontend/ARCHITECTURE.md` / `TECHNICAL_DESIGN.md` + `DECISIONS/` | 0.3.7 / 0.6, 2026-12-17 | Frontend boundaries, stack baseline, Target vs Current |
| `docs/openapi.yaml` | — | API schema shape (prevails for schema) |
| `.specify/memory/constitution.md` | 2.9.0, amended 2026-12-17 | 8 non-negotiable principles; supersedes local defaults |
| `AGENTS.md` (root) | — | Bot rulebook: safety, repo map, commands, scoped instructions |
| `frontend/AGENTS.md`, `.github/instructions/*` | — | Scoped coding rules; read matching file before editing |
| `.agents/memory/lead.md` | v8, 2026-12-19 | Lead-agent live working memory; **non-authoritative**, never overrides docs |
| `docs/research/`, `docs/study-hub/`, `*_PROPOSAL*`, capabilities charter | — | Non-authoritative input only |

Naming: **"Product"** = the Product Specification document. **"Spec"** = only
a Spec Kit `spec.md`. `docs/` = long-lived baseline; `specs/` =
delivery-scoped evidence; `.specify/` = Spec Kit runtime, never canonical
evidence. Promote `specs/` → `docs/` only after verification. Precedence for
IDs/ontology/flow: **Product > IA > Journeys**.

Reading order for a new agent: `README.md` → `AGENTS.md` →
`.agents/memory/lead.md` → Product → IA map → Journeys → Master SRS →
architecture overview + ADRs → the pitch/spec for the current task → scoped
instructions for files you will touch.

## 3. [Long-term] Roadmap (Product §5.3; IDs stable, never renumber/reuse)

- **Phase 1 MVP** (Insights→Thesis→gate→Portfolio): **M-000** P0 Platform
  foundation (identity + FE shell; Pitch A auth lands *after* M-002, Pitch B
  FE foundation, Pitch C deferred) → **M-001** P0 Adaptive Visual Canvas →
  **M-002** P0 Vietnam-first symbol intake + sourced evidence/provenance →
  **M-003** P0 Insights foundation → **M-004** P0 Dual-Track Workspace IA →
  **M-005** P0 Living Thesis Builder v1 + Multi-stance → **M-006** P0 Basic
  Decision gate + checklist (owns SR-1.3.4 chart-yield) → **M-007** P0 Basic
  Portfolio + Position after Pass (+ optional Case link); **M-008** P1 Basic
  AI Reasoning Assistant; **M-009** P1 Saved layout presets.
- **Phase 2 v1:** M-010 Monitoring signals+drift, M-011 event briefings,
  M-012 Journal foundation (all P0); M-013 AI Memory, M-014 company 360° (P1).
- **Phase 3 v1.5:** M-015 industry 360°, M-016 Behavioral Mentor (P0);
  M-017 Thesis versioning, M-018 sizing+risk overlay, M-019 macro drivers (P1).
- **Phase 4 v2+:** M-020 autonomous drift/invalidation, M-021 micro-to-macro
  (P0); M-022 multi-factor scoring, M-023 Active Long-Term Memory,
  M-024 global data extensibility (P1).

Warning: README §6.2 engineering themes "M3–M7" (LTM RAG, multi-agent, quant,
AKS, mobile) are **not** Product Milestones. Current work is Product **M-002**.

Success metrics: adoption (active threads/Cases, % reaching Journal/close,
retention), process quality (Thesis updates pre-Decision, % Decisions with
rationale, Journal completion), learning (revisits, repeated-error reduction,
Memory utilization). Timeline targets in Product §5.2 are planning targets,
not commitments.

## 4. [Long-term] Requirements & delivery governance

Chain: **Product (Milestones) → Pitch (`specs/pitches/M-nnn-<slug>.md`) →
SRS lines → Spec Kit slice (`specs/NNN-<slug>/spec.md → plan → tasks`) →
code + tests.** Intent flows down, evidence flows up. Each layer cites only
the layer above by ID, never restates. SRS never cites Milestones/pitches.
The pitch header's Milestone field is authoritative over the roadmap's
Pitches cell. `specs/pitches/` belongs to the governance method, not Spec Kit.

- IDs: Milestone `M-nnn`; master SRS `SR-x.y.z` / `SNR-x.y.z`; domain SRS
  `FR-/NFR-`; journeys `J-TFI-n`, branches `J-TFI-Bn`, frames `Wn/Wnb`;
  design rows `Sn-Dk` (Tier D); `DDR-nnn`; `ADR-SYS-/FRONTEND-/AGENT-nnn`;
  pitch slices `Sn`/`Bn`; acceptance rows like `B3-D4`; tasks `Tnnn` scoped
  to a spec. Never renumber/reuse; deprecate/supersede. Priorities P0–P3.
- EARS authoring: one requirement per line ("The system SHALL…"), `→` pointers
  to Product/IA/Journeys/ADR sections; *(draft)* marks non-final lines.
  Acceptance (Given/When/Then) lives **only in slices**;
  `[NEEDS CLARIFICATION]` blocks planning.
- Each SR/SNR belongs to at most one active pitch ("partly" / "closes");
  pitch lines must be a subset of its Milestone's SRS IDs. Pitch = one page
  per bet; **appetite is a fixed time budget — scope is cut to fit, not the
  reverse.** Pitch statuses: shaped → bet → in delivery → delivered/cut.
  Ranking (`specs/pitches/README.md`) is betting order by Rank only; RICE is
  advisory. Re-rank only at a betting table.
- Traceability: only P0/P1 rows in `specs/spec-traceability.yaml`; status
  `analyzed → planned → implemented → verified`; a slice is done only when
  all its IDs are verified. Reverse links are script-generated — **never
  hand-edit**. Gate: `python scripts/sync_spec_status.py --gate` (CI
  `.github/workflows/spec-trace.yml`); regenerates `specs/spec-sync-status.md`,
  SRS reverse reports and the pitch-trace block; fails on a must-have row
  with no spec, a nonexistent row ID, or spec Status ≠ derived status.
  Deferred-to-later-Milestone rows are not orphans; unclaimed slice = warning.
  Slice `spec.md` front matter: `pitch, slices, rows, deferred_rows`
  (+ optional `ddr:`). Tag tasks with row IDs; put row IDs in test names.
- Spec Kit flow: specify → clarify → plan → tasks → analyze → implement →
  verify. Quality-gate cycle after spec→plan and plan→tasks
  (consistency → fix by severity → verify → sync long-lived docs). Doc-sync
  gate after plan/implement/verify. Keep sessions compact between phases.
  Method: `docs/spec-driven development (SDD)/spec-kit HOW-TO.md`.
- Change control: trigger → classification (Major/Minor/Patch) → impact map →
  **PO approval** → baseline → downstream sync → verification. No long-lived
  doc edit without an approved plan.
- Roles: PO = Phan Duy (approves Product/Milestones/IA/Journeys, plans,
  betting order, baselines, every commit). Requirements & Delivery Lead =
  Chief of Staff bot; Software Architect, UX Designer, Software Engineer /
  Coding Orchestrator, Traceability Manager, Research Analyst = bots.
  People decide, agents draft/verify.
- Design workflow (Constitution VIII): pre-spec design rows `Sn-Dk` are
  *proposed* (never "deferred" unless the row actually moves) until a slice
  spec lists them in `rows:`. A DDR records a design choice; it is not a
  requirement source. Code/specs never depend on Figma. `DESIGN_LOCK`,
  `DESIGN_SYSTEM`, `tokens/source` change only at D9 after verification (or
  PO-approved plan). Before specify/UI work on a claimed row, open the live
  Storybook story the pitch names and its source; `frontend/design-lab` is
  reference only, product code must not import it. Story-parity list +
  browser pass go in `review.md`. Update a pitch only after verify/gate.

### Constitution (2.9.0) — 8 non-negotiable principles, condensed

I. Spec-driven traceable delivery (recorded deferral ≠ waiver).
II. Layered boundaries/ownership (routes→services→repositories→DB, factories/
protocols; checkpointer = short-term memory only; structured output excluded
from STM). III. Evidence-grounded finance (no invented prices/metrics/
certainty; provenance/source/time/freshness/license/degraded state preserved;
TradingView viz ≠ canonical evidence). IV. Prompts/memory/fine-tuning control
behaviour, not truth (memory = preferences/session; retrieval = sourced docs).
V. Deterministic tools, contracted interfaces (tools fetch/compute, model
interprets; route-filtered, policy-admitted tool surfaces; normalized typed
source-attributed results; OpenAPI/SSE kept in sync). VI. Testability/
observability first-class. VII. Secure, simple, reversible, least privilege.
VIII. UX-UI design feeds specs, doesn't replace them (see above).
Golden rules include: start from governing artifacts; protect secrets;
executable evidence first; structured logging, safe errors, no silent
failure; additive/backward-compatible migration; small focused reviewable
changes. Status vocabulary Draft/Clarified/Planned/Implemented/Verified/
Backfilled/Superseded; Current/Target/Planned/Gap labels are not
interchangeable — verification alone doesn't promote Target→Current.

### Agent operating rules (AGENTS.md — obey these)

- **Work only on the branch Phan assigns; if none is named, ask before
  writing. Never touch `main`/`master`.**
- **Default: edit in a named git worktree** on the assigned branch. Editing a
  primary worktree only with Phan's explicit current-task authorization, only
  the requested files, after inspecting `git status` + target diff and
  preserving pre-existing changes. (A commit message on the M-002 branch says
  agents may work on the main worktree — that does **not** override this rule.)
- **No commits, pushes, PRs, or branch deletions without Phan's explicit
  approval for that action.** Don't stage unrelated changes (especially the
  existing `.github/prompts` deletions). Before committing: relevant tests +
  `git diff --check`.
- Secrets out of code/logs/output/fixtures; `.env` is local only, use
  `.env.example` for keys.
- Load `.agents/memory/lead.md` at the start of development work on a working
  branch; update it after work that changes state/decision/constraint (dated
  changelog, volatile facts marked "as of date/commit"); don't commit/push it
  without approval. Its Windows fallback path is not portable.
- Read the scoped `.github/instructions/*` file before editing matching files
  (architecture `**`; backend/langchain `**/*.py`; frontend-react
  `frontend/**`; testing `tests/**`; infrastructure `IaC/**`; documentation
  `docs/**, specs/**`). Frontend work also follows `frontend/AGENTS.md` and
  the governing frontend docs — when code and docs disagree, follow the docs;
  stop and name the blocking document if a task would break an Accepted ADR
  or Target rule.
- Load `.agents/skills/<name>/SKILL.md` on demand, don't copy them. Don't use
  `speckit-git-commit`, `speckit-git-initialize`, or `speckit-taskstoissues`
  without Phan's approval (they commit or create issues). Spec Kit was
  upgraded to CLI 1.5.1 with the agy integration on the M-002 branch; the grok
  integration was removed (unsafe multi-install). An opt-in speckit **assess**
  extension (intake/research/define/shape/decide) was installed 2026-12-21.


## 5. [Long-term] Architecture decisions (ADRs)

- **ADR-SYS-001 Identity / per-user isolation — Accepted in part.** Auth0 OIDC
  (2026-10-13); backend validates JWT, records scoped to `sub`. Token storage
  = Backend-for-Frontend (2026-11-13): Flask confidential client, auth-code +
  PKCE, tokens server-side session only, browser gets opaque
  `__Host- Secure HttpOnly SameSite=Strict` cookie, same-origin SPA+API, CSRF
  on state-changing calls. **Open:** role→permission mapping. Today the code
  still uses caller-set `X-User-ID` — requirement not yet met.
- **ADR-SYS-002 Decision gate — Proposed stub.** Atomic Pass write (Decision +
  Position both/neither), immutable/append-only Decision records, idempotency;
  Mongo replica-set transaction vs Decision-first+repair undecided. Mongo is
  standalone, not in Helm, `mongo:5.0` (EOL 2024-10-31).
- **ADR-SYS-003 Backend modular monolith — Proposed stub.** One deployable,
  internal modules; agent in-process (movable) vs separate service undecided;
  placeholder agent container fate undecided.
- **ADR-SYS-004 Data pipeline & records — Accepted** (2026-10-13, amended
  2026-12-18/19). ELT/medallion raw→conformed→curated (bronze/silver/gold) in
  one store + cached live path; gold naming must not label session
  analyses/ideas/vector memory as Thesis/Position/Insight. Pre-defined
  Vietnam-first provider list; out-of-list sources only after explicit user
  approval. "Confidence" = valid machine-readable ingress or validated
  link+metadata, **not** financial accuracy. Licensing/redistribution deferred.
- **ADR-SYS-005 External AI agent access — Proposed stub, future only.**
  Default no Phase 1 access vs backend-owned MCP read-only with user sign-in,
  writes as proposals confirmed via the gate, AI-assisted labels.
- **Frontend ADRs 001–005, 007, 008 Accepted** (modular app; modernize
  foundation — Vite/Router/panels/Zustand/TanStack Query/Tailwind+Radix/
  OpenAPI types/Vitest, Socket.IO retired; URL-owned shareable state;
  ChartEngine adapter; i18n seam; design tokens; MSW+Storybook).
  **006 GenUI registry Proposed/Future.** DDR-001 (S1-D1 Option D "Insight
  Studio", accent `#4E627A`, English chrome + Vietnamese data, Be Vietnam Pro)
  and DDR-002 (S3-D1) decided; S3-D2/D3 proposed pending SR-1.3.5 amendment.
- **Agent ADRs:** 001 layered LLM Accepted; 002 skills prompt composition,
  003 externalize/version prompt assets, 004 thin tool gateway, 005
  structured-output/response-tool — Proposed (constitution mandates several
  of their patterns anyway; treat status labels carefully).
- Architecture quality goals, ranked: gate atomicity, per-user isolation,
  evidence integrity, degraded-never-wrong, offline testability. The agent
  must not import Core storage/DB; only the gate path writes Positions.

## 6. [Long-term] Codebase & stack (verified against manifests/code, 2026-12-22)

Repo map: `src/` backend · `frontend/` React SPA · `tests/` pytest ·
`config/` YAML + overlays · `IaC/` Docker/Helm/Terraform/CI-CD · `docs/`
long-lived baseline · `specs/` Spec Kit slices + pitches + traceability ·
`.specify/` Spec Kit runtime · `.agents/skills/` agent skills ·
`.github/instructions/` scoped rules · `scripts/` operator scripts.

### Backend (Python 3.10+; Docker/Studio 3.11, spec-trace CI 3.12)

Flask 3.1.1, flask-cors, flask-socketio (legacy, see §9), gunicorn in
`IaC/Dockerfile.api` (eventlet worker). LangChain ≥1.0, LangGraph ≥0.2.62,
`langgraph-checkpoint-mongodb==0.4.0`, langsmith, openai, semantic-router.
pymongo, redis, pandas, numpy, yfinance, pydantic, PyYAML, boto3.
pytest 8.4.1 + pytest-cov/mock.

- Entry: `src/main.py --mode {cli,web,both}` (default web, port 5000);
  `src/web/api_server.py` builds the Flask app, registers 7 blueprints under
  `/api` (ai_chat, conversation, session, workspace, user, models,
  service_health) + legacy Socket.IO chat events; `src/wsgi.py` for gunicorn;
  `langgraph.json` exposes the Studio graph `stock_assistant`.
- Layering: **routes → services → repositories → DB**, wired via
  `ServiceFactory` / `RepositoryFactory`; absolute imports from `src` root
  (stdlib → third-party → local); all data access through
  `src/data/repositories/` (~22 repositories + `MongoGenericRepository`,
  Redis `CacheBackend`); ~33 Mongo schema modules in `src/data/schema/`;
  `src/data/migration/db_setup.py` creates schema/indexes. Use
  `db.command("listCollections")`, not `list_collection_names()`. JSON APIs,
  one blueprint per domain, SSE via `Response` + `stream_with_context`,
  structured logging never `print` (startup banners still print — drift).
  Extend rather than mutate; composition over inheritance except
  `BaseService`, `MongoGenericRepository`, `CacheBackend`. Public APIs get
  type hints; comments explain *why*.
- Agent: `src/core/stock_assistant_agent.py` (`StockAssistantAgent`,
  LangGraph ReAct-style; prefers LangChain 1.x `create_agent`, falls back to
  deprecated `create_react_agent`). `src/core/agent.py` `StockAgent` is a
  deprecated alias — don't use it in new code. Tools go through the
  `src/core/tools/` gateway (descriptors, normalization, provider policy,
  mutation receipts; symbol normalization; TradingView viz).
- Models: multi-provider with fallback via `ModelClientFactory` — only
  `openai` and `grok` supported, default fallback sequence
  `["openai", "grok"]`. Model names in `.env.example` are example values,
  not guarantees.
- Short-term memory: LangGraph MongoDB checkpointer, gated by
  `langchain.memory.enabled` (defaults: summarize threshold 4000, max
  messages 50, keep 10, collection `agent_checkpoints`). Long-term/vector
  memory is roadmap; `memory_vectors_schema.py` exists but is not the feature.
- Streaming: **SSE over fetch is the current path.** `POST /api/chat` with
  `{"message", "provider"?, "stream"?, "conversation_id"? (UUID v4;
  deprecated `session_id` alias), "structured"?}`; `stream=true` returns
  `text/event-stream`. HTTPS+SSE only (SR-5.1.2); WebSocket lines SR-5.2.x
  are Superseded. Do not build new features on Socket.IO.
- Market data: Yahoo Finance on by default (yfinance), Alpha Vantage optional
  and off by default. SPA chart prices currently come from MSW/dev fixtures
  (spec 006) — no production price feed wired in the frontend yet.
- Config cascade (`src/utils/config_loader.py`): `config/config.yaml` →
  `config/config.{APP_ENV}.yaml` overlay (local / k8s-local / staging /
  production) → `.env`/environment overrides → Azure Key Vault (when enabled
  and configured). `CONFIG_ENV_OVERRIDE_MODE`: `all` (default local),
  `secrets-only` (default k8s-local/staging/production), `none`. Secrets only
  in `.env` / Key Vault. Compose default credentials are local-dev only.
- CORS default allows only `http://localhost:3000`; Vite dev relies on the
  `/api` proxy (see below). Credentialed CORS is not configured.

### Frontend (Node ≥26.13.0 enforced, engine-strict)

React 18.3.1 + TypeScript 5.9.3 on **Vite 6.4.1** (not CRA), react-router-dom
6, zustand 5, @tanstack/react-query 5, lightweight-charts 4, react-markdown,
react-resizable-panels, Tailwind. Vitest 5, Testing Library, MSW 2,
Playwright + axe, Storybook 10, ESLint 9, openapi-typescript.

- Structure: `frontend/src/app/` shell (router, providers, `layout/` incl.
  wide `DockedWorkbench` at ≥1440 px per spec 006), `features/` (`canvas`,
  `companion`, `models`), `platform/` (`api`, `auth`, `chart` with
  `ChartEngine`, `format`, `i18n`, `observability`, `stat-chart`, `stream`,
  `workspace`), `design-system/`, `mocks/` (MSW + market fixtures), `test/`.
  `frontend/design-lab/` is Storybook reference only — product code must not
  import it.
- Dependency direction: `app` → `features` → `platform`/`design-system`; no
  sibling-feature or deep imports; only `platform` talks to the backend;
  `fetch` only inside `platform/api` and `platform/stream`; no
  socket.io-client/WebSocket/EventSource; `VITE_*` env vars only (leave
  `VITE_API_BASE_URL` empty in dev so `/api` proxies to Flask :5000;
  `VITE_STREAM_IDLE_TIMEOUT_MS` is required). Prices only through
  `platform/chart` `ChartEngine`. Don't recommend CRA/Jest/`REACT_APP_*`/
  Socket.IO.
- Chat streaming client: `platform/stream/openChatStream.ts` POSTs
  `{...body, stream:true}` to `/api/chat`, parses SSE, single active stream
  with abort + idle timeout.
- API types generated from `docs/openapi.yaml`: `npm run gen:api` →
  `src/platform/api/generated/schema.d.ts`; CI fails on drift.
- Vite dev :5173 proxies `/api` → `127.0.0.1:5000` and serves dev-only market
  price fixtures for `GET /api/market/prices/{symbol}`. Docker frontend
  (node:26 build → nginx) serves host :3000 in compose.

### Infra & commands

MongoDB 5.0 + Redis 6.2 in Docker Compose (`api` :5000, `frontend` :3000,
`mongodb` :27017 — Windows override host 27034, `redis` :6379; `agent`
service is a placeholder health-check server with no published port — the
agent runs **in-process** in the API). Helm chart `IaC/helm/dp-stock`,
Terraform `IaC/infra/terraform` (Azure AKS/ACR), GitHub Actions:
`frontend-ci.yml`, `spec-trace.yml`, `build-push-dockerhub.yml`,
`create-backlog-issues.yml`. Production deployment/canary/Key Vault injection
are roadmap, not proven.

```powershell
# Backend (Windows/PowerShell primary; POSIX equivalents obvious)
python -m venv .venv; .\.venv\Scripts\Activate.ps1; pip install -r requirements.txt
docker-compose up -d mongodb redis
python src\data\migration\db_setup.py
python src\main.py --mode web          # API :5000 (--mode cli | both exist)
curl http://localhost:5000/api/health
# Frontend (Node >= 26.13.0)
cd frontend; npm ci; npm run dev       # Vite :5173, proxies /api -> :5000
npm test; npm run lint; npx tsc --noEmit; npm run build; npm run e2e; npm run gen:api
# Full stack / K8s / agent debugging
docker-compose up --build
helm upgrade --install dp-stock IaC/helm/dp-stock -n dp-stock --create-namespace -f IaC/helm/dp-stock/values.local.yaml
langgraph dev                          # Studio at 127.0.0.1:2024
```

### Testing & quality gates

- Backend: `$env:PYTHONPATH="$PWD\src"; pytest -v`; fast loop
  `pytest -m "not performance and not slow"` (markers: performance, slow,
  asyncio). **Coverage non-regression gate:
  `pytest tests/ --cov=src --cov-fail-under=56 -q`** (SNR-6.1.3, ratchet up).
  Tests mock network/LLMs/DBs; behaviour over implementation. ~50 top-level
  test modules + `tests/api|integration|unit|performance|security`.
  Root `test_agent.py`/`test_streaming.py` are ad-hoc, outside `tests/`.
- Frontend: `npm test` = Vitest with `unit` (jsdom) and `storybook`
  (Chromium + axe) projects. CI: `npm ci` → lint → `tsc --noEmit` →
  unit tests → build → OpenAPI drift check → build-storybook → axe →
  Playwright e2e (Node 26.13.1).
- Spec gate: `python scripts/sync_spec_status.py --gate` (Python 3.12).
  No Python lint/format tool is configured — PEP 8, don't add tools unasked.
- Testing strategy (`docs/testing/VERIFICATION_AND_TRACEABILITY_STRATEGY.md`,
  Draft 0.1): unit every slice; integration/contract where boundaries change;
  E2E for P0 journey steps; evidence per slice in `specs/NNN/checklists/`
  (command, pass/fail, commit, SRS IDs); tests name the SRS ID they prove.
  Release gate: all phase P0 IDs verified, no open `[NEEDS CLARIFICATION]`,
  coverage met. Operations policy doc is a skeleton (v0.0) — don't cite it
  as current practice.
- Not execution-verified at export: whether full pytest/Vitest suites pass on
  this branch, whether Helm/Terraform deploy cleanly, provider/model
  availability for `.env.example` values.

## 7. [Short-term] Delivery state at 2026-12-22 (snapshot — re-verify)

### Pitches (`specs/pitches/` — only 3 pitch files exist)

Ranking last re-ranked 2026-11-13; treat the table as stale (see §9).

1. **M-000-A identity-and-session** — draft/shaped-draft, appetite 2 wk
   proposed unconfirmed. Slices A1 sign-in/out, A2 expiry+isolation,
   A3 sessionRef — all unclaimed, no spec folders. Decided: Auth0, BFF +
   HttpOnly cookie, tokens backend-only, `sessionRef` = backend session id +
   conversation id (workspace > session > conversation). Role mapping still
   Proposed. Roadmap now sequences Pitch A auth **after M-002**.
2. **M-000-B frontend-foundation** — shaped (stale label; delivery mostly
   done). B0/B1/B2/B4 verified via spec 004; B3/B5 implemented via spec 005,
   **not yet verified**. Node 26 pinned, fresh FE rebuild, SSE client proven
   on MSW fixture.
3. **M-001 adaptive-visual-canvas** — **in delivery**, appetite 3 wk total
   (spec 1 = 2 wk, spec 2 = 1 wk). S1 canvas-zones-and-tracks (SR-1.3.1) +
   S3 docked-chart POC (SR-1.3.5, MSW mock prices) **verified** in spec 006,
   gate 2026-12-17. **S2 context-on-switch (SR-1.3.2) unclaimed, not
   started** (in-session only; cross-session waits on M-000-A). SR-1.3.4
   chart-yield belongs to M-006. No story-parity browser pass was run for
   spec 006 (2026-12-16 review).
4–8. M-002, M-003, M-006, M-007, M-009 rows are **EXAMPLE placeholders** —
   no pitch files, example appetites/RICE, not decisions.

### Specs

Roadmap-linked: `004-m000-b-frontend-foundation-core` **Verified** 44/44;
`005-m000-b-frontend-foundation-shell-qa` **Implemented, not verified** 58/58
(next-action candidate); `006-m001-canvas-zones-and-chart` **Verified**
(gate 2026-12-17; docked workspace ≥1440 px, Insight dock 45% capped
160 px/70%).
Legacy agent-domain (mapped to agent SRS): verified —
`agent-session-with-stm-wiring`, `stm-phase-cde`,
`tool-system-implementation-m2b.1/.2/.3` (tool gateway, symbol normalization,
Vietnam market + charts — **m2b.3 is explicitly NOT M-002 delivery**),
`002-tool-system-integration-verification`. Implemented, not verified:
`003-agent-structured-outputs`, `prompt-system-milestone1/2`,
`spec-driven-development-pilot`. `001-stm-domain-service-refactor` is
unmapped, plan only, apparently superseded.
Traceability: 14 registered features, 13 mapped; baselines agent SRS 2.9 and
system SRS 0.3.7 (specs 004–006). `specs/spec-sync-status.md` generated
2026-12-18 is the authoritative status summary. Task counts in some pitch/
spec prose disagree with the sync report — trust the sync gate.

### GitHub

35 open issues (68 total incl. closed; repo counter 39 includes PRs), mostly a
March 2026 architecture-backlog dump, untouched since 2026-03-18 — **not the
live tracker** (live tracking = pitches/specs/traceability). Many are
superseded by M-000-B/M-001 delivery (CRA→Vite, Vitest, TS conversion, React
Router) and #13 "WebSocket" contradicts the SSE-only decision; verify each
before acting. 4 open PRs, all stale Dependabot (#89–92, March 2026, old
base). No open feature PRs; the M-002 branch has no PR. Latest merged:
#136 market-data sync and #135 M-001 canvas, both 2026-12-17.

### Daily market brief pipeline (separate from product delivery)

`docs/sites/` is a published static hub (index, assets, templates,
`data/YYYY-MM/` shards, schemas, `sources.json`), canonical branch
`project-website-pages`, merged to `main` via PR #136. Source of truth:
`docs/sites/DAILY_MARKET_BRIEF_TASK_INSTRUCTION.md` v2.6.1. Phase 1 collector
= Grok automation + git/`gh` only; one 08:35 window = prior EOD + overnight +
pre-open; publishes day shard `d/YYYY-MM-DD.json`, ranked news `n/`, raw,
analysis `a/YYYY-MM-DD.md` (hub "Phân tích" tab), week + catalog; day file
via `gh api` Contents PUT, never stubs; sentiment sources FireAnt/F247/
newf319. Data in repo through 2026-12-17.

## 8. [Short-term] M-002 — the active focus

**Milestone:** P0, Vietnam-first symbol intake and sourced evidence with
provenance. The investor adds a Vietnam-listed symbol to Insights, provides
supporting information (manual entry / machine-readable file such as
JSON/Excel / validated web-link reference + structured metadata — **no remote
scraping**) or uses governed provider retrieval, then inspects basic accepted
evidence + provenance + ingestion outcome in **Z3**, under pre-auth simple
user-ID partitioning. Outcomes: **Accepted / Needs attention / Rejected**
(plus unresolved symbol, rejected out-of-list source); one-shot submission,
no in-flow resubmit/retry; only accepted evidence persists/exposes. No
Position is created; research never mutates Portfolio risk. Journey
J-TFI-1.1 / wireframe W2b is provisional, not a design lock. M-000 auth lands
after M-002; M-003 matures Insights capture.

**Approach C** (layered shaping, PO-selected 2026-12-18): flow study stays
non-authoritative → one-page pitch citing M-002 + approved SRS lines → slice
specs for testable acceptance → promote stable behaviour to long-lived docs
only after verification. No runtime/schema detail in the pitch body.

**OI-6 resolved** 2026-12-18, refined 2026-12-19: Phase 1 "confidence" =
valid + machine-readable ingress (JSON/Excel/spreadsheet) or validated link +
required metadata; **not financial accuracy**. Invalid/incomplete =
low-confidence or unaccepted. Provider licensing/redistribution deferred,
not a gate.

**SRS lines baselined in Master SRS Draft 0.3.7 (2026-12-19):**
SR-4.2.1 symbol search/resolve/attach; SR-4.4.1 approved-source ingestion
(pre-defined provider list, explicit user approval outside it, ADR-SYS-004);
SR-4.4.2 provenance (source + ingestion timestamp mandatory, observation
timestamp when available, never invented; confidence state); SR-4.4.3
evidence/provenance display; SR-4.4.4 user submission + outcome; SR-9.1.3
basic symbol-linked accepted-evidence record (fully M-002); SNR-3.2.2
pre-auth user-ID partitioning (fully M-002); SNR-3.3.1 + SNR-4.1.1 input/
ingress/persistence validation (P0); SR-4.1.1 current market-data retrieval
(P0); **SR-4.1.2 fundamentals P1 secondary — deferral undecided.** Excluded
to M-003: SR-9.1.1 matured Insights capture, SR-9.1.2 AI-assisted
attribution. To M-000-A: SNR-3.2.1 authenticated isolation. No M-002 evidence
contract in `docs/openapi.yaml` yet.

**Branch reality:** `features/m002-data-hub-ingestion` = 3 commits, 224 files,
**zero `src/` or `frontend/` application code** — docs + Spec Kit tooling
only. `b2bf50a` (2026-12-19) reconciled Product v1.8.5 / SRS 0.3.7 /
Journeys v1.0.12 / IA v1.0.4 / ADR-SYS-004 / traceability and added the
non-authoritative `docs/research/M-002-PITCH-FLOW-ARTIFACTS-STUDY.md`.
`31dad5a` (2026-12-21) Spec Kit CLI 1.5.1 + agy integration, grok removed,
skills moved to shared `.agents/skills/`. `c788e56` (2026-12-21) speckit
assess extension installed.

**No M-002 pitch in the repo yet.** A shaped-draft pitch was prepared outside
the repo on 2026-12-22 (`M-002-vietnam-symbol-intake-and-sourced-evidence-
DRAFT.md`, in Muse's workspace proactivity folder; not ranked, not a bet).
Proposed slices: S1 symbol attach + governed provider evidence (SR-4.2.1,
4.4.1–4.4.3, 4.1.1 partly); S2 user submission + outcomes (SR-4.4.4,
SNR-4.1.1, SNR-3.3.1); S3 basic evidence record, pre-auth partitioned
(SR-9.1.3, SNR-3.2.2). Rabbit holes: legacy `market_data` rows without
provenance (classify unsourced; never fake-backfill or delete), pre-auth ≠
authenticated isolation, m2b.3 ≠ M-002, W2b provisional (may need a pre-spec
design row / UX-UI loop before specify).

**Open PO decisions for M-002:** appetite and cost; SR-4.1.2 fundamentals
in or deferred; pre-defined provider list contents; whether a pre-spec
design row is needed; plus `[NEEDS CLARIFICATION]` items (symbol universe/
duplicates, manual-entry fields, file formats, link-metadata fields, source
attribution, ELT partial-failure, sync/async + cancellation, provenance
display fields, approval UX). Decision 2026-12-22: Emily chose to **keep the draft pitch outside the
repo for now** (option 2). Do not place it in `specs/pitches/` until she
says so.

### Open issues OI-1..OI-6 (Master SRS §10)

OI-1 auth/authz **in progress** (SR-10.1.x draft, M-000 Pitch A; role mapping
open). OI-2 rate limiting deferred. OI-3 FE testing coverage in progress
(Vitest baseline landed; numeric target TBD). OI-4 multi-tenant isolation
deferred (pre-auth SNR-3.2.2 now; full SNR-3.2.1 with auth; `X-User-ID`
alone insufficient). OI-5 metrics/tracing deferred. OI-6 confidence
**resolved** (above). Also open: Decision-gate checklist authorship/default
set; Case object not yet introduced by any Milestone implementation.

### Immediate next-step queue (2026-12-22)

1. PO decision on the draft M-002 pitch (appetite/cost, SR-4.1.2, design
   row, provider list) → place pitch + ranking/roadmap update together.
   No commit/push/PR without Phan's explicit approval; never touch `main`.
2. Verify spec 005 (B3/B5) to close M-000-B.
3. M-001 spec 2: S2 context-on-switch (SR-1.3.2, 1 wk appetite) — remaining
   M-001 slice.
4. SR-1.3.5 wording amendment approval (unblocks S3-D2/D3); D7/D9 design
   deferrals (768 px layout, tokens/locks) pending.
5. M-000-A identity pitch stays shaped-draft, sequenced after M-002.

## 9. [Long-term] Stale / contradictory — do not trust without checking

1. **Socket.IO:** README topology/API sections and backend technical design
   (2026-04-03) present Socket.IO/WebSocket as current. Reality: SPA chat is
   SSE-over-fetch, frontend has no socket.io-client and forbids it; backend
   still registers legacy Socket.IO handlers. SSE-only is the decision.
2. **"3-container topology" / agent :7000:** README diagram vs reality —
   agent runs in-process in the API; `Dockerfile.agent` is a placeholder
   health server; compose `agent` publishes no port (Helm still has a
   deployment-agent). ADR-SYS-003 undecided.
3. **README version floors stale:** LangChain 0.1+/LangGraph 0.0.20+/pytest 7+/
   Python "3.8+" vs requirements (LangChain ≥1.0, LangGraph ≥0.2.62,
   pytest 8.4.1, Python 3.10+). README REPL snippet uses deprecated
   `core.agent.StockAgent`. Delivered-capabilities table is aspirational
   (Terraform/canary/Key Vault not proven). License/contribution `[TBD]`.
4. **Language:** SRS still says launch UI is vi-VN — superseded by
   English-chrome/Vietnamese-data (2026-12-15).
5. **Pitch ranking table:** M-002 row says OI-6 open + SR-4.4.x draft (both
   resolved 2026-12-19); M-000-B row still "shaped" though mostly delivered;
   M-000-A rank 1 vs roadmap "Pitch A after M-002"; all rows last re-ranked
   2026-11-13.
6. **M-002 flow study** (2026-12-18) describes SRS coverage gaps that SRS
   0.3.7 closed the next day; non-authoritative, needs a dated note.
7. **Version cross-refs:** Product/IA cite older IA/Journeys versions;
   governance doc header Draft 0.6 vs control 0.5, revision histories out of
   order; architecture overview header says "local working draft, not
   committed" yet is committed on the branch; traceability yaml
   `generated_on` field stale.
8. **Lead memory** snapshot is dated 2026-12-18/19 (HEAD then `88d7621`,
   constitution 2.8.0 vs now 2.9.0, Windows fallback paths) — re-verify
   volatile facts against the repo.
9. **Skeleton docs:** data technical design/policy, runtime flows, operations
   policy (all 2026-04-03) and backend technical design initial draft — do
   not cite as current design. Agent technical design is active but
   2026-07-16, pre-dating M-000/M-001/M-002 baselines.
10. **Legacy artifacts in tree:** CRA-era `.bat` scripts,
    `frontend/REACT_SETUP_GUIDE.md`, `STREAMING_README.md`,
    `coverage_output.txt`, `todo.tmp`, `stop`, near-empty root
    `package-lock.json`. Vite/Vitest is the only supported FE toolchain.
11. **Sequencing tension:** M-001 lists M-000 identity+FE as prerequisites,
    but Pitch A auth lands after M-002 and M-002 is pre-auth — practical
    order M-000/M-001/M-002 may need PO clarification.
12. GitHub backlog issues and Dependabot PRs #89–92 are stale (see §7).

## 10. [Long-term] Working agreements with Muse (this account, 2026-12-22)

- Muse Space **"dp-stock-investment-assistant Development"** tracks the repo
  (active branch/M-002 focus, issues, PRs, commits, phase roadmap, personal
  task board + notes) and refreshes GitHub data daily.
- Local checkout: `~/workspace/projects/dp-stock-investment-assistant` on
  `features/m002-data-hub-ingestion` @ `c788e56`.
- This memory applies in the Space and in chat for long-term work, is
  updated continuously as state/decisions change, and the export file is
  regenerated from the updated memory for transfer to another Muse account
  (Emily's instruction, 2026-12-22).
- Emily/Phan is the Product Owner; approvals for commits/pushes/PRs are
  explicit and per-action. When in doubt about scope, appetite, or design
  rows: ask, don't assume. Present options, do the preparation first.
- Update this memory (and `.agents/memory/lead.md` in the repo, per its
  protocol) when state, decisions, or constraints change; date every
  volatile fact and supersede wrong statements instead of accumulating
  contradictions.


## [Short-term] Live snapshot (auto-updated by the Space refresh)

As of 2026-12-22 (GitHub refresh; volatile — re-verify before acting):

- Active focus branch: `features/m002-data-hub-ingestion` @ `c788e56` — 3 commits ahead of main (88d7621) · clean tree · local checkout
- Repository: d-dragon/dp-stock-investment-assistant, default branch `main`, last push 2026-12-22
- Issues: 35 open, 33 closed (GitHub backlog is stale — live tracking is pitches/specs/traceability)
- Pull requests: 4 open (#92, #91, #90, #89)
- Latest merged PRs:
  - #136 Sync webside market data up to Dec17-2026 (merged 2026-12-17)
  - #135 Add M-001 visual canvas with wide insight studio and design pilot baseline (merged 2026-12-17)
  - #134 docs(research): compare Auth0 BFF and SPA PKCE options Capture the security, implementation-cost, and migration trade-offs to inform the project’s staged authentication decision. (merged 2026-11-19)
  - #133 sync web page with gathered market data (merged 2026-11-17)
  - #132 Mvp roadmap feature specs (merged 2026-11-17)
- Latest commits on `main`:
  - `88d7621` Sync sites market data up to Dec17-2026 (#136) (2026-12-17)
  - `37fd132` spec(skills): align speckit-analyze skill and command definitions (2026-12-17)
  - `93b102d` docs: record spec 006 and guard the next design slice (2026-12-17)

*End of export. Sources: root README.md and every document/code area named
above, read on branch `features/m002-data-hub-ingestion` @ `c788e56`,
2026-12-22. Runtime behaviour described as wired in code, not
execution-verified.*
