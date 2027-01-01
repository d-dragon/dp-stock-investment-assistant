# Spec Kit CLI Operations & Troubleshooting Runbook (`.agents/workflows/SPECKIT_CLI_RUNBOOK.md`)

Operational CLI cheatsheet and troubleshooting companion to the authoritative [SDD & Spec Kit Operating Guide](../../docs/system/SDD_AND_SPECKIT_OPERATING_GUIDE.md).

---

## 1. Environment & Health Checks (Windows PowerShell)

```powershell
specify version --features --json      # Verify local specify-cli (>=1.5.1)
specify check                          # Environment check
specify integration status             # Active default, installed integrations, manifest drift
specify integration list               # Built-in integrations + Multi-install Safe column
specify extension list                 # Installed extensions (verify git=Disabled, verify=Enabled, dp-sdd=Enabled)
specify workflow info sdd-feature-delivery
Get-Content .specify\feature.json      # Active feature directory pointer
python scripts/agent_check.py --scope all
```

---

## 2. Installing & Upgrading Spec Kit Safely

> **Rule:** Never hand-edit `.agents/skills/`, `.github/skills/`, `.grok/skills/`, `.claude/skills/`, or `.specify/extensions.yml`.

```powershell
# 1. Check & upgrade CLI tool (dry-run required first)
specify self check
specify self upgrade --dry-run
specify self upgrade

# Fallback pinned install via uv:
uv tool install specify-cli --force --from git+https://github.com/github/spec-kit.git@vX.Y.Z

# 2. Refresh active integration & extensions cleanly
specify integration upgrade agy --script ps
specify extension update

# 3. Post-upgrade verification checklist
specify extension list                 # Ensure 'git' stays Disabled; if re-enabled run: specify extension disable git
specify extension add --dev tools/speckit-extensions/dp-sdd --force  # Refresh local extension if needed
specify workflow info sdd-feature-delivery
python scripts/agent_check.py --scope all
```

---

## 3. Multi-Agent Integrations & Headless Workflow Dispatch

| Agent | Integration Key | Multi-Install Safe | Skills Directory | Headless Permission Env Var / Flag |
|---|---|---|---|---|
| **Antigravity** *(current default)* | `agy` | No *(shared `.agents/skills/`)* | `.agents/skills/` | `SPECKIT_AGY_ALLOW_ALL_TOOLS=1` |
| **Claude Code** | `claude` | Yes | `.claude/skills/` | Native Claude CLI flags |
| **Grok Build** | `grok` | Yes | `.grok/skills/` | `grok -p <prompt> --always-approve` |
| **Codex CLI** | `codex` | Yes | `.agents/skills/` | `SPECKIT_INTEGRATION_CODEX_EXTRA_ARGS="--sandbox workspace-write"` |
| **GitHub Copilot** | `copilot` | No | `.github/agents/` or `.github/skills/` | `SPECKIT_COPILOT_ALLOW_ALL_TOOLS=1` |
| **Muse Code** | `muse` | No | Muse path | Muse CLI flags |

```powershell
# Manage integrations without hand-editing manifests:
specify integration install <key> --script ps   # Add a multi-install-safe agent (e.g. claude, grok)
specify integration use <key>                   # Switch active default without uninstalling others
specify integration status                      # Always check before & after changes
```

---

## 4. Dual-Mode Pitch Delivery Commands

- **Mode 1 — In-Chat Conductor (IDE / interactive chat):**
  ```text
  /speckit-dp-sdd-deliver pitch=M-002-A slices=A1,A2 mode=checkpoint
  /speckit-dp-sdd-resume specs/<NNN-feature>
  ```
- **Mode 2 — Headless Spec Kit Workflow (`sdd-feature-delivery` v2.0.0):**
  ```powershell
  # Preview brief + validate blockers before launching:
  .\scripts\run_sdd_delivery.ps1 -Pitch M-002-A -Slices A1,A2 -Mode checkpoint -Writer claude -Reviewer grok -DryRun

  # Execute workflow:
  .\scripts\run_sdd_delivery.ps1 -Pitch M-002-A -Slices A1,A2 -Mode checkpoint -Writer claude -Reviewer grok

  # Inspect or resume paused run:
  specify workflow status --json
  .\scripts\run_sdd_delivery.ps1 -Resume <run_id> -Verdict "gate_spec_plan=approve"
  ```

---

## 5. Optional Phase 0 Idea Assessment (`speckit.assess.*`)

Use only when an idea needs evidence before entering Product/Pitch/SRS baselines. Writes supporting records under `.specify/assessments/<slug>/` (never authoritative):

```text
/speckit-assess-intake "<idea description>" slug=<slug>
/speckit-assess-research slug=<slug>
/speckit-assess-define slug=<slug>
/speckit-assess-shape slug=<slug>
/speckit-assess-decide slug=<slug>
```

Verdicts: `go` (feed into Phase 0 Product/Pitch/SRS impact map; never skips SDD), `needs-clarification` (supply missing facts and re-run `decide`), `kill` (valid stop; keep rationale).

---

## 6. Troubleshooting

| Symptom | Fix |
|---|---|
| `verify` or custom extension shows `Corrupted extension` in `specify extension list` | Check `provides.scripts[].name` in `extension.yml` — Spec Kit `1.5.1` forbids dots (use `load-config-sh`, not `load-config.sh`; see `GOTCHA-008`). |
| `speckit.git.commit` hook fires after CLI upgrade | Run `specify extension disable git` (never hand-edit `.specify/extensions.yml`). |
| `git` commands fail inside agent sandbox (`fatal: not a git repository`) | Linked worktree `.git` points outside workspace (`GOTCHA-002`). `agent_check.py` and `agent_state.py` degrade gracefully in sandbox; run `git diff --check` or `python scripts/agent_state.py` outside sandbox when git metadata is required. |
| `sdd_pitch_intake.py` exits with code `2` | Hard pre-spec blocker triggered: `PROTECTED_BRANCH` (switch off `main`/`master`), `PITCH_CUT` (pitch is cut), or `UX_DDR_REQUIRED` (complete UX-UI `D1–D5` DDR before `specify`). |
| `agent_check.py --feature <dir>` fails with `scope_isolation` | A modified file violated the pitch's `forbidden_paths` (e.g. `frontend/` touched during Backend Spec 1). Revert out-of-scope edits before continuing. |
| `frontend_eslint` / `frontend_vitest` skipped in fresh worktree | Linked worktrees do not carry `frontend/node_modules/` (`GOTCHA-007`). Run `cd frontend; npm ci` (Node `>=26.13.0`), or rely on `agent_check.py`'s static boundary scan for docs-only branches. |
| `.specify/feature.json` points to an old completed spec | Run `.specify/scripts/powershell/create-new-feature.ps1 -Json -ShortName "<slug>" "<desc>"` or `python scripts/sdd_delivery_state.py bootstrap ...` to mint a fresh feature folder without switching branches. |
| `specify integration status` reports `modified managed files` on Windows | Often CRLF vs LF hash drift after checkout; inspect `git diff` before running `specify integration upgrade --force`. |
| Upstream Spec Kit docs needed | Official docs: `https://github.github.io/spec-kit/` (Integrations, Extensions, Workflows, Presets, Assessment). |
