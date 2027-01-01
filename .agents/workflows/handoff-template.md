# Feature Handoff: `<NNN-feature-slug>`

> Copy this template to `specs/<NNN-feature-slug>/handoff.md` and overwrite on each phase transition so any agent vendor (Antigravity, Claude Code, Grok Build, Copilot) can resume without chat history.
> Machine lifecycle timestamps remain in `.spec-context.json`.

## Current State

| Field | Value |
|---|---|
| **Feature** | `specs/<NNN-feature-slug>` |
| **Branch / Worktree** | `<branch>` / `<worktree>` |
| **Pitch & Slices** | `<M-nnn-X>` / `[<slices>]` |
| **Last Completed Phase** | `<specify \| clarify \| plan \| tasks \| analyze \| fleet.review \| implement \| verify \| sync>` |
| **Spec Status** | `<Draft \| Clarified \| Planned \| Implemented \| Verified>` |
| **Last Writer Vendor / Model** | `<e.g., Claude Code / Claude Opus>` |
| **Last Reviewer Vendor / Model** | `<e.g., Antigravity / Gemini, or pending cross-vendor review>` |
| **Last Gate Result** | `<PASS / WARN / FAIL — command run & date>` |
| **Recorded Deferrals** | `<none, or cite plan.md Complexity Tracking section>` |

## Touched Files in Last Phase

- `<repo-relative path>` — `<1-line summary>`

## Open Questions / Blockers

- `<none, or explicit question + whether PO decision is needed>`

## Next Action (for Resuming Agent)

1. Open workflow card: `.agents/workflows/<next-phase-card>.md`
2. *(If next step is `fleet.review` or `verify.run`)* Confirm your vendor differs from **Last Writer Vendor** above.
3. Run command / skill: `<exact next command or canonical skill>`
