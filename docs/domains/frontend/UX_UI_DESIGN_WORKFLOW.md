# UX-UI Design Workflow

## Document control

| Field | Value |
|---|---|
| Status | **v1.1, approved by the Product Owner on 2026-12-23** (finalized-stage practice and evidence, DWF-040; `npm run storybook`). v1.0 (final) was approved on 2026-12-15 10:38 and landed with the M-001 pilot; language split refined by DWF-038 (2026-12-15), lock evidence by DWF-039 (2026-12-15). |
| Version / date | 1.1 · 2026-12-23 (Asia/Saigon) |
| Maintainer | UX Designer role |
| Decided by | Product Owner (v1.0: adoption 2026-12-15 09:47; recommendations accepted for drafting 10:21; finalized 10:38, including DWF-036, DWF-037, the ADR-FRONTEND-005 amendment, D-f pilot-only then worktrees, and the Governance §2.3/§2.4 wording. v1.1: DWF-040, 2026-12-23) |
| Decision record | [design-decisions/UX_UI_WORKFLOW_DECISIONS.md](./design-decisions/UX_UI_WORKFLOW_DECISIONS.md) (DWF-nnn) |
| Review resolution | Review findings are folded into DWF-036 and DWF-037 in the [decision record](./design-decisions/UX_UI_WORKFLOW_DECISIONS.md) |
| Reference docs | [SDD & Spec Kit Operating Guide](../../system/SDD_AND_SPECKIT_OPERATING_GUIDE.md#3-governed-sdd-lifecycle--dual-mode-pitch-delivery) (§2 Change Lanes, §3 Governed SDD Lifecycle, §4 Quality Gates); [AGENTS.md](../../../AGENTS.md) (safety rules, SDD rules); [REQUIREMENTS_METHOD_AND_GOVERNANCE.md](../../system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md) §2.3 pitch template, §2.4 slice header, §3 change approval |
| Governs | How UX-UI design choices are explored, decided, locked, traced and accepted inside the project's SDD (Spec Kit) lifecycle |
| Does not govern | Architecture decisions (ADRs in [DECISIONS/](./DECISIONS/)); product requirements ([PRODUCT_SPECIFICATION.md](../../system/PRODUCT_SPECIFICATION.md), the design source of truth) |

Role names only: **Product Owner**, **UX Designer role**, **Coding Orchestrator role**, **Traceability Manager role**, **Requirements and Delivery Lead role**.

### What changed in v1.1

| Change | Source |
|---|---|
| Finalized stage: after D4 the Compare and losing-option stories are removed and one final story stays (`<Pattern>/<ROW-ID>`, `Final1920`/`Final1440`, journey-state switcher with corner states). Adjacent rows decided as one stage share that story, as `EvidenceDesk/B3-D1` carries A3-D1 and B3-D1. D2/D4 exit criteria and §6 conventions updated. | DWF-040; DDR-003/DDR-004 practice, 2026-12-22 |
| Evidence: the locked evidence is the Storybook capture of the decided story at each decided viewport, shared across the DDRs of a finalized stage; option screenshots only where a DDR needs them; a row decided inside a shared final story needs no separate locked asset. | DWF-039, DWF-040; Product Owner, 2026-12-23 |
| Run command is `npm run storybook` from `frontend/` (port 6006), superseding the `npx` form. | DWF-040, superseding DWF-011 |

### What changed in v3

| Change | Review finding |
|---|---|
| D5 no longer edits long-lived docs before verification. Pre-spec, the decision lives in the DDR only; DESIGN_LOCK, DESIGN_SYSTEM and tokens are updated in D9, after verify. | Review MUST 3 |
| D6 requires the slice spec to list the row in `rows:`; `ddr:` is additive and unchecked. | Review MUST 2, SHOULD 15 |
| The rglob sort fix (DWF-005) is a hard precondition of D7. | Review MUST 1 |
| "proposed (pre-spec)", Tier `D`, never "deferred". | Review SHOULD 5, 6, 12 |
| Lock, read-back and stamp are target state; the manual fallback with the PNG is used until the plugin's P1 passes in real Figma desktop. | Review SHOULD 8 |
| The locked spec JSON is binding; the locked PNG is for human side-by-side review only. Automated checks compare story with story. | Review MUST 1 |
| Read-back carries its base stamp and is refused on drift; hand-added nodes get a stable `fj.id`; copies of locked frames are flagged. | Review MUST 3, SHOULD 5 |
| Lock record adds a token snapshot hash and the PNG's SHA-256; canonical form is RFC 8785 JCS; Figma `node.locked` is set; only the Product Owner locks or unlocks. | Review MUST 4, COULD 11, 12; process review SHOULD 13 |
| The 1-day design loop is defined as D2–D4. | Review SHOULD 7 |
| After-pilot edit location rule stated in §6. | Review SHOULD 9, 11 |
| Diagram A uses HOW-TO §3.2 numbering (steps 15–17). | Review COULD 17 |
| Language rule defines chrome vs data strings; the ADR-FRONTEND-005 amendment was confirmed by the Product Owner on 2026-12-15 10:38. | Review MUST 4 |

## 1. Principles

| # | Principle | Source |
|---|---|---|
| P1 | The agent does most of the building: Storybook variants, plugin specs, screenshots. | DWF-001 |
| P2 | Code and specs never depend on Figma. $0 on Figma: no seat, no MCP in the normal path. **Hard constraint.** | DWF-001, DWF-003 |
| P3 | Figma is the Product Owner's creative studio: generate, edit, feel, lock. Every choice is logged in one DDR. | DWF-001, DWF-020 |
| P4 | Fast try, evaluate, decide loops. One **design loop** (D2 Explore to D4 Decide) takes at most 1 working day. D1 and D5–D9 sit outside the loop. | DWF-032 |
| P5 | Requirements come from the Product and the pitch rows. A DDR records the design choice for a row; it is never a requirement source. | DWF-006 |
| P6 | Figma writes go only through the local dev plugin "Journeys Spec → Frames". MCP is for rare read checks only. | DWF-014 |
| P7 | The UX-UI workflow feeds SDD; it does not replace any Spec Kit step or gate. | DWF-021 |
| P8 | Long-lived docs (`docs/`) change only after verification, or earlier only under a plan approved by the Product Owner. | AGENTS.md SDD rule 3; Constitution Principle I; Governance §3 |

**Figma Starter limits that shape this workflow:** the free plan gives 3 Design files in its one folder plus unlimited drafts, keeps 30 days of version history, and has no Dev Mode, Code Connect or team libraries. Plugin development needs Figma desktop. MCP reads are capped at 20 per month, and so are REST Tier 1 reads. These limits are why the lock lives in the repo and why MCP is not part of the normal path (DWF-003, DWF-014).

## 2. Where the UX-UI workflow sits in SDD

The UX-UI loop runs as **pre-spec exploration** between pitch shaping ([Governance §2.3](../../system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md#23-pitch-template-l15)) and `speckit.specify` (SDD step 3). Its output, a decided DDR plus a locked design, feeds the slice `spec.md`, whose "UX acceptance criteria (owned by the UX Designer)" section ([Governance §2.4](../../system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md#24-slice-header-template-top-of-each-spec-kit-specmd)) holds the Given/When/Then criteria. Long-lived design docs are updated only after the slice is verified (D9). After a slice is specified, a design change re-enters the loop at D2 or D4 and flows back into the slice artifacts.

### 2.1 Diagram A: SDD lifecycle with the UX-UI loop

Purpose: shows where the UX-UI loop sits relative to the pitch, the Spec Kit steps and the SDD gates, and that long-lived design docs are promoted in D9 after verification. Step numbering follows HOW-TO §3.2; step 15 (`speckit.converge`) is upgrade-gated and left out.

```mermaid
flowchart TB
  subgraph P0["SDD phase: Requirements and Architecture (steps 0-1)"]
    M["Product: Milestone M-nnn<br/>SRS lines SR-x.y.z"] --> PT["Pitch shaped / bet<br/>specs/pitches/M-nnn-*.md"]
    PT --> UX["UX-UI loop D1-D6<br/>pre-spec exploration<br/>proposed rows Sn-Dk, options, lock, DDR<br/>D5 decision recorded in DDR only"]
  end
  subgraph P1["SDD phase: Spec Authoring and Planning (steps 2-5)"]
    SP["3 speckit.specify<br/>slice spec.md lists row in rows,<br/>adds ddr, UX acceptance criteria"] --> CL["4 speckit.clarify"] --> PL["5 speckit.plan"]
    PL --> G1{{"review-spec / review-plan gates<br/>sync-after-plan: doc-sync gate"}}
  end
  subgraph P2["SDD phase: Readiness and Review (steps 6-11)"]
    TK["6-10 doctor, checklist, tasks,<br/>validate, analyze"] --> G2{{"11 review gate<br/>speckit.fleet.review"}}
  end
  subgraph P3["SDD phase: Delivery and Verification (steps 12-14)"]
    PRE["precondition: rglob sort fix<br/>DWF-005 in branch history"] --> IM["12 speckit.implement<br/>D7 promote winner into src"]
    IM --> SY2[["sync-after-implement"]]
    SY2 --> VT["13 speckit.verify-tasks.run"] --> VR["14 speckit.verify.run<br/>D8 acceptance review"]
  end
  subgraph P4["SDD phase: Synchronization and Maintenance (steps 15-17)"]
    SY3[["sync-after-verify"]] --> TR["16-17 traceability refresh,<br/>long-lived doc sync<br/>D9 promote DDR to DESIGN_LOCK,<br/>DESIGN_SYSTEM, tokens; retro"]
  end
  UX -->|"DDR decided, design locked"| SP
  G1 --> TK
  G2 --> PRE
  VR --> SY3
  TR -->|"next pitch or change request"| PT
  VR -.->|"design change request"| UX
```

| UX-UI step | SDD phase (HOW-TO §3.2, §3.4.1) | SDD gate touched | Output that SDD consumes |
|---|---|---|---|
| D1 Intake | Requirements and Architecture (0-1), pitch shaping | Pitch shaped / bet | Design rows `Sn-Dk`, Tier `D`, **proposed (pre-spec)** |
| D2 Explore | Requirements and Architecture (0-1), pre-spec | none (warnings only) | Variant stories, review notes, screenshots |
| D3 Studio | Requirements and Architecture (0-1), pre-spec | none | Locked design evidence (today the PNG; target state: locked spec, lock record, PNG) |
| D4 Decide | Requirements and Architecture (0-1), pre-spec | none | DDR `status: decided` |
| D5 Record decision | Requirements and Architecture (0-1), pre-spec | none | DDR holds the decided values; **no** long-lived doc edit |
| D6 Spec trace | Spec Authoring and Planning (3-5): `speckit.specify`, `speckit.clarify`, `speckit.plan` | review-spec, review-plan, sync-after-plan (doc-sync gate) | Slice `spec.md` lists the row in `rows:` and adds `ddr: [DDR-nnn]`; the row's D1 warning clears |
| D7 Implement | Delivery (12) `speckit.implement` | sync-after-implement | Promoted story in `src`, row-ID tests (after the sort fix) |
| D8 Acceptance review | Delivery and Verification (13-14) | `speckit.verify-tasks.run`, `speckit.verify.run` | Accept/reject note in the DDR and `review.md` |
| D9 Promote, retro and sync | Synchronization and Maintenance (15-17) | sync-after-verify | DESIGN_LOCK, DESIGN_SYSTEM and tokens updated from decided DDRs; traceability refreshed; workflow changes as DWF entries |

## 3. Steps

Time-boxes are targets for one row or one coherent group of rows (DWF-032). "Hands-on" means Product Owner time. The design loop is D2–D4 (P4).

### 3.1 Diagram B: the UX-UI loop D1-D9

Purpose: the internal flow of the UX-UI loop, with decision points (diamonds), the loops back for tweaks and change requests, and D9 promoting decided designs into the long-lived docs after verification.

```mermaid
flowchart TB
  IN(["Pitch shaped or bet"]) --> D1["D1 Intake<br/>gap check, rows Sn-Dk Tier D<br/>proposed pre-spec, DDR opened"]
  D1 --> D2["D2 Explore<br/>Storybook options A/B/C, review rounds"]
  D2 --> Q1{"Options review-clean<br/>and compared?"}
  Q1 -->|"no: tweak"| D2
  Q1 -->|"yes"| Q2{"Studio needed?<br/>layout or visual choice"}
  Q2 -->|"no: code first"| D4
  Q2 -->|"yes"| D3["D3 Studio<br/>plugin Generate, Product Owner edits and feels"]
  D3 --> Q3{"Product Owner<br/>satisfied?"}
  Q3 -->|"no: change in Storybook or Figma"| D2
  Q3 -->|"yes"| LK["Lock by Product Owner<br/>target state: read-back, stamp, marker<br/>until then: manual PNG fallback"]
  LK --> D4{"D4 Decide<br/>Product Owner picks"}
  D4 -->|"no winner"| D2
  D4 -->|"winner picked"| D5["D5 Record decision in DDR<br/>long-lived docs unchanged"]
  D5 --> D6["D6 Spec trace<br/>slice spec.md lists row in rows,<br/>adds ddr"]
  D6 --> SF{"Sort fix DWF-005<br/>in branch history?"}
  SF -->|"no: wait for Product Owner go"| SF
  SF -->|"yes"| D7["D7 Implement<br/>promote winner, row-ID tests"]
  D7 --> D8{"D8 Acceptance review<br/>binding: locked spec<br/>PNG side-by-side by eye"}
  D8 -->|"accepted difference: DDR Revisions"| D8
  D8 -->|"reject: tweak"| CR1["Change request: tweak"]
  D8 -->|"reject: reversal"| CR2["Change request: new DDR supersedes"]
  CR1 --> D2
  CR2 --> D4
  D8 -->|"accept"| V["Slice verified"]
  V --> D9["D9 Promote to DESIGN_LOCK,<br/>DESIGN_SYSTEM, tokens; retro; sync"]
  D9 --> OUT(["Long-lived docs current"])
```

### D1 Intake

| | |
|---|---|
| Entry | The pitch is shaped or bet; the Milestone in the Product names the SRS IDs |
| Does | Read the Product, SRS, Journeys, IA map, DESIGN_LOCK and DESIGN_SYSTEM, and check them against the pitch. Write design rows `Sn-Dk` into the pitch, each with Tier cell `D`, marked **proposed (pre-spec)**. A pre-spec design row is never marked "Moved to M-nnn" unless it really moves to a later Milestone, because that mark stops the gate checking it. The row's Given/When/Then is a draft for comparison, not acceptance. Open one DDR per row (`status: open`) with its `sources:` block. Run `python scripts/sync_spec_status.py --gate` and record the result (unlinked D rows give expected warnings). |
| Exit | Rows are readable and agreed by the Product Owner; doc gaps are listed in the gap backlog (§5, 5.3) as fix now / note / later; gate result logged |
| Artifacts | Pitch rows; `DDR-nnn` (open); gap backlog rows |
| Owner | UX Designer role writes; Requirements and Delivery Lead role keeps the pitch; Product Owner agrees the rows |
| Time-box | Half a day; Product Owner 15 min hands-on |

### D2 Explore (Storybook options)

| | |
|---|---|
| Entry | D1 exit |
| Does | The Coding Orchestrator role builds 2-3 options as design-lab stories plus `<Pattern>/<ROW-ID>/Compare1920` (and `Compare768` when the narrow layout matters), fed by props from fixtures in `src/mocks/market`. The UX Designer role reviews them against the checklist (§5, 5.5) and returns a numbered fix list. Rounds are `r1, r2, …`. Mixed options are allowed (for example D = A's structure + C's focus). Charts and other interactive behaviour start here, not in Figma (code first). Journey-state evaluation stories may stand in for options when the governing journey fixes the states: one story, one state-switcher arg, corner states included (DWF-040). |
| Exit | Options are review-clean and the Product Owner has compared them. Option screenshots go into `design-decisions/assets/` only where the DDR will need them to show what was rejected (DWF-040). |
| Artifacts | `frontend/design-lab/<ROW-ID>/`; review notes; screenshots `<ROW>-<option>-r<n>-<width>.png` where kept |
| Owner | Coding Orchestrator role builds; UX Designer role reviews; Product Owner evaluates |
| Time-box | Part of the 1-day design loop (D2–D4); Product Owner about 1 h hands-on |

### D3 Studio (Figma through the plugin): generate → edit and feel → lock

| | |
|---|---|
| Entry | Leading option(s) from D2, or a free sketch when the Product Owner wants to start in Figma |
| Does | The UX Designer role writes or extends the hi-fi spec `frontend/design-lab/figma/<row>-<option>.hifi.json` (DWF-016, DWF-033). The Product Owner runs the plugin in Figma desktop: Generate, then Validate. The Product Owner edits and feels the frame by hand. When satisfied, the Product Owner locks the design (§4). Free sketches may live on the Explore page outside managed frames. |
| Current state | The hi-fi renderer is at the P0 spike, which had not run in real Figma desktop when this draft was written. Lock, read-back and stamp are **target state**. Until the plugin's P1 passes in real Figma desktop, the lock is the **manual fallback** (§4.5): duplicate the edited frame, export the PNG by hand, describe edits in words. The PNG plus the DDR is the locked evidence. |
| Skip when | The choice is behaviour- or data-heavy and was judged in Storybook (for example the S3 chart). The DDR records "studio skipped: code first". |
| Exit | Locked evidence exists: today a PNG named `<ROW>-locked-r<n>.png` and the spec that produced the frame; target state: lock record with hashes and Validate `ok` (or accepted exceptions listed) |
| Artifacts | Hi-fi spec JSON; PNG; target state: lock record (§4.4) |
| Owner | UX Designer role writes specs; Product Owner runs the plugin, edits and locks |
| Time-box | Part of the 1-day design loop; Product Owner 1-2 h hands-on |

### D4 Decide (DDR)

| | |
|---|---|
| Entry | Options evaluated; locked evidence present (if the studio was used) |
| Does | The Product Owner picks. The UX Designer role writes the DDR: options with evidence, decision, rationale, rejected options, consequences, and the lock stamp (`lock:` in front matter, §4.4) when a lock record exists. The index row in `design-decisions/README.md` is updated. Lite or full form per §5, 5.2. The Compare and losing-option stories are then removed and the finalized stage stays as one final story (DWF-040). |
| Exit | DDR `status: decided`, `decided_by: Product Owner`; locked evidence is the Storybook capture of the decided story at each decided viewport (DWF-039), shared across the DDRs when adjacent rows form one finalized stage; a row decided inside a shared final story needs no separate locked asset (DWF-040) |
| Artifacts | `design-decisions/DDR-nnn-<slug>.md`; assets |
| Owner | UX Designer role drafts; Product Owner decides |
| Time-box | End of the 1-day design loop; Product Owner 10 min hands-on |

### D5 Record the decision (pre-spec)

| | |
|---|---|
| Entry | DDR decided |
| Does | Keep the decided values (layout, tokens, copy rules, states) in the DDR's Decision and Consequences sections. **Do not** edit DESIGN_LOCK, DESIGN_SYSTEM or `tokens/source/*.json` at this point: long-lived docs are promoted after verification (P8). If an earlier edit is truly needed, the Product Owner approves it as its own plan, and the change log cites the DDR. Token gaps stay in the gap backlog. |
| Exit | DDR lists every decided value that D9 will promote |
| Artifacts | DDR |
| Owner | UX Designer role |
| Time-box | Included in D4 |

### D6 Spec trace

| | |
|---|---|
| Entry | DDR decided; the slice spec is about to be created (`speckit.specify`) or updated |
| Does | The slice `spec.md` front matter **lists the row in `rows:`** and adds `ddr: [DDR-nnn]`. `ddr:` is additive and informational: the doc-sync gate does not read it, and it checks `rows:`. The decided row is copied into the "UX acceptance criteria" section as Given/When/Then; that copy is the acceptance. Each pitch row goes into exactly one slice spec. Run the doc-sync gate. |
| Exit | The spec claims the row in `rows:` and cites the DDR; the D1 warning for that row disappears; the gate passes or fails only for expected reasons; a reviewer can walk DDR → row → SRS → frame and back from files alone |
| Artifacts | `specs/nnn-<slug>/spec.md`; generated `pitch-trace` block in `specs/spec-traceability.yaml` |
| Owner | Coding Orchestrator role writes the spec; Traceability Manager role registers the spec under `features:` and checks the gate result; UX Designer role checks the DDR link |
| Time-box | 1 h |

### D7 Implement (promote)

| | |
|---|---|
| Precondition | **The rglob sort fix (DWF-005) is in this branch's history before any test named with a row ID is added.** The Product Owner gave the go on 2026-12-15; the fix is present, uncommitted, on the pilot branch (rollout step 1 done). |
| Entry | Slice `tasks.md` ready; design locked; precondition met |
| Does | The Coding Orchestrator role promotes the winner into `src` as the real story, deletes the losing variant stories (after screenshots), adds tests named with the row ID, and follows the locked spec and DDR. Engineers treat the lock as in §4.6. |
| Exit | `npm test`, lint, typecheck and build clean; axe clean |
| Artifacts | `src` story and components; row-ID tests |
| Owner | Coding Orchestrator role |
| Time-box | Per `tasks.md` |

### D8 Acceptance review

| | |
|---|---|
| Entry | Promoted story exists |
| Does | The UX Designer role reviews against the checklist (§5, 5.5) and against the **binding locked spec JSON** (layout, hierarchy, tokens, states, copy). The locked PNG is a **Figma export used only for side-by-side human review**, because Figma and the browser render text differently and a pixel diff between them is not meaningful. Automated screenshot checks compare a promoted story with its own earlier baseline (§5, 5.7). The Product Owner accepts or rejects. Differences must be listed as accepted in the DDR. |
| Exit | Accept note in DDR Revisions and in the slice `review.md` |
| Artifacts | `<ROW>-promoted-1920.png`, `<ROW>-promoted-768.png`; accept/reject note |
| Owner | UX Designer role reviews; Product Owner accepts |
| Time-box | Half a day |

### D9 Promote, retro and sync

| | |
|---|---|
| Entry | Slice verified (after D8 acceptance and `speckit.verify.run`), or all design rows of a Milestone decided and verified |
| Does | Promote the decided values from the DDRs into the long-lived presentation contract: DESIGN_LOCK sections, DESIGN_SYSTEM values, `tokens/source/*.json` (P8). Resolve or schedule token gaps. Each edit cites the DDR; version and change logs are bumped. A token change after a lock changes the lock's token snapshot hash, so re-check affected locks (§4.6). Refresh traceability. Record loop time, re-runs, Product Owner hands-on hours separately from wall-clock time, read-back hand-offs that failed, and what hurt. Review DDR lite/full overhead. Propose workflow changes as new DWF entries. |
| Exit | Lock docs and tokens match the decided DDRs; retro note; sync gate current |
| Owner | UX Designer role writes; Traceability Manager role checks traceability; Product Owner approves doc edits and decides workflow changes |
| Time-box | 1-2 h for promotion plus 1 h retro, per Milestone |

### Change requests

| Kind | Path | Time-box |
|---|---|---|
| Tweak that keeps the decision | Dated note under DDR **Revisions**; Unlock (§4.7) only if the Figma frame must change; re-lock as `r<n+1>` | Half a day |
| Reversal | New DDR with `supersedes: DDR-nnn`; old DDR set to `superseded`; new lock `r1` for the new decision | Half a day |

### 3.2 Diagram C: roles from explore to trace

Purpose: who does what, and which artifacts move, from Storybook exploration through the Figma studio and lock to the slice spec. Lock and read-back steps are target state; the Traceability Manager role joins at D6.

```mermaid
sequenceDiagram
  autonumber
  participant PO as Product Owner
  participant UX as UX Designer role
  participant CO as Coding Orchestrator role
  participant TM as Traceability Manager role
  participant PL as Figma plugin
  participant REPO as Repo artifacts

  UX->>REPO: D1 rows Sn-Dk Tier D proposed pre-spec, DDR opened
  CO->>REPO: D2 option stories in frontend/design-lab
  UX->>CO: review checklist, numbered fixes
  CO->>REPO: option screenshots where the DDR needs them
  PO->>REPO: compare options in Storybook
  UX->>REPO: D3 hi-fi spec frontend/design-lab/figma/*.hifi.json
  PO->>PL: import spec, Generate, Validate
  PL-->>PO: frames bound to DPSA variables
  PO->>PL: edit and feel the frame by hand
  PO->>PL: Read back (target state)
  PL-->>PO: read-back JSON with base stamp, clipboard or text area
  PO->>UX: paste read-back
  UX->>REPO: refuse if base stamp drifted, else apply overrides
  PO->>PL: Lock (Product Owner only)
  PL-->>PO: marker, badge, node.locked, PNG
  PO->>REPO: locked spec, lock record locked_by Product Owner, PNG
  PO->>UX: D4 decision and rationale
  UX->>REPO: D4-D5 DDR decided, decided values recorded
  CO->>REPO: D6 slice spec.md rows lists row, ddr added
  REPO-->>TM: doc-sync gate result
  TM->>REPO: register slice spec under features
```

## 4. Design lock with the plugin (target state)

Everything in §4 except the fallback is **target state**. It needs the hi-fi renderer and the lock, stamp and read-back features to pass in real Figma desktop. Until then, the manual fallback in §4.5 applies.

### 4.1 What a lock is

A lock freezes one decided design as repo files that code can read without Figma. **Only the Product Owner locks or unlocks.** An agent may prepare a new lock revision `r<n+1>` as a proposal; it becomes locked only when the Product Owner runs Lock and the lock record names the Product Owner as `locked_by`.

| Part | Where | Purpose |
|---|---|---|
| Locked spec | `frontend/design-lab/figma/locked/<ROW-ID>.r<n>.hifi.json` | The exact design the Product Owner approved, including read-back edits. **Binding.** |
| Spec hash | SHA-256 of the locked spec in RFC 8785 JSON Canonicalization Scheme (JCS) form, first 12 hex chars | Ties frame, PNG and DDR to one spec version; the repo script and the plugin must produce the same bytes |
| Token snapshot hash | SHA-256 (JCS) of the DPSA token values the frame's bound variables resolve to, taken at lock time | Catches a later token change that alters the locked look without changing the spec |
| PNG | `docs/domains/frontend/design-decisions/assets/<ROW-ID>-locked-r<n>.png` | Figma export for side-by-side human review only; its own SHA-256 is stored in the lock record |
| Lock record | `frontend/design-lab/figma/locked/<ROW-ID>.r<n>.lock.json` | Machine-readable stamp (§4.4) |
| Frame marker | On the Figma frame (§4.3) | Shows in Figma which frame is locked, and to which hash |

**Amended by DWF-039 (Product Owner, 2026-12-15 14:11).** When the Product Owner judges the Figma import structural only, the locked evidence is the Storybook capture of the decided story, taken at each decided viewport (`<ROW>-locked-r<n>.png`, plus `<ROW>-locked-r<n>-<width>.png` for a second viewport). That Storybook-capture lock is current practice; the plugin lock and read-back stay target state.

### 4.2 Version and hash stamp

- The spec carries `meta.row` and `meta.revision` (integer, +1 per locked revision).
- The canonical form is RFC 8785 JCS: object keys sorted by UTF-16 code units, JCS number and string serialisation, UTF-8. The repo script `frontend/design-lab/figma/tools/lock_hash.*` and the plugin implement the same rules, checked by a shared test vector.
- The plugin shows its existing short hash (djb2) only as a quick visual check; the DDR and lock record use the JCS SHA-256.
- Generate writes `fj.specHash` and `fj.specRev` to plugin data on every managed screen, so any frame can be traced to the spec that made it. `fj.specHash` is the JCS SHA-256 prefix.
- The plugin's manifest `id` stays fixed. Plugin data belongs to the plugin id, so a changed id would lose `fj.id`, `fj.lock` and the stamps.

### 4.3 Lock marker on the frame

| Marker | Value |
|---|---|
| Plugin data `fj.lock` | `{ "row": "S1-D1", "rev": 2, "sha": "3f9a…", "ddr": "DDR-001", "at": "2026-12-15T10:20+07:00", "by": "Product Owner" }` |
| Figma `node.locked` | Set to `true` on Lock, `false` on Unlock. It blocks accidental canvas edits; the plugin's skip logic is what enforces the lock. |
| Frame name suffix | ` · LOCKED r2 3f9a`. Lookup is by `fj.id`, so renaming is safe. |
| Visible badge | A small label at the top-right of the frame, excluded from the PNG export: `LOCKED · S1-D1 · r2 · 3f9a` |
| Section | Locked frames sit in a section `LOCKED · <ROW-ID>` on the Decided page |
| Generate behaviour | Generate **skips** a frame that carries `fj.lock` and reports "locked, skipped". Only **Unlock**, run by the Product Owner in the plugin, removes the marker. |
| Duplicates | Clones copy plugin data, so a duplicated locked frame carries `fj.lock` and `fj.id`. Validate reports copies of locked frames ("copy of locked frame") and duplicate `fj.id` values; Generate ignores copies. |

### 4.4 Lock record

```json
{
  "row": "S1-D1",
  "ddr": "DDR-001",
  "rev": 2,
  "spec": "frontend/design-lab/figma/locked/S1-D1.r2.hifi.json",
  "canonical": "RFC 8785 JCS",
  "sha256": "3f9a…",
  "tokens_sha256": "b71c…",
  "png": "docs/domains/frontend/design-decisions/assets/S1-D1-locked-r2.png",
  "png_sha256": "9e02…",
  "png_source": "Figma export, human reference only",
  "locked_at": "2026-12-15T10:20+07:00",
  "locked_by": "Product Owner",
  "readback": "frontend/design-lab/figma/locked/S1-D1.r2.readback.json",
  "validate": { "ok": true, "accepted_exceptions": [], "locked_copies": 0 },
  "supersedes": "S1-D1.r1"
}
```

The DDR gets a matching front-matter line:
`lock: { row: S1-D1, rev: 2, sha256: "3f9a…", tokens_sha256: "b71c…", spec: "frontend/design-lab/figma/locked/S1-D1.r2.hifi.json" }`

**Amended by DWF-039 (Product Owner, 2026-12-15 14:11).** For a Storybook-capture lock, the record sets `png_source: "storybook"` and lists `png_story_ids`; it may add `png_1440` with its hash. `readback` is "not applicable". `spec` names the hi-fi spec the structural snapshot was generated from, and that spec is not binding for look. Validate results from the mock Figma object are recorded as "mock only".

### 4.5 Read-back of Product Owner edits

Today, hand edits inside managed frames are lost on the next Generate. Read-back turns them into spec changes before the lock (DWF-024).

| Step | Who | What |
|---|---|---|
| 1 | Product Owner | Edits the generated frame in Figma |
| 2 | Product Owner | Clicks **Read back**. The plugin walks nodes by `fj.id` and compares them with the spec: text, visibility, order, size (w/h, min/max), auto-layout (direction, gap, padding, align), fill and stroke token (bound variable name), radius, text style, added and deleted nodes. |
| 3 | Plugin | Stores `fj.override` plugin data on edited nodes and shows the diff list. The read-back JSON carries `base: { specHash, specRev }`, copied from the frame's `fj.specHash` / `fj.specRev`. |
| 4a (P1) | Product Owner → agent | Clicks **Copy read-back** (JSON on the clipboard) and pastes it to the agent. If the clipboard is blocked in the plugin iframe, the JSON is shown in a selectable text area to copy by hand. |
| 4b | Agent | Computes the JCS hash of the repo spec. If it differs from `base.specHash`, or the revision differs, the agent **refuses** to apply the read-back and reports the drift; the Product Owner regenerates first. Otherwise it applies the overrides, bumps `meta.revision` and regenerates. |
| 4c (P2, or earlier) | Product Owner | Clicks **Download spec**: the plugin builds the updated spec and downloads it as a file. Brought forward into P1 if clipboard copying fails often (logged at D9). |
| 5 | Product Owner | Clicks **Lock**: marker, badge and `node.locked` are applied, the PNG is exported, and the lock fields are shown for the lock record and the DDR |

Nodes added by hand have no `fj.id`. On the first read-back the plugin writes a stable id `po.<n>` into the node's `fj.id` plugin data and lists the node as "added", so later read-backs recognise it.

**Plugin feature scope and effort** (estimates for the Coding Orchestrator role, on top of hi-fi P1):

| Feature | Phase | Effort |
|---|---|---|
| Stamp `fj.specHash` / `fj.specRev` (JCS SHA-256) on Generate; Validate prints them | P1 | 2-3 h |
| Lock / Unlock commands, skip locked frames, name suffix, badge, section, `node.locked`, Validate flags copies of locked frames | P1 | 4-5 h |
| Read-back diff with base stamp, stable ids for added nodes, Copy read-back with text-area fallback | P1 | 7-9 h |
| Apply read-back with drift refusal (agent side), JCS `lock_hash` script and test vector, token snapshot hash, PNG hash, lock record template | P1 | 3-4 h |
| Mock-figma tests for stamp, lock, skip, duplicates and read-back | P1 | 2-3 h |
| **P1 total** | | **about 18-24 h** |
| PNG download button (already chosen for hi-fi P2, DWF-018) | P2 | 2-3 h |
| Download updated spec from the plugin (moved into P1 if the clipboard proves unreliable) | P2 | 3-4 h |
| **P2 total** | | **about 5-7 h** |

**Manual fallback until the feature exists:** the Product Owner duplicates the edited frame (copies are not rebuilt by Generate), renames the copy `<frame> · manual lock r<n>`, exports a PNG by hand and describes the edits in words. The agent then updates the Storybook variant and the spec by eye. The copy is evidence, not a lock marker: it carries copied plugin data, so it is never treated as locked.

### 4.6 What "locked" means for engineers

| Rule | Detail |
|---|---|
| Input | Engineers read the DDR, the locked spec JSON, the PNG and the promoted story. Never Figma. |
| Binding | The **locked spec JSON** is binding: layout, hierarchy, token use, states and copy for that row. The locked PNG is a human reference only. |
| Allowed drift | Implementation details not visible in the design (code structure, libraries behind adapters), and differences listed as accepted in the DDR. |
| Visible change | Any visible change needs a DDR Revisions note (tweak) or a superseding DDR (reversal), plus a new lock revision made by the Product Owner. |
| Check | Acceptance review checks the promoted story against the locked spec, and the Product Owner compares it by eye with `<ROW>-locked-r<n>.png`. Automated diffs compare story with story only. The lock record's spec hash must equal the DDR `lock:` hash. |
| Stale lock | If the JCS SHA-256 of the locked spec file no longer matches the lock record, or the PNG's SHA-256 differs, the lock is stale: stop and ask the UX Designer role. If the token snapshot hash differs from the current tokens, the lock is **token-drifted**: the UX Designer role checks whether the look changed and records the result in the DDR. |

**Amended by DWF-039 (Product Owner, 2026-12-15 14:11).** For a Storybook-capture lock, the binding look is the decided Storybook story plus the values recorded in the DDR; the hi-fi spec is binding for structure only. Engineers compare the promoted story with the locked Storybook captures. The plugin lock and read-back stay target state.

### 4.7 Diagram D: design lock lifecycle

Purpose: the states of one design from draft spec to locked revision, and how revisions and superseding decisions move it. Target state; transitions into Locked are run by the Product Owner only.

```mermaid
stateDiagram-v2
  [*] --> Draft: hi-fi spec written
  Draft --> Generated: plugin Generate and Validate
  Generated --> Edited: Product Owner edits in Figma
  Edited --> Generated: read-back accepted if base stamp matches, regenerate
  Edited --> Edited: read-back refused on drift, regenerate first
  Generated --> Locked: Product Owner Locks without edits
  Edited --> Locked: read-back, then Product Owner Locks
  Generated --> Generated: regenerate draft
  Locked --> Locked: Generate skips locked frame
  Locked --> Revised: Product Owner Unlocks for a tweak, DDR Revisions note
  Revised --> Generated: spec revision n+1 generated
  Locked --> Superseded: new DDR supersedes, new lock r1
  Superseded --> [*]
  Locked --> [*]: slice accepted
```

| State | Meaning | Repo evidence |
|---|---|---|
| Draft | Spec written, not yet rendered | `frontend/design-lab/figma/<row>-<option>.hifi.json` |
| Generated | Frame built from the spec; `fj.specHash` and `fj.specRev` stamped | Validate output |
| Edited | Product Owner changed the frame by hand; overrides not yet in the spec | Read-back JSON with `base` |
| Locked | Marker, badge, `node.locked`, lock record and PNG exist; Generate skips the frame | `locked/<ROW-ID>.r<n>.*`, DDR `lock:` |
| Revised | Unlocked by the Product Owner for a tweak; next revision in progress | DDR Revisions note |
| Superseded | Replaced by a new decision | New DDR with `supersedes:`; old lock record kept |

## 5. Other refinements (accepted)

| # | Refinement | Rule | Rationale | Cost | DWF |
|---|---|---|---|---|---|
| 5.1 | Storybook-first explore; studio for feel and lock | Options are built and compared in Storybook. Figma is used on the leading option(s) to edit, feel and lock. Figma first is allowed when the Product Owner wants to start by sketching. | Pilot: fast loops came from Storybook options plus a reviewer pass; the MCP limit stopped the Figma-first run | $0 | DWF-022 |
| 5.2 | DDR lite vs full | **Lite** for tweaks and small rows: Context, Decision, Evidence, Revisions (at most 1 page). **Full** for new layout or pattern choices: the current template. Overhead reviewed at D9. | Keeps logging cheap without losing traceability | 0 | DWF-026 |
| 5.3 | Gap backlog | One table, [design-decisions/DESIGN_GAP_BACKLOG.md](./design-decisions/DESIGN_GAP_BACKLOG.md): id, gap, source docs, found in, handling (fix now / note / later), owner, status. Seed: undefined `track.*` and `surface.z1–z4`; no Market Watch / watchlist zone in the IA; IA §2.2 "current stage marked" vs the pitch's empty Lifecycle frame; language rule vs ADR-FRONTEND-005 (resolved by the amendment approved 2026-12-15). | The pilot found doc gaps that were easy to lose | 1 h | DWF-028 |
| 5.4 | Language rule | UI chrome defaults to **English**; data and information stay **Vietnamese**. All strings go through `t()`. Number and date formats stay vi-VN. See §5.1 below for the chrome/data split. Short provenance tags and sample-data tags are English chrome (DWF-038), as are the chart labels "Today" and "Candle HH:mm" (Product Owner, 2026-12-15 13:57). ADR-FRONTEND-005 amendment confirmed by the Product Owner on 2026-12-15 (applied to [ADR-FRONTEND-005](./DECISIONS/ADR-FRONTEND-005-I18N-READINESS-SEAM.md)); DESIGN_LOCK §8, DESIGN_SYSTEM §9 and the ADR change together. | Product Owner, 2026-12-14: globalisation, Vietnamese market first | Low in design-lab; production follows the ADR-FRONTEND-005 seam | DWF-029 |
| 5.5 | Storybook review checklist | Before options go to the Product Owner: axe passes (serious/critical fail); tokens only; helper-text contrast; one sample-data tag per zone; values labelled; chart scale fits the data; fonts and Vietnamese diacritics; keyboard and focus order; the row's decided viewports (1920 and 1440 for the current finals; 768 when the narrow layout matters); English chrome and Vietnamese data; journey states, corner states included, reachable on the switcher | Pilot review rounds found these late | 15 min per round | DWF-030 |
| 5.6 | Screenshot evidence naming | `<ROW>-<option>-r<n>-<width>.png` where an option screenshot is kept, `<ROW>-locked-r<n>.png` (plus `-<width>` for further decided viewports), `<ROW>-promoted-<width>.png` in `design-decisions/assets/` | The decided story's capture is the locked evidence; option shots only where a DDR needs them (DWF-040) | 0 | DWF-027, DWF-040 |
| 5.7 | Visual regression at $0 | Playwright `toHaveScreenshot` compares a promoted story with **its own baseline**, never with a Figma PNG, at 1920 and 768. Baselines are generated and updated in a **pinned Playwright Docker image** (same version as `@playwright/test`), because Windows and Linux render differently. Wait for fonts (`document.fonts.ready`, including Be Vietnam Pro 500/600) and mask charts and anything animated. Non-blocking. Lost Pixel was archived on 2026-04-22. Chromatic and Argos (hosted, account needed) are later options for CI review only. | Catches drift from the accepted implementation without paid services | 3-4 h setup | DWF-031 |
| 5.8 | Reviewer pass before the Product Owner | The UX Designer role reviews each agent round and returns a numbered fix list | Fewer rounds for the Product Owner | Included in D2 | DWF-030 |
| 5.9 | Font weights | Add Be Vietnam Pro 500/600 to `frontend/public/fonts` | Browser-synthesised bold blurs Vietnamese diacritics | Small | DWF-034 |
| 5.10 | Token format | Keep `tokens/source` in, or convertible to, the DTCG format (`$value` / `$type`), which eases the planned P3 token sync to Figma variables | Interoperable tokens | 0-1 h check | DWF-017 |

### 5.1 Chrome and data strings

| Kind | Definition | Default language | Examples |
|---|---|---|---|
| Chrome | Text that belongs to the app's controls and structure, the same whatever symbol or analysis is open | English | Buttons "Save", "Add data", "Tools", "Context"; tabs "Workspace", "Market Watch"; zone titles "Insights", "Lifecycle"; tooltips; placeholders "Search"; status text of controls "Loading…", "Retry"; time-range pills "1D", "1W"; chart labels "Today" and "Candle HH:mm" |
| Data and information | Market data, computed or supplied values and their market labels, and content produced for the investor | Vietnamese | Ticker and prices "VCB 60,50"; "Trần", "TC", "Sàn"; insight and evidence card text; AI answers in Z4; track chips such as "Track A · Research Sandbox" are chrome (they are fixed labels), while the work-object titles inside a track are data |
| Short provenance tag | A short fixed tag on content that says who produced it | English, as chrome (DWF-038) | "AI", "Verified" (instead of "AI gợi ý", "Đã xác nhận") |
| Sample-data tag | A short fixed tag that marks mock content | English, as chrome (DWF-038) | "Sample" (instead of "Nội dung mẫu") |

Rule of thumb: if the text would change when the symbol, track content or AI answer changes, it is data. Short fixed tags such as "AI", "Verified" and "Sample", and the fixed chart labels "Today" and "Candle HH:mm", do not change with the content, so they are chrome (Product Owner, 2026-12-15, DWF-038; chart labels Product Owner, 2026-12-15 13:57). Descriptive sentences that mark sample data, such as "Dữ liệu mô phỏng" in an accessible chart summary, stay Vietnamese as data.

## 6. Conventions

| Item | Convention |
|---|---|
| Stories | Explore: `frontend/design-lab/<ROW-ID>/`, one `Compare.stories.tsx` per row, title `<Pattern>/<ROW-ID>/Compare`. Finalized stage (DWF-040): Compare and losing-option stories removed; one final story under `<Pattern>/<ROW-ID>` with `Final1920`/`Final1440` exports and a journey-state switcher (corner states included); adjacent rows decided as one stage share it, for example `EvidenceDesk/B3-D1` for A3-D1 + B3-D1. Convention and current catalogue: `frontend/design-lab/README.md` |
| Run | `npm run storybook` from `frontend/` (port 6006); `npm run build-storybook` for the static build; axe runs in the `storybook` Vitest project |
| Mocks | `frontend/src/mocks/market`; props, no MSW in stories |
| Hi-fi specs | `frontend/design-lab/figma/*.hifi.json`; locked copies in `frontend/design-lab/figma/locked/` |
| DDRs | `docs/domains/frontend/design-decisions/DDR-nnn-<slug>.md`, index in its README |
| Workflow decisions | `docs/domains/frontend/design-decisions/UX_UI_WORKFLOW_DECISIONS.md`, DWF-nnn |
| Rows | `Sn-Dk`, Tier `D` (design and UX), marked **proposed (pre-spec)** in the pitch; never "deferred" or "Moved to M-nnn" unless it moves |
| Git | No commit or push without Product Owner approval; assigned branch only |
| Edit location | D-f (agent edits in the Product Owner's checkout with numstat snapshots) applied **only to the M-001 pilot**, because the pilot's base files were uncommitted there. **After the pilot, agent edits follow AGENTS.md: every edit is made in a named git worktree on the assigned branch.** If the needed base files are uncommitted, the Product Owner decides in the same message whether to make a local checkpoint commit or to copy those files into the worktree at launch. Agents never stash, reset or clean the Product Owner's checkout. Before switching, the pilot's uncommitted work is backed up (D-e) or checkpointed, so a worktree can start from a committed base. |

## 7. Roles

| Role | Does |
|---|---|
| Product Owner | Evaluates; edits and locks or unlocks in Figma; decides DDRs; accepts; approves doc edits, plans and commits |
| UX Designer role | Intake, rows, plugin specs, reviews, DDRs, promotion into lock docs at D9, retro |
| Coding Orchestrator role | Storybook variants, plugin features, slice spec writing at D6, promote, tests, screenshots |
| Traceability Manager role | Registers new slice specs under `features:`; reviews doc-sync gate results at D1, D6 and D9 |
| Requirements and Delivery Lead role | Shapes pitches and owns the pitch rules (Governance §2.3); agrees design-row wording in pitches with the UX Designer role |
