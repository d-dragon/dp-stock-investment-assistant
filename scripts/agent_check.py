"""Unified agent done-command & static governance checkers (Decisions D20, D21, D22).

Stdlib-only Python 3.10+ runner. Executes scoped checks before an agent closes a Spec Kit
phase or Fix-Lane task:

Checkers (warn-only on recorded baseline in .agents/check_baseline.json; fail on new violations):
  1. docs_anchors        - Validates Markdown links & #section-anchors targeting docs/**/*.md
  2. mermaid_lint        - Checks sequenceDiagram semicolon traps & balanced Mermaid blocks
  3. spec_frontmatter    - Validates specs/*/spec.md status vocabulary & pitch front-matter schema
  4. frontend_boundaries - Static check for no design-lab imports, no socket.io/WebSocket/EventSource,
                           and fetch restricted to platform/api & platform/stream (+ ESLint when
                           frontend/node_modules is present)

Gates & test hooks:
  - scope_isolation      - Hard guard enforcing pitch forbidden_paths when --feature or --delivery-brief is set
  - spec_sync_gate       - Runs scripts/sync_spec_status.py --gate (on spec/docs/all)
  - git_diff_check       - Runs `git diff --check` when git metadata is accessible
  - backend_tests        - Runs fast offline pytest suite (on backend/all, unless --skip-tests)
  - frontend_tests       - Runs Vitest when frontend/node_modules exists (on frontend/all, unless --skip-tests)
  - state_refresh        - Refreshes .agents/memory/state.yaml
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, Iterable, List, Optional, Set, Tuple
from urllib.parse import unquote


ROOT = Path(__file__).resolve().parents[1]
BASELINE_PATH = ROOT / ".agents" / "check_baseline.json"

APPROVED_SPEC_STATUSES: Set[str] = {
    "draft",
    "clarified",
    "planned",
    "implemented",
    "verified",
    "backfilled",
    "superseded",
}

FENCE_OPEN_RE = re.compile(r"^(\s*)(`{3,}|~{3,})\s*([^\s`~]*)")
HEADING_RE = re.compile(r"^(#{1,6})\s+(.+?)(?:\s+#+\s*)?$")
HTML_ID_RE = re.compile(r"""\b(?:id|name)\s*=\s*["']([^"']+)["']""", re.IGNORECASE)
INLINE_CODE_RE = re.compile(r"`[^`]+`")
MD_INLINE_LINK_RE = re.compile(r"(?<!!)\[([^\]]*)\]\(([^)\r\n]+)\)")
MD_HEADING_LINK_RE = re.compile(r"!?\[([^\]]*)\]\([^)]*\)")
HTML_TAG_RE = re.compile(r"<[^>]+>")
LINE_ANCHOR_RE = re.compile(r"^L(\d+)(?:-L?(\d+))?$")

FRONT_MATTER_RE = re.compile(r"\A---\r?\n(.*?)\r?\n---", re.DOTALL)
STATUS_BOLD_RE = re.compile(r"^\*\*Status\*\*:\s*(.+?)\s*$", re.MULTILINE)

SEQ_OPEN_RE = re.compile(r"^(?:alt|opt|loop|par|critical|break|rect|box)\b")
FLOW_SUBGRAPH_RE = re.compile(r"^subgraph\b")
END_KEYWORD_RE = re.compile(r"^end(?:\s|$)")

IMPORT_DESIGN_LAB_RE = re.compile(
    r"""(?:\bfrom\s+['"][^'"]*design-lab[^'"]*['"]|\bimport\s*\(\s*['"][^'"]*design-lab[^'"]*['"]\s*\)|\bimport\s+['"][^'"]*design-lab[^'"]*['"])"""
)
IMPORT_SOCKET_IO_RE = re.compile(
    r"""(?:\bfrom\s+['"]socket\.io-client['"]|\brequire\s*\(\s*['"]socket\.io-client['"]\s*\))"""
)
NEW_REALTIME_RE = re.compile(r"\bnew\s+(WebSocket|EventSource)\s*\(")
CALL_FETCH_RE = re.compile(r"(?<![.\w])fetch\s*\(")


@dataclass(frozen=True)
class Finding:
    checker: str
    file: str
    line: int
    rule: str
    key: str
    message: str

    def fingerprint(self) -> str:
        return f"{self.checker}|{self.file}|{self.rule}|{self.key}"


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace") if path.is_file() else ""


def rel_posix(path: Path) -> str:
    return path.resolve().relative_to(ROOT.resolve()).as_posix()


def iter_markdown_files(roots: Iterable[Path]) -> List[Path]:
    excluded_parts = {"node_modules", ".venv", "venv", "dist", "coverage", "sites", "postman"}
    collected: List[Path] = []
    for base in roots:
        if base.is_file() and base.suffix.lower() == ".md":
            collected.append(base)
            continue
        if not base.is_dir():
            continue
        for p in sorted(base.rglob("*.md"), key=lambda item: item.as_posix()):
            rel_posix_str = p.relative_to(ROOT).as_posix()
            if rel_posix_str.startswith(".agents/memory/archive/"):
                continue
            rel_parts = set(p.relative_to(ROOT).parts)
            if rel_parts & excluded_parts:
                continue
            collected.append(p)
    return collected


def gfm_slugify(heading_text: str) -> str:
    text = HTML_TAG_RE.sub("", heading_text)
    text = MD_HEADING_LINK_RE.sub(r"\1", text)
    text = text.replace("\ufe0f", "").replace("\u200d", "")
    for ch in ("`", "*", "~"):
        text = text.replace(ch, "")
    text = text.strip().lower()
    text = re.sub(r"[^\w\s-]", "", text, flags=re.UNICODE)
    text = text.replace(" ", "-")
    return text


def collect_doc_anchors(md_path: Path, cache: Dict[Path, Set[str]]) -> Set[str]:
    resolved = md_path.resolve()
    if resolved in cache:
        return cache[resolved]

    anchors: Set[str] = set()
    slug_counts: Dict[str, int] = {}
    text = read_text(resolved)
    in_fence = False
    fence_marker = ""

    for raw_line in text.splitlines():
        m_fence = FENCE_OPEN_RE.match(raw_line)
        if m_fence:
            marker = m_fence.group(2)
            if not in_fence:
                in_fence = True
                fence_marker = marker
                continue
            if marker[0] == fence_marker[0] and len(marker) >= len(fence_marker):
                in_fence = False
                fence_marker = ""
                continue

        for html_id in HTML_ID_RE.findall(raw_line):
            anchors.add(html_id)
            anchors.add(html_id.lower())

        if in_fence:
            continue

        m_head = HEADING_RE.match(raw_line)
        if m_head:
            base_slug = gfm_slugify(m_head.group(2))
            if not base_slug:
                continue
            count = slug_counts.get(base_slug, 0)
            slug_counts[base_slug] = count + 1
            final_slug = base_slug if count == 0 else f"{base_slug}-{count}"
            anchors.add(final_slug)

    cache[resolved] = anchors
    return anchors


def check_docs_anchors() -> List[Finding]:
    findings: List[Finding] = []
    anchor_cache: Dict[Path, Set[str]] = {}
    line_count_cache: Dict[Path, int] = {}
    docs_root = (ROOT / "docs").resolve()
    scan_files = iter_markdown_files([ROOT / "docs", ROOT / "specs", ROOT / "AGENTS.md", ROOT / ".agents"])

    for src_file in scan_files:
        src_rel = rel_posix(src_file)
        text = read_text(src_file)
        in_fence = False
        fence_marker = ""

        for lineno, raw_line in enumerate(text.splitlines(), start=1):
            m_fence = FENCE_OPEN_RE.match(raw_line)
            if m_fence:
                marker = m_fence.group(2)
                if not in_fence:
                    in_fence = True
                    fence_marker = marker
                    continue
                if marker[0] == fence_marker[0] and len(marker) >= len(fence_marker):
                    in_fence = False
                    fence_marker = ""
                    continue
            if in_fence:
                continue

            scrubbed = INLINE_CODE_RE.sub("", raw_line)
            for match in MD_INLINE_LINK_RE.finditer(scrubbed):
                raw_target = match.group(2).strip()
                if not raw_target or raw_target.startswith(("<", "${")):
                    continue
                # Strip optional markdown title: path#frag "Title"
                target_part = raw_target.split()[0].strip()
                if re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*:", target_part):
                    continue

                path_str, has_hash, fragment = target_part.partition("#")
                decoded_path = unquote(path_str)
                decoded_frag = unquote(fragment).strip()

                if decoded_path == "":
                    target_path = src_file.resolve()
                elif decoded_path.startswith("/"):
                    target_path = (ROOT / decoded_path.lstrip("/")).resolve()
                else:
                    target_path = (src_file.parent / decoded_path).resolve()

                # Only enforce on links targeting docs/**
                try:
                    target_path.relative_to(docs_root)
                except ValueError:
                    continue

                target_rel = target_path.relative_to(ROOT.resolve()).as_posix()
                if not target_path.exists():
                    findings.append(
                        Finding(
                            checker="docs_anchors",
                            file=src_rel,
                            line=lineno,
                            rule="missing_doc_target",
                            key=target_rel,
                            message=f"Broken link target '{target_rel}' does not exist.",
                        )
                    )
                    continue

                if has_hash and decoded_frag and target_path.is_file() and target_path.suffix.lower() == ".md":
                    m_line = LINE_ANCHOR_RE.match(decoded_frag)
                    if m_line:
                        if target_path not in line_count_cache:
                            line_count_cache[target_path] = max(1, len(read_text(target_path).splitlines()))
                        max_line = line_count_cache[target_path]
                        start_ln = int(m_line.group(1))
                        end_ln = int(m_line.group(2)) if m_line.group(2) else start_ln
                        if start_ln < 1 or end_ln < start_ln or end_ln > max_line:
                            findings.append(
                                Finding(
                                    checker="docs_anchors",
                                    file=src_rel,
                                    line=lineno,
                                    rule="out_of_range_line_anchor",
                                    key=f"{target_rel}#{decoded_frag}",
                                    message=f"Line anchor '#{decoded_frag}' exceeds '{target_rel}' ({max_line} lines).",
                                )
                            )
                        continue

                    valid = collect_doc_anchors(target_path, anchor_cache)
                    if decoded_frag not in valid and decoded_frag.lower() not in valid:
                        findings.append(
                            Finding(
                                checker="docs_anchors",
                                file=src_rel,
                                line=lineno,
                                rule="broken_doc_anchor",
                                key=f"{target_rel}#{decoded_frag}",
                                message=f"Anchor '#{decoded_frag}' not found in '{target_rel}'.",
                            )
                        )
    return findings


def check_mermaid() -> List[Finding]:
    findings: List[Finding] = []
    scan_files = iter_markdown_files(
        [ROOT / "docs", ROOT / "specs", ROOT / "README.md", ROOT / ".agents"]
    )

    for md_file in scan_files:
        src_rel = rel_posix(md_file)
        lines = read_text(md_file).splitlines()
        in_fence = False
        fence_marker = ""
        is_mermaid = False
        block_start_line = 0
        block_lines: List[Tuple[int, str]] = []

        for lineno, raw_line in enumerate(lines, start=1):
            m_fence = FENCE_OPEN_RE.match(raw_line)
            if m_fence:
                marker = m_fence.group(2)
                lang = m_fence.group(3).strip().lower()
                if not in_fence:
                    in_fence = True
                    fence_marker = marker
                    is_mermaid = lang == "mermaid"
                    block_start_line = lineno
                    block_lines = []
                    continue
                if marker[0] == fence_marker[0] and len(marker) >= len(fence_marker):
                    if is_mermaid:
                        findings.extend(_lint_mermaid_block(src_rel, block_start_line, block_lines))
                    in_fence = False
                    fence_marker = ""
                    is_mermaid = False
                    block_lines = []
                    continue
            if in_fence and is_mermaid:
                block_lines.append((lineno, raw_line))

        if in_fence and is_mermaid:
            findings.append(
                Finding(
                    checker="mermaid_lint",
                    file=src_rel,
                    line=block_start_line,
                    rule="unclosed_mermaid_fence",
                    key=f"fence@{block_start_line}",
                    message="Unclosed ```mermaid code fence.",
                )
            )
    return findings


def _lint_mermaid_block(src_rel: str, start_line: int, block_lines: List[Tuple[int, str]]) -> List[Finding]:
    findings: List[Finding] = []
    diagram_type: Optional[str] = None
    open_stack: List[Tuple[str, int]] = []

    for lineno, raw in block_lines:
        stripped = raw.strip()
        if not stripped or stripped.startswith("%%"):
            continue
        if diagram_type is None:
            diagram_type = stripped.split()[0]
            continue

        if diagram_type == "sequenceDiagram":
            # Ignore HTML character entity #59; when checking for raw ';' delimiter trap
            cleaned_semi = re.sub(r"#59;|&semi;", "", stripped)
            if ";" in cleaned_semi:
                findings.append(
                    Finding(
                        checker="mermaid_lint",
                        file=src_rel,
                        line=lineno,
                        rule="sequence_semicolon",
                        key=stripped[:80],
                        message="Literal ';' inside Mermaid sequenceDiagram breaks the parser (GOTCHA-001). Use ',' or '—'.",
                    )
                )
            if SEQ_OPEN_RE.match(stripped):
                open_stack.append((stripped.split()[0], lineno))
            elif END_KEYWORD_RE.match(stripped):
                if not open_stack:
                    findings.append(
                        Finding(
                            checker="mermaid_lint",
                            file=src_rel,
                            line=lineno,
                            rule="unbalanced_mermaid_block",
                            key=f"extra-end:{stripped}",
                            message="Extra 'end' without matching block opener in sequenceDiagram.",
                        )
                    )
                else:
                    open_stack.pop()
        elif diagram_type in {"flowchart", "graph"}:
            if FLOW_SUBGRAPH_RE.match(stripped):
                open_stack.append(("subgraph", lineno))
            elif END_KEYWORD_RE.match(stripped):
                if not open_stack:
                    findings.append(
                        Finding(
                            checker="mermaid_lint",
                            file=src_rel,
                            line=lineno,
                            rule="unbalanced_mermaid_block",
                            key=f"extra-end:{stripped}",
                            message="Extra 'end' without matching 'subgraph' in flowchart/graph.",
                        )
                    )
                else:
                    open_stack.pop()

    for keyword, open_line in open_stack:
        findings.append(
            Finding(
                checker="mermaid_lint",
                file=src_rel,
                line=open_line,
                rule="unbalanced_mermaid_block",
                key=f"unclosed-{keyword}",
                message=f"Unclosed Mermaid '{keyword}' block (started at line {open_line} in diagram at line {start_line}).",
            )
        )
    return findings


def check_spec_frontmatter() -> List[Finding]:
    findings: List[Finding] = []
    specs_root = ROOT / "specs"
    pitches_dir = specs_root / "pitches"
    if not specs_root.is_dir():
        return findings

    known_pitch_files = (
        [p.name for p in pitches_dir.glob("*.md") if p.name != "README.md"]
        if pitches_dir.is_dir()
        else []
    )

    for child in sorted(specs_root.iterdir(), key=lambda p: p.name):
        if not child.is_dir() or child.name in {"pitches", "_templates"} or child.name.startswith("."):
            continue
        spec_md = child / "spec.md"
        rel_dir = f"specs/{child.name}"
        if not spec_md.is_file():
            findings.append(
                Finding(
                    checker="spec_frontmatter",
                    file=rel_dir,
                    line=1,
                    rule="missing_spec_md",
                    key=child.name,
                    message=f"Feature directory '{rel_dir}' has no spec.md.",
                )
            )
            continue

        rel_spec = rel_posix(spec_md)
        text = read_text(spec_md)

        m_status = STATUS_BOLD_RE.search(text)
        if not m_status:
            findings.append(
                Finding(
                    checker="spec_frontmatter",
                    file=rel_spec,
                    line=1,
                    rule="missing_spec_status",
                    key="status_header",
                    message="Missing '**Status**: <Status>' metadata line in spec.md.",
                )
            )
        else:
            raw_status = m_status.group(1).strip()
            lead_word = re.split(r"[\s(—–-]+", raw_status, maxsplit=1)[0].strip().lower()
            if lead_word not in APPROVED_SPEC_STATUSES:
                findings.append(
                    Finding(
                        checker="spec_frontmatter",
                        file=rel_spec,
                        line=1,
                        rule="invalid_spec_status",
                        key=raw_status,
                        message=f"Status '{raw_status}' is outside approved vocabulary {sorted(APPROVED_SPEC_STATUSES)}.",
                    )
                )
            elif lead_word == "verified":
                if not (child / "review.md").is_file() or not (child / ".verify-done").is_file():
                    findings.append(
                        Finding(
                            checker="spec_frontmatter",
                            file=rel_spec,
                            line=1,
                            rule="unbacked_verified_status",
                            key="verify_evidence",
                            message="spec.md is marked Verified without both review.md and .verify-done.",
                        )
                    )

        fm_match = FRONT_MATTER_RE.match(text)
        if fm_match:
            fm_keys: Dict[str, str] = {}
            for line in fm_match.group(1).splitlines():
                if ":" in line and not line.lstrip().startswith("#"):
                    k, _, v = line.partition(":")
                    fm_keys[k.strip()] = v.strip()
            for req_key in ("pitch", "slices", "rows", "deferred_rows"):
                if req_key not in fm_keys:
                    findings.append(
                        Finding(
                            checker="spec_frontmatter",
                            file=rel_spec,
                            line=1,
                            rule="missing_frontmatter_key",
                            key=req_key,
                            message=f"Roadmap spec front matter is missing required key '{req_key}:'.",
                        )
                    )
            pitch_val = fm_keys.get("pitch", "").strip().strip('"').strip("'")
            if pitch_val and known_pitch_files:
                if not any(name.startswith(pitch_val) for name in known_pitch_files):
                    findings.append(
                        Finding(
                            checker="spec_frontmatter",
                            file=rel_spec,
                            line=1,
                            rule="unknown_pitch_id",
                            key=pitch_val,
                            message=f"Front-matter pitch '{pitch_val}' matches no file in specs/pitches/.",
                        )
                    )
    return findings


def check_frontend_boundaries() -> List[Finding]:
    findings: List[Finding] = []
    fe_src = ROOT / "frontend" / "src"
    if not fe_src.is_dir():
        return findings

    allowed_fetch_prefixes = (
        "frontend/src/platform/api/",
        "frontend/src/platform/stream/",
        "frontend/src/mocks/",
    )

    for path in sorted(fe_src.rglob("*"), key=lambda p: p.as_posix()):
        if not path.is_file() or path.suffix.lower() not in {".ts", ".tsx", ".js", ".jsx"}:
            continue
        rel = rel_posix(path)
        is_test = rel.endswith((".test.ts", ".test.tsx", ".spec.ts", ".spec.tsx")) or "/__tests__/" in rel
        text = read_text(path)

        for lineno, raw_line in enumerate(text.splitlines(), start=1):
            stripped = raw_line.strip()
            if stripped.startswith("//") or stripped.startswith("*"):
                continue
            if IMPORT_DESIGN_LAB_RE.search(raw_line):
                findings.append(
                    Finding(
                        checker="frontend_boundaries",
                        file=rel,
                        line=lineno,
                        rule="no_design_lab_import",
                        key="design-lab",
                        message="Product code under frontend/src must not import frontend/design-lab (Principle VIII).",
                    )
                )
            if IMPORT_SOCKET_IO_RE.search(raw_line):
                findings.append(
                    Finding(
                        checker="frontend_boundaries",
                        file=rel,
                        line=lineno,
                        rule="no_socket_io_client",
                        key="socket.io-client",
                        message="socket.io-client is prohibited; use fetch-based SSE in platform/stream.",
                    )
                )
            m_rt = NEW_REALTIME_RE.search(raw_line)
            if m_rt and not is_test:
                api_name = m_rt.group(1)
                findings.append(
                    Finding(
                        checker="frontend_boundaries",
                        file=rel,
                        line=lineno,
                        rule=f"no_{api_name.lower()}",
                        key=api_name,
                        message=f"new {api_name}() is prohibited in frontend/src.",
                    )
                )
            if not is_test and not rel.startswith(allowed_fetch_prefixes):
                if CALL_FETCH_RE.search(raw_line):
                    findings.append(
                        Finding(
                            checker="frontend_boundaries",
                            file=rel,
                            line=lineno,
                            rule="fetch_outside_platform",
                            key="fetch",
                            message="fetch() is permitted only inside platform/api and platform/stream.",
                        )
                    )
    return findings


def load_baseline() -> Set[str]:
    if not BASELINE_PATH.is_file():
        return set()
    data = json.loads(read_text(BASELINE_PATH))
    entries = data.get("entries", [])
    return {str(item["fingerprint"]) for item in entries if "fingerprint" in item}


def write_baseline(findings: List[Finding]) -> None:
    seen: Set[str] = set()
    entries = []
    for f in sorted(findings, key=lambda x: x.fingerprint()):
        fp = f.fingerprint()
        if fp in seen:
            continue
        seen.add(fp)
        entries.append(
            {
                "fingerprint": fp,
                "checker": f.checker,
                "file": f.file,
                "rule": f.rule,
                "key": f.key,
                "sample_line": f.line,
                "message": f.message,
            }
        )
    payload = {
        "schema_version": 1,
        "policy": "Existing baselined findings emit WARN; any unbaselined finding fails agent_check.py (Decision D22).",
        "count": len(entries),
        "entries": entries,
    }
    BASELINE_PATH.parent.mkdir(parents=True, exist_ok=True)
    BASELINE_PATH.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")


def run_cmd(label: str, cmd: List[str], cwd: Path = ROOT, env: Optional[Dict[str, str]] = None) -> Tuple[str, int, str]:
    proc = subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=True)
    combined = (proc.stdout + "\n" + proc.stderr).strip()
    return label, proc.returncode, combined


def load_forbidden_paths(feature_arg: str, brief_arg: str) -> Tuple[List[str], Optional[str]]:
    candidates: List[Path] = []
    if brief_arg:
        p = Path(brief_arg)
        candidates.append(p if p.is_absolute() else ROOT / p)
    if feature_arg:
        fdir = Path(feature_arg)
        if not fdir.is_absolute():
            fdir = ROOT / fdir
        candidates.append(fdir / "delivery-state.json")
        candidates.append(fdir / "delivery-brief.json")

    for path in candidates:
        if path.is_file():
            data = json.loads(read_text(path))
            forbidden = [str(x).replace("\\", "/").lstrip("./") for x in data.get("forbidden_paths", []) if x]
            try:
                label = rel_posix(path)
            except ValueError:
                label = path.resolve().as_posix()
            return forbidden, label
    return [], None


def check_scope_isolation(
    feature_arg: str,
    brief_arg: str,
    changed_files_arg: str = "",
) -> Tuple[str, int, List[str]]:
    forbidden, source_label = load_forbidden_paths(feature_arg, brief_arg)
    if not source_label:
        return "SKIP", 0, ["No delivery-state.json or delivery-brief.json found for scope-isolation guard."]
    if not forbidden:
        return "PASS", 0, [f"No forbidden_paths declared in {source_label}."]

    changed_files: List[str] = []
    if changed_files_arg:
        changed_files = [
            f.strip().replace("\\", "/").lstrip("./")
            for f in changed_files_arg.split(",")
            if f.strip()
        ]
    else:
        try:
            proc = subprocess.run(
                ["git", "status", "--porcelain"],
                cwd=ROOT,
                capture_output=True,
                text=True,
                timeout=5,
            )
            if proc.returncode != 0:
                return "SKIP", 0, [f"git status unreachable in sandbox (forbidden={forbidden} from {source_label})."]
            for line in proc.stdout.splitlines():
                if len(line) < 4:
                    continue
                path_part = line[3:].strip()
                if " -> " in path_part:
                    path_part = path_part.split(" -> ", 1)[1].strip()
                changed_files.append(path_part.strip('"').replace("\\", "/").lstrip("./"))
        except (subprocess.SubprocessError, OSError):
            return "SKIP", 0, [f"git binary unavailable (forbidden={forbidden} from {source_label})."]

    violations: List[str] = []
    for rel_file in changed_files:
        for prefix in forbidden:
            norm_prefix = prefix.rstrip("/") + "/"
            if rel_file == prefix.rstrip("/") or rel_file.startswith(norm_prefix):
                violations.append(f"  [FAIL scope_isolation] '{rel_file}' violates forbidden path '{prefix}' ({source_label}).")
    if violations:
        return "FAIL", len(violations), violations
    return "PASS", 0, [f"0 of {len(changed_files)} changed file(s) violate forbidden_paths {forbidden} ({source_label})."]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--scope",
        choices=("backend", "frontend", "docs", "spec", "all"),
        default="all",
        help="Verification scope to execute (default: all).",
    )
    parser.add_argument(
        "--feature",
        default="",
        help="Optional feature directory (e.g. specs/007-...) to enforce pitch scope-isolation guardrails.",
    )
    parser.add_argument(
        "--delivery-brief",
        default="",
        help="Optional path to delivery-brief.json / delivery-state.json for scope-isolation enforcement.",
    )
    parser.add_argument(
        "--changed-files",
        default="",
        help="Optional comma-separated changed file paths for offline/sandbox scope-isolation testing.",
    )
    parser.add_argument(
        "--write-baseline",
        action="store_true",
        help="Record current static-checker findings into .agents/check_baseline.json.",
    )
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Fail on baselined warnings as well as new violations.",
    )
    parser.add_argument(
        "--skip-tests",
        action="store_true",
        help="Run static checkers and sync gates only, skipping pytest/Vitest/ESLint subprocesses.",
    )
    parser.add_argument(
        "--no-state-refresh",
        action="store_true",
        help="Do not regenerate .agents/memory/state.yaml at the end of the check.",
    )
    args = parser.parse_args()

    scope = args.scope
    findings: List[Finding] = []
    executed_checkers: Set[str] = set()

    if scope in {"docs", "spec", "all"} or args.write_baseline:
        findings.extend(check_docs_anchors())
        findings.extend(check_mermaid())
        executed_checkers.update({"docs_anchors", "mermaid_lint"})

    if scope in {"spec", "all"} or args.write_baseline:
        findings.extend(check_spec_frontmatter())
        executed_checkers.add("spec_frontmatter")

    if scope in {"frontend", "all"} or args.write_baseline:
        findings.extend(check_frontend_boundaries())
        executed_checkers.add("frontend_boundaries")

    if args.write_baseline:
        write_baseline(findings)
        print(f"Wrote baseline with {len({f.fingerprint() for f in findings})} unique finding(s) to .agents/check_baseline.json.")
        return 0

    baseline = load_baseline()
    new_violations: List[Finding] = []
    baselined_hits: List[Finding] = []

    for f in findings:
        if not args.strict and f.fingerprint() in baseline:
            baselined_hits.append(f)
        else:
            new_violations.append(f)

    print(f"=== agent_check (scope={scope}) ===")
    print(
        f"Static checkers ({', '.join(sorted(executed_checkers)) or 'none'}): "
        f"{len(new_violations)} new failure(s), {len(baselined_hits)} baselined warning(s)."
    )

    for f in baselined_hits[:25]:
        print(f"  [WARN baselined] {f.checker} {f.file}:{f.line} ({f.rule}): {f.message}")
    if len(baselined_hits) > 25:
        print(f"  ... ({len(baselined_hits) - 25} more baselined warning(s); see .agents/check_baseline.json)")

    for f in new_violations:
        print(f"  [FAIL new] {f.checker} {f.file}:{f.line} ({f.rule}): {f.message}")

    hard_failures = len(new_violations)

    # Subprocess gates
    py = sys.executable

    if args.feature or args.delivery_brief:
        iso_status, iso_fails, iso_lines = check_scope_isolation(
            args.feature, args.delivery_brief, args.changed_files
        )
        print(f"[{iso_status}] scope_isolation: {iso_lines[0] if iso_status != 'FAIL' else f'{iso_fails} violation(s)'}")
        if iso_status == "FAIL":
            for ln in iso_lines:
                print(ln)
            hard_failures += iso_fails

    if scope in {"docs", "spec", "all"}:
        _, code, out = run_cmd("spec_sync_gate", [py, str(ROOT / "scripts" / "sync_spec_status.py"), "--gate"])
        status_str = "PASS" if code == 0 else "FAIL"
        tail = out.splitlines()[-1] if out else ""
        print(f"[{status_str}] spec_sync_gate: {tail}")
        if code != 0:
            print(out)
            hard_failures += 1

    if not args.skip_tests and scope in {"frontend", "all"}:
        fe_dir = ROOT / "frontend"
        eslint_js = fe_dir / "node_modules" / "eslint" / "bin" / "eslint.js"
        vitest_mjs = fe_dir / "node_modules" / "vitest" / "vitest.mjs"
        if eslint_js.is_file():
            _, code, out = run_cmd("frontend_eslint", ["node", str(eslint_js), "src"], cwd=fe_dir)
            print(f"[{'PASS' if code == 0 else 'FAIL'}] frontend_eslint")
            if code != 0:
                print(out)
                hard_failures += 1
        else:
            print("[SKIP] frontend_eslint: frontend/node_modules not installed in this worktree (static boundary check ran).")

        if vitest_mjs.is_file():
            _, code, out = run_cmd("frontend_vitest", ["node", str(vitest_mjs), "run"], cwd=fe_dir)
            print(f"[{'PASS' if code == 0 else 'FAIL'}] frontend_vitest")
            if code != 0:
                print(out)
                hard_failures += 1
        else:
            print("[SKIP] frontend_vitest: frontend/node_modules not installed in this worktree (run `npm ci` in frontend/).")

    if not args.skip_tests and scope in {"backend", "all"}:
        probe = subprocess.run([py, "-c", "import pytest"], capture_output=True)
        if probe.returncode == 0:
            env = os.environ.copy()
            src_str = str(ROOT / "src")
            env["PYTHONPATH"] = f"{src_str}{os.pathsep}{env['PYTHONPATH']}" if env.get("PYTHONPATH") else src_str
            _, code, out = run_cmd(
                "backend_pytest_fast",
                [py, "-m", "pytest", "-m", "not performance and not slow", "-q"],
                cwd=ROOT,
                env=env,
            )
            print(f"[{'PASS' if code == 0 else 'FAIL'}] backend_pytest_fast")
            if code != 0:
                print(out)
                hard_failures += 1
        else:
            print("[SKIP] backend_pytest_fast: pytest not installed in active Python interpreter (activate .venv).")

    # Git whitespace / conflict-marker check when git metadata is reachable
    try:
        git_probe = subprocess.run(
            ["git", "rev-parse", "--is-inside-work-tree"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            timeout=5,
        )
        if git_probe.returncode == 0:
            _, code, out = run_cmd("git_diff_check", ["git", "diff", "--check"])
            print(f"[{'PASS' if code == 0 else 'FAIL'}] git_diff_check")
            if code != 0:
                print(out)
                hard_failures += 1
        else:
            print("[SKIP] git_diff_check: git worktree metadata unreachable in current sandbox.")
    except (subprocess.SubprocessError, OSError):
        print("[SKIP] git_diff_check: git binary unavailable.")

    if not args.no_state_refresh:
        _, code, out = run_cmd("agent_state_refresh", [py, str(ROOT / "scripts" / "agent_state.py")])
        print(f"[{'PASS' if code == 0 else 'FAIL'}] agent_state_refresh: {out}")
        if code != 0:
            hard_failures += 1

    if hard_failures:
        print(f"=== RESULT: FAIL ({hard_failures} blocking failure(s)) ===")
        return 1
    print("=== RESULT: PASS ===")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
