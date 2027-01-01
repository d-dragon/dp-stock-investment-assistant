"""Generate .agents/memory/state.yaml from live repository facts (Decisions D9, D12).

Stdlib-only script. Collects:
- Git worktree/branch/HEAD/dirty file count (degrades gracefully in workspace sandboxes
  where the main repository .git/worktrees/<name> metadata is unreachable).
- Authoritative document versions (Constitution, Product, System SRS, IA Map, Journeys,
  Agent SRS, System Overview).
- Feature specs under specs/ with front-matter pitch/slices, derived status, task progress,
  Companion .spec-context.json step, handoff.md presence, and next SDD phase.
- Pitch betting-table ranking from specs/pitches/README.md.

Never hand-edit .agents/memory/state.yaml; run `python scripts/agent_state.py`.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


ROOT = Path(__file__).resolve().parents[1]
STATE_PATH = ROOT / ".agents" / "memory" / "state.yaml"

FRONT_MATTER_RE = re.compile(r"\A---\r?\n(.*?)\r?\n---", re.DOTALL)
STATUS_BOLD_RE = re.compile(r"^\*\*Status\*\*:\s*(.+?)\s*$", re.MULTILINE)
TASK_RE = re.compile(r"^- \[([ xX])\] T\d+\b")
CONSTITUTION_VER_RE = re.compile(r"\*\*Version\*\*:\s*([0-9]+\.[0-9]+\.[0-9]+)")
TABLE_VER_RE = re.compile(r"^\|\s*Version\s*\|\s*([^|]+?)\s*\|", re.MULTILINE)
TABLE_STATUS_RE = re.compile(r"^\|\s*Status\s*\|\s*([^|]+?)\s*\|", re.MULTILINE)
BLOCKQUOTE_VER_RE = re.compile(r"\*\*(?:Document )?Version\*\*:\s*([^\r\n|]+)")
MD_LINK_RE = re.compile(r"\[([^\]]+)\]\(([^)]+)\)")


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8") if path.is_file() else ""


def yaml_scalar(value: Any) -> str:
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, int):
        return str(value)
    text = str(value)
    if text == "":
        return '""'
    if re.fullmatch(r"[A-Za-z0-9_./-]+", text) and text.lower() not in {
        "true",
        "false",
        "null",
        "yes",
        "no",
        "on",
        "off",
    }:
        return text
    escaped = text.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{escaped}"'


def yaml_inline_list(items: List[str]) -> str:
    if not items:
        return "[]"
    return "[" + ", ".join(yaml_scalar(i) for i in items) + "]"


def parse_existing_git_block(state_file: Path) -> Dict[str, Any]:
    """Read previously recorded git metadata when running inside a restricted sandbox."""
    text = read_text(state_file)
    if not text:
        return {}
    in_git = False
    result: Dict[str, Any] = {}
    for line in text.splitlines():
        if line.startswith("git:"):
            in_git = True
            continue
        if in_git:
            if line and not line.startswith("  "):
                break
            m = re.match(r"^\s{2}([a-z_]+):\s*(.+?)\s*$", line)
            if m:
                key, raw = m.group(1), m.group(2).strip().strip('"')
                if raw == "null":
                    result[key] = None
                elif raw in {"true", "false"}:
                    result[key] = raw == "true"
                elif raw.isdigit():
                    result[key] = int(raw)
                else:
                    result[key] = raw
    return result


def detect_worktree_name() -> str:
    dot_git = ROOT / ".git"
    if dot_git.is_file():
        content = read_text(dot_git).strip()
        if content.startswith("gitdir:"):
            gitdir = content.partition(":")[2].strip().replace("\\", "/")
            return Path(gitdir).name
    return ROOT.name


def probe_git(existing_git: Dict[str, Any]) -> Dict[str, Any]:
    worktree = detect_worktree_name()
    try:
        branch_proc = subprocess.run(
            ["git", "rev-parse", "--abbrev-ref", "HEAD"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            timeout=5,
            check=True,
        )
        head_proc = subprocess.run(
            ["git", "rev-parse", "--short", "HEAD"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            timeout=5,
            check=True,
        )
        status_proc = subprocess.run(
            ["git", "status", "--porcelain"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            timeout=5,
            check=True,
        )
        dirty_lines = [ln for ln in status_proc.stdout.splitlines() if ln.strip()]
        return {
            "worktree": worktree,
            "branch": branch_proc.stdout.strip(),
            "head": head_proc.stdout.strip(),
            "dirty_files_count": len(dirty_lines),
            "git_probe": "live",
        }
    except (subprocess.SubprocessError, OSError):
        return {
            "worktree": worktree,
            "branch": existing_git.get("branch") or "unavailable_in_sandbox",
            "head": existing_git.get("head") or "unavailable_in_sandbox",
            "dirty_files_count": existing_git.get("dirty_files_count"),
            "git_probe": "cached_or_sandbox_restricted",
        }


def extract_doc_version(rel_path: str) -> str:
    text = read_text(ROOT / rel_path)
    if not text:
        return "missing"
    head = "\n".join(text.splitlines()[:45])
    if "constitution.md" in rel_path:
        tail = "\n".join(text.splitlines()[-25:])
        m = CONSTITUTION_VER_RE.search(tail) or CONSTITUTION_VER_RE.search(head)
        if m:
            return m.group(1).strip()
    m = TABLE_VER_RE.search(head)
    if m:
        return m.group(1).strip()
    m = BLOCKQUOTE_VER_RE.search(head)
    if m:
        return m.group(1).strip()
    m = TABLE_STATUS_RE.search(head)
    if m:
        raw = m.group(1).strip()
        short = re.split(r"\s+[\u2014\u2013-]\s+", raw, maxsplit=1)[0].strip()
        return short
    return "unknown"


def collect_document_versions() -> Dict[str, str]:
    targets = {
        "constitution": ".specify/memory/constitution.md",
        "product": "docs/system/PRODUCT_SPECIFICATION.md",
        "system_srs": "docs/system/SYSTEM_REQUIREMENTS_SPECIFICATION.md",
        "ia_map": "docs/system/CONCEPTUAL_IA_MAP.md",
        "user_journeys": "docs/system/USER_JOURNEYS_WITH_WIREFRAMES.md",
        "requirements_governance": "docs/system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md",
        "system_architecture": "docs/architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md",
        "agent_srs": "docs/domains/agent/SOFTWARE_REQUIREMENTS_SPECIFICATION.md",
    }
    return {key: extract_doc_version(path) for key, path in targets.items()}


def parse_simple_front_matter(text: str) -> Dict[str, Any]:
    m = FRONT_MATTER_RE.match(text)
    if not m:
        return {}
    result: Dict[str, Any] = {}
    for line in m.group(1).splitlines():
        if ":" not in line or line.lstrip().startswith("#"):
            continue
        key, _, val = line.partition(":")
        key = key.strip()
        val = val.strip()
        if val.startswith("[") and val.endswith("]"):
            inner = val[1:-1].strip()
            items = [item.strip().strip('"').strip("'") for item in inner.split(",") if item.strip()]
            result[key] = items
        else:
            result[key] = val.strip('"').strip("'")
    return result


def count_tasks(tasks_md: Path) -> Tuple[int, int]:
    total = 0
    done = 0
    for line in read_text(tasks_md).splitlines():
        m = TASK_RE.match(line)
        if m:
            total += 1
            if m.group(1).lower() == "x":
                done += 1
    return done, total


def derive_spec_entry(spec_dir: Path) -> Dict[str, Any]:
    spec_md = spec_dir / "spec.md"
    plan_md = spec_dir / "plan.md"
    tasks_md = spec_dir / "tasks.md"
    review_md = spec_dir / "review.md"
    verify_done = spec_dir / ".verify-done"
    handoff_md = spec_dir / "handoff.md"
    context_json = spec_dir / ".spec-context.json"

    spec_text = read_text(spec_md)
    fm = parse_simple_front_matter(spec_text)
    status_match = STATUS_BOLD_RE.search(spec_text)
    explicit_status = status_match.group(1).strip() if status_match else None
    done_tasks, total_tasks = count_tasks(tasks_md)

    companion_step: Optional[str] = None
    companion_status: Optional[str] = None
    if context_json.is_file():
        try:
            ctx = json.loads(read_text(context_json))
            companion_step = ctx.get("currentStep") or ctx.get("step")
            companion_status = ctx.get("status")
        except ValueError:
            pass

    if not spec_md.is_file():
        status = "Unmapped"
        next_phase = "specify"
    elif (explicit_status and explicit_status.lower() in {"verified", "superseded", "backfilled"}) or (
        verify_done.is_file() and review_md.is_file()
    ):
        status = explicit_status or "Verified"
        next_phase = "complete"
    elif total_tasks > 0 and done_tasks == total_tasks:
        status = explicit_status or "Implemented"
        next_phase = "verify"
    elif total_tasks > 0 and done_tasks < total_tasks:
        status = explicit_status or "Planned"
        next_phase = "implement"
    elif plan_md.is_file():
        status = explicit_status or "Planned"
        next_phase = "tasks"
    elif explicit_status and explicit_status.lower() == "clarified":
        status = "Clarified"
        next_phase = "plan"
    else:
        status = explicit_status or "Draft"
        next_phase = "clarify_or_plan"

    return {
        "id": spec_dir.name,
        "path": f"specs/{spec_dir.name}",
        "pitch": fm.get("pitch"),
        "slices": fm.get("slices") if isinstance(fm.get("slices"), list) else [],
        "status": status,
        "tasks_completed": done_tasks,
        "tasks_total": total_tasks,
        "companion_step": companion_step,
        "companion_status": companion_status,
        "has_handoff": handoff_md.is_file(),
        "next_phase": next_phase,
    }


def collect_specs() -> List[Dict[str, Any]]:
    specs_root = ROOT / "specs"
    if not specs_root.is_dir():
        return []
    ignored = {"pitches", "_templates"}
    entries: List[Dict[str, Any]] = []
    for child in sorted(specs_root.iterdir(), key=lambda p: p.name):
        if not child.is_dir() or child.name in ignored or child.name.startswith("."):
            continue
        entries.append(derive_spec_entry(child))
    return entries


def collect_pitch_ranking() -> List[Dict[str, Any]]:
    ranking_md = ROOT / "specs" / "pitches" / "README.md"
    text = read_text(ranking_md)
    if not text:
        return []
    in_ranking = False
    rows: List[Dict[str, Any]] = []
    for line in text.splitlines():
        if line.strip().startswith("## Ranking"):
            in_ranking = True
            continue
        if in_ranking and line.strip().startswith("## "):
            break
        if not in_ranking or not line.strip().startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) < 5 or not cells[0].isdigit():
            continue
        rank = int(cells[0])
        pitch_cell = cells[1]
        link = MD_LINK_RE.search(pitch_cell)
        title = link.group(1).strip() if link else re.sub(r"[*_`]", "", pitch_cell).strip()
        file_ref = f"specs/pitches/{link.group(2).strip()}" if link else None
        milestone_cell = MD_LINK_RE.sub(r"\1", cells[2]).strip()
        status = re.sub(r"[*_`]", "", cells[3]).strip()
        appetite = re.sub(r"[*_`]", "", cells[4]).strip()
        last_reranked = cells[8].strip() if len(cells) > 8 else ""
        rows.append(
            {
                "rank": rank,
                "title": title,
                "file": file_ref,
                "milestone": milestone_cell,
                "status": status,
                "appetite": appetite,
                "last_reranked": last_reranked,
            }
        )
    return rows


def render_state_yaml(
    git_info: Dict[str, Any],
    doc_versions: Dict[str, str],
    specs: List[Dict[str, Any]],
    pitches: List[Dict[str, Any]],
) -> str:
    lines: List[str] = [
        "# GENERATED by scripts/agent_state.py — DO NOT HAND-EDIT.",
        "# Refresh with: python scripts/agent_state.py",
        "schema_version: 1",
        "",
        "git:",
        f"  worktree: {yaml_scalar(git_info['worktree'])}",
        f"  branch: {yaml_scalar(git_info['branch'])}",
        f"  head: {yaml_scalar(git_info['head'])}",
        f"  dirty_files_count: {yaml_scalar(git_info['dirty_files_count'])}",
        f"  git_probe: {yaml_scalar(git_info['git_probe'])}",
        "",
        "document_versions:",
    ]
    for k, v in doc_versions.items():
        lines.append(f"  {k}: {yaml_scalar(v)}")

    lines.append("")
    lines.append("pitch_ranking:")
    for p in pitches:
        lines.extend(
            [
                f"  - rank: {p['rank']}",
                f"    title: {yaml_scalar(p['title'])}",
                f"    file: {yaml_scalar(p['file'])}",
                f"    milestone: {yaml_scalar(p['milestone'])}",
                f"    status: {yaml_scalar(p['status'])}",
                f"    appetite: {yaml_scalar(p['appetite'])}",
                f"    last_reranked: {yaml_scalar(p['last_reranked'])}",
            ]
        )

    lines.append("")
    lines.append("specs:")
    for s in specs:
        tasks_ratio = f"{s['tasks_completed']}/{s['tasks_total']}"
        lines.extend(
            [
                f"  - id: {yaml_scalar(s['id'])}",
                f"    path: {yaml_scalar(s['path'])}",
                f"    pitch: {yaml_scalar(s['pitch'])}",
                f"    slices: {yaml_inline_list(s['slices'])}",
                f"    status: {yaml_scalar(s['status'])}",
                f"    tasks: {yaml_scalar(tasks_ratio)}",
                f"    companion_step: {yaml_scalar(s['companion_step'])}",
                f"    companion_status: {yaml_scalar(s['companion_status'])}",
                f"    has_handoff: {yaml_scalar(s['has_handoff'])}",
                f"    next_phase: {yaml_scalar(s['next_phase'])}",
            ]
        )
    lines.append("")
    return "\n".join(lines)


def strip_git_block_for_compare(yaml_text: str) -> str:
    """Compare deterministic artifact sections even when git is sandbox-restricted."""
    out: List[str] = []
    in_git = False
    for line in yaml_text.replace("\r\n", "\n").splitlines():
        if line.startswith("git:"):
            in_git = True
            continue
        if in_git:
            if line and not line.startswith("  "):
                in_git = False
            else:
                continue
        out.append(line)
    return "\n".join(out).strip()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check",
        action="store_true",
        help="Verify .agents/memory/state.yaml matches current repository artifacts without writing.",
    )
    args = parser.parse_args()

    existing_git = parse_existing_git_block(STATE_PATH)
    git_info = probe_git(existing_git)
    doc_versions = collect_document_versions()
    specs = collect_specs()
    pitches = collect_pitch_ranking()
    rendered = render_state_yaml(git_info, doc_versions, specs, pitches)

    if args.check:
        if not STATE_PATH.is_file():
            print("STATE CHECK FAIL: .agents/memory/state.yaml is missing. Run: python scripts/agent_state.py")
            return 1
        current = read_text(STATE_PATH)
        if strip_git_block_for_compare(current) != strip_git_block_for_compare(rendered):
            print("STATE CHECK FAIL: .agents/memory/state.yaml is out of date. Run: python scripts/agent_state.py")
            return 1
        print("STATE CHECK PASS: .agents/memory/state.yaml matches repository artifacts.")
        return 0

    STATE_PATH.parent.mkdir(parents=True, exist_ok=True)
    STATE_PATH.write_text(rendered, encoding="utf-8", newline="\n")
    print(
        f"Updated {STATE_PATH.relative_to(ROOT).as_posix()} "
        f"(git_probe={git_info['git_probe']}, specs={len(specs)}, pitches={len(pitches)})."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
