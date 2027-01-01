"""Deterministic SDD Delivery State Manager & Handoff Renderer.

Maintains `specs/<feature>/delivery-state.json` (separate from Spec Kit Companion's
`.spec-context.json`, so Companion keeps sole ownership of `.spec-context.json`).

Provides:
  - Phase progression tracking across the full SDD pipeline
  - Bounded retry budgets (review=2, implement=3, verify=2)
  - Cross-vendor reviewer CLI detection + 1-command handoff generation
  - Human gate verdict persistence (checkpoint / gated / unattended)
  - Automatic rendering of `specs/<feature>/handoff.md`
"""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


ROOT = Path(__file__).resolve().parents[1]
FEATURE_JSON = ROOT / ".specify" / "feature.json"

PHASE_ORDER: Tuple[str, ...] = (
    "intake",
    "specify",
    "clarify",
    "plan",
    "gate_spec_plan",
    "tasks",
    "analyze",
    "fleet_review",
    "implement",
    "converge",
    "verify_tasks",
    "verify",
    "sync",
    "gate_final_closeout",
)

PHASE_TO_CARD: Dict[str, str] = {
    "intake": "deliver-pitch.md",
    "specify": "phase-specify.md",
    "clarify": "phase-clarify-plan.md",
    "plan": "phase-clarify-plan.md",
    "gate_spec_plan": "phase-clarify-plan.md",
    "tasks": "phase-tasks-analyze.md",
    "analyze": "phase-tasks-analyze.md",
    "fleet_review": "phase-tasks-analyze.md",
    "implement": "phase-implement.md",
    "converge": "phase-implement.md",
    "verify_tasks": "phase-verify.md",
    "verify": "phase-verify.md",
    "sync": "phase-sync.md",
    "gate_final_closeout": "phase-sync.md",
}

PHASE_TO_SPEC_STATUS: Dict[str, str] = {
    "intake": "Draft",
    "specify": "Draft",
    "clarify": "Clarified",
    "plan": "Planned",
    "gate_spec_plan": "Planned",
    "tasks": "Planned",
    "analyze": "Planned",
    "fleet_review": "Planned",
    "implement": "Implemented",
    "converge": "Implemented",
    "verify_tasks": "Implemented",
    "verify": "Verified",
    "sync": "Verified",
    "gate_final_closeout": "Verified",
}

DEFAULT_RETRY_LIMITS: Dict[str, int] = {
    "review": 2,
    "implement": 3,
    "verify": 2,
}

KNOWN_VENDOR_CLIS: Dict[str, Tuple[str, str]] = {
    "agy": ("agy", "Antigravity"),
    "claude": ("claude", "Claude Code"),
    "grok": ("grok", "Grok Build"),
    "codex": ("codex", "Codex CLI"),
    "copilot": ("copilot", "GitHub Copilot"),
    "muse": ("muse", "Muse Code"),
}


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def resolve_feature_dir(feature_arg: Optional[str]) -> Path:
    if feature_arg:
        p = Path(feature_arg)
        if not p.is_absolute():
            p = ROOT / p
        return p.resolve()
    if FEATURE_JSON.is_file():
        data = json.loads(FEATURE_JSON.read_text(encoding="utf-8", errors="replace"))
        fdir = data.get("feature_directory")
        if fdir:
            p = Path(fdir)
            if not p.is_absolute():
                p = ROOT / p
            return p.resolve()
    raise FileNotFoundError("Could not resolve feature directory. Pass --feature-dir or ensure .specify/feature.json exists.")


def state_path_for(feature_dir: Path) -> Path:
    return feature_dir / "delivery-state.json"


def handoff_path_for(feature_dir: Path) -> Path:
    return feature_dir / "handoff.md"


def load_state(feature_dir: Path) -> Dict[str, Any]:
    sp = state_path_for(feature_dir)
    if not sp.is_file():
        raise FileNotFoundError(f"Delivery state not found: {sp}. Run 'sdd_delivery_state.py init' first.")
    return json.loads(sp.read_text(encoding="utf-8"))


def save_state(feature_dir: Path, state: Dict[str, Any]) -> None:
    state["updated_at"] = utc_now()
    feature_dir.mkdir(parents=True, exist_ok=True)
    sp = state_path_for(feature_dir)
    sp.write_text(json.dumps(state, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")


def probe_branch_and_worktree() -> Tuple[str, str]:
    worktree = ROOT.name
    try:
        proc = subprocess.run(
            ["git", "rev-parse", "--abbrev-ref", "HEAD"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            timeout=5,
        )
        if proc.returncode == 0:
            return proc.stdout.strip(), worktree
    except (subprocess.SubprocessError, OSError):
        pass
    return "<branch-unavailable-in-sandbox>", worktree


def normalize_vendor(raw: str) -> str:
    low = raw.strip().lower()
    aliases = {
        "antigravity": "agy",
        "agy": "agy",
        "claude": "claude",
        "claude code": "claude",
        "grok": "grok",
        "grok build": "grok",
        "codex": "codex",
        "copilot": "copilot",
        "github copilot": "copilot",
        "muse": "muse",
        "muse code": "muse",
    }
    return aliases.get(low, low or "unknown")


def detect_available_clis(exclude_vendor: str = "") -> Dict[str, Any]:
    excluded = normalize_vendor(exclude_vendor)
    detected: List[Dict[str, str]] = []
    for key, (exe, label) in KNOWN_VENDOR_CLIS.items():
        found = shutil.which(exe)
        if found:
            detected.append({"key": key, "name": label, "executable": found})

    reviewers = [d for d in detected if d["key"] != excluded]
    recommended = reviewers[0]["key"] if reviewers else None
    return {
        "writer_vendor": excluded or "unknown",
        "all_detected_clis": detected,
        "available_reviewers": reviewers,
        "recommended_reviewer": recommended,
        "handoff_required": recommended is None,
    }


def compute_next_phase(state: Dict[str, Any]) -> Optional[str]:
    phases = state.get("phases", {})
    for phase in PHASE_ORDER:
        pstate = phases.get(phase, {}).get("status", "pending")
        if pstate not in {"passed", "skipped"}:
            return phase
    return None


def compute_last_completed(state: Dict[str, Any]) -> str:
    phases = state.get("phases", {})
    last = "intake"
    for phase in PHASE_ORDER:
        if phases.get(phase, {}).get("status") == "passed":
            last = phase
    return last


def render_handoff_markdown(feature_dir: Path, state: Dict[str, Any]) -> str:
    rel_feature = feature_dir.relative_to(ROOT).as_posix()
    branch, worktree = probe_branch_and_worktree()
    last_done = compute_last_completed(state)
    next_phase = compute_next_phase(state) or "completed"
    spec_status = PHASE_TO_SPEC_STATUS.get(last_done, "Draft")

    writer_str = state.get("writer_vendor", "unknown")
    if state.get("writer_model"):
        writer_str = f"{writer_str} / {state['writer_model']}"

    reviewer_str = state.get("reviewer_vendor") or "pending cross-vendor review"
    if state.get("reviewer_vendor") and state.get("reviewer_model"):
        reviewer_str = f"{state['reviewer_vendor']} / {state['reviewer_model']}"

    slices_str = ", ".join(state.get("slices", []))
    touched = state.get("last_touched_files", [])
    blockers = state.get("blockers", [])
    next_card = PHASE_TO_CARD.get(next_phase, "deliver-pitch.md")

    retries = state.get("retries", {})
    retry_summary = ", ".join(
        f"{k}={v.get('used', 0)}/{v.get('limit', 0)}" for k, v in retries.items()
    )

    lines = [
        f"# Feature Handoff: `{feature_dir.name}`",
        "",
        "> Generated by `scripts/sdd_delivery_state.py` from `delivery-state.json`.",
        "> Machine lifecycle timestamps remain in `.spec-context.json` (owned by SpecKit Companion).",
        "",
        "## Current State",
        "",
        "| Field | Value |",
        "|---|---|",
        f"| **Feature** | `{rel_feature}` |",
        f"| **Branch / Worktree** | `{branch}` / `{worktree}` |",
        f"| **Pitch & Slices** | `{state.get('pitch_id', 'unknown')}` / `[{slices_str}]` |",
        f"| **Autonomy Mode & Scope** | `{state.get('autonomy_mode', 'checkpoint')}` / `{state.get('scope', 'full')}` |",
        f"| **Last Completed Phase** | `{last_done}` |",
        f"| **Next Pending Phase** | `{next_phase}` |",
        f"| **Spec Status** | `{spec_status}` |",
        f"| **Last Writer Vendor / Model** | `{writer_str}` |",
        f"| **Last Reviewer Vendor / Model** | `{reviewer_str}` |",
        f"| **Last Gate Result** | `{state.get('last_gate_result', 'pending')}` |",
        f"| **Retry Counters** | `{retry_summary}` |",
        f"| **Forbidden Paths** | `{', '.join(state.get('forbidden_paths', [])) or 'none'}` |",
        f"| **Recorded Deferrals** | `{state.get('recorded_deferrals', 'none')}` |",
        "",
        "## Touched Files in Last Phase",
        "",
    ]
    if touched:
        for item in touched:
            lines.append(f"- `{item}`")
    else:
        lines.append("- *(none recorded yet)*")

    lines.extend(["", "## Open Questions / Blockers", ""])
    if blockers:
        for b in blockers:
            lines.append(f"- {b}")
    else:
        lines.append("- None")

    lines.extend(
        [
            "",
            "## Next Action (for Resuming Agent)",
            "",
            f"1. Open workflow card: `.agents/workflows/{next_card}` (and `.agents/workflows/deliver-pitch.md` for full conductor rules).",
        ]
    )
    if next_phase in {"fleet_review", "verify_tasks", "verify"}:
        lines.append(
            f"2. **Cross-Vendor Check**: Confirm your vendor differs from `{state.get('writer_vendor', 'unknown')}` "
            "(or verify `--same-vendor-fresh-subagent` was explicitly authorized by PO)."
        )
        lines.append(
            f"3. Resume command (copy-paste into second vendor): `/speckit-dp-sdd-resume {rel_feature}` "
            f"(or: `Resume SDD delivery for {rel_feature} starting at phase {next_phase}`)."
        )
    elif next_phase == "gate_spec_plan":
        lines.append("2. Present Spec + Plan summary to Product Owner for Gate 1 approval.")
        lines.append(f"3. After approval: `python scripts/sdd_delivery_state.py gate --feature-dir {rel_feature} --gate gate_spec_plan --verdict approve`.")
    elif next_phase == "gate_final_closeout":
        lines.append("2. Present Final Verified summary, test/gate outputs, and diff stat to Product Owner.")
        lines.append("3. **STOP before `git commit` / push / PR** — wait for explicit Product Owner approval.")
    else:
        lines.append(f"2. Resume command: `/speckit-dp-sdd-resume {rel_feature}` (next phase: `{next_phase}`).")

    lines.append("")
    return "\n".join(lines)


def write_handoff(feature_dir: Path, state: Dict[str, Any]) -> Path:
    hp = handoff_path_for(feature_dir)
    hp.write_text(render_handoff_markdown(feature_dir, state), encoding="utf-8", newline="\n")
    return hp


def cmd_init(args: argparse.Namespace) -> int:
    feature_dir = resolve_feature_dir(args.feature_dir)
    brief: Dict[str, Any] = {}
    if args.brief:
        bp = Path(args.brief)
        if not bp.is_absolute():
            bp = ROOT / bp
        brief = json.loads(bp.read_text(encoding="utf-8"))

    pitch_id = args.pitch or brief.get("pitch_id", "UNKNOWN")
    slices = [s.strip().upper() for s in args.slices.split(",") if s.strip()] if args.slices else brief.get("slice_ids", [])
    mode = args.mode or brief.get("autonomy_mode", "checkpoint")
    scope = args.scope or brief.get("scope", "full")
    forbidden_paths = brief.get("forbidden_paths", [])
    writer_vendor = normalize_vendor(args.writer)
    reviewer_vendor = normalize_vendor(args.reviewer) if args.reviewer else ""

    phases = {p: {"status": "pending", "updated_at": None, "note": ""} for p in PHASE_ORDER}
    phases["intake"] = {"status": "passed", "updated_at": utc_now(), "note": f"Initialized from pitch {pitch_id}"}

    # In unattended mode, Gate 1 (Spec+Plan) is auto-skipped unless blockers arise
    if mode == "unattended":
        phases["gate_spec_plan"] = {
            "status": "skipped",
            "updated_at": utc_now(),
            "note": "Skipped automatically in unattended mode (no hard blockers).",
        }

    cli_probe = detect_available_clis(exclude_vendor=writer_vendor)
    state: Dict[str, Any] = {
        "schema_version": 1,
        "created_at": utc_now(),
        "updated_at": utc_now(),
        "feature_dir": feature_dir.relative_to(ROOT).as_posix(),
        "pitch_id": pitch_id,
        "pitch_path": brief.get("pitch_path", ""),
        "slices": slices,
        "rows": brief.get("rows", []),
        "deferred_rows": brief.get("deferred_rows", []),
        "ddrs": [d["id"] for d in brief.get("ddrs", []) if isinstance(d, dict) and d.get("id")],
        "storybook_reference_required": bool(brief.get("storybook_reference_required", False)),
        "autonomy_mode": mode,
        "scope": scope,
        "forbidden_paths": forbidden_paths,
        "allow_same_vendor_fresh_subagent": bool(args.same_vendor_fresh_subagent),
        "writer_vendor": writer_vendor,
        "writer_model": args.writer_model or "",
        "reviewer_vendor": reviewer_vendor,
        "reviewer_model": args.reviewer_model or "",
        "detected_reviewers": cli_probe["available_reviewers"],
        "retries": {
            loop: {"used": 0, "limit": limit} for loop, limit in DEFAULT_RETRY_LIMITS.items()
        },
        "gates": {},
        "last_gate_result": "intake passed",
        "last_touched_files": [],
        "recorded_deferrals": "none",
        "blockers": [f"{b['code']}: {b['message']}" for b in brief.get("blockers", [])],
        "phases": phases,
    }
    save_state(feature_dir, state)
    hp = write_handoff(feature_dir, state)
    out = {
        "state_file": state_path_for(feature_dir).relative_to(ROOT).as_posix(),
        "handoff_file": hp.relative_to(ROOT).as_posix(),
        "next_phase": compute_next_phase(state),
        "detected_reviewers": cli_probe["available_reviewers"],
    }
    print(json.dumps(out, indent=2, ensure_ascii=False))
    return 0


def cmd_status(args: argparse.Namespace) -> int:
    feature_dir = resolve_feature_dir(args.feature_dir)
    state = load_state(feature_dir)
    payload = {
        "feature_dir": state["feature_dir"],
        "pitch_id": state["pitch_id"],
        "slices": state["slices"],
        "autonomy_mode": state["autonomy_mode"],
        "scope": state["scope"],
        "last_completed_phase": compute_last_completed(state),
        "next_phase": compute_next_phase(state),
        "writer_vendor": state["writer_vendor"],
        "reviewer_vendor": state.get("reviewer_vendor", ""),
        "retries": state["retries"],
        "blockers": state["blockers"],
        "phases": state["phases"],
    }
    print(json.dumps(payload, indent=2, ensure_ascii=False))
    return 0


def cmd_transition(args: argparse.Namespace) -> int:
    feature_dir = resolve_feature_dir(args.feature_dir)
    state = load_state(feature_dir)
    phase = args.phase
    if phase not in state["phases"]:
        state["phases"][phase] = {}
    state["phases"][phase] = {
        "status": args.status,
        "updated_at": utc_now(),
        "note": args.note or "",
    }
    if args.vendor:
        norm_v = normalize_vendor(args.vendor)
        if phase in {"fleet_review", "verify_tasks", "verify"}:
            state["reviewer_vendor"] = norm_v
            if args.model:
                state["reviewer_model"] = args.model
        else:
            state["writer_vendor"] = norm_v
            if args.model:
                state["writer_model"] = args.model
    if args.gate_result:
        state["last_gate_result"] = args.gate_result
    if args.touched_files:
        state["last_touched_files"] = [f.strip() for f in args.touched_files.split(",") if f.strip()]
    if args.add_blocker:
        state["blockers"].append(args.add_blocker)
    if args.clear_blockers:
        state["blockers"] = []

    save_state(feature_dir, state)
    write_handoff(feature_dir, state)
    print(
        json.dumps(
            {
                "phase": phase,
                "status": args.status,
                "next_phase": compute_next_phase(state),
            },
            indent=2,
            ensure_ascii=False,
        )
    )
    return 0


def cmd_retry(args: argparse.Namespace) -> int:
    feature_dir = resolve_feature_dir(args.feature_dir)
    state = load_state(feature_dir)
    loop = args.loop
    entry = state["retries"].setdefault(loop, {"used": 0, "limit": DEFAULT_RETRY_LIMITS.get(loop, 2)})
    if args.reset:
        entry["used"] = 0
        save_state(feature_dir, state)
        print(json.dumps({"loop": loop, "used": 0, "limit": entry["limit"], "allowed": True}))
        return 0

    if entry["used"] >= entry["limit"]:
        state["blockers"].append(f"RETRY_EXHAUSTED ({loop}): {entry['used']}/{entry['limit']} attempts used.")
        save_state(feature_dir, state)
        write_handoff(feature_dir, state)
        print(json.dumps({"loop": loop, "used": entry["used"], "limit": entry["limit"], "allowed": False}))
        return 1

    entry["used"] += 1
    save_state(feature_dir, state)
    write_handoff(feature_dir, state)
    print(json.dumps({"loop": loop, "used": entry["used"], "limit": entry["limit"], "allowed": True}))
    return 0


def cmd_gate(args: argparse.Namespace) -> int:
    feature_dir = resolve_feature_dir(args.feature_dir)
    state = load_state(feature_dir)
    gate_name = args.gate
    state["gates"][gate_name] = {
        "verdict": args.verdict,
        "at": utc_now(),
        "note": args.note or "",
    }
    if gate_name in state["phases"]:
        status_map = {"approve": "passed", "revise": "in_progress", "abort": "blocked"}
        state["phases"][gate_name] = {
            "status": status_map[args.verdict],
            "updated_at": utc_now(),
            "note": args.note or f"Gate verdict: {args.verdict}",
        }
    state["last_gate_result"] = f"{gate_name}: {args.verdict}"
    save_state(feature_dir, state)
    write_handoff(feature_dir, state)
    print(json.dumps({"gate": gate_name, "verdict": args.verdict, "next_phase": compute_next_phase(state)}))
    return 0


def cmd_detect_reviewers(args: argparse.Namespace) -> int:
    result = detect_available_clis(exclude_vendor=args.writer)
    rel_feature = args.feature_dir or "<specs/NNN-feature>"
    result["handoff_command"] = f"/speckit-dp-sdd-resume {rel_feature}"
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return 0


def scope_to_agent_check_scope(scope: str) -> str:
    if scope == "frontend":
        return "frontend"
    if scope in {"backend-api", "agent-tool"}:
        return "backend"
    return "all"


def cmd_bootstrap(args: argparse.Namespace) -> int:
    """Mint feature directory via create-new-feature.ps1, persist brief, and init delivery state."""
    py = sys.executable
    intake_cmd = [
        py,
        str(ROOT / "scripts" / "sdd_pitch_intake.py"),
        "--pitch",
        args.pitch,
        "--slices",
        args.slices or "",
        "--spec-label",
        args.spec_label or "",
        "--mode",
        args.mode,
        "--scope",
        args.scope,
        "--json",
        "--fail-on-blockers",
    ]
    intake_proc = subprocess.run(intake_cmd, cwd=ROOT, capture_output=True, text=True)
    if intake_proc.returncode != 0:
        sys.stderr.write(intake_proc.stderr or intake_proc.stdout)
        return intake_proc.returncode
    brief = json.loads(intake_proc.stdout)

    create_script = ROOT / ".specify" / "scripts" / "powershell" / "create-new-feature.ps1"
    ps_cmd = [
        "powershell",
        "-NoProfile",
        "-ExecutionPolicy",
        "Bypass",
        "-File",
        str(create_script),
        "-Json",
        "-AllowExistingBranch",
        "-ShortName",
        brief["suggested_short_name"],
        brief["specify_prompt"],
    ]
    ps_proc = subprocess.run(ps_cmd, cwd=ROOT, capture_output=True, text=True)
    if ps_proc.returncode != 0:
        sys.stderr.write(ps_proc.stderr or ps_proc.stdout)
        return ps_proc.returncode

    # Extract JSON payload from stdout (ignore any non-JSON warning lines)
    created = None
    for idx in range(len(ps_proc.stdout)):
        if ps_proc.stdout[idx] == "{":
            try:
                created = json.loads(ps_proc.stdout[idx:])
                break
            except ValueError:
                continue
    if not created or "SPEC_FILE" not in created:
        sys.stderr.write(f"ERROR: Unexpected output from create-new-feature.ps1:\n{ps_proc.stdout}\n")
        return 1

    feature_dir = Path(created["SPEC_FILE"]).resolve().parent
    rel_feature = feature_dir.relative_to(ROOT).as_posix()

    # Persist delivery-brief.json + delivery-brief.md inside feature_dir
    write_brief_cmd = [
        py,
        str(ROOT / "scripts" / "sdd_pitch_intake.py"),
        "--pitch",
        args.pitch,
        "--slices",
        args.slices or "",
        "--spec-label",
        args.spec_label or "",
        "--mode",
        args.mode,
        "--scope",
        args.scope,
        "--write-json",
        str(feature_dir / "delivery-brief.json"),
        "--write-md",
        str(feature_dir / "delivery-brief.md"),
        "--json",
    ]
    wb = subprocess.run(write_brief_cmd, cwd=ROOT, capture_output=True, text=True)
    if wb.returncode != 0:
        sys.stderr.write(wb.stderr or wb.stdout)
        return wb.returncode

    init_ns = argparse.Namespace(
        feature_dir=rel_feature,
        brief=str(feature_dir / "delivery-brief.json"),
        pitch=brief["pitch_id"],
        slices=",".join(brief["slice_ids"]),
        mode=args.mode,
        scope=brief["scope"],
        writer=args.writer,
        writer_model=args.writer_model or "",
        reviewer=args.reviewer or "",
        reviewer_model=args.reviewer_model or "",
        same_vendor_fresh_subagent=bool(args.same_vendor_fresh_subagent),
    )
    # Call init logic quietly and emit combined bootstrap JSON
    buf_out = {
        "feature_dir": rel_feature,
        "spec_file": Path(created["SPEC_FILE"]).resolve().relative_to(ROOT).as_posix(),
        "pitch_id": brief["pitch_id"],
        "slices": brief["slice_ids"],
        "scope": brief["scope"],
        "agent_check_scope": scope_to_agent_check_scope(brief["scope"]),
        "storybook_reference_required": brief["storybook_reference_required"],
        "has_open_clarifications": brief["has_open_clarifications"],
        "specify_prompt": brief["specify_prompt"],
    }
    # Initialize state without printing duplicate JSON
    state_init_cmd = [
        py,
        str(Path(__file__).resolve()),
        "init",
        "--feature-dir",
        rel_feature,
        "--brief",
        str(feature_dir / "delivery-brief.json"),
        "--mode",
        args.mode,
        "--writer",
        args.writer,
    ]
    if args.reviewer:
        state_init_cmd.extend(["--reviewer", args.reviewer])
    if args.same_vendor_fresh_subagent:
        state_init_cmd.append("--same-vendor-fresh-subagent")
    si = subprocess.run(state_init_cmd, cwd=ROOT, capture_output=True, text=True)
    if si.returncode != 0:
        sys.stderr.write(si.stderr or si.stdout)
        return si.returncode

    print(json.dumps(buf_out, indent=2, ensure_ascii=False))
    return 0


def cmd_run_impl_gates(args: argparse.Namespace) -> int:
    """Run scope tests + agent_check (including hard scope-isolation guard)."""
    feature_dir = resolve_feature_dir(args.feature_dir)
    rel_feature = feature_dir.relative_to(ROOT).as_posix()
    state = load_state(feature_dir)
    scope = args.scope or state.get("scope", "full")
    agent_scope = scope_to_agent_check_scope(scope)
    py = sys.executable

    scope_script = ROOT / ".specify" / "scripts" / "powershell" / "sdd-scope-tests.ps1"
    test_proc = subprocess.run(
        [
            "powershell",
            "-NoProfile",
            "-ExecutionPolicy",
            "Bypass",
            "-File",
            str(scope_script),
            "-Scope",
            scope,
        ],
        cwd=ROOT,
        capture_output=True,
        text=True,
    )
    check_proc = subprocess.run(
        [
            py,
            str(ROOT / "scripts" / "agent_check.py"),
            "--scope",
            agent_scope,
            "--feature",
            rel_feature,
            "--skip-tests",
            "--no-state-refresh",
        ],
        cwd=ROOT,
        capture_output=True,
        text=True,
    )
    passed = test_proc.returncode == 0 and check_proc.returncode == 0
    payload = {
        "passed": passed,
        "scope": scope,
        "tests_exit_code": test_proc.returncode,
        "agent_check_exit_code": check_proc.returncode,
        "tests_tail": (test_proc.stdout + "\n" + test_proc.stderr).strip()[-1200:],
        "agent_check_tail": (check_proc.stdout + "\n" + check_proc.stderr).strip()[-1200:],
    }
    print(json.dumps(payload, indent=2, ensure_ascii=False))
    return 0 if passed else 1


def cmd_check_verify(args: argparse.Namespace) -> int:
    """Verify required post-verification artifacts (review.md and .verify-done) exist."""
    feature_dir = resolve_feature_dir(args.feature_dir)
    missing: List[str] = []
    for req in ("review.md", ".verify-done"):
        if not (feature_dir / req).is_file():
            missing.append(req)
    passed = len(missing) == 0
    print(json.dumps({"passed": passed, "feature_dir": feature_dir.relative_to(ROOT).as_posix(), "missing": missing}))
    return 0 if passed else 1


def cmd_render_handoff(args: argparse.Namespace) -> int:
    feature_dir = resolve_feature_dir(args.feature_dir)
    state = load_state(feature_dir)
    hp = write_handoff(feature_dir, state)
    print(f"Rendered {hp.relative_to(ROOT).as_posix()}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)

    p_init = sub.add_parser("init", help="Initialize delivery-state.json and handoff.md for a feature.")
    p_init.add_argument("--feature-dir", default=None)
    p_init.add_argument("--brief", default=None, help="Path to delivery-brief.json from sdd_pitch_intake.py.")
    p_init.add_argument("--pitch", default=None)
    p_init.add_argument("--slices", default=None)
    p_init.add_argument("--mode", choices=("checkpoint", "gated", "unattended"), default=None)
    p_init.add_argument("--scope", choices=("agent-tool", "backend-api", "frontend", "full"), default=None)
    p_init.add_argument("--writer", default="agy")
    p_init.add_argument("--writer-model", default="")
    p_init.add_argument("--reviewer", default="")
    p_init.add_argument("--reviewer-model", default="")
    p_init.add_argument("--same-vendor-fresh-subagent", action="store_true")
    p_init.set_defaults(func=cmd_init)

    p_status = sub.add_parser("status", help="Show current delivery state JSON.")
    p_status.add_argument("--feature-dir", default=None)
    p_status.set_defaults(func=cmd_status)

    p_tr = sub.add_parser("transition", help="Record phase transition and refresh handoff.md.")
    p_tr.add_argument("--feature-dir", default=None)
    p_tr.add_argument("--phase", required=True, choices=PHASE_ORDER)
    p_tr.add_argument(
        "--status",
        required=True,
        choices=("pending", "in_progress", "passed", "failed", "blocked", "skipped", "awaiting_gate", "awaiting_vendor_handoff"),
    )
    p_tr.add_argument("--vendor", default="")
    p_tr.add_argument("--model", default="")
    p_tr.add_argument("--gate-result", default="")
    p_tr.add_argument("--touched-files", default="")
    p_tr.add_argument("--note", default="")
    p_tr.add_argument("--add-blocker", default="")
    p_tr.add_argument("--clear-blockers", action="store_true")
    p_tr.set_defaults(func=cmd_transition)

    p_retry = sub.add_parser("retry", help="Consume or reset a bounded retry slot.")
    p_retry.add_argument("--feature-dir", default=None)
    p_retry.add_argument("--loop", required=True, choices=("review", "implement", "verify"))
    p_retry.add_argument("--reset", action="store_true")
    p_retry.set_defaults(func=cmd_retry)

    p_gate = sub.add_parser("gate", help="Record a human gate verdict.")
    p_gate.add_argument("--feature-dir", default=None)
    p_gate.add_argument("--gate", required=True)
    p_gate.add_argument("--verdict", required=True, choices=("approve", "revise", "abort"))
    p_gate.add_argument("--note", default="")
    p_gate.set_defaults(func=cmd_gate)

    p_det = sub.add_parser("detect-reviewers", help="Detect secondary vendor CLIs available on PATH.")
    p_det.add_argument("--writer", required=True)
    p_det.add_argument("--feature-dir", default=None)
    p_det.set_defaults(func=cmd_detect_reviewers)

    p_rh = sub.add_parser("render-handoff", help="Re-render handoff.md from delivery-state.json.")
    p_rh.add_argument("--feature-dir", default=None)
    p_rh.set_defaults(func=cmd_render_handoff)

    p_bs = sub.add_parser("bootstrap", help="Mint feature dir, persist delivery brief, and init delivery state.")
    p_bs.add_argument("--pitch", required=True)
    p_bs.add_argument("--slices", default="")
    p_bs.add_argument("--spec-label", default="")
    p_bs.add_argument("--mode", choices=("checkpoint", "gated", "unattended"), default="checkpoint")
    p_bs.add_argument("--scope", choices=("auto", "agent-tool", "backend-api", "frontend", "full"), default="auto")
    p_bs.add_argument("--writer", default="agy")
    p_bs.add_argument("--writer-model", default="")
    p_bs.add_argument("--reviewer", default="")
    p_bs.add_argument("--reviewer-model", default="")
    p_bs.add_argument("--same-vendor-fresh-subagent", action="store_true")
    p_bs.set_defaults(func=cmd_bootstrap)

    p_ig = sub.add_parser("run-impl-gates", help="Run scope tests and agent_check scope-isolation guard.")
    p_ig.add_argument("--feature-dir", default=None)
    p_ig.add_argument("--scope", default="")
    p_ig.set_defaults(func=cmd_run_impl_gates)

    p_cv = sub.add_parser("check-verify", help="Verify review.md and .verify-done exist.")
    p_cv.add_argument("--feature-dir", default=None)
    p_cv.set_defaults(func=cmd_check_verify)

    args = parser.parse_args()
    try:
        return args.func(args)
    except (FileNotFoundError, ValueError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
