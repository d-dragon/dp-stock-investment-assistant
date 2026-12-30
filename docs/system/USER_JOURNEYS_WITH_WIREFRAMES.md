# User Journeys with Wireframes (Phase 1)

| Field | Value |
|---|---|
| Document | User Journeys with Wireframes · DP Stock-Investment Assistant |
| Version | v1.0.19 |
| Date | 2026-12-29 |
| Status | Review · W2b–W2g include the proposed M-002 intake wireframes (§2.1.1, §3); W1–W6 snapshots remain journey-v1.0.0, W2c–W2g snapshots exported alongside journey-v1.0.0, pending Figma frames |
| Owner | Product Owner |
| Maintainer | UX Designer |
| Related | [Product v1.8.11](./PRODUCT_SPECIFICATION.md) · [IA map v1.0.4](./CONCEPTUAL_IA_MAP.md) · `frames.json` → Figma (Journeys v1.0.0) |

> **Purpose.** One PO-facing doc: the Phase 1 conceptual journeys for the Techno-Fundamental Investor (TFI) and the frames that make each step evaluable.  
> **Not this doc:** pixel UI, components, routes, FE stack, Gen-UI widgets, Mentor, chart libraries.

> **Frames.** The images below are snapshot release **journey-v1.0.0** (2026-09-25), exported from Figma. The [Live Figma page](https://www.figma.com/design/Jy1qyQeJJT1gaQVar8KJLd/?node-id=0-1) may be ahead of them (for example, v1.0.0 text fixes to zone and track labels land in the live frames first).

Terms follow Product §0.2 (glossary). This doc defines no terms of its own.

---

## 1. How to use this doc

### 1.1 Reading path

1. Skim §1.3 for the shell and the locks every frame obeys.
2. Walk J-TFI-1 (§2.1): Decision gate Pass → Position on Portfolio.
3. Walk J-TFI-2 (§2.2): at the Decision gate, Revise records Fail (Decision record kept, unmet items listed), no Position; back to the Working Thesis.
4. Open a frame (§3) when you need the picture.
5. Use §4 for the clickable Figma prototype.

### 1.2 Sources of truth (precedence)

| Content | Owner (normative) |
|---|---|
| IDs (journeys, steps, branches, frames), ontology, flow logic | Markdown: Product > IA map > Journeys |
| Frame layout, on-frame text, CTA labels, prototype links | `frames.json` → Figma |
| M-002 intake concept below | Proposed journey detail only; not a locked frame, pixel specification, or acceptance contract |

When the two disagree, fix the owner rather than the copy. ASCII frames are retired as of v1.0.0; the v0.8.2 ASCII frames remain in Appendix A for one version.

### 1.3 Shell and locks (pointers)

Every frame follows these rules; they are defined elsewhere and not restated here.

- **Layout lock** (IA §2.6): Z2 Top chrome holds context plus the right-corner utilities slot; Z1 Left sidebar sits left of Z3 and shows conceptual Dual-Track and Lifecycle status only (no chips, no hotspots); Z3 Main workspace and Z4 AI companion take the remaining width.
- **Stage moves:** Z3 CTA buttons (**Continue to Working Thesis**, **Go to Decision gate**). The Z1 Lifecycle list is status, not navigation.
- **Sandbox chart lock** (IA §2.4): docked price chart in Sandbox Z3; it yields at the Decision gate and named levels travel on Pass; Track B does not auto-apply it.
- **Ontology and gate outcomes** (Product §4.6): Pass → Position + Decision record; Fail via Revise → Decision record kept (outcome Fail), no Position; Investment Case optional (Case-on / Case-off).
- **Default landing:** Insights (IA §8 #2).

### 1.4 Index

| ID | Kind | What |
|---|---|---|
| **J-TFI-1** | Journey | Pass: Insights → Working Thesis → Decision gate Pass → Position on Portfolio |
| **J-TFI-2** | Journey | Fail/Revise: same path to the Decision gate → Revise, no Position → Working Thesis |
| **J-TFI-B1–B4** | Branch | Named branches without frames (§2.3) |
| **W1–W6, W2b–W2g, W3b** | Frame | 13 frames (§3); W2c–W2g are the J-TFI-1.1 M-002 intake states |

---

## 2. Journeys

### 2.1 J-TFI-1 · Pass → Position on Portfolio (primary)

**Intent.** The TFI researches on Track A · Research Sandbox, builds a Working Thesis with parallel Bull/Bear stances, passes the Decision gate, and a Position is created on Track B · Execution Portfolio. The Thesis then attaches as "why we hold". An Investment Case may be linked at any time; it is never required.

**Anchors.** Product §0.4 (Phase 1 cut line), §2.5 (Dual-Track), §4.6 (ontology). IA §2.6 (layout lock), §2.4 (chart lock), §3 (placement).

```mermaid
---
title: "J-TFI-1 & J-TFI-2 — Phase 1 TFI Journey Overview (Pass vs. Fail/Revise)"
---
flowchart LR
  S1["J-TFI-1.1 Insights<br/>W2b"] --> S2["J-TFI-1.2 Working Thesis<br/>W3b"]
  S2 --> S3["J-TFI-1.3 Decision gate<br/>W4"]
  S3 -->|Pass| S4["J-TFI-1.4 Portfolio<br/>W6 Position"]
  S3 -->|"Fail → Revise"| F["J-TFI-2<br/>back to Working Thesis"]
```

*Figure 1 — End-to-end Phase 1 target journey across frames W2b, W3b, W4, and W6, showing promotion from Track A (Insights and Working Thesis) through the Decision gate to Track B (Position on Pass) or return via Revise (J-TFI-2 on Fail).*

#### 2.1.1 Steps

| Step | User intent | Product focus | Placement (zones) | Frame | Entry → Exit |
|---|---|---|---|---|---|
| **J-TFI-1.1** | Add a Vietnam-listed symbol and gather evidence | Insights first; user-provided information may be submitted for ingestion; show basic accepted data with provenance or a stopped ingestion outcome; both tracks visible; no Position | Z2 symbol + Insights · Z1 A, > Insights · Z3 Insight + intake/evidence area + docked chart · Z4 | W2b + W2c–W2g (§3) | Open Workspace → find and add symbol to Insights → provide information manually, by machine-readable file, or by validated link + structured metadata → inspect basic accepted evidence/provenance or stopped ingestion outcome in Z3 → remain in Insights |
| **J-TFI-1.2** | Form the Working Thesis with Bull/Bear | Multi-stance ≠ Dual-Track; still Track A; no Position | Z2 Working Thesis · Z1 A, > Thesis · Z3 Working Thesis + Multi-stance + docked chart · Z4 | W3b | From Insights → Z3 CTA **Go to Decision gate** |
| **J-TFI-1.3** | Promote or revise | Checklist fixed at gate open; Pass available only when all mandatory items are met and creates a Position + Decision record; Revise records Fail, no Position; no Case is created | Z2 Decision gate · Z1 A, > Decision · Z3 checklist, chart yielded · Z4 | W4 | From Working Thesis → **Pass → Position** (J-TFI-1.4) or **Revise** (J-TFI-2) |
| **J-TFI-1.4** | Work the Position on Track B | Portfolio hosts the Position; Thesis attached; Case chip only when Case-on | Z2 Position + Portfolio (+ Case chip) · Z1 B, > Portfolio · Z3 size / stop / levels · Z4 | W6 | Decision gate Pass → Position active (size, stop, carried levels) |

**Step notes** (branches and out of scope):
- **1.1:** may stay on Insights; symbol entry here is not a watchlist or screener (J-TFI-B1 remains deferred). User-entered information, machine-readable files, or validated web-link references + structured metadata (no remote page scraping in M-002) are submitted to the governed data-ingress path; invalid or unreadable submissions are not presented as accepted evidence. Pre-defined providers run automatically; a source outside the list requires explicit user approval. Attaching a symbol creates/opens `investment_stages`, whose stored stage and track are authoritative (not URL navigation state or session records). M-002 initiates basic symbol-linked accepted evidence under the scoped pre-auth visitor-partition exception (M-002 evidence and `investment_stages` only; M-000-A Auth0 sign-in lands after M-002 and claim-migrates those records to the authenticated account; M-003 matures Insights capture). Per [ADR-SYS-004](../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md), ELT validation checks machine-readable formats before acceptance: accepted upload files land in bronze raw storage with conformed silver evidence extracted from bronze (alongside EODHD provider silver), while non-accepted user payloads are discarded (no bronze retention, no silver record, no heavy audit short-term, never listed) — only accepted evidence persists or is exposed. A Case may be linked at any time (soft UX). Out of scope: locked FE pixels, remote web-page scraping, provider-list maintenance, file-format implementation detail, financial-accuracy scoring, and treating the Case as required.
- **1.2:** may go back to Insights (prototype link, §2.4); optional Case link at Thesis (soft UX). Out of scope: Bull/Bear as separate tracks; Case = Thesis.
- **1.3:** checklist payload = fundamental ↔ technical alignment, named levels, size vs book (peek only). Out of scope: silent risk mutation; a Case as the Pass result.
- **1.4:** the Sandbox stays visible; Phase 1 shows only a light status cue on the Position (full Monitoring is Phase 2); UI may offer "Start a Case for this Position". Out of scope: the chart-anchor rule on Track B; the Case as an execution object.

#### J-TFI-1.1 · M-002 intake detail (proposed)

This is a product workflow for the M-002 scope recorded in [Product §5.3](./PRODUCT_SPECIFICATION.md#m-002). It shows the investor's path and the outcome in Z3; it does not prescribe an API, file format, schema, provider, or ELT-layer UI. The data-processing mechanism follows the accepted boundary in [ADR-SYS-004](../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md). The diagram and wireframe are proposals pending pitch shaping and, if needed, the UX-UI design loop; they do not change the IA layout lock or the existing Figma frame.

The flow below focuses on **one user-submitted evidence attempt** from Insights and ends when basic accepted evidence and its provenance are inspectable in Z3, or when ingestion stops with a visible non-accepted outcome (`Needs attention` or `Rejected`, including an unresolved symbol or a rejected out-of-list source). Each submission attempt in M-002 is strictly **one-shot** (no in-flow resubmission or backend retry loop). Separately from user submissions, attaching a resolved Vietnam-listed symbol also enables governed on-demand EOD market-price retrieval from pre-defined approved providers ([SR-4.1.1](./SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-1-1) P0, showing explicit unavailable cues when exchange price bands are absent; P1 fundamental enrichment [SR-4.1.2](./SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-1-2) is deferred to Phase 2 `M-014`). Degradation differs by surface: the retained symbol directory may serve stale-labelled with its retrieval timestamp, while EOD is fail-closed (explicit unavailable, no stale numbers).

```mermaid
---
title: "J-TFI-1.1 — M-002 One-Shot Symbol & Evidence Intake Flow (Proposed)"
---
flowchart TD
  A["Open Insights in Workspace"] --> B["Search & select Vietnam-listed symbol<br/>(Z2 symbol picker typeahead; Z3 prompt deferred, DDR-003)"]
  B --> R{"Symbol unambiguously<br/>resolved?"}
  R -->|"No"| U["Show unresolved-symbol feedback;<br/>stop without attaching symbol"]
  R -->|"Yes"| C["Attach symbol: create/open investment_stages<br/>(stored Insights stage / Track A authoritative)<br/>& open Insights context in Z3"]
  C --> D["Enter manual info, upload machine-readable file,<br/>or enter web-link URL + structured metadata"]
  D --> S{"Source in pre-defined<br/>approved list?"}
  S -->|"Yes (automatic)"| E["Run governed ELT validation<br/>(no remote page scraping)"]
  S -->|"No (out-of-list)"| AP{"User explicitly<br/>approves source?"}
  AP -->|"Reject"| RJ["Show Rejected outcome (source not approved) in Z3;<br/>discard payload — no bronze/silver/heavy audit; stop"]
  AP -->|"Approve"| E
  E --> F{"Machine-readable ELT validation outcome"}
  F -->|"Accepted"| G["Retain accepted upload raw in bronze;<br/>conform silver evidence with provenance<br/>(source, received time, source time if available, confidence)"]
  G --> H["Display basic accepted evidence & provenance in Z3"]
  F -->|"Needs attention"| NA["Show Needs-attention outcome & reason in Z3;<br/>discard payload — no bronze/silver/heavy audit; stop (one-shot)"]
  F -->|"Rejected"| RV["Show Rejected outcome & reason in Z3;<br/>discard payload — no bronze/silver/heavy audit; stop (one-shot)"]
```

*Figure 2 — Proposed M-002 user workflow for J-TFI-1.1: Vietnam-listed symbol resolution, one-shot evidence submission (manual entry, machine-readable file, or link URL with structured metadata), conditional out-of-list source approval, and terminal Z3 outcomes (Accepted, Needs attention, or Rejected).*

Purpose: show the proposed one-shot M-002 interaction between user actions, Z2/Z3 workspace surfaces, source approval, governed ingestion, and visible Z3 outcomes (on-demand approved-provider EOD retrieval runs alongside symbol attachment under SR-4.1.1 and is omitted from this user-submission sequence for clarity). It is a journey proposal, not an API sequence or implementation contract.

```mermaid
sequenceDiagram
  title J-TFI-1.1 — M-002 Workspace-to-Ingestion Interaction Sequence (Proposed)
  autonumber
  actor User
  participant Z2 as Z2 Compact Symbol Switcher
  participant Z3 as Z3 Insights Workspace
  participant Data as ELT Ingestion Pipeline
  participant Store as Basic Accepted Evidence Store

  User->>Z2: Search/select symbol via Z2 picker
  Z2->>Data: Resolve symbol against Vietnam-listed symbol directory (stale-labelled if refresh failed)
  alt Symbol unresolved or ambiguous
    Data-->>Z3: Unresolved-symbol outcome
    Z3-->>User: Show unresolved feedback (no symbol attached)
  else Symbol resolved
    Data-->>Z3: Resolved symbol identity, create/open investment_stages (stored stage/track authoritative, scoped pre-auth visitor partition)
    Z3-->>User: Show symbol header, docked chart, and intake controls
    User->>Z3: Submit manual entry, machine-readable file, or link URL + structured metadata
    Z3->>Data: Check source policy (pre-defined vs out-of-list)
    alt Out-of-list source
      Data-->>Z3: Awaiting explicit source approval
      Z3-->>User: Prompt to approve or reject out-of-list source
      User->>Z3: Approve or reject source
      opt Source rejected by user
        Z3-->>User: Show Rejected outcome (source unapproved), payload discarded — no bronze/silver/heavy audit, then stop
      end
    end
    opt Pre-defined source or user-approved out-of-list source
      Z3->>Data: Validate submission (format / URL+metadata without remote scraping)
      alt Outcome = Accepted
        Data->>Store: Retain accepted upload raw in bronze, persist conformed silver evidence with provenance (scoped pre-auth visitor partition)
        Store-->>Z3: Normalized record, source, received time, source time (if available), confidence
        Z3-->>User: Display Ready state with preview and vi-VN formatted provenance
      else Outcome = Needs attention or Rejected
        Data-->>Z3: Show non-accepted outcome and reason. Discard payload without bronze/silver or heavy audit and stop
        Z3-->>User: Display stopped outcome and reason (not shown as accepted evidence)
      end
    end
  end
```

*Figure 3 — Proposed M-002 one-shot sequence across the Investor, Z2 compact symbol switcher, Z3 Insights workspace, ELT ingestion pipeline, and basic accepted-evidence store (journey-level proposal; automatic approved-provider retrieval omitted for clarity).*

The interaction evaluates one symbol and one user-evidence submission attempt at a time. M-002 ends either with basic accepted evidence and provenance visible in Z3, or with a stopped one-shot outcome (`Needs attention` or `Rejected`) that identifies why the submission was not accepted (with no in-flow resubmission transition). AI explanation and the Working Thesis transition are later workflow steps.

The baselined SRS lines below govern M-002's J-TFI-1.1 scope (slice-level acceptance scenarios remain for pitch and slice specification):

| SRS item | Contribution to J-TFI-1.1 | Coverage boundary |
|---|---|---|
| [SR-4.1.1](./SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-1-1) | Market price and on-demand EOD retrieval for an attached symbol (P0) | Admitted through the Vietnam-first source policy with provenance (EODHD market data conformed directly to provider silver); absent exchange price bands remain explicitly unavailable; EOD failure is fail-closed with no stale numbers |
| [SR-4.2.1](./SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-2-1) | Search, resolve and attach a symbol or benchmark index to `investment_stages` (P0) | Unambiguous resolution from the admitted Vietnam symbol directory (incl. benchmark indices and initial EODHD `VN` subset; retained directory may serve stale-labelled with its retrieval timestamp) and persisted attachment with stored stage and track authoritative |
| [SR-4.4.1](./SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-1) | Vietnam-first, approved-provider ingestion (P0) | Separates pre-defined automatic sources from explicit out-of-list user approval |
| [SR-4.4.2](./SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-2) | Provenance and confidence for provider or approved user-provided ingress (P0) | Records source, mandatory received/ingestion time, available source/observation time (never invented), and confidence (machine-readable payload/file or validated link + structured metadata, no scraping) |
| [SR-4.4.3](./SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-3) | Provenance shown in the active Insights view (P0) | Displays source, received time, available source/observation time (vi-VN formatted), and confidence; non-accepted submissions show outcome only |
| [SR-4.4.4](./SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-4) | Direct/manual, file, or link+metadata submission with accepted/rejected/needs-attention outcome (P0) | Machine-readable ELT validation without remote web-page scraping; accepted upload files land raw in bronze with silver evidence extracted from bronze (alongside EODHD provider silver); non-accepted payloads discarded (no bronze/silver/heavy audit short-term); only accepted evidence persists or is exposed |
| [SR-9.1.3](./SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-9-1-3) | Basic accepted-evidence record for an attached symbol (P0) | Fully scoped to M-002 (stores/lists basic symbol-linked evidence); matured Insights capture & curation remain SR-9.1.1 in M-003 |
| [SNR-3.2.2](./SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-2) | Pre-auth owner-identifier partitioning (P0) | Scoped exception for M-002 evidence and `investment_stages` only (visitor partition, not general Core writes); M-000-A claim migration re-keys those records to the authenticated Auth0 account; authenticated isolation remains SNR-3.2.1 in M-000 Pitch A |
| [SNR-3.3.1](./SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-3-1) | API-boundary input validation and sanitization (P0) | Validates and sanitizes manual entries, uploaded files, and submitted URLs/metadata |
| [SNR-4.1.1](./SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-4-1-1) | Schema validation at ingress and persistence (P0) | Enforces machine-readable format or link+metadata checks and required persisted evidence/provenance/owner fields |

For M-002, SR-4.2.1 covers symbol resolution and attachment; SR-4.4.1 covers approved/out-of-list source selection; SR-4.4.2–4.4.4 and SNR-4.1.1 (P0) cover provenance, confidence, validation and submission outcomes; SR-9.1.3 covers basic symbol-linked accepted-evidence records (fully scoped to M-002, while SR-9.1.1 matures Insights in M-003); and SNR-3.2.2 + SNR-3.3.1 cover the scoped pre-auth visitor-partition exception (evidence + `investment_stages`, claim-migrated to Auth0 at M-000-A) and input validation (while SNR-3.2.1 authenticated isolation stays in M-000 Pitch A, landing after M-002). Accepted upload files land raw in bronze with conformed silver evidence extracted from bronze alongside EODHD provider silver; non-accepted payloads are discarded (no bronze, no silver, no heavy audit short-term) and only accepted evidence persists or is exposed; EOD degradation is fail-closed while the directory may serve stale-labelled. OI-6 is resolved: Phase 1 confidence is positive when a payload/file is valid and machine-readable (such as JSON or Excel/spreadsheet formats) or when a web link passes URL validation with required user-supplied structured metadata (stored as a link reference without remote page scraping). Provider sources come from a pre-defined list; a source outside that list requires explicit user approval. Licensing and redistribution terms are deferred and are not an M-002 implementation gate.

Purpose: show the W2b–W2g content arrangement for M-002 (PO-reviewed wireframes, 2026-12-22) while preserving the locked zone anatomy; this is not a design lock. Z3 general arrangement: downsized one-line symbol strip and docked chart on top, saving space for the Insights area below; tabs **[Evidence] [Insights]** (Evidence left, Insights right of Evidence); Adding evidence is a pop-up panel; listed evidence is dense rows under the Evidence tab; the Insights tab shows charts, cards, text and infographics derived from evidences. No `Active` or `Accepted` label is displayed on the UI.

```mermaid
---
title: "Frame W2b — Provisional M-002 Insights Zone & Content Arrangement (Proposed)"
---
flowchart TB
  Z2["Z2 Top chrome<br/>Compact symbol picker/switcher · Insights cue · utilities corner"]
  subgraph work["Adaptive Workspace"]
    direction LR
    Z1["Z1 Left sidebar<br/>Track A active · Insights stage"]
    subgraph Z3["Z3 Main workspace · W2b–W2g content"]
      direction TB
      Head["Downsized symbol strip (one line)<br/>Ticker · market · price (or empty-state symbol prompt)"]
      Chart["Docked price chart (compact, on top)<br/>Sandbox market anchor · EOD provenance"]
      Tabs["Tabs: [Evidence] [Insights]<br/>Evidence left · Insights right of Evidence"]
      Evidence["Evidence tab: listed evidence dense rows<br/>Evidence · Source · Observed · Added · State<br/>Expanded provenance (vi-VN)"]
      Insights["Insights tab: charts · cards · text · infographics<br/>derived from evidences, provenance footer"]
      Actions["Add evidence → pop-up panel<br/>Manual · File · Link + metadata"]
      Approval["Out-of-list source approval (conditional)<br/>Explicit approve / reject before validation"]
      Status["Ingestion outcome (one-shot, no Accepted label)<br/>Processing · Ready · Needs attention · Rejected"]
      Head --> Chart --> Tabs
      Tabs --> Evidence
      Tabs --> Insights
      Actions --> Approval --> Status --> Evidence
    end
    Z4["Z4 AI companion<br/>Supporting context; not the source of truth"]
  end
  Z2 --> Z1
  Z2 --> Z3
  Z1 --- Z3
  Z3 --- Z4
```

*Figure 4 — W2b–W2g content arrangement for M-002 inside the locked Z1–Z4 Adaptive Workspace anatomy: downsized symbol strip and docked chart on top of Z3, [Evidence] [Insights] tabs below (listed evidence dense rows; evidence-derived charts/cards/text/infographics), Adding-evidence pop-up, conditional source approval, and one-shot outcome (not a design lock).*

The proposed display states are intentionally outcome-oriented, not design acceptance:

| State | Z3 treatment in the concept | Open design/requirement question |
|---|---|---|
| No submission yet | Keep the downsized symbol strip and compact chart (or empty-state symbol prompt if none attached, plus unresolved feedback on invalid symbol); offer manual entry, file upload, or link + metadata | Which input fields, file types, and required link-metadata fields are in the first slice? |
| Awaiting source approval | Pause before validation when the source is outside the pre-defined approved list; prompt the user to explicitly approve or reject that source | What source details are shown in the approval prompt, and does approval apply per submission only? |
| Processing | Show that validation/ingestion is in progress and not yet available as accepted evidence | Is processing synchronous or asynchronous, and can an in-flight submission be cancelled? |
| Ready (Accepted) | Show listed evidence (Evidence tab) and evidence-derived content (Insights tab) with source, received time, source/observation time when available (`vi-VN` formatted), and positive confidence; retain the chart anchor | Which provenance fields are mandatory vs optional in the display card? |
| Needs attention | Stop without accepting as evidence; payload discarded (no bronze/silver/heavy audit short-term, never listed); explain what is incomplete or inconsistent (one-shot outcome; no in-flow resubmit loop) | Which validation cases classify as `Needs attention` vs `Rejected`? |
| Rejected | Stop without accepting as evidence; payload discarded (no bronze/silver/heavy audit short-term, never listed); explain why the source or payload was rejected (unapproved out-of-list source, unsupported/unreadable file, or invalid URL/schema; one-shot outcome) | Which rejection reasons and error codes are surfaced to the user? |

**Unresolved before slice specification:** duplicate behaviour; manual-input fields, accepted file formats, and required structured metadata fields for web-link references; who supplies/attests source attribution; ELT validation and partial-failure semantics; ingestion completion/cancellation; exact provenance fields and display labels; the pre-defined provider list; and the exact source approval interaction. OI-6 confidence (machine-readable payloads/files or validated link reference + structured metadata, without remote scraping), scoped pre-auth visitor-partition exception + Auth0 claim migration (SNR-3.2.2), `investment_stages` stored stage/track authority, stale-labelled directory vs fail-closed EOD, accepted-upload bronze landing + silver extraction alongside EODHD provider silver vs non-accepted discard (no heavy audit short-term; ADR-SYS-004), basic evidence records vs M-003 maturation (SR-9.1.3 vs SR-9.1.1), and the SRS requirement baseline (SR-4.2.1, SR-4.4.1–4.4.4, SR-9.1.3, SNR-3.2.2, SNR-3.3.1, SNR-4.1.1 P0) are resolved. Licensing and redistribution are deferred and are not acceptance criteria for M-002. These remaining items are `[NEEDS CLARIFICATION]`, not implied acceptance criteria.

**Soft UX lean (not ontology).** The UI may offer a Case link at Thesis or after Pass ("Start a Case for this Position", or attach the Position to an existing Case). Optional only.

### 2.2 J-TFI-2 · Fail → Revise → Working Thesis (no Position)

**Intent.** Same path to the Decision gate, but one or more mandatory items are unmet, so Pass stays unavailable; the user presses **Revise** (no Fail button), and the Decision record is kept with outcome Fail and the unmet items listed (Product §4.6, §4.7 #8). No Position is created; the work returns to the Working Thesis in the Sandbox, where it can be revised, parked or dropped.

| Step | Delta vs J-TFI-1 | Frame |
|---|---|---|
| **J-TFI-2.1–2.2** | Same as J-TFI-1.1–1.2 | W2b / W3b |
| **J-TFI-2.3** | Mandatory items unmet, Pass unavailable; choose **Revise** at the Decision gate → Decision record (outcome Fail, unmet items shown) | W4 |
| **J-TFI-2.4** | Back to the Working Thesis (or park); no Position; still Sandbox | W5 |

**Rule.** Fail keeps a Decision record (outcome Fail) but never creates a Position and never mutates Portfolio risk. The Case state is unchanged (Case-on or Case-off); Fail neither creates nor requires a Case. An archive or Journal stub is optional later (J-TFI-B4).

### 2.3 Branches (Phase 1: named, no frames)

Deferred from competitor and TFI desk practice. Do not create Wn frames for them in Phase 1.

| Branch ID | From | Idea | Defer note |
|---|---|---|---|
| **J-TFI-B1** | Before J-TFI-1.1 | Screener / watchlist → Insights | TradingView / Fireant-style entry |
| **J-TFI-B2** | J-TFI-1.1 | Peer / sector compare while on Insights | Before Thesis; depth tools later |
| **J-TFI-B3** | After Pass / later | Event or news interrupt → reopen Thesis (or Position monitoring) | Monitoring domain, later phase |
| **J-TFI-B4** | J-TFI-1.3 / 1.4 | Post-Pass Journal stub on the Position | One checklist line "note process"; not the full Journal domain |

Do not add Case-library-first or chart-tab-as-product branches in Phase 1.

### 2.4 Prototype-only links (no flow)

`frames.json` also carries links that belong to no journey. They help a reviewer move around the prototype and carry no flow logic.

| From → To | Hotspot | Where |
|---|---|---|
| W3b → W2b | Back to Insights | Z3 CTA |
| W1 → W2b | `[sym]` | Z2 symbol |
| W2 → W3 | Next: build Working Thesis | Z3 line (no-chart variant) |
| W3 → W4 | Go to Decision gate | Z3 CTA (no-chart variant) |

---

## 3. Frames

Frames prove the IA map; they do not define a second zone map. Each frame shows its intent and the steps it serves; layout and on-frame text belong to `frames.json` (§1.2).

### 3.1 Frame index
| ID | Frame | Proves | Used by |
|---|---|---|---|
| W1 | Empty Adaptive Workspace shell | Zone anatomy: Z2, Z1 (nothing active), Z3 + Z4 | Orientation / Figma start |
| W2 | Insights landing (no-chart variant) | Insights default landing on Track A | J-TFI-1.1 (variant) |
| W2b | Insights + chart | Sandbox chart lock with the Insight Core | **J-TFI-1.1**, **J-TFI-2.1** |
| W2c | Find & attach symbol | Symbol search/resolve entry to Insights | **J-TFI-1.1** |
| W2d | Attached · no evidence yet | Downsized symbol strip, compact chart, empty [Evidence] [Insights] tabs | **J-TFI-1.1** |
| W2e | Adding evidence (pop-up) | One-shot submission pop-up over Evidence tab | **J-TFI-1.1** |
| W2f | Awaiting source approval | Out-of-list source pause before validation | **J-TFI-1.1** |
| W2g | Evidence listed · Insights content | Dense listed evidence + provenance; Insights charts/cards/text/infographics | **J-TFI-1.1** |
| W3 | Working Thesis + Multi-stance (no-chart variant) | Bull/Bear ≠ Dual-Track | J-TFI-1.2 (variant) |
| W3b | Working Thesis + chart | Sandbox chart lock with the Working Thesis Core | **J-TFI-1.2**, **J-TFI-2.2** |
| W4 | Decision gate | Promotion A → B; chart yields; Pass (only when all mandatory items are met) → Position; Revise → Fail recorded, unmet items shown | **J-TFI-1.3**, **J-TFI-2.3** |
| W5 | Fail/Revise · Working Thesis | No Position; revise or park | **J-TFI-2.4** |
| W6 | Portfolio after Pass · Position | Position born at Pass; Thesis = why we hold; Case chip only when Case-on | **J-TFI-1.4** |

### 3.2 W1 · Empty Adaptive Workspace shell

![W1 · Empty Adaptive Workspace shell: Z2 Top chrome, Z1 Left sidebar with no active track or stage, empty Z3 and Z4](../figma/snapshots/journey-v1.0.0/Design%20System/Wireframe/W1.png)

- **Intent:** the empty shell proves the zone anatomy before any Core object exists; Z4 AI companion is not the product.
- **Serves:** orientation and the Figma start (no journey step).

### 3.3 W2 · Insights landing (no-chart variant)

![W2 · Insights landing without chart: Track A active, Insights stage, evidence cards in Z3](../figma/snapshots/journey-v1.0.0/Design%20System/Wireframe/W2.png)

- **Intent:** Phase 1 lands on Insights on Track A; evidence lives in Z3; no Position; no Case required.
- **Serves:** J-TFI-1.1 (no-chart variant).

### 3.4 W2b · Insights + chart

![W2b · Insights with docked price chart in Z3 and the Continue to Working Thesis CTA](../figma/snapshots/journey-v1.0.0/Design%20System/Wireframe/W2b.png)

- **Intent:** Sandbox Z3 = docked price chart plus the active Insight Core; the chart is a market anchor, not a Core domain. The M-002 intake states are W2c–W2g (§3.4.1–3.4.5, described in §2.1.1); this existing snapshot does not contain them.
- **Serves:** J-TFI-1.1 and J-TFI-2.1 (default frame; flow start).

#### W2c–W2g · J-TFI-1.1 M-002 intake wireframes (proposed)

Wireframes (PO-reviewed 2026-12-22) with PNG snapshots in `docs/figma/snapshots/journey-v1.0.0/Design System/Wireframe/` (`W2c.png`–`W2g.png`), pending Figma frames in `frames.json`. Common anatomy: Z2 top chrome with header utilities at right; Z1 Dual-Track/Lifecycle status only; Z3 downsized one-line symbol strip and compact docked chart on top (saving space for the Insights area), tabs **[Evidence] [Insights]** below (Evidence left, Insights right of Evidence); Z4 AI companion explains/drafts only. No `Active` or `Accepted` label is displayed. Corner cases are notes, not frames: unresolved symbol (feedback, stop, nothing attached), Processing (outcome area only, not yet evidence), Needs attention / Rejected (outcome + reason only, never a listed-evidence row; payload discarded — no bronze/silver/heavy audit short-term, never shown as evidence), degraded/unavailable (directory stale-labelled with retrieval timestamp; EOD fail-closed with no stale numbers; explicit cue, distinct from not-found). Locks: chart is a docked market anchor, not a Core domain, and Insight stays primary; Pass later creates a Position (not a Case); Case optional, never required; branches B1/B2 deferred, no frames.

### 3.4.1 W2c · Find & attach symbol

![W2c · Find and attach a Vietnam-listed symbol to Insights, search prompt in Z3](../figma/snapshots/journey-v1.0.0/Design%20System/Wireframe/W2c.png)

- **Intent:** attach one Vietnam-listed symbol or benchmark index to Insights by creating/opening `investment_stages` (stored Insights stage / Track A authoritative for Z1); no Position yet.
- **Z2:** `[Search symbol] [Insights]` plus header utilities.
- **Z1:** Track A, > Insights.
- **Z3:** no search UI in Z3 (Z2 picker only; Z3 prompt deferred per DDR-003); results show ticker, Vietnamese name, exchange/index; chart area is a neutral placeholder; Insights area starts after attach.
- **Z4:** asks which symbol evidence is being gathered on; writes nothing.
- **Serves:** J-TFI-1.1 entry. Trace: SR-4.2.1. Open: duplicates `[NEEDS CLARIFICATION]`.

### 3.4.2 W2d · Attached · no evidence yet

![W2d · Attached symbol with downsized strip, compact docked chart, empty Evidence and Insights tabs](../figma/snapshots/journey-v1.0.0/Design%20System/Wireframe/W2d.png)

- **Intent:** gather evidence on the attached symbol; chart anchors, Insight is the primary work.
- **Z2:** `[VCB] [Insights]` plus header utilities.
- **Z1:** Track A, > Insights; no Position.
- **Z3:** downsized one-line symbol strip; compact docked chart with EOD provenance and explicit unavailable cue for absent tham chiếu/trần/sàn bands (directory may serve stale-labelled with its retrieval timestamp; EOD failure is fail-closed, no stale numbers); tabs [Evidence] [Insights]; Evidence tab shows empty listed-evidence rows (Evidence · Source · Observed · Added · State) and an **Add evidence** action opening the W2e pop-up.
- **Z4:** helps mark levels that matter; chart is not the product.
- **Serves:** J-TFI-1.1. Trace: SR-4.1.1, SR-4.2.1.

### 3.4.3 W2e · Adding evidence (pop-up panel)

![W2e · Adding evidence pop-up over the Evidence tab listed rows](../figma/snapshots/journey-v1.0.0/Design%20System/Wireframe/W2e.png)

- **Intent:** submit one one-shot evidence attempt; listed evidence stays visible behind the pop-up.
- **Z2 / Z1:** as W2d.
- **Z3:** Evidence tab (left, selected by tab styling only) with listed evidence dimmed behind a centred **Add evidence** pop-up: Manual / File / Link + metadata modes, declared source, one-shot warning (no resubmit/retry in this flow), Back / Submit. No parse preview, dry-run counts, or column-mapping wizard unless a later PO decision adds them.
- **Z4:** may draft the note; the user submits it.
- **Serves:** J-TFI-1.1. Trace: SR-4.4.4, SNR-3.3.1, SNR-4.1.1. Open: manual/file/link field sets `[NEEDS CLARIFICATION]`.

### 3.4.4 W2f · Awaiting source approval

![W2f · Awaiting out-of-list source approval before validation](../figma/snapshots/journey-v1.0.0/Design%20System/Wireframe/W2f.png)

- **Intent:** pause before validation for an out-of-list source; decision is per submission.
- **Z2 / Z1:** as W2d.
- **Z3:** source-outside-approved-list prompt naming the declared source, **Approve / Reject**, stating validation has not run yet; listed evidence unchanged behind/below. Reject ends as a Rejected outcome with reason; payload discarded (no bronze/silver/heavy audit short-term, never listed) (corner-case note, no frame).
- **Z4:** explains the source is not on the approved list; decides nothing.
- **Serves:** J-TFI-1.1. Trace: SR-4.4.1. Open: approval details shown `[NEEDS CLARIFICATION]`.

### 3.4.5 W2g · Evidence listed · Insights content

![W2g · Listed evidence dense rows with provenance and Insights evidence-derived content](../figma/snapshots/journey-v1.0.0/Design%20System/Wireframe/W2g.png)

- **Intent:** inspect basic accepted evidence and its provenance in Z3 and remain in Insights.
- **Z2 / Z1:** as W2d; no Position.
- **Z3:** downsized symbol strip and compact chart on top. **Evidence tab:** listed evidence dense rows (Evidence · Source · Observed · Added · State), expanded provenance with source posture, observed vs received times (`vi-VN`, Asia/Ho_Chi_Minh), and confidence; outcome counts, if shown, await partial-failure semantics. **Insights tab** (right of Evidence): charts, cards, text and infographics derived from evidences, each with a provenance footer; basic preview in M-002, curation and AI attribution remain M-003 (SR-9.1.1/9.1.2). **Add evidence** reopens the W2e pop-up for a new one-shot submission.
- **Z4:** summarises only what the listed evidence supports.
- **Serves:** J-TFI-1.1 exit. Trace: SR-4.4.2, SR-4.4.3, SR-9.1.3.

### 3.5 W3 · Working Thesis + Multi-stance (no-chart variant)

![W3 · Working Thesis with Bull and Bear stances side by side in Z3, Thesis stage active](../figma/snapshots/journey-v1.0.0/Design%20System/Wireframe/W3.png)

- **Intent:** the Working Thesis holds parallel Bull/Bear stances (Living Thesis capability); still Track A; Thesis ≠ Position.
- **Serves:** J-TFI-1.2 (no-chart variant).

### 3.6 W3b · Working Thesis + chart

![W3b · Working Thesis with docked price chart and Bull and Bear stances, Go to Decision gate CTA](../figma/snapshots/journey-v1.0.0/Design%20System/Wireframe/W3b.png)

- **Intent:** same chart lock as W2b with the Working Thesis as the active Core; still Sandbox, still no Position.
- **Serves:** J-TFI-1.2 and J-TFI-2.2 (default frame).

### 3.7 W4 · Decision gate

![W4 · Decision gate: pre-mortem checklist owns Z3, chart yielded to a thin levels strip, Pass → Position and Revise buttons](../figma/snapshots/journey-v1.0.0/Design%20System/Wireframe/W4.png)

- **Intent:** explicit promote-or-revise gate; the checklist owns Z3 and the chart yields to a thin levels strip; Pass is available only when every mandatory item is met and creates the Position + Decision record; Revise (no Fail button) records Fail, shows the unmet items, and creates no Position (Product §4.6).
- **Serves:** J-TFI-1.3 (Pass → W6) and J-TFI-2.3 (Revise → W5).

### 3.8 W5 · Fail/Revise · Working Thesis

![W5 · Working Thesis under revision after Fail, no Position, Portfolio risk unchanged](../figma/snapshots/journey-v1.0.0/Design%20System/Wireframe/W5.png)

- **Intent:** after Fail, the work returns to the Working Thesis (or parks) in the Sandbox with no Position.
- **Serves:** J-TFI-2.4.

### 3.9 W6 · Portfolio after Pass · Position

![W6 · Position on Track B after Pass: size, stop, carried levels, Thesis as why we hold, optional Case chip](../figma/snapshots/journey-v1.0.0/Design%20System/Wireframe/W6.png)

- **Intent:** Track B emphasized; the Position exists because Pass created it, with carried levels and the Thesis attached as why we hold; the Case chip shows only when Case-on. Phase 1 Monitoring is a light status cue on this Position, not a separate surface (Product §3.4, §4.5).
- **Serves:** J-TFI-1.4.
- **Note:** the snapshot still shows a dashed "Thesis link" hotspot; that link was dropped in v1.0.0 (a post-Pass Thesis view is a future frame, §6).

---

## 4. Figma prototype

Source: `frames.json` (Journeys v1.0.0) rendered into the [Live Figma page](https://www.figma.com/design/Jy1qyQeJJT1gaQVar8KJLd/?node-id=0-1).

| Prototype | Start | Flow hotspots |
|---|---|---|
| J-TFI-1 Pass | W2b | → W3b → W4 → **Pass → Position** → W6 |
| J-TFI-2 Fail | W2b | → W3b → W4 → **Revise** → W5 |

W2b → W3b is the Z3 CTA **Continue to Working Thesis**; W3b → W4 is the Z3 CTA **Go to Decision gate**. Z1 lines are never hotspots. Prototype-only links are listed in §2.4. Frames are edited in place in `frames.json`, never duplicated.

---

## 5. Success check

A PO can answer from this doc alone:
- What Pass does: creates a Position on Portfolio (size, stop, official book) and a Decision record; the Thesis attaches as why we hold.
- What Fail does: Pass stays unavailable while mandatory items are unmet; Revise keeps a Decision record (outcome Fail, unmet items listed) and no Position is created; Revise returns the work to the Working Thesis in the Sandbox.
- What a Case is: an optional binder at any time, not born at Pass and not the Position; research never requires one.
- Where things sit: Z2 Top chrome (+ utilities slot), Z1 Left sidebar with Dual-Track and Lifecycle status, Z3 Main workspace, Z4 AI companion (not the product).
- How Dual-Track, Multi-stance and the Lifecycle differ, and that stage moves use Z3 CTAs.
- That the Sandbox chart lock holds in research and yields at the Decision gate.

---

## 6. Backlog and open items

| # | Item | Note |
|---|---|---|
| 1 | Post-Pass "why we hold" Thesis view | Future frame. Would restore a W6 → Thesis link, targeting a post-Pass view rather than the pre-Pass W3b. |
| 2 | Per-frame Figma links | Add "Live frame (working)" links per frame once node ids are on record from a Validate run. |
| 3 | Next snapshot release | Re-export the 8 PNGs after the v1.0.0 text fixes (zone and track labels, W6 link removal, Z1 title overlap fix in the plugin); W4 Pass-disabled state and unmet-items list; W6 light status cue. |
| 4 | Remove Appendix A | Drop the legacy ASCII frames in the next version. |
| 5 | Detailed Z1 sidebar and Z2 utilities design | Deferred per IA §2.6. |
| 6 | Figma frames for W2c–W2g | PNG snapshots exported (§3.4.1–3.4.5); `frames.json` frames still pending. |

---

## 7. Change log

| Version | Date | Change |
|---|---|---|
| v1.0.19 | 2026-12-29 | Methodology §9.2 moderate abstraction refinement & factual reconciliation: corrected SR-4.1.1 row so EODHD conforms directly to provider silver in M-002 (no raw provider-payload bronze), stripped storage-engine (`GridFS`, `fs.files`/`fs.chunks`), code-token (`visitor:<id> → sub:<sub>`, `owner_migrations`, `as_of`, `sessions`, `asset_type='index'`), operational gate-status, and workshop shorthand (`D1/C5`) from normative journey prose and diagrams while retaining canonical anchors (`investment_stages`, bronze/silver, EODHD, Auth0). Frames unchanged. |
| v1.0.18 | 2026-12-29 | D1/C5 alignment (PO decision 2026-12-29, superseding the v1.0.17 C5 bronze/audit wording): ELT validation is machine-readable-format validation; accepted upload files land in bronze GridFS (`fs.files`/`fs.chunks` + `raw_file_metadata`, per ELT research) and silver evidence is extracted from bronze + EODHD; non-accepted payloads are discarded with no bronze landing, no silver record and no heavy audit trail short-term; only accepted evidence persists or is exposed. Flow/sequence/state wording updated; frames unchanged. |
| v1.0.17 | 2026-12-29 | C1–C5 alignment (PO-approved): `investment_stages` stored stage/track authoritative (work-item/`sessions` candidate superseded); EODHD gate closed PO-verified 2026-12-28 with coverage/index codes as Spec 1 evidence (non-blocker); directory stale-labelled vs EOD fail-closed; scoped pre-auth exception + M-000-A claim migration; non-accepted user payload discard + metadata-only audit (audit ≠ evidence) vs provider bronze. Frames unchanged. |
| v1.0.16 | 2026-12-23 | Aligned J-TFI-1.1/W2c with DDR-003: Z2 symbol-picker typeahead only, Z3 empty-state prompt deferred. |
| v1.0.15 | 2026-12-22 | Added PO-reviewed J-TFI-1.1 M-002 intake wireframes W2c–W2g to §3 (find/attach, attached-empty, Adding-evidence pop-up, source approval, listed evidence + Insights content; corner cases as notes) and updated §2.1.1/Figure 4: downsized symbol strip and compact docked chart on top, [Evidence] [Insights] tabs (Evidence left), listed evidence dense rows, Insights charts/cards/text/infographics from evidences, no Active/Accepted labels. PNG snapshots `W2c.png`–`W2g.png` exported to the journey-v1.0.0 Wireframe snapshot folder and linked per §3 convention; Figma frames pending. |
| v1.0.14 | 2026-12-22 | Synced J-TFI-1.1 `SR-4.2.1` row with Product v1.8.8, SRS 0.3.9, and the `vietnam-symbol-list` assessment `go` decision (Option B): included benchmark indices (`asset_type='index'`), accepted ~586-ticker EODHD `VN` subset note, and persisted work-item attachment. |
| v1.0.13 | 2026-12-22 | Synced J-TFI-1.1 M-002 coverage note and table with Product v1.8.7, SRS 0.3.8, and the `vietnam-market-data-providers` assessment decision: updated SR-4.1.1 to on-demand market price/EOD retrieval (with absent bands marked unavailable), updated SR-4.2.1 to the admitted Vietnam symbol directory, and noted SR-4.1.2 (P1 fundamentals) deferral to Phase 2 `M-014`. |
| v1.0.12 | 2026-12-19 | Reconciled J-TFI-1.1 with M-002, IA v1.0.4 and SRS 0.3.7: aligned flowchart, sequence diagram, W2b provisional wireframe and 6-state table around one-shot user submission (no resubmit loop; provider fetch noted separately), Z2 compact symbol switcher + Z3 empty-state prompt, out-of-list source approval, `Accepted`/`Needs attention`/`Rejected` outcomes, mandatory received time + available source time (`vi-VN`), standalone **SR-9.1.3** / **SNR-3.2.2**, and web-link reference + structured metadata ingress (no scraping). Updated related-document versions. |
| v1.0.11 | 2026-12-19 | Aligned the J-TFI-1.1 SRS coverage table with SRS 0.3.7, including SR-4.2.1 and SR-4.4.4; removed obsolete unresolved wording and the M-002 Continue-to-Thesis wireframe element. |
| v1.0.10 | 2026-12-19 | Updated J-TFI-1.1 finishing states to accepted evidence visible in Z3 or stopped with an ingestion outcome, removing the Working Thesis and resubmission transition from M-002. |
| v1.0.3 | 2026-10-19 | Terminology only: the product doc is now Product (Product Definition and Specification), so "Spec §" pointers read "Product §". Header Owner is now the Product Owner role. No IA or journey change. |
| v1.0.2 | 2026-10-14 | Aligned to Spec v1.7.2: W4 checklist meaning; Fail keeps a Decision record, no Position; Phase 1 Monitoring is a light status cue on the Position (J-TFI-1.4, W6). Frames unchanged; see backlog #3. |
| v1.0.1 | 2026-10-08 | Fail wording aligned to Phan's 2026-10-08 decision: Fail keeps a Decision record (outcome Fail) and creates no Position (§3.7 W4 intent, §5). Frames unchanged. |
| v1.0.0 | 2026-09-25 | Cleanup release. ASCII frames replaced by snapshot images (release journey-v1.0.0), old ASCII moved to Appendix A. Precedence rule added (§1.2). Shell, chart and ontology rules replaced by pointers to IA §2.6 / §2.4 and Spec §4.6. Canonical zone, track and Thesis names. Fail = outcome, Revise = action. W6 → W3b "Thesis link" dropped (future frame, §6). Prototype-only links listed (§2.4). Step table split into steps + notes. Numbered sections; uniform header. |
| v0.8.2 | 2026-09-25 | Follow IA v0.9.1: Z1 column in all 8 frames shows the conceptual Dual-Track and Lifecycle groups with the active track and stage marked. |
| v0.8.1 | 2026-09-25 | Follow IA v0.9.0: single narrower Z1 sidebar; Z2 utilities slot; stage moves via Z3 CTAs. |
| v0.8.0 | 2026-09-25 | Pass → Position; Case = optional binder; Working Thesis; J-TFI journeys and W1–W6 frames. Supersedes `CONCEPTUAL_WIREFRAMES.md` (merged 2026-09-24) and journeys v0.6.0 (Pass-as-Case model retired). |

---

## Appendix A. Legacy ASCII frames (v0.8.2)

Kept for one version for reference only; superseded by §3 and removed in the next version. Text is as of v0.8.2 except the W6 line "Thesis (why we hold)" (the link was dropped in v1.0.0).

### A.1 W1 · Empty Adaptive Workspace shell

```text
+=========================================================================+
| TOP CHROME — Z2 CONTEXT                         [search · notif · acct] |
| [sym] [dom:—]                                                           |
+------------+--------------------------------------+---------------------+
|Z1 SIDEBAR  | Z3 PRIMARY (wide)                    | Z4 COMPANION        |
|DUAL-TRACK  | ( empty desk )                       | (empty aide)        |
|○ A Research| Place Core work here                 | Helps; does not     |
|○ B Portf.  |                                      | replace Core        |
|LIFECYCLE   |                                      | objects             |
|  Insights  |                                      |                     |
|  Thesis    |                                      |                     |
|  Decision  |                                      |                     |
|  Portfolio |                                      |                     |
+------------+--------------------------------------+---------------------+
```

### A.2 W2 · Insights landing (Working Thesis / Insights research)

```text
+=========================================================================+
| TOP CHROME — Z2 CONTEXT                         [search · notif · acct] |
| [VNM] [Insights]                                                        |
+------------+--------------------------------------+---------------------+
|Z1 SIDEBAR  | Z3 PRIMARY (wide)                    | Z4 COMPANION        |
|DUAL-TRACK  | * INSIGHT (active)                   | "Summarize FOL &    |
|● A Research| +-------------------------------+    |  foreign flow fo    |
|○ B Portf.  | | Evidence / cards              |    |  VNM..."            |
|LIFECYCLE   | | Provenance strip              |    |                     |
|> Insights  | +-------------------------------+    | (draft / explain    |
|  Thesis    | Next: build Working Thesis           |                     |
|  Decision  |                                      |                     |
|  Portfolio |                                      |                     |
+------------+--------------------------------------+---------------------+
```

### A.3 W2b · Insights + price chart anchor (Sandbox)

```text
+=========================================================================+
| TOP CHROME — Z2 CONTEXT                         [search · notif · acct] |
| [VNM] [Insights]                                                        |
+------------+--------------------------------------+---------------------+
|Z1 SIDEBAR  | Z3 PRIMARY (wide)                    | Z4 COMPANION        |
|DUAL-TRACK  | +-- market anchor (docked) -----+    | "Mark levels tha    |
|● A Research| | PRICE CHART  VNM              |    |  matter for this    |
|○ B Portf.  | +-------------------------------+    |  evidence..."       |
|LIFECYCLE   | * INSIGHT (active Core)              |                     |
|> Insights  | | Evidence / cards + provenance |    | (helps; chart is    |
|  Thesis    | Chart docks; Insight stays primar    |  not the product    |
|  Decision  | [ Continue to Working Thesis ]       |                     |
|  Portfolio |                                      |                     |
+------------+--------------------------------------+---------------------+
```

### A.4 W3 · Working Thesis + Multi-stance (still Sandbox)

```text
+=========================================================================+
| TOP CHROME — Z2 CONTEXT                         [search · notif · acct] |
| [VNM] [Working Thesis]                                                  |
+------------+--------------------------------------+---------------------+
|Z1 SIDEBAR  | Z3 PRIMARY (wide)                    | Z4 COMPANION        |
|DUAL-TRACK  | * WORKING / LIVING THESIS            | "Contrast Bull v    |
|● A Research| +---------------+---------------+    |  Bear catalysts.    |
|○ B Portf.  | | BULL stance   | BEAR stance   |    |                     |
|LIFECYCLE   | | claims / evid | claims / evid |    |                     |
|  Insights  | +---------------+---------------+    |                     |
|> Thesis    | Multi-stance != Dual-Track lanes     |                     |
|  Decision  | [ Go to Decision gate ]              |                     |
|  Portfolio |                                      |                     |
+------------+--------------------------------------+---------------------+
```

### A.5 W3b · Working Thesis + Multi-stance + price chart anchor (Sandbox)

```text
+=========================================================================+
| TOP CHROME — Z2 CONTEXT                         [search · notif · acct] |
| [VNM] [Working Thesis]                                                  |
+------------+--------------------------------------+---------------------+
|Z1 SIDEBAR  | Z3 PRIMARY (wide)                    | Z4 COMPANION        |
|DUAL-TRACK  | +-- market anchor (docked) -----+    | "Contrast Bull v    |
|● A Research| | PRICE CHART  VNM              |    |  Bear at these      |
|○ B Portf.  | +-------------------------------+    |  prices..."         |
|LIFECYCLE   | * WORKING THESIS (active Core)       |                     |
|  Insights  | | BULL stance  | BEAR stance    |    |                     |
|> Thesis    | Chart docks; Thesis stays primary    |                     |
|  Decision  | [ Go to Decision gate ]              |                     |
|  Portfolio |                                      |                     |
+------------+--------------------------------------+---------------------+
```

### A.6 W4 · Decision gate (promotion A→B)

```text
+=========================================================================+
| TOP CHROME — Z2 CONTEXT                         [search · notif · acct] |
| [VNM] [Decision·GATE]                                                   |
+------------+--------------------------------------+---------------------+
|Z1 SIDEBAR  | Z3 PRIMARY (wide)                    | Z4 COMPANION        |
|DUAL-TRACK  | +-- chart YIELDED (thin strip) -+    | "Walk checklist     |
|● A Research| | levels: inv / entry / stop    |    |  against Thesis…    |
|○ B Portf.  | +-------------------------------+    |                     |
|LIFECYCLE   | * DECISION / PRE-MORTEM GATE         |                     |
|  Insights  | [ ] Fund ↔ tech alignment named      |                     |
|  Thesis    | [ ] Levels as payload (travel)       |                     |
|> Decision  | [ ] Size vs book heat (peek only)    |                     |
|  Portfolio | [ ] Evidence / invalidation OK       |                     |
|            | [ Pass → Position ]  [ Revise ]      |                     |
|            | Portfolio risk unchanged until Pa    |                     |
+------------+--------------------------------------+---------------------+
```

### A.7 W5 · Fail / Revise · Working Thesis desk (no Position)

```text
+=========================================================================+
| TOP CHROME — Z2 CONTEXT                         [search · notif · acct] |
| [VNM] [Working Thesis] · no Position                                    |
+------------+--------------------------------------+---------------------+
|Z1 SIDEBAR  | Z3 PRIMARY (wide)                    | Z4 COMPANION        |
|DUAL-TRACK  | * WORKING THESIS (revise)            | "What failed the    |
|● A Research| Multi-stance still available         |  gate? Tighten      |
|○ B Portf.  | Fail ≠ Position                      |  invalidation…"     |
|LIFECYCLE   | Optional: park / archive later       |                     |
|  Insights  | Portfolio risk unchanged             |                     |
|> Thesis    |                                      |                     |
|  Decision  |                                      |                     |
|  Portfolio |                                      |                     |
+------------+--------------------------------------+---------------------+
```

### A.8 W6 · Portfolio after Pass · Position (+ optional Case)

```text
+=========================================================================+
| TOP CHROME — Z2 CONTEXT                         [search · notif · acct] |
| [VNM] [Position] [Portfolio] · optional [Case chip if linked]           |
+------------+--------------------------------------+---------------------+
|Z1 SIDEBAR  | Z3 PRIMARY (wide)                    | Z4 COMPANION        |
|DUAL-TRACK  | * POSITION (execution risk)          | "Restate stop &     |
|○ A Research| Holding / size / stop                |  pyramid rules..    |
|● B Portf.  | Carried levels from Decision Pass    |                     |
|LIFECYCLE   | Thesis (why we hold)                 |                     |
|  Insights  | Optional Case binder if linked       |                     |
|  Thesis    | Sandbox research preserved           |                     |
|  Decision  |                                      |                     |
|> Portfolio |                                      |                     |
+------------+--------------------------------------+---------------------+
```

---

*End of User Journeys with Wireframes · v1.0.13 · 2026-12-22*
