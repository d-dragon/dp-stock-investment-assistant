# `dp-sdd` — Local Spec Kit Extension for Pitch-to-Completed Delivery

Project-owned local Spec Kit extension for `dp-stock-investment-assistant`.

## Commands
- `speckit.dp-sdd.deliver`: Orchestrates a Pitch + Slice(s) from intake (`scripts/sdd_pitch_intake.py`) through Specify → Clarify → Plan → Tasks → Analyze → Review → Implement → Converge → Cross-Vendor Verify → Sync & Final Pre-Commit Gate.
- `speckit.dp-sdd.resume`: Resumes an active or paused delivery from `specs/<feature>/delivery-state.json` (including cross-vendor Verify handoffs).

## Install / Re-install after a Spec Kit Upgrade
```powershell
specify extension add --dev tools/speckit-extensions/dp-sdd --force
```

Never hand-edit the generated skill copies inside `.agents/skills/`, `.github/skills/`, `.grok/skills/`, or `.claude/skills/`. Edit files in this directory and re-run the `specify extension add --dev` command above.
