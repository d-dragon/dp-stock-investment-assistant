# Agent Skills Router & Spec Kit Hygiene (`.agents/workflows/SKILL_ROUTER.md`)

> **Spec Kit Upgrade Rule (Mandatory):**
> **NEVER hand-edit or script-sync `.agents/skills/`, `.github/skills/`, `.grok/skills/`, or `.claude/skills/`.**
> Those directories are owned by `specify` CLI (`specify integration install/upgrade`, `specify extension add/update/disable`) and tracked via SHA-256 manifests under `.specify/integrations/*.manifest.json` and `.specify/extensions/.registry`.
>
> **Upgrade-safe customization surfaces:**
> - **Templates:** `.specify/templates/overrides/` or local Presets (`specify preset add --dev`)
> - **Custom SDD Commands & Hooks:** local Spec Kit Extensions in `tools/speckit-extensions/<id>/` installed via `specify extension add --dev` (e.g. `dp-sdd`)
> - **Workflows:** `.specify/workflows/sdd-feature-delivery/workflow.yml` or workflow overlays (`.specify/workflows/overlays/`)
> - **Disabling unwanted extension hooks:** `specify extension disable <id>` (e.g. `specify extension disable git` — never hand-hack `.specify/extensions.yml`)

---

## 1. Canonical Skill Router by SDD Phase & Lane

Load **only** the 1–3 canonical skills for your active phase. Open the matching workflow card in `.agents/workflows/` first.

| SDD Phase / Lane | Workflow Card | Canonical Spec Kit Commands / Skills | Optional / Specialist Skills (on demand only) |
|---|---|---|---|
| **End-to-End Pitch Delivery** | [`deliver-pitch.md`](deliver-pitch.md) | `speckit.dp-sdd.deliver`, `speckit.dp-sdd.resume` | `specify workflow run sdd-feature-delivery` (headless CLI mode) |
| **Pre-spec idea / shaping** | — | `speckit.assess.intake` → `research` → `define` → `shape` → `decide` | `research-to-architecture-adr` |
| **Pre-spec UX row (`Sn-Dk`)** | [`phase-specify.md`](phase-specify.md) | `storybook-design-reference` | — |
| **1. Specify** | [`phase-specify.md`](phase-specify.md) | `speckit.specify` | `storybook-design-reference`, `speckit.harness.init` |
| **2. Clarify & Plan** | [`phase-clarify-plan.md`](phase-clarify-plan.md) | `speckit.clarify`, `speckit.plan` | `speckit.checklist`, `speckit.security-review.plan`, `speckit.architecture-guard.violation-detection` |
| **3. Tasks & Analyze** | [`phase-tasks-analyze.md`](phase-tasks-analyze.md) | `speckit.tasks`, `speckit.analyze` | `speckit.understanding.validate`, `speckit.security-review.tasks`, `speckit.fleet.review` (cross-vendor) |
| **4. Implement** | [`phase-implement.md`](phase-implement.md) | `speckit.implement`, `speckit.converge` | `create-react-component`, `langchain-agent-development` |
| **5. Verify** (cross-vendor) | [`phase-verify.md`](phase-verify.md) | `speckit.verify-tasks.run`, `speckit.verify.run` | `speckit.security-review.branch`, `speckit.architecture-guard.architecture-review` |
| **6. Sync & Promote** | [`phase-sync.md`](phase-sync.md) | `speckit.doc-sync.gate`, `technical-design-manager` | `research-to-architecture-adr`, `speckit.agent-context.update` |
| **Fix Lane** (no req/contract/UX change) | [`lane-fix.md`](lane-fix.md) | *(none required; run `agent_check.py`)* | `commit-message-storyteller` (only when PO asks) |
| **Resume / Health check** | — | `speckit.dp-sdd.resume`, `speckit.companion.status`, `speckit.doctor` | `speckit.companion.doctor`, `speckit.validate` |

*(Command spelling note: Antigravity/Claude/Grok expose hyphenated slash/skill names such as `/speckit-specify` or `speckit-dp-sdd-deliver`; Copilot/workflow YAML use dotted canonical IDs such as `speckit.specify` or `speckit.dp-sdd.deliver`.)*

---

## 2. Duplicate Skill Resolution (Canonical vs Non-Canonical Alias)

Because Spec Kit extension manifests register both primary commands and shorthand aliases, agents MUST pick the **Canonical Command** below and ignore duplicates:

| Concern | Canonical Command (USE THIS) | Non-Canonical Alias (DO NOT PICK) | Why |
|---|---|---|---|
| Phantom task verification | `speckit.verify-tasks.run` | `speckit.verify-tasks` | Normalized command surface in `.specify/memory/constitution.md` |
| Project health check | `speckit.doctor` | `speckit.speckit-utils.doctor` | Extension duplicate of `speckit.speckit-utils.doctor` |
| Spec-to-task validation | `speckit.validate` | `speckit.speckit-utils.validate` | Extension duplicate of `speckit.speckit-utils.validate` |
| Session resume | `speckit.dp-sdd.resume` (for pitch deliveries), else `speckit.companion.resume` / `speckit.resume` | `speckit.speckit-utils.resume` | Pitch delivery state + Companion carry recorded decisions |
| Requirements quality scan | `speckit.understanding.scan` (report) / `speckit.understanding.validate` (gate) | `speckit.understanding` | Explicit scan vs gate subcommands |

---

## 3. Danger Classes (Approval-Gated Commands)

Per `AGENTS.md`, agents MUST NOT invoke commands in `writes-git` or `creates-issues` without explicit Product Owner (Phan Duy) approval for that exact action:

| Danger Class | Commands | Rule |
|---|---|---|
| `writes-git` | `speckit.git.commit`, `speckit.git.initialize`, `speckit.git.feature` | **Forbidden without explicit PO approval** (`git` extension disabled via `specify extension disable git`) |
| `creates-issues` | `speckit.taskstoissues` | **Forbidden without explicit PO approval** |
| `orchestrator` | `speckit.dp-sdd.deliver`, `speckit.companion.auto`, `speckit.fleet.run` | Only run when PO initiates pitch/feature delivery; stop before `git commit` |
| `edits-docs` | `research-to-architecture-adr`, `technical-design-manager`, `speckit.constitution` | Respect Constitution promotion timing and recorded deferrals |
| `read-only` | `speckit.analyze`, `speckit.doctor`, `speckit.validate`, `speckit.verify-tasks.run`, `speckit.verify.run`, `speckit.fleet.review`, `speckit.security-review.*` (except `apply`), `storybook-design-reference`, `commit-message-storyteller` | Safe for inspection and review |
