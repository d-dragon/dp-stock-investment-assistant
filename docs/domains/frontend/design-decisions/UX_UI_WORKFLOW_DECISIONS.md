# UX-UI Workflow Decisions (DWF)

## Document control

| Field | Value |
|---|---|
| Status | **v1.1, DWF-040 approved by the Product Owner on 2026-12-23.** v1.0 (final) was approved on 2026-12-15 10:38 and landed with the M-001 pilot; it includes the two reviews requested by the Product Owner, folded into DWF-036 and DWF-037. |
| Date | 2026-12-23 (Asia/Saigon) |
| Maintainer | UX Designer role |
| Workflow | [../UX_UI_DESIGN_WORKFLOW.md](../UX_UI_DESIGN_WORKFLOW.md) |
| Scope | Decisions about **how** UX-UI design is done. Per-screen design choices stay in DDR-nnn; architecture stays in [../DECISIONS/](../DECISIONS/) (ADR-FRONTEND-nnn). |

Statuses: **Accepted** (Product Owner decided) · **Accepted (Product Owner, 2026-12-15)** (final acceptance of the drafted refinements) · **Deferred** · **Rejected**.
SDD fit: DWF entries are long-lived process decisions in `docs/` (Constitution, artifact boundaries). They are cited by the workflow doc and by slice plans that use design rows. They do not change requirement coverage, so they do not touch the generated `pitch-trace` block.

## Index

| ID | Title | Status | Date |
|---|---|---|---|
| DWF-001 | r2: Figma is the studio, repo is the source of truth, Storybook evaluates, DDR per choice, $0 | Accepted | 2026-11-23 |
| DWF-002 | r1: Figma as the source of requirements | Rejected | 2026-11-23 |
| DWF-003 | No Figma seat; Code Connect deferred | Accepted | 2026-11-23 |
| DWF-004 | Design rows use the `-D` kind; slices stay S1–S3 | Accepted | 2026-12-14 |
| DWF-005 | D-a: traceability sort fix (hard precondition of D7; go given 2026-12-15, present uncommitted on the pilot branch) | Accepted | 2026-12-14 |
| DWF-006 | D-b: pre-spec exploration; rows marked "proposed (pre-spec)", Tier D | Accepted | 2026-12-14 |
| DWF-007 | D-c: design-lab folder for variant stories | Accepted | 2026-12-14 |
| DWF-008 | D-d: Lightweight Charts behind ChartEngine | Accepted | 2026-12-14 |
| DWF-009 | D-e: daily backup of the working tree | Accepted | 2026-12-14 |
| DWF-010 | D-f: agent runs in the Product Owner's checkout with numstat snapshots (M-001 pilot only) | Accepted | 2026-12-14 |
| DWF-011 | D-g: start Storybook with `npx storybook dev -p 6006` | Accepted; run command superseded by DWF-040 (`npm run storybook`) | 2026-12-14 |
| DWF-012 | D-h: setup run by the Coding Orchestrator role in a worktree | Accepted | 2026-12-14 |
| DWF-013 | Story naming `<Pattern>/<ROW-ID>/Compare1920` | Accepted | 2026-12-14 |
| DWF-014 | Figma writes only through the local dev plugin; MCP for rare read checks | Accepted | 2026-12-14 |
| DWF-015 | Hi-fi plugin: separate modules with a concat build | Accepted | 2026-12-14 |
| DWF-016 | Hi-fi specs live in the repo; path moved to `frontend/design-lab/figma/` by DWF-033 | Accepted | 2026-12-14 |
| DWF-017 | Hi-fi plugin binds to the existing DPSA variable collection | Accepted | 2026-12-14 |
| DWF-018 | PNG export: download-only button in P2 | Accepted | 2026-12-14 |
| DWF-019 | Hi-fi MVP: Dark mode only; undefined `track.*` and `surface.z1–z4` left out | Accepted | 2026-12-14 |
| DWF-020 | Adopt Storybook, Figma and project docs in the UX-UI design workflow | Accepted | 2026-12-15 |
| DWF-021 | Refine the workflow, including a plugin to edit and lock designs; record decisions for SDD | Accepted | 2026-12-15 |
| DWF-022 | Storybook-first explore; Figma studio for feel and lock | Accepted (Product Owner, 2026-12-15) | 2026-12-15 |
| DWF-023 | Plugin design lock: JCS hash stamp, frame marker, lock record with token and PNG hashes (target state) | Accepted (Product Owner, 2026-12-15); amended by DWF-039 | 2026-12-15 |
| DWF-024 | Plugin read-back of Product Owner edits: clipboard with text-area fallback and base-stamp check in P1, download in P2 (target state) | Accepted (Product Owner, 2026-12-15); amended by DWF-039 | 2026-12-15 |
| DWF-025 | Meaning of "locked" for engineers: locked spec JSON binding, PNG human reference | Accepted (Product Owner, 2026-12-15); amended by DWF-039 | 2026-12-15 |
| DWF-026 | DDR lite vs full | Accepted (Product Owner, 2026-12-15) | 2026-12-15 |
| DWF-027 | Screenshot evidence naming and keeping every option | Accepted (Product Owner, 2026-12-15); amended by DWF-039 and DWF-040 | 2026-12-15 |
| DWF-028 | Design gap backlog | Accepted (Product Owner, 2026-12-15) | 2026-12-15 |
| DWF-029 | UI chrome in English, data in Vietnamese; amend ADR-FRONTEND-005 with DESIGN_LOCK §8 and DESIGN_SYSTEM §9 | Accepted (Product Owner, 2026-12-15); ADR-FRONTEND-005 supersede confirmed | 2026-12-15 |
| DWF-030 | Storybook review checklist with axe, run before the Product Owner sees options | Accepted (Product Owner, 2026-12-15) | 2026-12-15 |
| DWF-031 | Visual regression with Playwright screenshots in a pinned Docker image, story vs story, non-blocking | Accepted (Product Owner, 2026-12-15) | 2026-12-15 |
| DWF-032 | Time-boxes per step; design loop = D2–D4 | Accepted (Product Owner, 2026-12-15) | 2026-12-15 |
| DWF-033 | Placement, spec-template `ddr: []`, repo copy uncommitted after review | Accepted (Product Owner, 2026-12-15) | 2026-12-15 |
| DWF-034 | Add Be Vietnam Pro 500/600 to `frontend/public/fonts` | Accepted (Product Owner, 2026-12-15) | 2026-12-15 |
| DWF-035 | Name the workflow "UX-UI"; add diagrams and an impact map | Accepted | 2026-12-15 |
| DWF-036 | D5 records the decision in the DDR only; long-lived docs are promoted in D9 after verify | Accepted (Product Owner, 2026-12-15) | 2026-12-15 |
| DWF-037 | Review refinements to D1, D6, D7, roles and edit location | Accepted (Product Owner, 2026-12-15) | 2026-12-15 |
| DWF-038 | Short provenance and sample-data tags are English chrome | Accepted (Product Owner, 2026-12-15) | 2026-12-15 |
| DWF-039 | Storybook capture as lock evidence when the Figma import is structural only | Accepted (Product Owner, 2026-12-15 14:11) | 2026-12-15 |
| DWF-040 | Finalized stage: one final story per decided stage, shared locked evidence; `npm run storybook` | Accepted (Product Owner, 2026-12-23) | 2026-12-23 |

---

## Accepted and rejected decisions

### DWF-001 · r2 workflow: Figma studio, repo truth, Storybook evaluation, DDR per choice
- **Date / status:** 2026-11-23 · Accepted (confirmed by DWF-020)
- **Context:** The Product Owner wanted agentic coding first, no Figma lock-in or spend, Figma as a creative space with logged decisions, and fast loops.
- **Decision:** Figma is the Product Owner's creative studio. The repo (Product, pitch rows, DDRs, tokens) is the source of truth. Storybook is where designs become real and are compared. One DDR per design choice. Baseline cost $0.
- **Alternatives rejected:** r1 (DWF-002).
- **Consequences:** Code never reads Figma; Figma links are informational. Variants are built by the agent.
- **Source:** `M-001-figma-workflow-decision-report.md` (r2), D1.

### DWF-002 · r1: Figma as the source of requirements
- **Date / status:** 2026-11-23 · Rejected
- **Decision:** Not adopted: hi-fi frames for every row, MCP snapshots per row, likely seat purchase.
- **Consequences:** None; kept for history.
- **Source:** decision report r1/r2 §2.

### DWF-003 · No Figma seat; Code Connect deferred
- **Date / status:** 2026-11-23 · Accepted
- **Decision:** No seat by default (monthly only if a spike shows a clear win). Code Connect deferred to about M-003 or more than 15 components.
- **Alternatives rejected:** buying a seat up front; Code Connect now.
- **Consequences:** Starter plan limits apply (MCP limit hit at about 21 calls during L1), which led to DWF-014.
- **Source:** decision report r2 §7, D2 and D9.

### DWF-004 · Design rows use the `-D` kind; slices stay S1–S3
- **Date / status:** 2026-12-14 · Accepted
- **Context:** Slice names S1–S3 clash with row kind `S` (Storybook, MSW, CI).
- **Decision:** Keep slices S1–S3. Design rows are `S1-D1`, `S3-D1`, tier D.
- **Alternatives rejected:** renaming slices to C1–C3.
- **Source:** pilot plan r4, gap G1; Product Owner decision.

### DWF-005 · D-a: traceability sort fix
- **Date / status:** 2026-12-14 · Accepted
- **Decision:** Apply the one-line `rglob` sort fix in `scripts/sync_spec_status.py` so the manifest is the same on Windows and Linux.
- **v3 note:** The fix is a hard precondition of D7 (before any test named with a row ID) and rollout step 1. The Product Owner gave the go on 2026-12-15. The fix has been present, uncommitted, on the pilot branch since 2026-12-14, and the `--gate` baseline passed on 2026-12-15 (SYNC GATE PASS, 8 non-failing warnings).
- **Source:** pilot plan r4 §12.

### DWF-006 · D-b: pre-spec exploration
- **Date / status:** 2026-12-14 · Accepted
- **Decision:** Design rows go into the pitch as **proposed (pre-spec)**, Tier `D` (v3 wording; "deferred" is reserved by the gate for "Moved to M-nnn"). Each row is copied into exactly one slice spec, which lists it in `rows:`. The later slice `spec.md` cites the DDR (`ddr: [DDR-nnn]`) and copies the decided row into its UX acceptance criteria. The DDR feeds `spec.md`; it does not replace it.
- **Alternatives rejected:** a thin 006 spec claiming S1 and S3 before design.
- **Consequences:** Unlinked D rows are gate warnings, not failures.
- **Source:** pilot plan r4 §3, §12; reviewer input.

### DWF-007 · D-c: design-lab folder
- **Date / status:** 2026-12-14 · Accepted
- **Decision:** Variant stories live in `frontend/design-lab/`, outside `src`.
- **Alternatives rejected:** raising the 11–15 story cap in `src` (`b5-story-bound.test.ts`).
- **Source:** pilot plan r4 §12.

### DWF-008 · D-d: Lightweight Charts behind ChartEngine
- **Date / status:** 2026-12-14 · Accepted
- **Decision:** Use Lightweight Charts behind the `ChartEngine` adapter, as the docs already name.
- **Source:** pilot plan r4 §5, §12; ADR-FRONTEND-004.

### DWF-009 · D-e: daily backup
- **Date / status:** 2026-12-14 · Accepted
- **Decision:** Daily copy of the working tree to a backup folder outside the repo.
- **Alternatives rejected:** local checkpoint commits.
- **Source:** pilot plan r4 §12.

### DWF-010 · D-f: runs in the Product Owner's checkout with numstat snapshots
- **Date / status:** 2026-12-14 · Accepted
- **Decision:** Agent runs happen in the Product Owner's checkout; `git diff --numstat` and untracked lists are snapshotted before and after.
- **Alternatives rejected:** agent `--worktree` runs for design loops.
- **Note (v3):** D-f applied only to the M-001 pilot, because the pilot's base files were uncommitted in the Product Owner's checkout. After the pilot, agent edits follow AGENTS.md: every edit is made in a named git worktree on the assigned branch. If the needed base files are uncommitted, the Product Owner decides in the same message whether to make a local checkpoint commit or to copy those files into the worktree at launch. Agents never stash, reset or clean the Product Owner's checkout. Before switching, the pilot's uncommitted work is backed up (D-e) or checkpointed.
- **Source:** pilot plan r4 §12.

### DWF-011 · D-g: Storybook start command
- **Date / status:** 2026-12-14 · Accepted
- **Decision:** Document `npx storybook dev -p 6006`; no `package.json` script.
- **Source:** pilot plan r4 §12.

### DWF-012 · D-h: setup run by the Coding Orchestrator role
- **Date / status:** 2026-12-14 · Accepted
- **Decision:** The Coding Orchestrator role does the mock port and the story convention as one bounded run in a worktree, with evidence, nothing committed.
- **Source:** pilot plan r4 §12.

### DWF-013 · Story naming
- **Date / status:** 2026-12-14 · Accepted
- **Decision:** `<Pattern>/<ROW-ID>/Compare1920`, one `Compare.stories.tsx` per row. The MODULE_TYPELESS warning is left as is.
- **Consequences:** A separate story file is used only when a title clash forces it (Option D).
- **Source:** `frontend/design-lab/README.md` convention; pilot.

### DWF-014 · Figma writes only through the local dev plugin
- **Date / status:** 2026-12-14 · Accepted (standing rule)
- **Context:** The L1 MCP run hit the Starter MCP limit before the visual check.
- **Decision:** Designs go into Figma only through "Journeys Spec → Frames (dev)" (hi-fi mode in progress). The agent writes the JSON spec; the Product Owner runs the plugin in Figma desktop. MCP only for rare read checks.
- **Alternatives rejected:** building with the Figma connector/MCP.
- **Consequences:** 0 MCP calls; needs Figma desktop.
- **Source:** Product Owner, 2026-12-14; PILOT-LOG "Future work - Figma import path".

### DWF-015 · Hi-fi plugin structure
- **Date / status:** 2026-12-14 15:33 · Accepted
- **Decision:** Separate hi-fi modules plus a small concat build into `code.js`.
- **Alternatives rejected:** extending `code.js` in place.
- **Source:** `figma-plugin-hifi-scope.md` §8 decision 1.

### DWF-016 · Hi-fi spec location
- **Date / status:** 2026-12-14 15:33 · Accepted; path refined by DWF-033
- **Decision:** Hi-fi specs live in the repo at `design-lab/figma/`. DWF-033 moves this to `frontend/design-lab/figma/` (Accepted (Product Owner, 2026-12-15)).
- **Source:** scope §8 decision 2.

### DWF-017 · Token binding
- **Date / status:** 2026-12-14 15:33 · Accepted
- **Decision:** Bind to the existing DPSA variable collection in the Figma file.
- **Source:** scope §8 decision 3.

### DWF-018 · PNG export
- **Date / status:** 2026-12-14 15:33 · Accepted
- **Decision:** Add a download-only PNG button in P2. Manual export stays valid.
- **Source:** scope §6, §8 decision 4.

### DWF-019 · Hi-fi MVP scope
- **Date / status:** 2026-12-14 15:33 · Accepted
- **Decision:** Dark mode only; leave out the undefined `track.*` and `surface.z1–z4` tokens.
- **Source:** scope §8 decision 5.

### DWF-020 · Adopt Storybook, Figma and project docs in the UX-UI design workflow
- **Date / status:** 2026-12-15 09:47 · Accepted
- **Context:** Pilot work on S1-D1 (options A/B/C, mixed Option D, restyle and review rounds) gave the Product Owner enough confidence for an initial conclusion.
- **Decision:** "Go ahead with the way to use storybook, figma and related project docs during design workflow."
- **Consequences:** r2 becomes the adopted workflow; the pilot retro can close as "adopt with adjustments".
- **Source:** Product Owner, 2026-12-15.

### DWF-021 · Refine the workflow and record decisions for SDD
- **Date / status:** 2026-12-15 09:47 · Accepted
- **Decision:** "Refine the workflow to fit to project and more practical, ex. figma plugin to edit and lock the design. Make refinement on other steps you think it potential improvement." And: "prepare a decision list/record on UX/UI design workflow that adopted to project's SDD methodology."
- **Consequences:** This record and the workflow doc. Refinements are DWF-022 onward.
- **Source:** Product Owner, 2026-12-15.

---

## Refinements (accepted 2026-12-15)

Status for all entries below: **Accepted (Product Owner, 2026-12-15)**.

### DWF-022 · Storybook-first explore; Figma studio for feel and lock
- **Context:** In the pilot, options A/B/C and the mixed D were compared fastest in Storybook. The Figma-first L1 run stopped at the MCP limit.
- **Decision:** Build and compare options in Storybook. Use Figma on the leading option(s) to edit, feel and lock. Charts and interactive behaviour stay code first. Figma first is allowed when the Product Owner wants to start by sketching.
- **Alternatives:** Figma first for every row (slower, plugin specs cost more per option); Storybook only (loses the studio).
- **Consequences:** Fewer plugin specs per row; the studio step can be skipped with a DDR note.
- **Source:** pilot learnings; PLACEMENT v1 question 4.

### DWF-023 · Plugin design lock
- **Context:** The Product Owner asked for a plugin to edit and lock the design. Today Generate rebuilds managed frames and loses hand edits.
- **Decision:** Lock = locked spec copy + SHA-256 stamp + lock record + PNG in the repo, and on the frame: plugin data `fj.lock`, name suffix `LOCKED r<n> <sha>`, badge, section `LOCKED · <ROW-ID>`, and Figma `node.locked = true`. Generate skips locked frames; only the Product Owner locks or unlocks, and `locked_by` names the Product Owner.
- **v3 additions (target state):** hash over the RFC 8785 JCS canonical form; lock record adds `tokens_sha256` and `png_sha256`; Validate flags copies of locked frames; the plugin manifest id stays fixed.
- **Alternatives:** lock record and PNG only, no frame marker; lock by page naming only (not machine-checkable); Figma version history (not readable by code, plan-limited).
- **Consequences:** Part of the P1 lock set, now about 18-24 h in total.
- **Source:** Product Owner, 2026-12-15; workflow §4; PLACEMENT v1 question 1.
- **Amended by DWF-039:** when the Product Owner judges the Figma import structural only, the lock evidence may be the Storybook capture (2026-12-15 14:11).

### DWF-024 · Plugin read-back of Product Owner edits
- **Decision:** P1: **Read back** diffs the frame against the spec by `fj.id`; **Copy read-back** puts the JSON on the clipboard, with a selectable text area if the clipboard is blocked; the agent applies it to the spec. P2: **Download spec** writes the updated spec as a file; it moves into P1 if clipboard copying fails often (failures logged at D9).
- **v3 additions (target state):** the read-back carries `base: { specHash, specRev }`; the agent refuses to apply it if the repo spec has changed since Generate. Hand-added nodes get a stable `fj.id` (`po.<n>`) written on the node.
- **Alternatives:** P1 only; manual description of edits (fallback); POST to the local helper (deferred, makes the helper writable).
- **Consequences:** P1 about 14-20 h including lock; P2 about 5-7 h.
- **Source:** workflow §4.5; PLACEMENT v1 question 2.
- **Amended by DWF-039:** read-back is not applicable for a Storybook-capture lock (2026-12-15 14:11).

### DWF-025 · Meaning of "locked" for engineers
- **Decision:** Engineers read the DDR, locked spec, PNG and promoted story, never Figma. The **locked spec JSON is binding** (visible layout, hierarchy, tokens, states and copy). The locked PNG is a Figma export for human side-by-side review only. Automated checks compare story with story. Visible changes need a DDR revision or superseding DDR and a new lock revision. A spec or PNG hash mismatch means a stale lock; a token snapshot mismatch means token drift to check.
- **Consequences:** Clear acceptance baseline for the fidelity check.
- **Source:** workflow §4.6.
- **Amended by DWF-039:** when the spec is structural only, "locked spec JSON is binding" applies to structure; the decided Storybook story and the DDR values bind the look (2026-12-15 14:11).

### DWF-026 · DDR lite vs full
- **Decision:** Lite DDR (Context, Decision, Evidence, Revisions) for tweaks and small rows; full template for new layout or pattern choices.
- **Alternatives:** full DDR always (heavy); no DDR for tweaks (loses history).
- **Source:** workflow §5, 5.2; PLACEMENT v1 question 5.

### DWF-027 · Screenshot evidence naming
- **Decision:** `<ROW>-<option>-r<n>-<width>.png`, `<ROW>-locked-r<n>.png`, `<ROW>-promoted-<width>.png`; every option screenshotted before promote.
- **Source:** DDR template; workflow §5, 5.6.
- **Amended by DWF-039:** `<ROW>-locked-r<n>-<width>.png` is allowed for a second locked viewport (2026-12-15 14:11).

### DWF-028 · Design gap backlog
- **Decision:** [DESIGN_GAP_BACKLOG.md](./DESIGN_GAP_BACKLOG.md) collects doc gaps found during intake and review, each with handling and owner.
- **Source:** pilot doc gaps.

### DWF-029 · UI chrome in English, data in Vietnamese
- **Context:** Product Owner, 2026-12-14: "The app legends (button, text, etc.) default in English, only data and information would in Vietnamese … globalization and it serve vietnamese market first." DESIGN_LOCK §8 and DESIGN_SYSTEM §9 said "Launch UI language is vi-VN" (2026-11-13).
- **Decision:** Chrome strings English by default through `t()`; data and information Vietnamese, including provenance labels such as "AI gợi ý" (split in workflow §5.1). Refined by DWF-038: short provenance and sample-data tags are English chrome, and so are the chart labels "Today" and "Candle HH:mm" (Product Owner, 2026-12-15 13:57). Number and date formats stay vi-VN.
- **Conflict:** ADR-FRONTEND-005 (Accepted) says the launch language is Vietnamese and the source catalogue is Vietnamese, and that more languages are decided by amending that ADR. The change therefore needs an ADR-FRONTEND-005 amendment, shipped together with DESIGN_LOCK §8 and DESIGN_SYSTEM §9.
- **Status note:** **Accepted (Product Owner, 2026-12-15), 10:38:** "English chrome with Vietnamese data supersedes ADR-FRONTEND-005; approve the amendment and the DESIGN_LOCK and DESIGN_SYSTEM wording." Amendment: applied to ADR-FRONTEND-005 (revision 0.7).
- **Alternatives rejected:** keep vi-VN chrome; Vietnamese chrome with an English option.
- **Source:** Product Owner, 2026-12-14; PLACEMENT v1 question 3.

### DWF-030 · Storybook review checklist
- **Decision:** The UX Designer role checks each round against the checklist in workflow §5, 5.5 (axe, tokens, contrast, labels, chart scale, fonts, keyboard, viewports, language rule, states) before options reach the Product Owner.
- **Source:** pilot review rounds.

### DWF-031 · Visual regression at $0
- **Decision:** Playwright `toHaveScreenshot` compares a promoted story with its own baseline at 1920 and 768, never with a Figma PNG. Baselines are generated and updated in a pinned Playwright Docker image. Wait for fonts (including Be Vietnam Pro 500/600); mask charts and animations. Non-blocking; added after the first slice is promoted.
- **Alternatives:** manual screenshots only; later. Lost Pixel was archived on 2026-04-22. Chromatic and Argos are hosted and need an account; later options for CI review only.
- **Consequences:** 3-4 h setup; baselines change with OS font rendering.
- **Source:** decision report r2 §6; B5-S4 moved to M-001; PLACEMENT v1 question 6.

### DWF-032 · Time-boxes per step
- **Decision:** Design loop = **D2–D4 ≤ 1 working day** (Explore, Studio, Decide together). Outside the loop: Intake ½ day; Spec trace 1 h; Acceptance ½ day; D9 promotion 1-2 h plus retro 1 h; change request ½ day. Product Owner hands-on hours are logged separately from wall-clock time to calibrate these boxes.
- **Source:** r2 D10 (1 day per loop); workflow §3.

### DWF-033 · Placement and repo integration
- **Decision:** Workflow at `docs/domains/frontend/UX_UI_DESIGN_WORKFLOW.md`; this record at `docs/domains/frontend/design-decisions/UX_UI_WORKFLOW_DECISIONS.md`; DESIGN_LOCK links both. Hi-fi specs at `frontend/design-lab/figma/` (refines DWF-016). Add `ddr: []` to the spec template front matter, with a comment that `ddr:` is informational until a gate check exists and `rows:` is the field the gate checks. Copy the drafts into the repo uncommitted on the pilot branch after the Product Owner's review; commit only with approval.
- **Alternatives:** repo-root `design-lab/figma/`; no template change; all optional SDD pointers.
- **Source:** PLACEMENT v1 questions 7, 9, 10; DWF-035.

### DWF-034 · Real bold font weights
- **Context:** `frontend/public/fonts` has Be Vietnam Pro 400 only; bold is synthesised by the browser.
- **Decision:** Add Be Vietnam Pro 500 and 600 (latin and vietnamese subsets).
- **Alternatives:** keep the mitigation (weight 400 with brighter colour at 12 px and below).
- **Source:** Option D review; PLACEMENT v1 question 8.

### DWF-035 · Name it "UX-UI" workflow; add diagrams and an impact map
- **Date / status:** 2026-12-15 10:21 · Accepted
- **Decision:** "make this as UX-UI workflow instead of UX"; "add workflow diagrams to present how the methodology should be"; "Prepare an impact map what other docs should be updated by contribution of UX/UI workflow." Reference docs: the spec-kit HOW-TO and AGENTS.md. "For now, I assumed to accept all recommended option, let conduct the document based on these, then I review the output before the finalization."
- **Consequences:** File `UX_UI_DESIGN_WORKFLOW.md`; decision record `UX_UI_WORKFLOW_DECISIONS.md`; diagrams A-D; `IMPACT_MAP.md`. DWF-022 to DWF-034 were drafted as provisional and accepted by the Product Owner on 2026-12-15 10:38.
- **Source:** Product Owner, 2026-12-15.

### DWF-036 · D5 records the decision in the DDR; promotion moves to D9
- **Date / status:** 2026-12-15 · Accepted (Product Owner, 2026-12-15) (10:38; from the process review)
- **Context:** v2 had D5 carry decided values into DESIGN_LOCK, DESIGN_SYSTEM and tokens before `speckit.specify`. AGENTS.md SDD rule 3, the Constitution and Governance §3 promote content to `docs/` only after verification, and allow no long-lived doc edit without an approved plan.
- **Decision:** Pre-spec, D5 records the decided values in the DDR only. D9 promotes them to DESIGN_LOCK, DESIGN_SYSTEM and tokens after D8 acceptance and `speckit.verify.run`. An earlier edit needs a plan approved by the Product Owner, and the change log cites the DDR.
- **Alternatives:** keep D5 before the spec under a standing Product Owner plan approval.
- **Source:** process review, MUST 3.

### DWF-037 · Review refinements to rows, trace, preconditions, roles and edit location
- **Date / status:** 2026-12-15 · Accepted (Product Owner, 2026-12-15) (10:38; from the two reviews)
- **Decision:**
  - Design rows in a pitch: Tier `D`, marked "proposed (pre-spec)", never "deferred" or "Moved to M-nnn" unless they move.
  - Governance §2.3 rule: "Pre-spec design proposals. During pre-spec UX-UI exploration, a pitch may list design rows (`Sn-Dk`, Tier `D`) marked **proposed (pre-spec)**. Their Given/When/Then text is a draft for comparison and is **not acceptance**. It becomes acceptance only when the slice `spec.md` copies the decided row into its 'UX acceptance criteria' and lists the row in `rows:`. The pitch row then links to that spec and its DDR."
  - Governance §2.4 addition: "Given/When/Then acceptance lives only here, never in the pitch. Proposed (pre-spec) design rows in a pitch are drafts, not acceptance (see §2.3)."
  - D6: the slice spec lists the row in `rows:` and adds `ddr:`; each pitch row goes into exactly one slice spec.
  - D7: the sort fix (DWF-005) is a hard precondition.
  - Roles: add Traceability Manager and Requirements and Delivery Lead.
  - Edit location after the pilot: worktree rule as in DWF-010 note.
  - Lock, read-back and stamp are target state until the plugin's P1 passes in real Figma desktop.
- **Source:** process review MUST 1, MUST 2, SHOULD 5, 6, 8, 9, 11, 12, 14; external review on conflicts C1 and C2.

### DWF-038 · Short provenance and sample-data tags are English chrome
- **Date / status:** 2026-12-15 · Accepted (Product Owner, 2026-12-15) (review follow-up decision, 11:37)
- **Context:** DWF-029 and the ADR-FRONTEND-005 amendment (10:38) listed provenance labels ("AI gợi ý", "Đã xác nhận") and sample-data tags ("Nội dung mẫu") as Vietnamese data. Option D shows short tags "AI", "Verified" and "Sample". An external review flagged this; the Product Owner chose to treat short tags as English chrome and amend the rule.
- **Decision:** Short fixed provenance tags ("AI", "Verified") and sample-data tags ("Sample") are chrome and English by default. Market data, market labels, insight and evidence content, AI answers, and descriptive sample-data sentences (for example "Dữ liệu mô phỏng" in an accessible chart summary) stay Vietnamese. Refines DWF-029; workflow §5.1, ADR-FRONTEND-005, DESIGN_LOCK §8 and DESIGN_SYSTEM §3.6/§9 change together.
- **Settled:** the Product Owner kept "Verified" as the English tag for investor-confirmed content (2026-12-15, 12:24). Option D uses "Verified".
- **Settled:** the chart labels "Today" and "Candle HH:mm" are English chrome too (Product Owner, 2026-12-15). Workflow §5.1, ADR-FRONTEND-005, DESIGN_LOCK §8 and DESIGN_SYSTEM §9 list them.
- **Alternatives:** keep the tags Vietnamese as data (the 10:38 wording).
- **Source:** Product Owner, 2026-12-15 11:37.

### DWF-039 · Storybook capture as lock evidence when the Figma import is structural only
- **Date / status:** 2026-12-15 · Accepted (Product Owner, 2026-12-15 14:11)
- **Context:** On 2026-12-15 the Product Owner judged the hi-fi plugin's Figma import of S1-D1 a structural snapshot only. The plugin cannot yet render the glow, translucency, 12 px type or the charts. S1-D1 r1 was locked at 13:57 (UTC+7) with Storybook captures as evidence.
- **Decision:** When the Product Owner judges the Figma import structural only, the locked evidence is the Storybook capture of the decided story, taken at each decided viewport. The lock record sets `png_source: "storybook"` and lists `png_story_ids`. It may add `png_1440` with its hash. `readback` is "not applicable". `spec` names the hi-fi spec the snapshot was generated from, and that spec is structural, not binding for look. The binding look is the decided Storybook story plus the values in the DDR. Validate results from the mock Figma object are recorded as "mock only". Real plugin lock, stamp and read-back (DWF-023/024) stay target state for P1. DWF-024 read-back is not applicable for such locks.
- **Amends:** DWF-023 (lock evidence may be a Storybook capture), DWF-025 ("locked spec JSON is binding" applies to structure; the story and DDR values bind the look when the spec is structural only), DWF-027 (allows `<ROW>-locked-r<n>-<width>.png`), workflow §4.1, §4.4, §4.6.
- **Source:** Product Owner, 2026-12-15 13:52; accepted 2026-12-15 14:11.

### DWF-040 · Finalized stage: one final story per decided stage, shared locked evidence
- **Date / status:** 2026-12-23 · Accepted (Product Owner, 2026-12-23)
- **Context:** A3-D1 and B3-D1 were decided on 2026-12-22 (DDR-003, DDR-004) as one finalized stage, `EvidenceDesk/B3-D1`, judged in Storybook with the studio skipped code-first. The Compare stories were removed, the journey states W2c–W2g plus corner states sit on one state switcher, and the B3-D1 locked captures serve both DDRs; the Product Owner decided on 2026-12-23 that A3-D1 needs no separate locked asset. Workflow v1.0 still required screenshots and evidence for every option at D2/D4, which no longer describes the decided practice. Separately, Storybook was started with `npx storybook dev -p 6006` per DWF-011, with no `package.json` script.
- **Decision:** After D4, the Compare and losing-option stories are removed and one final story stays under `<Pattern>/<ROW-ID>` with `Final1920`/`Final1440` exports and a state-switcher arg over the governing journey's states, corner states included. Adjacent rows decided as one stage share that story. The locked evidence is the Storybook capture of the decided story at each decided viewport (DWF-039), shared across the stage's DDRs; option screenshots are kept only where a DDR needs them to show what was rejected, and a row decided inside a shared final story needs no separate locked asset. Storybook starts with `npm run storybook` from `frontend/` (port 6006).
- **Amends:** DWF-011 (run command), DWF-013 (final title after decision), DWF-027 (option screenshots no longer kept for every option); workflow D2, D4, §5.5, §5.6, §6. Workflow version 1.1.
- **Source:** Product Owner, 2026-12-22 (finalization) and 2026-12-23 (no A3-D1 asset; v1.1 approval).

### Finalization · 2026-12-15 10:38
- **Decision:** The Product Owner finalized v1.0: "English chrome with Vietnamese data supersedes ADR-FRONTEND-005; approve the amendment and the DESIGN_LOCK and DESIGN_SYSTEM wording." · "Land the sort fix on the pilot branch uncommitted." · "Accept DWF-036 and DWF-037." · "Approve both: D-f pilot-only then worktrees, and the governance §2.3/§2.4 wording."
- **Consequences:** DWF-022 to DWF-034, DWF-036 and DWF-037 are Accepted (Product Owner, 2026-12-15). DWF-029 includes the ADR supersede. DWF-010's after-pilot note and the DWF-037 Governance wording are approved.
- **Source:** Product Owner, 2026-12-15 10:38.
