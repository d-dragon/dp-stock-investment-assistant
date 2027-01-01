@AGENTS.md

# Claude Code Notes (`CLAUDE.md`)

`AGENTS.md` (imported above) is the single authoritative rulebook for this repository. Follow these Claude-specific operational defaults alongside it:

1. **Bootstrap context cleanly:**
   - Read `.agents/memory/state.yaml`, relevant sections of `.agents/memory/knowledge.md`, and `.agents/memory/gotchas.md`.
   - Open the single matching card in `.agents/workflows/` (`deliver-pitch.md`, `lane-fix.md`, or `phase-*.md`) and only the governing `docs/` section anchors it names. Do not bulk-read `docs/`.
   - Pick canonical commands/skills from `.agents/workflows/SKILL_ROUTER.md` (never hand-edit `.agents/skills/`, `.github/skills/`, `.grok/skills/`, or `.claude/skills/`).
2. **Session hygiene:**
   - Execute one Spec Kit phase per session where practical and run `/compact` between phases.
   - Always update `specs/<feature>/handoff.md` (recording your model as writer) at the end of a phase so Antigravity or Grok Build can pick up the next step or cross-vendor review without chat history.
3. **Cross-vendor verification gate:**
   - If Claude authored the plan/tasks or implementation for a feature, stop before closing `speckit.fleet.review` or `speckit.verify.run` and hand off in `handoff.md` for a different vendor (Antigravity or Grok Build) to run the review and record its model in `review.md`.
4. **Done check & safety:**
   - Run `python scripts/agent_check.py --scope <backend|frontend|docs|spec|all>` before reporting completion.
   - Never run `git commit`, `git push`, `gh pr create`, branch deletions, or `speckit-git-*` / `speckit-taskstoissues` without explicit approval from Phan Duy for that exact action.
