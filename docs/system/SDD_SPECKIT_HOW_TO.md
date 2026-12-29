# SDD with Spec Kit — HOW-TO

How `dp-stock-investment-assistant` runs Spec-Driven Development (SDD) with
Spec Kit: the command chain, the gates, the installed state, and the agentic
workflow around them. Written agent-lean: read §1, then only the section the
current phase needs.

Governed feature work lives under [`specs/`](../../specs/). `.specify/` is
Spec Kit runtime (templates, integrations, extensions, workflows) — never the
canonical home for governed delivery artifacts.

## Document control

| Field | Value |
|---|---|
| Version | 1.0 |
| Status | Core |
| Owner | Product Owner |
| Date | 2026-12-29 |
| Applies to | Every governed feature/slice delivered with Spec Kit in this repository |
| Supersedes | `docs/spec-driven development (SDD)/spec-kit HOW-TO.md` (1,360 lines; compacted into this document) |
| Review trigger | Spec Kit version/integration change, extension or workflow change, gate change |

**Precedence (method documents):**
[Requirements Method and Governance](REQUIREMENTS_METHOD_AND_GOVERNANCE.md)
> [Documentation and Specification Methodology](DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md)
> this HOW-TO.

Governance owns the requirements chain (Product → Pitch → SRS lines → slice
spec → code); the methodology owns document architecture/promotion; this
HOW-TO owns SDD operation only and restates neither. The
[constitution](../../.specify/memory/constitution.md) and
[`AGENTS.md`](../../AGENTS.md) rules still bind every phase; on disagreement
the governing document wins and the drift is reported, not silently followed.

**Contents:** 1 TL;DR agent card · 2 Phase cards · 3 Installed state ·
4 Phase 0 + assessment · 5 Workflows · 6 Artifact authority ·
7 Extensions/hooks · 8 Agentic workflow · 9 Troubleshooting · 10 References

---

## 1. TL;DR agent card

**Command chain** (one phase per compact session, §8):

```text
specify → clarify → plan → tasks → analyze → implement → verify
                     │                              │         │
                     └─ traceability gate ──────────┴─────────┘
                        python scripts/sync_spec_status.py --gate
                        (after plan, after implement, after verify)
```

Governed closeout for meaningful feature work, with the confidence gates
inserted where they earn their cost:

```text
specify → clarify → checklist → plan → [gate] → tasks → validate →
analyze → fleet review → implement → scope tests → [gate] →
verify-tasks → verify → [gate] → Verified
```

**Hard rules**

1. **Home:** governed artifacts in `specs/<feature>/` (`spec.md`, `plan.md`,
   `tasks.md`, `review.md`, evidence). Never in `docs/`, never primarily in
   `.specify/specs/`. Pitches in [`specs/pitches/`](../../specs/pitches/README.md).
2. **Traceability gate:** run `python scripts/sync_spec_status.py --gate`
   (surface name `speckit.doc-sync.gate`) after plan, after implement, and
   after verify — and after any status, tasks, review, SRS-mapping, or
   pitch-trace front-matter change. Commit the regenerated files with the
   change; never hand-edit generated output (§7).
3. **No self-committing commands without Product Owner approval:**
   `speckit-git-commit`, `speckit-git-initialize`, `speckit-taskstoissues`
   (they commit or create issues). The same applies to every optional
   `speckit.git.commit` hook prompt — decline unless approval was given for
   that action. No commit, push, PR, or branch deletion without explicit
   per-action approval; never touch `main`/`master`; edit in a named
   worktree on the assigned branch.
4. **Compact sessions:** one phase per session; compact/hand off between
   phases (§8). Do not carry a whole feature in one context.
5. **One commit per push:** all changed files of a task go as ONE remote
   commit (multi-file push; chunk only as payload size requires, and say so
   before pushing).
6. **Frontend CI gate:** any change touching `frontend/` must pass the full
   Frontend CI locally before approval to commit/push is requested — lint,
   `tsc --noEmit`, unit Vitest, build, OpenAPI drift check, Storybook build,
   storybook Vitest/axe, Playwright. Report full results with the request,
   or name the step that could not run. (Standing rule; details live with
   the frontend instructions, not here.)
7. **Impact map before broad change:** for a docs/code change spanning
   surfaces, present the impact map and tiered action plan first, read-only,
   with recommendations named; edit only after approval. Contradictions,
   drift, or misalignment found while cross-checking go to the Product Owner
   to reconcile — do not resolve authority conflicts unilaterally.
8. **Decision forms:** when the Product Owner must decide, each item carries
   context, impact, and a recommendation, plus a free-text place for their
   own answer. A bare pick-list is not enough. Always leave a plain-text
   fallback so answers are never trapped in a broken card.
9. **Verify, don't trust:** installed state (§3) is a dated snapshot. Re-check
   `.specify/integration.json`, `.specify/feature.json`, and
   `.specify/extensions.yml` before acting on them.
10. **Status honesty:** `Verified` only with `review.md`, `.verify-done`,
    complete tasks, and a final current sync-gate output (§2.2). Accepted
    warnings are written into `review.md` with scope and follow-up; they
    never silently promote a feature.

**Daily loop:** inspect tool + feature state → continue from the active
`specs/<feature>/` → confirm SRS mappings and affected docs/contracts before
task generation → implement from `tasks.md` → check a task off only with real
code, test, documentation, contract, or review evidence.

---

## 2. Phase cards

The 18-step SDLC overlay compressed to one row per step: 0–1 Phase 0 (§4),
2–14 the Spec Kit chain, 15–18 loop closeout. QA is embedded throughout —
requirements define testability, plans verification, readiness coverage,
delivery evidence, synchronization preservation.

| # | Phase | Command / action | Inputs | Outputs | Exit gate | Common failure |
|---|---|---|---|---|---|---|
| 0 | Requirements baseline | — (governance) | Product Milestone, pitch | Scoped SRS lines (`SR-`/`SNR-`), acceptance + testability expectations | Lines are testable, in the Milestone, in ≤1 active pitch | Research prose copied into requirements; untestable lines |
| 0a–c | Intake, impact map, increment planning | §4; `$research-to-architecture-adr`, `$technical-design-manager` | Research/proposals (non-authoritative), assessment decision | Impact map; SRS/architecture/design/ADR increments | Every claim has one owning document (§4) | Duplicate authority; planned behaviour written as implemented |
| 1 | Architecture & operational design | — (design docs, ADRs) | SRS increments | Boundary/design increments, ADR candidates, roadmap slices | Foundation consistency review (§4) | Design contradicts boundaries or Accepted ADRs |
| 2 | Constitution | `speckit.constitution` | Governing principles | `.specify/memory/constitution.md` amendment (rare) | Version bump + sync impact report | Amending casually per feature — it constrains all downstream work |
| 3 | Specify | `speckit.specify` | One pitch slice; slice header (Governance §2.4); pitch-trace front matter | `specs/<feature>/spec.md`; traceability registration | Spec maps to exact SRS lines; claimed design rows pass the Principle VIII gate (below) | Whole pitch specified as one feature; missing `pitch`/`slices`/`rows` front matter |
| 4 | Clarify | `speckit.clarify` | `spec.md`, SRS, constitution | Clarification decisions recorded in `spec.md` | No blocking `NEEDS CLARIFICATION` for approved scope | Skipping clarify — ambiguity resurfaces as weak plan/tasks/code |
| 5 | Plan | `speckit.plan` | Clarified spec; architecture, domain design, [`docs/openapi.yaml`](../openapi.yaml) | `plan.md` (+ research/data-model/contracts as needed) | Constitution/technical-context checks recorded; **traceability gate green** | Template placeholders left in the accepted plan |
| 6 | Doctor | `speckit.doctor` (= `speckit.speckit-utils.doctor`) | `.specify/` state | Health report | Command surfaces/templates sane | Acting on stale integration state (§3) |
| 7 | Checklist | `speckit.checklist` | `spec.md`, Governance quality gates | `checklists/` requirements-quality checklist | Checklist items pass or are explicitly deferred | Checklist written about code instead of requirement quality |
| 8 | Tasks | `speckit.tasks` | `plan.md`, verification strategy | `tasks.md`, dependency-aware, row-tagged (`T012 [B4-F1] …`) | Every task maps to a spec requirement; QA tasks included | Tasks without row IDs or test tasks; one unbounded task list |
| 9 | Validate | `speckit.validate` (= `speckit.speckit-utils.validate`) | `tasks.md`, traceability manifest | Validation report | Task↔requirement↔status mapping consistent | Unmapped spec silently excluded from the gate (§7) |
| 10 | Analyze | `speckit.analyze` | Spec, plan, tasks, constitution, pitch | Cross-artifact findings by severity | Findings fixed or accepted in writing | Analyzing before tasks exist; findings noted but not fixed |
| 11 | Review gate | `speckit.fleet.review` or governed equivalent | Readiness evidence | Pre-implementation verdict | Tasks dependency-aware and ready; scope tests chosen | Treating confidence review as a substitute for sync/verify gates |
| 12 | Implement | `speckit.implement` | Approved `tasks.md` | Code in `src/`/`frontend/`/`IaC/`, tests, contract updates | Scope tests green; **traceability gate green** | One unbounded run over a large feature (§5.3); tasks checked without evidence |
| 13 | Verify tasks | `speckit.verify-tasks.run` | `tasks.md`, diff | Phantom-completion report | Every checked task has real, non-stub realization | Preservation work flagged partial — record evidence in `review.md` (§9) |
| 14 | Verify | `speckit.verify.run` | Spec, plan, tasks, constitution, test results | `review.md`, `.verify-done` (only on pass) | Implementation matches spec; QA evidence recorded; **final traceability gate current** | `.verify-done` created before verify passes |
| 15 | Converge | `speckit.converge` | Verified implementation, spec artifacts | Convergence report: changed / matches / excluded | Drift documented; artifacts match reality | Rewriting a Verified spec instead of flowing forward (§2.3) |
| 16 | Test & traceability refresh | Test suites + traceability gate | Delivered scope | Regenerated sync reports, reverse traceability | Gate green; generated files committed with the change | Hand-editing generated reports or the `pitch-trace` block |
| 17 | Maintenance | — | Behaviour changes after delivery | Updated plan/review/status/operational notes | Artifacts still describe production behaviour | Stale spec creating false confidence |
| 18 | Docs & contract sync | `$technical-design-manager`; `$research-to-architecture-adr` if a boundary/decision emerged | Verified spec, code, contracts | Smallest owning long-lived doc updated; `openapi.yaml` aligned | One owner per fact; no duplicate authority | Promoting before verification; copying spec prose into design docs |

**Quality-gate cycle** (after spec→plan and plan→tasks, per `AGENTS.md`):
consistency check → fix by severity → verify → sync long-lived docs.
Promote content to `docs/` only after implementation is verified; update the
smallest owning document and `specs/spec-traceability.yaml` together.

**Design rows (Principle VIII):** pre-spec design rows (`Sn-Dk`, Tier `D`,
"proposed (pre-spec)") run the
[UX-UI design workflow](../domains/frontend/UX_UI_DESIGN_WORKFLOW.md)
(D1–D9) before `speckit.specify`; open the live story the pitch names and its
source first. The slice claims the row in `rows:`, may cite `ddr: [DDR-nnn]`
(informational, not a requirement source). `frontend/design-lab` is the
reference — product code does not import it. DESIGN_LOCK, DESIGN_SYSTEM, and
`tokens/source` change at D9 after verification, or earlier only under a
Product Owner-approved plan. Update pitches from the gate + corrected spec
after verify, never from an in-progress reading.

**Command-name normalization** (older labels still found in the repo):

| Historical label | Current surface |
|---|---|
| `speckit.doctor` / `speckit.validate` | Aliases for `speckit.speckit-utils.doctor` / `.validate` |
| `speckit.review` | `speckit.fleet.review` |
| `speckit.verify` / `speckit.verify-tasks` | `speckit.verify.run` / `speckit.verify-tasks.run` |
| `speckit.sync*` | Not installed/enabled — use `speckit.doc-sync.gate` + skill-assisted promotion |
| `speckit.tests` / `speckit.maintain` | Stage names, not commands (steps 16–17) |

### 2.1 Traceability IDs

Traceability is ID-based and the child names its parent. A roadmap spec's
`spec.md` front matter lists `pitch`, `slices`, `rows`, `deferred_rows`
(canonical IDs: [`specs/pitches/README.md`](../../specs/pitches/README.md),
"Traceability IDs"). Tag tasks with the row IDs they deliver; put row IDs in
test names. Never hand-edit reverse links — the gate generates them (§7).

### 2.2 Feature status taxonomy

Status names describe the feature directory's lifecycle state, not optimism.
Update the `**Status**` field in `spec.md` on every transition.

| Status | Meaning | Required evidence |
|---|---|---|
| `Draft` | Spec exists; clarification incomplete | `spec.md`, may hold unresolved questions |
| `Clarified` | Ambiguity resolved; ready to plan | Decisions recorded; no blocking `NEEDS CLARIFICATION` |
| `Planned` | Approach accepted; delivery incomplete | `plan.md` with constitution/technical-context checks |
| `Implemented` | Tasks complete, evidence exists, final marker absent | Complete `tasks.md`; implementation/review/verify-task evidence; `.verify-done` may be absent |
| `Verified` | Passed the post-implementation gate | `review.md` + `.verify-done` + complete tasks + final sync gate `current` |
| `Backfilled` | Spec created after existing behaviour to restore coverage | Names source implementation evidence; reconciled via analyze + sync before normal work |
| `Superseded` | Retained for history, replaced by another artifact | `spec.md` links the replacement; traceability handling stated |

Use `Implemented`, not `Verified`, when `.verify-done` is absent. Use
`Backfilled` only for governance restoration, not late documentation.

### 2.3 Spec persistence

- **Active feature — Flow-back:** implementation discoveries may update
  `tasks.md`, planning discoveries `plan.md`, clarification `spec.md`; the
  set is reconciled before the next gate. `spec.md` stays the behavioural
  contract; plan/tasks never silently contradict the accepted spec, SRS
  mapping, architecture constraints, tests, or sync reports.
- **Verified feature — Flow-forward:** the directory is a historical record.
  New requirements get a new linked `specs/<feature>/` unless the feature is
  explicitly reopened before verification completes. Use `Superseded` when a
  later feature replaces an earlier one.
- **Living Spec** behaviour applies only to long-lived authorities (SRS,
  architecture, technical design, OpenAPI, ADRs, generated sync reports).
  Verified knowledge flows forward into them instead of rewriting closed
  feature artifacts.

---

## 3. Installed state (verified, not trusted)

Snapshot verified 2026-12-29 against the checkout at `d1428f1`. Local output
is the operating truth for the current checkout: a command is adopted locally
only after the CLI, extension list, workflow info, and installed prompt/skill
files confirm it exists here. Upstream examples are references, not proof.

| Surface | Verified state | Operating interpretation |
|---|---|---|
| Spec Kit version | **1.5.1** (`.specify/integration.json`, `.specify/init-options.json`) | Treat newer upstream commands as upgrade-gated until CLI + managed files upgrade together |
| Integration | **`agy` only** — sole installed integration and default; `script: ps`, `invoke_separator: "-"`, `ai_skills: true` | One integration, one artifact set. Invocation is skills-style with `-` separator (e.g. `speckit-specify`); skills live in `.agents/skills/speckit-*` |
| Feature numbering | `sequential` (`init-options.json`) | New features take the next `specs/NNN-<slug>/` |
| Active feature pointer | `.specify/feature.json` → `specs/006-m001-canvas-zones-and-chart` at snapshot | Inspect before plan/tasks/implement/verify/sync; never bake into runbooks; fix a wrong pointer via the Spec Kit workflow first |
| Constitution | `.specify/memory/constitution.md`, version 2.9.0 | Binding on every phase; amend only via step 2 |
| Templates | `.specify/templates/` (spec, plan, tasks, checklist, constitution, agent-file) | Shape governed artifacts from these; publish outputs in `specs/` |
| Workflows | `speckit` (bundled, 14 steps), `sdd-feature-delivery` (project-owned), `speckit-companion` | §5. **Known drift:** inputs still default to `copilot`/`codex` (`requires: codex\|copilot`) although only `agy` is installed — pass integration explicitly; treat runs as unverified until metadata is corrected |
| Extensions | 16 packages under `.specify/extensions/`; hooks in `.specify/extensions.yml` (§7) | **Known drift:** `installed:` lists only 9 while hooks also reference understanding, git, fleet, speckit-utils, verify, verify-tasks (all present as packages/skills). Trust `specify extension list` + hook table, not `installed:` alone |
| Assessments | `.specify/assessments/` holds `vietnam-market-data-providers`, `vietnam-symbol-list` | §4.2 |
| Sync gate | `speckit.doc-sync.gate` wraps `python scripts/sync_spec_status.py --gate`; CI (`.github/workflows/spec-trace.yml`) fails if regenerated files differ | §7 |

Leftover manifests for former integrations may exist under
`.specify/integrations/`; they do not make those integrations installed.
`integration.json` decides.

### 3.1 Verify-don't-trust commands

Run before feature work, after any integration/extension/workflow change,
and whenever behaviour surprises. Shell-neutral except where shown.

```bash
specify version --features --json
specify check
specify integration status
specify integration list
specify extension list
specify workflow list
specify workflow info speckit
specify workflow info sdd-feature-delivery
cat .specify/feature.json          # PowerShell: Get-Content .specify\feature.json
python scripts/sync_spec_status.py --gate
```

Prerequisites: repository access, Git, Python 3.11+, `uv` or `pipx`, the
`agy` environment, Markdown, the local
[spec template](../../.specify/templates/spec-template.md). Already
initialized — use the existing setup; do not re-initialize casually.
Documentation-first work starts with the
[Documentation Spec Maintainer Agent](../../.github/agents/documentation.spec-maintainer.agent.md),
handing off to specify/plan/verify when feature artifacts are needed.

### 3.2 Recreate recipe (short)

Only when intentionally restoring `.specify/` in a clean working copy.
Initialization/upgrade can overwrite customized `.specify/memory/`,
`.specify/templates/`, and `.specify/scripts/` — back them up first (or work
from a clean Git tree with a restore path). Governed work under `specs/`,
source code, and Git history are not overwritten.

```powershell
# PowerShell (Windows)
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git@v1.5.1
specify version --features --json
specify init --here --integration agy --script ps
specify integration status
```

```bash
# bash (Linux/macOS/VM)
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git@v1.5.1
specify version --features --json
specify init --here --integration agy --script ps
specify integration status
```

One-shot without installing:
`uvx --from git+https://github.com/github/spec-kit.git specify version`
(this does not upgrade a persistent CLI).

**Upgrade** is governed maintenance, CLI and project files as separate
layers: `specify self check` → `specify self upgrade --dry-run` (required;
review the target version) → `specify self upgrade` → back up customizations
→ `specify integration upgrade agy --script ps` → `specify integration
status` → restore/merge customizations → re-run §3.1. Use
`specify init --here --force …` or `integration upgrade --force` only after
reviewing the managed-file diff. Keep CLI and project files in sync,
especially across major versions; restart the agent host if new commands do
not appear. Then update §3's snapshot and this document's version.

**Multiple integrations:** not the current setup. If one is ever added, it is
a portability decision for the Product Owner, not permission to mix agents
inside one feature workflow: keep one default integration for a complete
feature, check `specify integration status` before/after every
install/use/switch/upgrade, review `git diff` (especially after `--force`),
and commit the shared artifacts (`.specify/`, `specs/`, `AGENTS.md`,
`.agents/skills/`) so the team shares one workflow. Do not hand-edit
generated integration files unless governance requires it.

---

## 4. Phase 0: foundation and optional assessment

Phase 0 turns an idea or approved increment into a baselined scope the Spec
Kit chain can execute. It is governed by Governance and the methodology;
this section is the operational summary only.

### 4.1 Foundation sequence

1. **Requirements baseline (0):** functional/non-functional requirements as
   traceable SRS items with stable IDs, measurable behaviour, explicit scope
   boundaries — in [Product](PRODUCT_SPECIFICATION.md) (meaning, Milestones
   `M-nnn`), the [system SRS](SYSTEM_REQUIREMENTS_SPECIFICATION.md),
   [Governance](REQUIREMENTS_METHOD_AND_GOVERNANCE.md), and domain SRSs.
   A pitch (`specs/pitches/M-nnn-<slug>.md`, Governance §2.3) carries
   appetite, cost, the `SR-`/`SNR-` lines it covers, and the slices that
   become features; the pitch header's Milestone field is authoritative,
   the roadmap's Pitches cell is navigation only; betting order lives in
   `specs/pitches/README.md`.
2. **Research/proposal intake (0a):** research/proposals/benchmarks are
   **inputs, not authority** until translated into the owning SRS,
   architecture, design, ADR, roadmap, contract, or runbook. Skills:
   `$research-to-architecture-adr` (architecture/ADR promotion) and
   `$technical-design-manager` (domain `TECHNICAL_DESIGN.md`; `src/`/`specs/`
   are evidence unless targeted). Neither makes a proposal authoritative.
3. **Impact mapping (0b):** before editing, map every proposed point to its
   one owning document — SRS (WHAT: SHALL/MUST behaviour, acceptance,
   constraints, traceability), architecture (boundaries, viewpoints,
   runtime/data relationships), technical design (HOW: modules, data flow,
   schemas, persistence), ADR (durable decision, alternatives,
   consequences), roadmap/pitch (sequencing, gates), executable contract
   (schema truth: OpenAPI/JSON Schema), proposal/benchmark (evidence only).
   Run the architecture/ADR impact map before technical design so design
   realizes approved boundaries instead of inventing them. Present the map
   for approval before broad edits (§1 rule 7).
4. **Requirements increment planning (0c):** rewrite stable claims as SRS
   language — observable behaviour, measurable obligations, acceptance
   checks, traceability. No module placement, rollout history, or rationale
   in requirement rows; rationale stays in the proposal or ADR.
5. **Architecture & operational design (1, 1a):** promote into architecture
   only durable boundary/viewpoint/runtime/data-store/provider changes;
   into ADRs only durable choices among meaningful alternatives with
   accepted consequences. Label current / target / transition state; never
   document planned behaviour as implemented. Extract stable claims —
   do not copy research sections wholesale; cite the source as evidence.
6. **Roadmap slices (1b):** runnable increments traceable to SRS IDs and
   acceptance criteria, with promotion gates where contracts, policy, or
   evidence rules must exist first. Design rows run the UX-UI loop here (§2).
7. **Foundation consistency review (1c):** increments map to SRS lines;
   acceptance covers promised behaviour; design respects boundaries/migration
   posture; terminology consistent (record renames); one owner per claim;
   ADRs link to SRS IDs/Milestone, never duplicate architecture prose. Finish
   with `git diff --check` + scope check; contradictions to the Product Owner.

### 4.2 Optional idea assessment (Phase 0 input)

Use the `assess` extension when an idea needs discovery before it can
contribute to the baseline. Assessment is **not** a new phase, a required
gate, or a second requirements system: approved requirements, scoped fixes,
and well-understood changes enter Phase 0 directly. It installs no lifecycle
hooks and never invokes specify/delivery automatically.

```text
speckit-assess-intake   "<idea>" slug=<slug>   → intake.md    (input to 0a)
speckit-assess-research slug=<slug>            → research.md  (evidence for 0a)
speckit-assess-define   slug=<slug>            → problem.md   (informs 0)
speckit-assess-shape    slug=<slug>            → concept.md   (informs 0b/0c)
speckit-assess-decide   slug=<slug>            → decision.md  (verdict)
```

- Artifacts live in [`.specify/assessments/<slug>/`](../../.specify/assessments/);
  reuse one slug at every stage; review each artifact before continuing.
  Existing records: `vietnam-market-data-providers`, `vietnam-symbol-list`.
- `define` may start directly from an idea; `shape` requires `problem.md`;
  `decide` requires `problem.md`, and `go` requires adequate evidence plus a
  shaped concept. Evidence carries sources and confidence, for and against.
- Verdicts: `go` → decision handoff feeds normal Phase 0 authority/impact
  work; only after scope and inputs are established may a slice go to
  `speckit.specify` (a verdict bypasses no project rule).
  `needs-clarification` → supply the missing facts, revisit the stage named
  in `decision.md`, re-decide. `kill` → stop; retaining the rationale is a
  successful outcome.
- Assessment records are not SRS requirements, ADRs, pitches, or feature
  specs (§6). If a command is missing, confirm with `specify extension
  list`; add with `specify extension add assess` from the project root.

---

## 5. Workflows

Two executable workflows plus manual phase-by-phase operation (default for
agent sessions, §8). Shell steps run with local privileges — `requires` is
advisory, not a sandbox; review YAML before running. Shell steps:
`type: shell` + `run:`; `command:` only for Spec Kit command steps.

### 5.1 Bundled `speckit` workflow (14 steps, compatibility/closeout)

```text
specify → review-spec → plan → review-plan → sync-after-plan →
review-sync-after-plan → tasks → implement → sync-after-implement →
review-sync-after-implement → verify-tasks → verify → sync-after-verify →
review-sync-after-verify
```

The three `sync-*` steps run the traceability gate; §2 is the governance
overlay around this compatibility/closeout graph.

### 5.2 Project workflow `sdd-feature-delivery` (normal governed delivery)

Adds context grounding, clarify, checklist/validate/analyze, scope-selected
tests, and a final Verified gate:

```text
preflight-context → specify → review-spec → clarify →
review-clarification → pre-plan-context → plan → review-plan →
sync-after-plan → review-sync-after-plan → checklist → tasks → validate →
analyze → confidence-review → pre-implement-context → implement →
scope-tests → sync-after-implement → verify-tasks → verify →
sync-after-verify → final-verified-gate
```

| Input | Values | Effect |
|---|---|---|
| `spec` | feature brief (required) | Reusable brief, not a fixed repo value; creates/continues the active `specs/<feature>/` |
| `integration` | currently declared `codex`/`copilot`, default `codex` | **Drift vs §3 (`agy` only)** — pass explicitly; do not assume a run works until metadata is corrected |
| `scope` | `agent-tool` (default), `backend-api`, `frontend`, `full` | Post-implementation test gate: agent/tool regressions; API+integration; `npm run test:ci` in `frontend/`; backend pytest + frontend CI |

Context grounding validates and prints an explicit read list (it does not
concatenate contents): baseline docs/state, scope-matched
`.github/instructions`, testing instructions always; `pre-plan` additionally
requires the active feature directory + `spec.md`; `pre-implement` requires
`spec.md`/`plan.md`/`tasks.md` and only warns on absent optional artifacts
(`research.md`, `data-model.md`, `quickstart.md`, `contracts/`,
`checklists/`).

Operations (identical in PowerShell and bash):

```bash
specify workflow info sdd-feature-delivery
specify workflow run sdd-feature-delivery -i spec="<feature description>" -i integration=<integration> -i scope=agent-tool
specify workflow status --json
specify workflow status <run_id>
specify workflow resume <run_id>
```

- Run state lives in `.specify/workflows/runs/<run_id>/` (`state.json`,
  `inputs.json`, `log.jsonl`) — separate from the `.specify/feature.json`
  pointer. After an interruption, check status and resume the same run when
  the feature context is still correct; start fresh only for wrong
  feature/integration/scope or an explicitly abandoned run.
- Keep runs interactive: review gates need human inspection. `--json`
  reserves stdout for the final JSON object and is poor for gated delivery;
  non-interactive runs may abort at `review-spec`.
- At each gate, inspect the artifact before approving. Reject when it points
  at the wrong feature directory, holds unresolved ambiguity, skips required
  sync output, or lacks evidence for the scope. The final Verified gate
  approves only when `review.md`, `.verify-done`, completed tasks, passing
  scope tests, and current final sync output agree.
- Doc-only, risky-change, and backfill workflow variants are reserved for
  future governed work — not available paths today.

### 5.3 Complex features

Never implement a large feature as one unbounded agent run.

- Scope each pass by task range or phase, then stop and report:
  `speckit.implement only execute tasks T001-T010, then stop and report
  progress` / `… only execute the Setup phase, then stop`.
- Delegate parallel `[P]` tasks to subagents only after `tasks.md` is clear
  enough for each to work from a focused slice (§8); combine phase-at-a-time
  with in-phase delegation for very large changes.
- If one phase still overwhelms context, split into smaller linked feature
  specs, each with its own specify→…→verify→sync cycle.
- After every partial pass: reconcile `tasks.md`, run scope-appropriate
  tests, run/schedule `speckit.verify-tasks.run`, keep the traceability gate
  current. A completed task range is never, by itself, `Verified`.

---

## 6. Artifact authority

Short table; the owning documents decide. Document architecture and
promotion rules: methodology (precedence, document control). Requirements
chain, pitch/slice templates, traceability rules: Governance. Repository
authority order and safety rules: [`AGENTS.md`](../../AGENTS.md). This
HOW-TO defers to all three.

| Location | Role | Authority |
|---|---|---|
| [`specs/<feature>/`](../../specs/) | Governed feature work: spec, plan, tasks, review, evidence | Canonical for delivery |
| [`specs/pitches/`](../../specs/pitches/README.md) | Pitches + betting order (README ranking) | Canonical for bets |
| [`specs/spec-traceability.yaml`](../../specs/spec-traceability.yaml) | SRS↔feature traceability manifest | Canonical; generated `pitch-trace` block is script-owned — never hand-edit |
| [`specs/spec-sync-status.md`](../../specs/spec-sync-status.md) | Feature sync reporting, derived status, pitch delivery | Generated — regenerate via gate, never hand-edit |
| [System SRS traceability](SRS_SPEC_TRACEABILITY.md), [agent SRS traceability](../domains/agent/SRS_SPEC_TRACEABILITY.md) | Reverse reports | Generated — same rule |
| [`docs/openapi.yaml`](../openapi.yaml) | Public REST contract | Canonical when API changes; mandatory sync target |
| [`.specify/assessments/`](../../.specify/assessments/) | Pre-SDD assessment records | Supporting input only |
| [`.specify/`](../../.specify/) | Runtime: templates, workflows, extensions, scripts, integration metadata | Supporting |
| [`.specify/memory/constitution.md`](../../.specify/memory/constitution.md) | Project principles | Binding (step 2) |
| `docs/system/`, `docs/architecture/`, `docs/domains/` | Product, SRS, governance, methodology, this HOW-TO, architecture, ADRs, domain design | Long-lived authority per `AGENTS.md` docs map |
| `docs/research/`, `docs/study-hub/`, `*_PROPOSAL*` | Research, proposals, benchmarks | Non-authoritative input |
| `src/`, `frontend/`, `IaC/`, `tests/` | Implementation and QA evidence | Evidence; behaviour truth checked against spec at verify |

One fact, one home (SRS / ADR / design / contract / `specs/` / method docs).
Link by ID; never restate another document's authority.

---

## 7. Extensions and hooks

Extensions are managed via the `specify` CLI; configuration lives in
[`.specify/extensions.yml`](../../.specify/extensions.yml) (hooks),
[`.specify/extension-catalogs.yml`](../../.specify/extension-catalogs.yml)
(catalogs), and [`.specify/extensions/`](../../.specify/extensions/)
(packages). `settings.auto_execute_hooks: true` — optional hooks prompt;
mandatory hooks (`optional: false`) run. Prefer what `extensions.yml`
actually configures over generic upstream examples.

CLI patterns (shell-neutral):

```bash
specify extension list
specify extension search <query>
specify extension add <name>
specify extension info <name>
specify extension update
```

### 7.1 Installed packages

| Extension | Commands (surface) | Purpose in this repo |
|---|---|---|
| `doc-sync` | `speckit.doc-sync.gate` | Hard traceability gate (§7.3) — mandatory |
| `verify` | `speckit.verify.run` | Post-implementation verification gate |
| `verify-tasks` | `speckit.verify-tasks.run` | Phantom-completion detector |
| `speckit-utils` | `speckit.speckit-utils.doctor`, `.validate`, `.resume` | Project health, traceability/readiness validation |
| `understanding` | `speckit.understanding.validate` (+ scan/energy) | Requirements-quality validation after tasks |
| `fleet` | `speckit.fleet.review` | Cross-model pre-implementation review gate |
| `security-review` | `speckit.security-review.plan/.tasks/.branch` (+ audit/apply/export/…) | Security boundaries represented in plan/tasks/diff |
| `architecture-guard` | `…violation-detection`, `…refactor-generator`, `…architecture-review`, governed plan/tasks/implement | Architecture conformance checks |
| `harness` | `speckit.harness.init/.verify/.explore/.report/.status` | Research-harness state and claim verification |
| `memory-loader` | `speckit.memory-loader.load` | Loads project memory before phases (mandatory hook) |
| `agent-context` | `speckit.agent-context.update` | Refreshes agent context after specify/plan |
| `companion` | `speckit.companion.*` (before/after-step, classify, resume, status, amend, bug/converge recorders) | Records phase start/finish; mandatory bookkeeping hooks. `companion.yml`: template profile off, complexity fast-path off |
| `assess` | `speckit.assess.intake/.research/.define/.shape/.decide` | Phase 0 assessment (§4.2); no lifecycle hooks |
| `arch` | `speckit.arch.generate/.reverse` | Architecture views under `.specify/memory/architecture*.md` |
| `git` | `speckit.git.feature/.commit/.initialize/.remote/.validate` | Branch creation mandatory before specify; commit/initialize are approval-gated (§1 rule 3) |
| `sync` (package present) | `speckit.sync.*` | **Not installed/enabled** in the command surface; optional drift analysis only until a governed migration proves it covers this repo's generated reports. Never document it as the canonical sync surface |

### 7.2 Hook overlay (from `extensions.yml`)

Hooks automate setup/checks; gates decide whether work advances. Required
(mandatory) hooks block on failure; optional hooks add confidence for
ambiguous, high-risk, security- or architecture-sensitive work and never
replace required sync, verify-tasks, or verify evidence.

| Trigger | Mandatory (`optional: false`) | Optional prompts |
|---|---|---|
| `before_constitution` | `git.initialize` ⚠ approval-gated | — |
| `before_specify` | `git.feature`, `memory-loader.load`, companion record | — |
| `after_specify` | companion record | doctor, `git.commit` ⚠, agent-context, harness init |
| `before_clarify` / `before_checklist` / `before_analyze` | `memory-loader.load` | `git.commit` ⚠ |
| `after_clarify` / `after_checklist` / `after_analyze` / `after_constitution` / `after_taskstoissues` | — | `git.commit` ⚠ |
| `before_plan` / `before_tasks` / `before_implement` | `memory-loader.load`, companion record | `git.commit` ⚠ |
| `after_plan` | **`doc-sync.gate`**, companion record | validate, `git.commit` ⚠, agent-context, harness verify, security-review plan, architecture-guard violation-detection |
| `after_tasks` | companion record | understanding validate, `git.commit` ⚠, fleet review, security-review tasks, architecture-guard refactor-generator |
| `after_implement` | **`doc-sync.gate`** (pre-verification), **`doc-sync.gate`** (final, before Verified), companion record | verify-tasks, `git.commit` ⚠, verify, security-review branch, architecture-guard review |
| `before_taskstoissues` | — | `git.commit` ⚠ (taskstoissues itself approval-gated) |
| `before/after_converge`, `before/after_bug_*` | companion recorders | — |

⚠ = decline unless the Product Owner approved that commit/action (§1
rule 3). Note the tension: `before_constitution` registers
`git.initialize` as mandatory while repository rules require approval —
approval wins; do not run constitution setup in a way that initializes Git
without it.

### 7.3 The traceability (doc-sync) gate

Canonical operation: `python scripts/sync_spec_status.py --gate`
(surface: `speckit.doc-sync.gate`). Run after plan, after implement, after
verify, and after any status/tasks/review/SRS-mapping/pitch-trace change.

- Regenerates `specs/spec-sync-status.md`, both SRS reverse reports
  (`docs/system/SRS_SPEC_TRACEABILITY.md`,
  `docs/domains/agent/SRS_SPEC_TRACEABILITY.md`), and the generated
  `pitch-trace` block in `specs/spec-traceability.yaml`. Commit regenerated
  files with the change; CI fails if they differ from the commit.
- Fails on: a must-have pitch row with no spec; a link to a nonexistent row
  ID; a spec Status differing from the derived status; a claim on a slice
  the pitch does not have; planned SRS mappings/baseline version/evidence
  paths invalid at the after-plan checkpoint.
- Warns (does not fail) on an unclaimed pitch slice. Rows moved to a later
  Milestone are deferred, not orphans.
- Registration: each spec is registered under `features:` by the
  Traceability Manager; `srs_mapping.srs` is `system` or `agent` with
  `baseline_version` equal to that SRS's version in `srs_documents`. An
  unmapped spec is excluded from the gate until mapped — check mapping
  before trusting a green gate.
- Also lists `slice_delivery` per pitch (slice, delivering spec, derived
  status) and the "Pitch delivery" table in `spec-sync-status.md`; pitch
  progress is taken from the gate + corrected spec after verify.

---

## 8. Agentic workflow

How agents (and the humans directing them) run the chain lean. Humans own
scope, business intent, architectural constraints, and approvals; agents
accelerate clarification, planning, implementation, and verification inside
those boundaries. Spec Kit artifacts — not chat history — are the durable
context.

### 8.1 Context loading order

Load on demand, smallest first; do not preload the whole repo.

1. **Always:** [`AGENTS.md`](../../AGENTS.md) + matching
   `.github/instructions/*.instructions.md` for edited paths; lead-agent live
   memory (`.agents/memory/lead.md`) at development start — re-verify volatile
   facts; it never overrides `AGENTS.md`, constitution, or docs.
2. **Method:** this HOW-TO §1–§2 for the phase; Governance/methodology only
   for the decision at hand (pitch/slice shape, promotion, precedence).
3. **Scope:** the pitch + exact SRS lines the slice delivers; claimed design
   rows' live story + source (Principle VIII); constitution principles the
   phase touches.
4. **Feature state:** `.specify/feature.json`, then the active
   `specs/<feature>/` artifacts for the phase (spec before plan; spec+plan
   before tasks; spec+plan+tasks before implement).
5. **Design/contract:** architecture + domain technical design sections the
   plan names; `docs/openapi.yaml` for API work; frontend architecture/
   ADRs/technical design before frontend code (governing docs beat nearby
   code — do not copy a drift).
6. **Evidence:** tests, sync reports, review evidence — when verifying or
   synchronizing, not while specifying.

Research/proposals load last and stay labelled non-authoritative until
approved into the owning document.

### 8.2 Sessions and compaction points

- **One phase per compact session.** Natural compaction/handoff points:
  after specify (spec + open questions), after clarify (decisions), after
  plan + gate, after tasks/analyze (readiness verdict), after each
  implementation pass (task range + test results), after verify (evidence +
  warnings). Compact *between* phases, not mid-artifact.
- A handoff states: branch/worktree, active `specs/<feature>/`, phase just
  completed + artifact paths, gate results (traceability, tests, CI),
  decisions taken, open questions/accepted warnings, next phase and its
  inputs, and what is deliberately **not** done yet. Name where work lives
  and what the reviewer must pull/run — local-vs-their-machine confusion
  costs a round trip.
- Large features: phase-at-a-time passes with scoped task ranges (§5.3);
  split into linked specs when a phase still overflows.

### 8.3 Subagent handoffs

- Delegate bounded, parallelizable slices: `[P]` tasks, independent
  research, a single document, a verification pass. The parent keeps
  scope, approvals, and integration.
- A subagent brief is self-contained: goal, exact files/paths, governing
  documents to read, hard rules that apply (specs/ home, gate, approval
  boundaries), what not to touch, and the report shape (result, evidence,
  line/file counts, contradictions found). Subagents do not commit, push,
  open PRs, or widen scope.
- Verify subagent output against the original findings before accepting:
  re-run the same check (gate, tests, link/grep sweep) and report pass vs
  remaining partials. A subagent's "done" is a claim, not evidence.
- Parallel subagents writing the same tree need disjoint file sets; shared
  generated files (sync reports) are regenerated once, by the parent, after
  integration.

### 8.4 Approval gates

Stop and ask — with an impact map or decision form (§1 rules 7–8) — before:

- commit, push, PR, branch deletion (each action separately; one approval
  does not carry to the next); one commit per push (§1 rule 5);
- `speckit-git-commit`, `speckit-git-initialize`, `speckit-taskstoissues`,
  and any optional git hook prompt;
- Frontend CI gate request for `frontend/` changes (§1 rule 6) — full local
  results attached, un-runnable steps named;
- placing a new draft pitch in `specs/pitches/`, promoting research into
  authority, amending the constitution, changing integration/extension/
  workflow state, or resolving a contradiction between governing documents;
- workflow review gates (`review-spec`, `review-plan`, sync reviews,
  confidence review, final Verified) — inspect the artifact first (§5.2).

Bundling approvals (e.g. finalize + commit + push in one instruction) happens
only when the Product Owner explicitly grants it in that instruction; a PR
still waits for separate review.

### 8.5 Working conventions

- **Journey-first UX:** governing journey (steps, order, branches, states,
  outcomes) before UI concepts; one frame per state; never invent interaction
  semantics or merge mutually exclusive outcomes; concepts are
  visual-feeling only, deviations/open questions beside them.
- **Fidelity to baseline:** stories/UI keep the approved layout, colour,
  style, components; check against baseline + concept before presenting.
- **Spec hygiene:** clarify before planning; specs stay on
  behaviour/constraints/intent; no template scaffolding in accepted plans.
- **Evidence discipline:** done = code/test/doc/contract/review evidence +
  green relevant tests; `git diff --check` before committing; tie CI logs to
  a commit before diagnosing them.
- **Drift control:** keep diagrams/tables/commands/prose in sync; report
  governing-doc drift upward; regenerate generated artifacts, never hand-edit.

---

## 9. Troubleshooting

Observed failure modes only. First move is almost always §3.1: confirm what
is actually installed and which feature is active.

- **`specify` not available:** install via `uv tool install` (§3.2) or run
  one-shot with `uvx --from git+https://github.com/github/spec-kit.git
  specify …`. Check which `specify` is on `PATH`
  (`specify version --features --json`).
- **Command/skill does not appear in the agent:** `specify extension list`;
  check `.specify/extensions.yml` hooks and `.agents/skills/speckit-*`;
  restart the agent host after integration/extension changes. Assessment
  command missing → `specify extension add assess` (§4.2).
- **Integration looks wrong / status exits non-zero:** `specify integration
  status` + `list`; expected state is `agy` only, default `agy`, script
  `ps` (§3). Missing managed files, invalid manifest paths, or an
  unexpected default are blockers — investigate before feature work.
  Leftover `codex`/`copilot` manifests under `.specify/integrations/` do
  not mean those integrations are installed.
- **Workflow defaults to `copilot`/`codex`:** known drift (§3, §5.2).
  `integration.json` is the integration authority; pass `integration`
  explicitly, and correct workflow metadata only in a governed maintenance
  pass. Do not "fix" it by reinstalling old integrations.
- **Active feature looks wrong:** inspect `.specify/feature.json`; fix the
  pointer through the Spec Kit workflow before plan/tasks/implement/
  verify/sync. Never run phase commands against a guessed feature.
- **Workflow validation: shell step missing `run`:** `type: shell` steps
  use `run:`; `command:` is for Spec Kit command steps only.
- **Workflow shell steps look permission-scoped:** `requires` is not a
  sandbox; shell steps run with local privileges. Review YAML before
  running; keep approval gates around risky shell commands.
- **Workflow aborts at a review gate in `--json`/non-interactive mode:**
  run interactively and approve only after reviewing the artifact (§5.2).
  Check `specify workflow status` / run state before starting another run;
  resume rather than duplicate.
- **Sync gate cannot find the venv / Python:** activate the repository
  environment, or run `python scripts/sync_spec_status.py --gate` directly
  once the environment is correct. The gate itself is shell-neutral.
- **Traceability stale or gate red:** fix the source (manifest mapping,
  status, tasks, review, front matter), then regenerate — never hand-edit
  `spec-sync-status.md`, reverse reports, or the `pitch-trace` block. A
  green gate over an unmapped spec proves nothing (§7.3).
- **Tasks checked but evidence weak:** `speckit.verify-tasks.run`; reopen
  tasks lacking real implementation/test/contract/doc evidence. Partial
  preservation work: record preservation evidence in `review.md` (unchanged
  file/contract, proving tests, why behaviour stayed stable) instead of
  editing code to manufacture a diff.
- **Plan still contains template placeholders:** clean the accepted plan
  before task generation/closeout; scaffolding is not guidance.
- **REST behaviour changed, docs did not:** update `docs/openapi.yaml` in
  the same delivery cycle; check OpenAPI drift in the Frontend CI gate
  when `frontend/` is touched.
- **Unsure where an artifact belongs:** governed feature work →
  `specs/<feature>/`; method → Governance/methodology/this HOW-TO;
  realization → domain technical design; decision → ADR; schema →
  contract (§6). When in doubt, impact-map it (§4.1) before writing.
- **Mermaid does not render:** fenced blocks, short labels, simple punctuation.

---

## 10. References

### 10.1 Repository

- [Requirements Method and Governance](REQUIREMENTS_METHOD_AND_GOVERNANCE.md) — precedence above this HOW-TO; pitch/slice templates (§2.3/§2.4)
- [Documentation and Specification Methodology](DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md) — document architecture, promotion
- [`AGENTS.md`](../../AGENTS.md) — safety, authority, scoped instructions, CI/approval rules
- [Constitution](../../.specify/memory/constitution.md) (2.9.0)
- [Product Specification](PRODUCT_SPECIFICATION.md) ·
  [System SRS](SYSTEM_REQUIREMENTS_SPECIFICATION.md) ·
  [Journeys](USER_JOURNEYS_WITH_WIREFRAMES.md)
- [`specs/pitches/README.md`](../../specs/pitches/README.md) — betting
  order, traceability IDs
- [`specs/spec-traceability.yaml`](../../specs/spec-traceability.yaml) ·
  [`specs/spec-sync-status.md`](../../specs/spec-sync-status.md)
- [`.specify/integration.json`](../../.specify/integration.json) ·
  [`.specify/extensions.yml`](../../.specify/extensions.yml) ·
  [`.specify/extension-catalogs.yml`](../../.specify/extension-catalogs.yml) ·
  [`.specify/assessments/`](../../.specify/assessments/)
- Workflows: [`speckit`](../../.specify/workflows/speckit/workflow.yml) ·
  [`sdd-feature-delivery`](../../.specify/workflows/sdd-feature-delivery/workflow.yml) ·
  [`speckit-companion`](../../.specify/workflows/speckit-companion/workflow.yml)
- [Spec template](../../.specify/templates/spec-template.md) ·
  [Documentation Spec Maintainer Agent](../../.github/agents/documentation.spec-maintainer.agent.md)
- [UX-UI Design Workflow](../domains/frontend/UX_UI_DESIGN_WORKFLOW.md) ·
  [Verification and Traceability Strategy](../testing/VERIFICATION_AND_TRACEABILITY_STRATEGY.md) ·
  [`docs/openapi.yaml`](../openapi.yaml)

### 10.2 Official Spec Kit

Prefer current `https://github.github.io/spec-kit/` pages over older blob
links; local installed state (§3) still decides what runs here.

- [Spec Kit home](https://github.github.io/spec-kit/index.html) ·
  [Installation](https://github.github.io/spec-kit/installation.html) ·
  [Quick start](https://github.github.io/spec-kit/quickstart.html)
- [What is SDD?](https://github.github.io/spec-kit/concepts/sdd.html) ·
  [Spec persistence models](https://github.github.io/spec-kit/concepts/spec-persistence.html)
- [CLI reference](https://github.github.io/spec-kit/reference/overview.html) ·
  [Core commands](https://github.github.io/spec-kit/reference/core.html) ·
  [Integrations](https://github.github.io/spec-kit/reference/integrations.html) ·
  [Extensions](https://github.github.io/spec-kit/reference/extensions.html) ·
  [Workflows](https://github.github.io/spec-kit/reference/workflows.html)
- [Idea assessment quickstart](https://github.github.io/spec-kit/guides/assessment.html) ·
  [Agentic assessment reference](https://github.github.io/spec-kit/reference/agentic-assessment.html)
