"""Deterministic Pitch & Slice Intake Parser for governed Spec Kit delivery.

Stdlib-only Python 3.10+ script shared by BOTH:
  - Mode 1: In-Chat Conductor (`speckit.dp-sdd.deliver` / `.agents/workflows/deliver-pitch.md`)
  - Mode 2: Headless Spec Kit Workflow (`.specify/workflows/sdd-feature-delivery/workflow.yml`)

Parses `specs/pitches/<pitch>.md` + `specs/pitches/README.md` to extract target slices,
SR/SNR IDs, acceptance rows, DDR/ADR references, rabbit holes, no-gos, cut order,
open `[NEEDS CLARIFICATION]` items, inferred test scope, and forbidden path guardrails.
Evaluates pre-spec hard blockers (protected branch, cut pitch, Principle VIII missing DDR).
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple


ROOT = Path(__file__).resolve().parents[1]
PITCHES_DIR = ROOT / "specs" / "pitches"
DDR_DIR = ROOT / "docs" / "domains" / "frontend" / "design-decisions"

SR_ID_RE = re.compile(r"\b(?:SR|SNR|FR|NFR)-\d+(?:\.\d+)*\b")
DDR_ID_RE = re.compile(r"\bDDR-\d{3}\b")
ADR_ID_RE = re.compile(r"\bADR-(?:SYS|FRONTEND|BACKEND|AGENT|DATA)-\d{3}\b")
MD_LINK_RE = re.compile(r"\[([^\]]+)\]\(([^)]+)\)")
H2_RE = re.compile(r"^##\s+(.+?)\s*$")
H3_RE = re.compile(r"^###\s+(.+?)\s*$")
SLICE_BULLET_RE = re.compile(r"^\s*-\s+\*\*([A-Z]\d+)\s*[—–-]\s*(.+?)\*\*\s*(.*)$")


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace") if path.is_file() else ""


def strip_md_links(text: str) -> str:
    return MD_LINK_RE.sub(r"\1", text).replace("`", "").strip()


def resolve_pitch_file(pitch_arg: str) -> Tuple[str, Path]:
    raw = pitch_arg.strip()
    candidate = Path(raw)
    if candidate.is_file():
        return extract_pitch_id(candidate.name), candidate.resolve()
    rel_candidate = ROOT / raw
    if rel_candidate.is_file():
        return extract_pitch_id(rel_candidate.name), rel_candidate.resolve()

    norm = raw.upper()
    pitch_files = sorted(p for p in PITCHES_DIR.glob("*.md") if p.name.lower() != "readme.md")
    exact_matches = [p for p in pitch_files if extract_pitch_id(p.name).upper() == norm]
    if exact_matches:
        return extract_pitch_id(exact_matches[0].name), exact_matches[0]

    prefix_matches = [p for p in pitch_files if p.name.upper().startswith(norm)]
    if len(prefix_matches) == 1:
        return extract_pitch_id(prefix_matches[0].name), prefix_matches[0]
    if len(prefix_matches) > 1:
        names = ", ".join(p.name for p in prefix_matches)
        raise ValueError(f"Ambiguous pitch selector '{pitch_arg}': matches {names}")

    available = ", ".join(extract_pitch_id(p.name) for p in pitch_files)
    raise FileNotFoundError(f"Pitch '{pitch_arg}' not found under specs/pitches/. Available: {available}")


def extract_pitch_id(filename: str) -> str:
    m = re.match(r"^(M-\d{3}(?:-[A-Z])?)\b", filename, re.IGNORECASE)
    if m:
        return m.group(1).upper()
    return Path(filename).stem


def parse_sections(text: str) -> Dict[str, str]:
    sections: Dict[str, List[str]] = {}
    current = "_preamble"
    sections[current] = []
    for line in text.splitlines():
        m = H2_RE.match(line)
        if m:
            current = m.group(1).strip()
            sections.setdefault(current, [])
            continue
        sections[current].append(line)
    return {k: "\n".join(v).strip() for k, v in sections.items()}


def find_section(sections: Dict[str, str], prefix: str) -> str:
    low = prefix.lower()
    for key, val in sections.items():
        if key.lower().startswith(low):
            return val
    return ""


def parse_metadata_table(preamble: str) -> Dict[str, str]:
    meta: Dict[str, str] = {}
    for line in preamble.splitlines():
        stripped = line.strip()
        if not stripped.startswith("|") or not stripped.endswith("|"):
            continue
        cells = [c.strip() for c in stripped.strip("|").split("|")]
        if len(cells) < 2:
            continue
        key, val = cells[0], cells[1]
        if key.lower() in {"field", "---"} or set(key) <= {"-", ":"}:
            continue
        meta[key] = val
    return meta


def parse_markdown_table(section_text: str) -> List[Dict[str, str]]:
    rows: List[Dict[str, str]] = []
    headers: Optional[List[str]] = None
    for line in section_text.splitlines():
        stripped = line.strip()
        if not stripped.startswith("|") or not stripped.endswith("|"):
            if headers is not None and rows:
                break
            continue
        cells = [c.strip() for c in stripped.strip("|").split("|")]
        if headers is None:
            headers = cells
            continue
        if all(set(c) <= {"-", ":", " "} for c in cells):
            continue
        row = {headers[i]: (cells[i] if i < len(cells) else "") for i in range(len(headers))}
        rows.append(row)
    return rows


def parse_slices_from_table_or_meta(sections: Dict[str, str], meta: Dict[str, str]) -> List[Dict[str, Any]]:
    slices: List[Dict[str, Any]] = []
    sd_text = find_section(sections, "Slice delivery")
    table_rows = parse_markdown_table(sd_text) if sd_text else []

    for row in table_rows:
        slice_col = ""
        sr_col = ""
        planned_col = ""
        design_col = ""
        timebox_col = ""
        gate_col = ""
        for k, v in row.items():
            kl = k.lower()
            if kl.startswith("slice"):
                slice_col = v
            elif "sr" in kl:
                sr_col = v
            elif "planned" in kl:
                planned_col = v
            elif "design" in kl or "ddr" in kl:
                design_col = v
            elif "time" in kl:
                timebox_col = v
            elif "gate" in kl or "status" in kl:
                gate_col = v

        clean_slice = strip_md_links(slice_col)
        m = re.match(r"^([A-Z]\d+)\s+([a-z0-9-]+)?", clean_slice)
        if not m:
            continue
        sid = m.group(1).upper()
        slug = m.group(2) or ""
        ddrs = sorted(set(DDR_ID_RE.findall(design_col)))
        design_rows = sorted(set(re.findall(rf"\b{sid}-D\d+\b", design_col)))
        story_match = re.search(r"final story\s+([A-Za-z0-9/_-]+)", design_col, re.IGNORECASE)
        slices.append(
            {
                "id": sid,
                "slug": slug,
                "sr_ids": sorted(set(SR_ID_RE.findall(sr_col))),
                "planned_spec": strip_md_links(planned_col),
                "design_info": strip_md_links(design_col),
                "design_rows": design_rows,
                "ddrs": ddrs,
                "story": story_match.group(1) if story_match else None,
                "timebox": strip_md_links(timebox_col),
                "gate_status": strip_md_links(gate_col).lower(),
            }
        )

    if slices:
        return slices

    # Fallback: parse Slices metadata field (e.g. M-000-A)
    raw_slices = meta.get("Slices", "")
    for m in re.finditer(r"`?([A-Z]\d+)`?\s+`?([a-z0-9-]+)`?\s*[—–-]\s*([^;]+)", raw_slices):
        sid = m.group(1).upper()
        slug = m.group(2)
        rest = m.group(3)
        slices.append(
            {
                "id": sid,
                "slug": slug,
                "sr_ids": sorted(set(SR_ID_RE.findall(rest))),
                "planned_spec": "",
                "design_info": "",
                "design_rows": [],
                "ddrs": sorted(set(DDR_ID_RE.findall(rest))),
                "story": None,
                "timebox": "",
                "gate_status": "unknown",
            }
        )
    return slices


def parse_acceptance_rows(text: str, selected_slices: Sequence[str]) -> List[Dict[str, Any]]:
    selected_set = {s.upper() for s in selected_slices}
    rows: List[Dict[str, Any]] = []
    seen_ids: set[str] = set()
    lines = text.splitlines()

    # Scan every markdown table in Design acceptance criteria / Acceptance sections
    in_criteria = False
    headers: Optional[List[str]] = None
    for line in lines:
        m_h2 = H2_RE.match(line)
        if m_h2:
            title = m_h2.group(1).lower()
            in_criteria = "acceptance" in title or "design" in title
            headers = None
            continue
        if not in_criteria:
            continue
        stripped = line.strip()
        if not stripped.startswith("|") or not stripped.endswith("|"):
            if stripped.startswith("###"):
                headers = None
            continue
        cells = [c.strip() for c in stripped.strip("|").split("|")]
        if headers is None:
            if cells and cells[0] in {"#", "ID", "Row"}:
                headers = cells
            continue
        if all(set(c) <= {"-", ":", " "} for c in cells):
            continue
        if not cells:
            continue
        row_id = cells[0].replace("`", "").strip()
        m_id = re.match(r"^([A-Z]\d+)-([DFPTS]\d+)$", row_id)
        if not m_id:
            continue
        slice_prefix = m_id.group(1).upper()
        if selected_set and slice_prefix not in selected_set:
            continue
        if row_id in seen_ids:
            continue
        seen_ids.add(row_id)

        tier = cells[1].strip() if len(cells) > 1 else ""
        gwt = strip_md_links(cells[2]) if len(cells) > 2 else ""
        proven_by = strip_md_links(cells[3]) if len(cells) > 3 else ""
        sources = cells[4] if len(cells) > 4 else ""
        moved = bool(re.search(r"\bmoved to M-\d{3}\b", gwt + " " + tier, re.IGNORECASE))
        proposed = bool(re.search(r"\bproposed\b", gwt + " " + tier, re.IGNORECASE))
        ddrs = sorted(set(DDR_ID_RE.findall(gwt + " " + sources)))
        rows.append(
            {
                "id": row_id,
                "slice": slice_prefix,
                "tier": tier,
                "is_ux_design_row": tier.upper().startswith("D"),
                "moved": moved,
                "proposed_note": proposed,
                "ddrs": ddrs,
                "proven_by": proven_by,
                "summary": gwt[:240] + ("..." if len(gwt) > 240 else ""),
            }
        )
    return rows


def inspect_ddr(ddr_id: str) -> Dict[str, Any]:
    matches = sorted(DDR_DIR.glob(f"{ddr_id}*.md")) if DDR_DIR.is_dir() else []
    if not matches:
        return {"id": ddr_id, "exists": False, "path": None, "status": "missing", "decided": False, "rows": []}
    ddr_path = matches[0]
    text = read_text(ddr_path)
    status_val = "unknown"
    covered_rows: List[str] = []
    fm = re.match(r"\A---\r?\n(.*?)\r?\n---", text, re.DOTALL)
    if fm:
        block = fm.group(1)
        m_st = re.search(r"^\s*status\s*:\s*([^#\r\n]+)", block, re.MULTILINE | re.IGNORECASE)
        if m_st:
            status_val = m_st.group(1).strip().strip('"').strip("'")
        m_rows = re.search(r"^\s*rows\s*:\s*\[([^\]]*)\]", block, re.MULTILINE | re.IGNORECASE)
        if m_rows:
            covered_rows = [r.strip().strip('"').strip("'") for r in m_rows.group(1).split(",") if r.strip()]
    if status_val == "unknown":
        m_tbl = re.search(r"\|\s*Status\s*\|\s*([^|]+)\|", text, re.IGNORECASE)
        m_bold = re.search(r"\*\*Status\*\*\s*:\s*(.+)", text, re.IGNORECASE)
        if m_tbl:
            status_val = strip_md_links(m_tbl.group(1)).strip()
        elif m_bold:
            status_val = strip_md_links(m_bold.group(1)).strip()
    decided = bool(re.search(r"\b(?:decided|locked|accepted)\b", status_val, re.IGNORECASE))
    story_match = re.search(r"`?([A-Za-z0-9_-]+/[A-Z]\d+-D\d+)`?", text)
    return {
        "id": ddr_id,
        "exists": True,
        "path": ddr_path.relative_to(ROOT).as_posix(),
        "status": status_val,
        "decided": decided,
        "rows": covered_rows,
        "story": story_match.group(1) if story_match else None,
    }


def parse_solution_sketches(section_text: str, selected_slices: Sequence[str]) -> Dict[str, str]:
    selected_set = {s.upper() for s in selected_slices}
    result: Dict[str, str] = {}
    current_id: Optional[str] = None
    buf: List[str] = []

    def flush() -> None:
        nonlocal current_id, buf
        if current_id and (not selected_set or current_id in selected_set):
            result[current_id] = "\n".join(buf).strip()
        current_id = None
        buf = []

    for line in section_text.splitlines():
        m = SLICE_BULLET_RE.match(line)
        if m:
            flush()
            current_id = m.group(1).upper()
            buf = [line.strip()]
            continue
        if current_id is not None:
            buf.append(line)
    flush()
    return result


def parse_bullets(section_text: str) -> List[str]:
    items: List[str] = []
    for line in section_text.splitlines():
        stripped = line.strip()
        if stripped.startswith(("- ", "* ")) or re.match(r"^\d+\.\s+", stripped):
            items.append(stripped)
    return items


def extract_delivery_notes_and_guardrails(
    delivery_text: str,
    selected_slices: Sequence[str],
    all_slice_ids: Sequence[str],
    slice_records: List[Dict[str, Any]],
) -> Tuple[List[str], List[str], str]:
    selected_set = {s.upper() for s in selected_slices}
    known_slices = {s.upper() for s in all_slice_ids}
    matching_lines: List[str] = []
    all_bullets = parse_bullets(delivery_text)

    for line in all_bullets:
        mentioned = set(re.findall(r"\b([A-Z]\d+)\b", line)) & known_slices
        if mentioned & selected_set:
            matching_lines.append(line)

    # Also keep general agent constraint bullets ("Must not change:", "Proving commands:")
    for line in all_bullets:
        if line in matching_lines:
            continue
        if re.search(r"must not (?:edit|change)|proving commands|agent constraints", line, re.IGNORECASE):
            mentioned = set(re.findall(r"\b([A-Z]\d+)\b", line)) & known_slices
            if not mentioned or (mentioned & selected_set):
                matching_lines.append(line)

    combined = "\n".join(matching_lines) + "\n" + " ".join(s.get("planned_spec", "") for s in slice_records)
    forbidden: List[str] = []

    def add_forbidden(prefix: str) -> None:
        if prefix not in forbidden:
            forbidden.append(prefix)

    for m in re.finditer(r"must not (?:edit|change)[^.\n]*", combined, re.IGNORECASE):
        clause = m.group(0)
        if re.search(r"\bfrontend/", clause, re.IGNORECASE):
            add_forbidden("frontend/")
        if re.search(r"\b(?:src/|backend/)", clause, re.IGNORECASE):
            add_forbidden("src/")
        if re.search(r"\bdocs/\*\*|\bdocs/", clause, re.IGNORECASE):
            add_forbidden("docs/")

    # Infer scope from planned_spec + matching delivery notes + forbidden paths
    low = combined.lower()
    has_fe = "frontend" in low and "frontend/" not in forbidden
    has_be = any(tok in low for tok in ("backend", "openapi", "/api/", "mongodb", "repository", "flask")) and "src/" not in forbidden
    has_agent = any(tok in low for tok in ("agent tool", "stock_query_router", "langchain", "tool gateway")) and "src/" not in forbidden

    if "frontend/" in forbidden and not has_agent:
        inferred_scope = "backend-api"
    elif "src/" in forbidden:
        inferred_scope = "frontend"
    elif has_fe and not has_be and not has_agent:
        inferred_scope = "frontend"
    elif has_agent and not has_fe:
        inferred_scope = "agent-tool"
    elif has_be and not has_fe:
        inferred_scope = "backend-api"
    else:
        inferred_scope = "full"

    return matching_lines, forbidden, inferred_scope


def extract_doc_refs(text: str, pitch_path: Path) -> List[str]:
    refs: List[str] = []
    seen: set[str] = set()
    for _, raw_target in MD_LINK_RE.findall(text):
        target = raw_target.split()[0].strip()
        if re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*:", target):
            continue
        path_part, has_hash, frag = target.partition("#")
        if not path_part:
            continue
        resolved = (pitch_path.parent / path_part).resolve()
        try:
            rel = resolved.relative_to(ROOT.resolve()).as_posix()
        except ValueError:
            continue
        if not rel.startswith("docs/"):
            continue
        full = f"{rel}#{frag}" if has_hash and frag else rel
        if full not in seen:
            seen.add(full)
            refs.append(full)
    return refs


def probe_git_branch() -> Dict[str, Any]:
    try:
        proc = subprocess.run(
            ["git", "rev-parse", "--abbrev-ref", "HEAD"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            timeout=5,
        )
        if proc.returncode == 0:
            branch = proc.stdout.strip()
            return {"probe": "live", "branch": branch, "protected": branch in {"main", "master"}}
        return {"probe": "unavailable", "branch": None, "protected": False, "detail": proc.stderr.strip()}
    except (subprocess.SubprocessError, OSError) as exc:
        return {"probe": "unavailable", "branch": None, "protected": False, "detail": str(exc)}


def suggest_short_name(pitch_id: str, selected_slices: Sequence[str], slice_records: List[Dict[str, Any]]) -> str:
    pid_slug = pitch_id.lower().replace("-", "")
    if len(slice_records) == 1 and slice_records[0].get("slug"):
        raw = f"{pid_slug}-{slice_records[0]['id'].lower()}-{slice_records[0]['slug']}"
    else:
        s_tag = "-".join(s.lower() for s in selected_slices)
        first_slug = slice_records[0]["slug"].split("-")[0] if slice_records and slice_records[0].get("slug") else "delivery"
        raw = f"{pid_slug}-{s_tag}-{first_slug}"
    cleaned = re.sub(r"[^a-z0-9-]+", "-", raw.lower()).strip("-")
    return cleaned[:48].rstrip("-")


def build_delivery_brief(
    pitch_arg: str,
    slices_arg: str,
    spec_label: str = "",
    mode: str = "checkpoint",
    scope_override: str = "auto",
    allow_cut: bool = False,
) -> Dict[str, Any]:
    pitch_id, pitch_path = resolve_pitch_file(pitch_arg)
    text = read_text(pitch_path)
    sections = parse_sections(text)
    meta = parse_metadata_table(sections.get("_preamble", ""))
    all_slices = parse_slices_from_table_or_meta(sections, meta)

    pitch_status = strip_md_links(meta.get("Status", "")).strip()
    if re.match(r"^cut\b", pitch_status, re.IGNORECASE) and not allow_cut:
        return {
            "schema_version": 1,
            "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "pitch_id": pitch_id,
            "pitch_path": pitch_path.relative_to(ROOT).as_posix(),
            "pitch_status": pitch_status,
            "milestone": strip_md_links(meta.get("Milestone", "")),
            "priority": strip_md_links(meta.get("Priority", "")),
            "appetite": strip_md_links(meta.get("Appetite", "")),
            "spec_label": spec_label,
            "autonomy_mode": mode,
            "suggested_short_name": f"{pitch_id.lower().replace('-', '')}-cut",
            "slices": [],
            "slice_ids": [],
            "sr_ids": [],
            "rows": [],
            "deferred_rows": [],
            "acceptance_rows": [],
            "ddrs": [],
            "adrs": [],
            "doc_anchors": [],
            "storybook_reference_required": False,
            "scope": "full" if scope_override == "auto" else scope_override,
            "forbidden_paths": [],
            "delivery_notes": [],
            "solution_sketches": {},
            "rabbit_holes": [],
            "no_gos": [],
            "cut_order": [],
            "done_means": [],
            "open_clarifications": [],
            "git": probe_git_branch(),
            "blockers": [
                {
                    "code": "PITCH_CUT",
                    "message": f"Pitch {pitch_id} has status '{pitch_status}'. Refusing delivery without --allow-cut.",
                }
            ],
            "advisories": [],
            "has_blockers": True,
            "has_open_clarifications": False,
            "specify_prompt": "",
        }

    requested_slices = [s.strip().upper() for s in re.split(r"[\s,+]+", slices_arg.strip()) if s.strip()]
    if not requested_slices:
        # Default to all unclaimed slices when caller omits --slices
        requested_slices = [
            s["id"] for s in all_slices if s.get("gate_status") not in {"verified", "cut"}
        ] or [s["id"] for s in all_slices]

    slice_map = {s["id"]: s for s in all_slices}
    unknown_slices = [s for s in requested_slices if s not in slice_map]
    if unknown_slices:
        known = ", ".join(slice_map.keys()) or "(none parsed)"
        raise ValueError(f"Unknown slice(s) {unknown_slices} in {pitch_id}. Known slices: {known}")

    selected_records = [slice_map[s] for s in requested_slices]
    acceptance_rows = parse_acceptance_rows(text, requested_slices)
    active_rows = [r["id"] for r in acceptance_rows if not r["moved"]]
    deferred_rows = [r["id"] for r in acceptance_rows if r["moved"]]

    # Collect DDRs referenced by selected slices or acceptance rows (keep only DDRs covering selected rows or listed on slice)
    ddr_ids: set[str] = set()
    slice_ddrs: set[str] = set()
    for s in selected_records:
        slice_ddrs.update(s.get("ddrs", []))
        ddr_ids.update(s.get("ddrs", []))
    for r in acceptance_rows:
        ddr_ids.update(r.get("ddrs", []))
    all_ddr_records = [inspect_ddr(d) for d in sorted(ddr_ids)]
    active_row_set = set(active_rows)
    ddr_records = [
        d
        for d in all_ddr_records
        if d["id"] in slice_ddrs or (set(d.get("rows", [])) & active_row_set)
    ]

    ux_rows = [r for r in acceptance_rows if r["is_ux_design_row"] and not r["moved"]]
    decided_ddrs = [d for d in ddr_records if d["decided"]]
    covered_ux_rows: set[str] = set()
    for d in decided_ddrs:
        covered_ux_rows.update(d.get("rows", []))

    # Open [NEEDS CLARIFICATION] items
    open_q_section = find_section(sections, "Open questions")
    open_clarifications = [
        line.strip()
        for line in open_q_section.splitlines()
        if "[NEEDS CLARIFICATION]" in line.upper()
    ]

    # Delivery notes, forbidden paths, scope
    delivery_section = find_section(sections, "Delivery workflow")
    delivery_notes, forbidden_paths, inferred_scope = extract_delivery_notes_and_guardrails(
        delivery_section, requested_slices, list(slice_map.keys()), selected_records
    )
    effective_scope = inferred_scope if scope_override == "auto" else scope_override

    # Governing doc anchors, SR/SNR IDs, ADRs
    sr_ids: set[str] = set()
    for s in selected_records:
        sr_ids.update(s.get("sr_ids", []))
    if not sr_ids:
        sr_ids.update(SR_ID_RE.findall(meta.get("Requirements covered", "")))

    doc_anchors = extract_doc_refs(meta.get("References", "") + "\n" + meta.get("Requirements covered", ""), pitch_path)
    adrs = sorted(set(ADR_ID_RE.findall(meta.get("References", "") + "\n" + find_section(sections, "Rabbit holes"))))

    git_info = probe_git_branch()

    # Evaluate Hard Blockers & Advisories
    blockers: List[Dict[str, str]] = []
    advisories: List[Dict[str, str]] = []

    pitch_status = strip_md_links(meta.get("Status", "")).strip()
    if re.match(r"^cut\b", pitch_status, re.IGNORECASE) and not allow_cut:
        blockers.append(
            {
                "code": "PITCH_CUT",
                "message": f"Pitch {pitch_id} has status '{pitch_status}'. Refusing delivery without --allow-cut.",
            }
        )

    if git_info.get("protected"):
        blockers.append(
            {
                "code": "PROTECTED_BRANCH",
                "message": f"Current branch is '{git_info['branch']}'. Switch to an assigned feature worktree/branch before delivery (AGENTS.md).",
            }
        )

    already_verified = [s["id"] for s in selected_records if s.get("gate_status") == "verified"]
    if already_verified:
        advisories.append(
            {
                "code": "SLICE_ALREADY_VERIFIED",
                "message": f"Slice(s) {', '.join(already_verified)} already show gate status 'verified' in pitch table.",
            }
        )

    storybook_required = False
    if ux_rows:
        uncovered_ux = [r["id"] for r in ux_rows if r["id"] not in covered_ux_rows]
        if uncovered_ux and not decided_ddrs:
            blockers.append(
                {
                    "code": "UX_DDR_REQUIRED",
                    "message": (
                        f"Selected slices claim Tier D UX design row(s) {uncovered_ux} "
                        "without a decided DDR-nnn in docs/domains/frontend/design-decisions/. "
                        "Complete UX-UI Design Workflow D1-D5 before speckit.specify (Constitution Principle VIII)."
                    ),
                }
            )
        else:
            storybook_required = True
            advisories.append(
                {
                    "code": "STORYBOOK_DESIGN_REFERENCE_REQUIRED",
                    "message": (
                        f"Tier D UX row(s) {[r['id'] for r in ux_rows]} backed by decided DDR(s) "
                        f"{[d['id'] for d in decided_ddrs]}: invoke storybook-design-reference (D6) before writing spec.md/UI "
                        "and record one browser parity pass in review.md (Principle VIII)."
                    ),
                }
            )
            if uncovered_ux:
                advisories.append(
                    {
                        "code": "PARTIAL_UX_DDR_COVERAGE",
                        "message": f"Tier D UX row(s) {uncovered_ux} have no explicit DDR rows: mapping yet; confirm in D6/clarify.",
                    }
                )

    if open_clarifications:
        advisories.append(
            {
                "code": "OPEN_PITCH_CLARIFICATIONS",
                "message": (
                    f"Pitch {pitch_id} carries {len(open_clarifications)} [NEEDS CLARIFICATION] item(s). "
                    "Resolve during speckit.clarify with PO input before locking plan.md."
                ),
            }
        )

    short_name = suggest_short_name(pitch_id, requested_slices, selected_records)
    sketches = parse_solution_sketches(find_section(sections, "Solution sketch"), requested_slices)

    # Compact prompt string ready to feed into speckit.specify
    slice_desc = "; ".join(
        f"{s['id']} ({s['slug']}): {', '.join(s['sr_ids']) or 'see pitch'}" for s in selected_records
    )
    label_part = f" [{spec_label}]" if spec_label else ""
    specify_prompt = (
        f"Deliver Pitch {pitch_id}{label_part} slice(s) {', '.join(requested_slices)} "
        f"from {pitch_path.relative_to(ROOT).as_posix()}: {slice_desc}. "
        f"Front matter MUST set pitch: {pitch_id}, slices: [{', '.join(requested_slices)}], "
        f"rows: [{', '.join(active_rows)}], deferred_rows: [{', '.join(deferred_rows)}]"
        + (f", ddr: [{', '.join(d['id'] for d in decided_ddrs)}]" if decided_ddrs else "")
        + f". Scope: {effective_scope}."
        + (f" Forbidden paths: {', '.join(forbidden_paths)}." if forbidden_paths else "")
        + (" UX Principle VIII gate active: run storybook-design-reference first." if storybook_required else "")
    )

    return {
        "schema_version": 1,
        "generated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "pitch_id": pitch_id,
        "pitch_path": pitch_path.relative_to(ROOT).as_posix(),
        "pitch_status": pitch_status,
        "milestone": strip_md_links(meta.get("Milestone", "")),
        "priority": strip_md_links(meta.get("Priority", "")),
        "appetite": strip_md_links(meta.get("Appetite", "")),
        "spec_label": spec_label,
        "autonomy_mode": mode,
        "suggested_short_name": short_name,
        "slices": selected_records,
        "slice_ids": requested_slices,
        "sr_ids": sorted(sr_ids),
        "rows": active_rows,
        "deferred_rows": deferred_rows,
        "acceptance_rows": acceptance_rows,
        "ddrs": ddr_records,
        "adrs": adrs,
        "doc_anchors": doc_anchors,
        "storybook_reference_required": storybook_required,
        "scope": effective_scope,
        "forbidden_paths": forbidden_paths,
        "delivery_notes": delivery_notes,
        "solution_sketches": sketches,
        "rabbit_holes": parse_bullets(find_section(sections, "Rabbit holes")),
        "no_gos": parse_bullets(find_section(sections, "No-gos")),
        "cut_order": parse_bullets(find_section(sections, "Cut order")),
        "done_means": parse_bullets(find_section(sections, "Done means")),
        "open_clarifications": open_clarifications,
        "git": git_info,
        "blockers": blockers,
        "advisories": advisories,
        "has_blockers": len(blockers) > 0,
        "has_open_clarifications": len(open_clarifications) > 0,
        "specify_prompt": specify_prompt,
    }


def render_brief_markdown(brief: Dict[str, Any]) -> str:
    lines = [
        f"# Pitch Delivery Brief: `{brief['pitch_id']}` — Slices `{', '.join(brief['slice_ids'])}`",
        "",
        f"- **Pitch**: [`{brief['pitch_path']}`](../../{brief['pitch_path']})",
        f"- **Milestone**: {brief['milestone']} ({brief['priority']})",
        f"- **Autonomy mode**: `{brief['autonomy_mode']}` | **Scope**: `{brief['scope']}`",
        f"- **Suggested feature short name**: `{brief['suggested_short_name']}`",
        f"- **Requirements (SR/SNR)**: {', '.join(f'`{s}`' for s in brief['sr_ids']) or 'none'}",
        f"- **Claimed rows**: {', '.join(f'`{r}`' for r in brief['rows']) or 'none'}",
        f"- **Deferred rows**: {', '.join(f'`{r}`' for r in brief['deferred_rows']) or 'none'}",
        f"- **DDRs**: {', '.join(f'`{d['id']}` ({d['status']})' for d in brief['ddrs']) or 'none'}",
        f"- **Storybook design-reference required (Principle VIII)**: `{brief['storybook_reference_required']}`",
        f"- **Forbidden paths (hard scope guard)**: {', '.join(f'`{p}`' for p in brief['forbidden_paths']) or 'none'}",
        "",
    ]

    if brief["blockers"]:
        lines.append("## Hard Blockers (STOP)")
        for b in brief["blockers"]:
            lines.append(f"- **`{b['code']}`**: {b['message']}")
        lines.append("")

    if brief["advisories"]:
        lines.append("## Pre-Spec Advisories")
        for a in brief["advisories"]:
            lines.append(f"- **`{a['code']}`**: {a['message']}")
        lines.append("")

    if brief["open_clarifications"]:
        lines.append("## Open Pitch Clarifications (`[NEEDS CLARIFICATION]`)")
        lines.extend(brief["open_clarifications"])
        lines.append("")

    if brief["doc_anchors"]:
        lines.append("## Governing `docs/` Anchors")
        for ref in brief["doc_anchors"]:
            lines.append(f"- `{ref}`")
        lines.append("")

    if brief["no_gos"]:
        lines.append("## No-Gos")
        lines.extend(brief["no_gos"])
        lines.append("")

    lines.append("## Generated `speckit.specify` Input Prompt")
    lines.append("")
    lines.append("```text")
    lines.append(brief["specify_prompt"])
    lines.append("```")
    lines.append("")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pitch", required=True, help="Pitch ID (e.g. M-002-A, M-001) or path to pitch markdown file.")
    parser.add_argument("--slices", default="", help="Comma/space/plus-separated slice IDs (e.g. 'A1,A2' or 'A3'). Defaults to unclaimed slices.")
    parser.add_argument("--spec-label", default="", help="Optional spec label (e.g. 'Spec 1').")
    parser.add_argument(
        "--mode",
        choices=("checkpoint", "gated", "unattended"),
        default="checkpoint",
        help="Delivery autonomy mode (default: checkpoint).",
    )
    parser.add_argument(
        "--scope",
        choices=("auto", "agent-tool", "backend-api", "frontend", "full"),
        default="auto",
        help="Override inferred test/verification scope (default: auto).",
    )
    parser.add_argument("--allow-cut", action="store_true", help="Allow intake of a pitch marked Cut.")
    parser.add_argument("--write-json", default="", help="Optional output path to persist delivery-brief.json.")
    parser.add_argument("--write-md", default="", help="Optional output path to persist delivery-brief.md.")
    parser.add_argument("--json", action="store_true", dest="emit_json", help="Print structured JSON to stdout.")
    parser.add_argument("--dry-run", action="store_true", help="Do not write any files even if --write-* is provided.")
    parser.add_argument("--fail-on-blockers", action="store_true", help="Exit with code 2 when hard blockers exist.")
    args = parser.parse_args()

    try:
        brief = build_delivery_brief(
            pitch_arg=args.pitch,
            slices_arg=args.slices,
            spec_label=args.spec_label,
            mode=args.mode,
            scope_override=args.scope,
            allow_cut=args.allow_cut,
        )
    except (FileNotFoundError, ValueError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1

    if not args.dry_run:
        if args.write_json:
            out_json = Path(args.write_json)
            if not out_json.is_absolute():
                out_json = ROOT / out_json
            out_json.parent.mkdir(parents=True, exist_ok=True)
            out_json.write_text(json.dumps(brief, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
        if args.write_md:
            out_md = Path(args.write_md)
            if not out_md.is_absolute():
                out_md = ROOT / out_md
            out_md.parent.mkdir(parents=True, exist_ok=True)
            out_md.write_text(render_brief_markdown(brief), encoding="utf-8", newline="\n")

    if args.emit_json:
        print(json.dumps(brief, indent=2, ensure_ascii=False))
    else:
        print(render_brief_markdown(brief))

    if args.fail_on_blockers and brief["has_blockers"]:
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
