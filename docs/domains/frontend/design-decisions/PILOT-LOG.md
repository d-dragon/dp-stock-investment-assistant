# M-001 design workflow pilot — pilot log

Branch: `features/m001-adaptive-visual-canvas` (local only, base `cb9dff8`). All pilot work stays uncommitted until the Product Owner says otherwise. Plan: M-001 design workflow pilot plan r4. Role names only.

## Backups (D-e: daily copy of the working tree)

- Backup folder: `C:\Users\Dell 7470\Documents\dphan\pilot-backups\` (outside the repo).
- 2026-12-14 11:54 (UTC+7): first copy, `pilot-backups\2026-12-14-1154`. Taken before the sort fix and before any Phase 0 doc edit. Excludes `.git`, `node_modules` and build output (`frontend/build`, `frontend/dist`, `frontend/storybook-static`), but includes the Python venvs (about 413 MB).
- 2026-12-14 12:07 (UTC+7): `pilot-backups\2026-12-14-1207`, made with `pilot-backup.ps1` after the Phase 0 doc edits. 1831 files, 15.7 MB; excludes `.git`, `node_modules`, `venv`, `venv-312` and the build output. Spot-checked: the sort fix, pitch rows, IA note and DDR files match the working tree.
- Daily rerun: `powershell -ExecutionPolicy Bypass -File "C:\Users\Dell 7470\Documents\dphan\pilot-backups\pilot-backup.ps1"`.

## Measurement method

- **Q1 agent share.** Before and after each agent run, and before and after each hand edit, record `git diff --numstat` and the untracked-file list (`git status --short --untracked-files=all`, with line counts of untracked text files). Agent share = lines changed by agent runs / all lines changed. Agent runs happen in the Product Owner's checkout (D-f).
- **Q1 re-runs.** Count agent re-runs per loop from the Grok Build JSON output (`--output-format json`). Limit: 3 or fewer.
- **Q4 time.** Log start and stop timestamps (UTC+7) for each loop, wall-clock time, and the Product Owner's hands-on hours separately.

## Scorecard

| Check | Target | Must-pass? | Result | Evidence |
|---|---|---|---|---|
| Q1 Agentic | Agent share ≥ 80% of changed lines; ≤ 3 re-runs per loop | Yes | | |
| Q2 No lock-in | $0 on Figma, no seat, no MCP read | Hard constraint (any breach fails the pilot) | at retro. Exception noted: L1 run 1 used the Figma connector (MCP), about 21 calls, a deliberate owner-approved exception to Q2 (see L1 run 1) | L1 run 1 note below |
| Q3 Studio feel | Product Owner rating ≥ 4; all three DDRs complete with `sources:` and screenshots of every option | Yes | | |
| Q4 Speed | Each loop ≤ 1 day, L3 ≤ half a day (elapsed) | Measured | | |
| Q5 Fidelity | Promoted story matches the decided PNG at 1920 and 768, apart from accepted differences (L2: DDR + DESIGN_LOCK §7) | Yes | | |
| Q6 Traceability | Reviewer walks DDR → row → SRS → frame and back from files alone; gate passes or fails only for expected reasons | Yes | | |

## Phase 0

| Step | Time (UTC+7) | Owner | Result |
|---|---|---|---|
| Start | 2026-12-14 11:53 | Product Owner | r4 approved, "all as recommended" |
| 0 / D-a sort fix | 11:54 | Coding Orchestrator role | `scripts/sync_spec_status.py` line 907 sorts `rglob`; uncommitted |
| 0.11 backup | 11:54, 12:07 | UX Designer role | See Backups |
| 0.7 pitch rows | ~12:06 | UX Designer role | S1-D1 and S3-D1 added to the M-001 pitch, Tier `D`, marked proposed (pre-spec) (wording aligned with DWF-037 on 2026-12-15). S1-D1 uses the Lifecycle empty frame |
| 0.10 DDR folder | ~12:06 | UX Designer role | `design-decisions/` with `README.md` (index), `DDR-TEMPLATE.md`, `assets/.gitkeep`. DESIGN_LOCK.md not edited (the plan does not require the link) |
| G4 IA note | ~12:06 | UX Designer role | One dated note under IA map §8: empty Lifecycle frame for the pilot; "current stage marked" deferred |
| 0.8 gate | 12:07:46 | UX Designer role | **SYNC GATE PASS** (exit 0). See below |
| 0.3 mock port, 0.9 convention | — | Coding Orchestrator role | Running in worktree `wt-m001-pilot-setup`; not in this checkout |

### Gate run 0.8 (2026-12-14 12:07:46 UTC+7)

Command: `python scripts/sync_spec_status.py --gate`, after the pitch rows were in and with the sort fix applied.

Result: `SYNC GATE PASS`, exit 0.

Warnings printed:

- `M-000-A A1/A2/A3: slice has no claiming spec` (pre-existing)
- `M-001 S1-D1: lower-tier row has no spec, task, or test link` (**expected**: proposed (pre-spec) row)
- `M-001 S3-D1: lower-tier row has no spec, task, or test link` (**expected**: proposed (pre-spec) row)
- `M-001 S1/S2/S3: slice has no claiming spec` (expected: slice specs "not created yet")

Generated files, `git status --short` before:

```
 M docs/system/CONCEPTUAL_IA_MAP.md
 M scripts/sync_spec_status.py
 M specs/pitches/M-001-adaptive-visual-canvas.md
?? docs/domains/frontend/design-decisions/DDR-TEMPLATE.md
?? docs/domains/frontend/design-decisions/README.md
?? docs/domains/frontend/design-decisions/assets/.gitkeep
```

Generated files, `git status --short` after:

```
 M docs/system/CONCEPTUAL_IA_MAP.md
 M scripts/sync_spec_status.py
 M specs/pitches/M-001-adaptive-visual-canvas.md
 M specs/spec-traceability.yaml
?? docs/domains/frontend/design-decisions/DDR-TEMPLATE.md
?? docs/domains/frontend/design-decisions/README.md
?? docs/domains/frontend/design-decisions/assets/.gitkeep
```

Changed by the gate: only `specs/spec-traceability.yaml` (generated `pitch-trace` block, M-001 `warnings: []` → `warnings: [S1-D1, S3-D1]`). Unchanged (same content hash): `specs/spec-sync-status.md`, `docs/domains/agent/SRS_SPEC_TRACEABILITY.md`, `docs/system/SRS_SPEC_TRACEABILITY.md`.

## Loops

### L1 — S1-D1 zone layout (Figma first)

| Field | Value |
|---|---|
| Start / stop (UTC+7) | L1 run 1: 2026-12-14 14:11-14:30. Storybook round times: at retro |
| Wall-clock / Product Owner hands-on hours | at retro |
| numstat + untracked snapshot before agent run | at retro |
| numstat + untracked snapshot after agent run | at retro |
| Hand edits after agent run (lines) | at retro |
| Agent re-runs | at retro |
| DDR | DDR-001 |
| Evidence in assets/ | `S1-D1-A-r1-1920.png`, `S1-D1-B-r1-1920.png`, `S1-D1-C-r1-1920.png`, `S1-D1-Compare-r1-1920.png`, `S1-D1-D-r6-1920.png`, `S1-D1-D-r6-1440.png`, `S1-D1-locked-r1.png`, `S1-D1-locked-r1-1440.png` |
| Q5 accept / reject note | at retro |
| Q3 rating | at retro |

**L1 run 1 (2026-12-14 14:11-14:30 UTC+7):** three options A/B/C built in Figma section 149:1245 on page 16:4 via the Figma connector (MCP), about 21 calls. This is a deliberate, owner-approved exception to Q2. The Figma Starter plan's MCP call limit stopped the run before the final visual check. Owner direction afterwards: 1920 focus, higher density, mixed Option D (A + C), built in Storybook.

**L1 Storybook rounds (2026-12-14 to 2026-12-15):** Option D (mixed A + C, Insight Studio workbench) was built and reviewed in Storybook through rounds r1–r6. Round start and stop times: at retro. Rounds r4, r5 and r6 on 2026-12-15 added: track follows stage with a back-across-gate dialog, last-open-panel guard, redesigned Data sources sheet (r4); ambient blue-green background, denser type and spacing, 1440×768 story, click-to-expand collapsed zones, pill controls, hover and focus effects (r5); stronger glow and hover, solid cool active pill, one-line KPI labels at 1440, labelled collapsed chart strip (r6). The Coding Orchestrator role reported 182/182 tests passing after r4 and r5.

**Review follow-up decisions (2026-12-15 11:37):** short provenance and sample tags are English chrome (DWF-038); Z1 stage navigation and gate dialogs stay as requested exploration, recorded in DDR-001; the 768 px wide layout and zone states are deferred to promotion (D7); time-range pills stay visual-only (DDR-002); no Trần/TC/Sàn lines, recorded in DDR-002; Z1/Z4 show/hide controls live on the zones with click-to-expand (DDR-001).

**L1 decision (2026-12-15 12:08):** the Product Owner chose Option D as the final S1-D1 layout and asked for cleanup of Storybook, Figma and docs with Option D as the final decision. Recorded in DDR-001.

**L1 locked evidence (2026-12-15 13:52):** the Product Owner said the Figma import from the hi-fi plugin is only a structural snapshot, so the locked evidence for S1-D1 r1 is the Storybook capture: `assets/S1-D1-locked-r1.png` (1920x1080) and `assets/S1-D1-locked-r1-1440.png` (1440x768). Recorded in the lock record and DDR-001.

**Future work - Figma import path:** use the team's own local dev plugin "Journeys Spec -> Frames (dev)" (built 2026-09-25 for the journey wireframes; box archive (not in repo)) instead of the Figma connector (MCP). It builds frames from a JSON spec using only the Plugin API (0 MCP calls, works on Starter) and validates them. Needs Figma desktop (Plugins > Development > Import plugin from manifest). Limits: lo-fi spec-to-frames only, so S1 zone layouts need frames.json written or the schema extended; PNG export stays manual. Reserve MCP for rare read checks.

### L2 — S3-D1 docked chart (code first)

| Field | Value |
|---|---|
| Start / stop (UTC+7) | |
| Wall-clock / Product Owner hands-on hours | |
| numstat + untracked snapshot before agent run | |
| numstat + untracked snapshot after agent run | |
| Hand edits after agent run (lines) | |
| Agent re-runs | |
| DDR | DDR-002 |
| Evidence in assets/ | |
| Q5 accept / reject note | |
| Q3 rating | |

### L3 — change request on L1

| Field | Value |
|---|---|
| Change requested | |
| Start / stop (UTC+7) | |
| Wall-clock / Product Owner hands-on hours | |
| numstat + untracked snapshot before agent run | |
| numstat + untracked snapshot after agent run | |
| Hand edits after agent run (lines) | |
| Agent re-runs | |
| DDR | DDR-001 revised, or DDR-003 |
| Evidence in assets/ | |
| Q5 accept / reject note | |
| Q3 rating | |

## Retro

Adopt / adopt with adjustments / do not adopt. Three loops are enough for a go/no-go, not for velocity numbers.
