# Study: Flows and artifacts needed before an M-002 pitch

> **Status.** Non-authoritative study, updated 2026-12-18. Input for shaping a pitch linked to [M-002](../system/PRODUCT_SPECIFICATION.md#m-002). It is not a requirement, an ADR, a pitch, a technical design, or permission to implement.
>
> If this note disagrees with [Requirements Method and Governance](../system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md), the [system SRS](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md), or [ADR-SYS-004](../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md), those documents win.

Prepared for Phan Duy. Scope: what user workflows, application flows, data flows, and supporting artifacts an M-002 pitch needs, where each kind of fact should live, and how to produce them without creating a second authority.

## 1. Verdict

Do not start M-002 implementation, and do not write runtime or data-model detail into the pitch body. The Product Owner has selected the layered Approach C and clarified the intended M-002 product scope: the investor adds a Vietnam-listed symbol to Insights, enters or uploads supporting information for the adopted ELT ingestion path, then inspects the resulting data and provenance in Z3.

M-002 is described in Product §5.3 as Vietnam-first symbol intake and sourced evidence with provenance. The updated [J-TFI-1.1](../system/USER_JOURNEYS_WITH_WIREFRAMES.md) contains the proposed symbol-add, information-submission, ingestion-outcome, and Z3 evidence-display path. Existing SRS lines are relevant but incomplete: SR-4.2.1 covers symbol search/resolution; SR-4.1.1–4.1.2 cover provider retrieval; SR-4.4.1–4.4.3 cover Vietnam-first pipeline and provenance. None explicitly requires user-added symbols or uploaded/user-provided information. Do not claim full scope coverage until the symbol/add/upload coverage gap is handled through the SRS baseline process. OI-6 is resolved.

The useful split is already in this repository:

| Kind of fact | What it answers | Owner, once stable | Where it may be drafted first |
| --- | --- | --- | --- |
| User workflow | What the investor is trying to do, and what they can see | [User journeys](../system/USER_JOURNEYS_WITH_WIREFRAMES.md) | Pitch problem, as one story. Not a new workflow document |
| Acceptance scenario | The testable behaviour that closes a requirement | Slice `spec.md` Given/When/Then | Pitch "Done means" names the SRS lines only |
| Application flow | How containers collaborate for one architecturally relevant case | [Runtime and integration flows](../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md) | This study, or the slice `plan.md`, labeled candidate |
| Data flow and lineage | What data is, where it came from, and what may be stored | Data [policy](../domains/data/POLICY_AND_CONSTRAINTS.md) and [technical design](../domains/data/TECHNICAL_DESIGN.md); payload shape in an executable contract | This study as a vocabulary, not a schema |
| Decision | Why one provider, approval, or storage rule was chosen | ADR, only if the choice is architecture-significant | Pitch rabbit holes, until a decision is made |
| Delivery scope | What this bet will and will not build | `specs/pitches/M-002-<slug>.md`, then slice specs | Not the SRS, and not this study |

Recommended path remains Approach C: keep this study as non-authoritative context, shape one one-page pitch that cites M-002 and the approved SRS lines, then use a slice for testable acceptance. The journey's new diagram and wireframe are conceptual proposals, not locked UX or architecture. Keep runtime diagrams and lineage rules as candidates until a bet exists; promote stable behaviour after verification.

## 2. What the outside sources actually say

The pages below were read for this study. They are domain knowledge, not project requirements.

| Source | Useful claim for this project | What not to copy |
| --- | --- | --- |
| [arc42 §6 Runtime View](https://docs.arc42.org/section-6/) | Document a few architecturally relevant scenarios: important features, critical external interfaces, operations, and error paths. A numbered list, activity diagram, or sequence diagram is enough | Do not document every screen or every provider call |
| [arc42 tip 6-2](https://docs.arc42.org/tips/6-2/) and [tip 6-3](https://docs.arc42.org/tips/6-3/) | Prefer few, schematic scenarios over detailed ones | A full pipeline catalogue is not an architecture view |
| [C4 dynamic diagram](https://c4model.com/diagrams/dynamic) | A dynamic diagram shows one story, use case, or feature. Sequence style and collaboration style are equivalent. Use them sparingly | Do not add a dynamic diagram for every SR line |
| [W3C PROV Overview](https://www.w3.org/TR/prov-overview/) | Provenance is information about entities, activities, and people or software involved in producing data, used to judge quality, reliability, or trust. A useful framework covers identity, attribution, processing steps, access, provenance of provenance, reproducibility, versioning, procedures, and derivation | Do not adopt RDF, OWL, or PROV-XML as the storage format |
| [W3C PROV Primer](https://www.w3.org/TR/prov-primer/) | Separate three views: who was responsible (agent), which objects were derived (entity), and which steps ran (activity). Record time, role, and revision. Incomplete provenance is allowed and should be visible as incomplete | Do not require a full provenance graph before the first useful display |
| [Shape Up, chapter 6](https://basecamp.com/shapeup/1.5-chapter-06) | A pitch needs one specific problem story, an appetite, a solution people can see, rabbit holes, and no-gos. The solution should be concrete enough to judge, but not a wireframe | Do not treat Shape Up's breadboard as permission to put component design in this repo's pitch |

This repository already narrows Shape Up. [Governance §2.3](../system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md) says the pitch solution sketch is "IA zones, no tech", stays one page, and does not own requirements. References in a pitch are context, not the requirement chain. Given/When/Then belongs in the slice spec.

The methodology already assigns the same split. [Methodology §11.2](../study-hub/project-documentation-and-specification-methodology.md) gives user-visible obligations to the SRS, runtime workflows to `RUNTIME_AND_INTEGRATION_FLOWS.md`, domain realization to technical design, schema shape to contracts, and delivery scenarios to `specs/`. Research stays non-authoritative. [Methodology §12.1](../study-hub/project-documentation-and-specification-methodology.md) says start small and promote by need.

ISO/IEC/IEEE 29148 was not re-read for this note. The methodology already cites it as the stance for the master SRS. No ISO clause text is invented here. The ISO page fetch for this study did not return usable content.

## 3. Three different flow types

These words are often used as if they were one diagram. They are not.

Purpose: show that each later box answers a narrower question. A pitch may name the first box. It must not absorb the others.

```mermaid
---
title: "Flow Artifact Progression — User Workflow to Data Flow (Non-Authoritative Study)"
---
flowchart LR
  U["User workflow<br/>investor intent"] --> A["Acceptance scenario<br/>testable behaviour"]
  A --> R["Application flow<br/>containers at runtime"]
  R --> D["Data flow<br/>entities, derivation, storage"]
```

*Figure 1 — Non-authoritative study taxonomy distinguishing four narrowing flow types: a pitch may name the user workflow, while acceptance scenarios, runtime application flows, and data/lineage flows belong in downstream slice and domain artifacts.*

### 3.1 User workflow and scenario

A user workflow is the investor's intent and the product surface they move through. A scenario is one concrete story used to judge whether a solution fits.

For M-002, the existing story is already [J-TFI-1.1](../system/USER_JOURNEYS_WITH_WIREFRAMES.md): open a Workspace, pick a symbol, gather evidence in Insights, see provenance, keep both tracks visible, and do not create a Position. The journey does not say what the investor does when the source is missing, stale, or not allowed to be stored. Those are the missing scenarios. They are still product stories, not pipeline designs.

Candidate stories to shape, not to adopt as requirements:

| ID in this study only | Story | Why it matters |
| --- | --- | --- |
| UF-1 | The investor opens a Vietnam-listed symbol and can see the evidence's source and time before using it in a thesis | This is the J-TFI-1.1 outcome SR-4.4.3 must support |
| UF-2 | The source is missing, stale, or failed. The investor sees a degraded state, not a silent number | Stops the current yfinance fallback from looking like evidence |
| UF-3 | A source outside the pre-defined provider list is proposed for ingestion. The investor approves or rejects it before the data is accepted | Matches the ADR-SYS-004 provider approval decision |

UF-1 through UF-3 are labels in this study. They are not journey IDs and must not be copied into the SRS.

### 3.2 Application flow

An application flow shows how existing building blocks cooperate for one of those stories. arc42 and C4 both say to keep this set small. For M-002, three runtime cases are enough to discover the building blocks. More than that becomes a design document too early.

Candidate runtime cases:

| ID in this study only | Case | Building blocks it must name | Error it must include |
| --- | --- | --- | --- |
| AF-1 | Read evidence for one Vietnam symbol | Frontend Insights, Backend API, Data access, external source | Source timeout or empty result |
| AF-2 | Same evidence requested by the Agent | Agent tool boundary, the same Data access, the same provenance | Agent must use the same approved-provider or user-approved source path |
| AF-3 | Existing stored bar has no provenance | Read path, legacy `market_data` | Unclassified record is not presented as sourced evidence |

The current runtime document is a skeleton. Its planned "Data Access and Caching Flow" is the right future section. It should not be filled with these cases until one of them is stable enough to be architecture rather than a bet.

### 3.3 Data flow and provenance

A data-flow sketch shows movement: source, ingress, stored entity, display. Provenance is the record that lets someone judge that movement. W3C PROV is a good vocabulary for that record. It is not a requirement to implement the PROV stack.

Minimum vocabulary for M-002, mapped to words this project already uses:

| PROV idea | Plain meaning here | Already required in draft | Still open |
| --- | --- | --- | --- |
| Entity | The fact or bar shown in Insights | SR-4.4.2 records source, timestamp, confidence | What the stored object is |
| Activity | The ingress or refresh that produced it | "When external data enters Insights" | Whether refresh is in the first bet |
| Agent | The provider, adapter, or user who caused it | The pre-defined provider list or the user-approved source is recorded | Provider names remain outside the SRS; policy is in ADR-SYS-004 |
| Time | When it was generated or observed | Timestamp is required | Time zone and freshness window are not |
| Derivation | This display value came from that source payload | Not stated as a schema | Needed before persistence is allowed |
| Revision | A later payload does not overwrite history silently | Not stated | Needed before any backfill |
| Incomplete provenance | A record can say "unknown" instead of inventing a source | Not stated | Required for legacy rows |
| Provenance of provenance | Who recorded the attribution, and when | Not stated | Defer unless audit becomes in scope |

Confidence is not a PROV term. [OI-6](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md) is resolved: Phase 1 confidence means that an ingress record is valid and machine-readable in an accepted format (for example JSON, Excel/spreadsheet formats or a web link). The ingestion pipeline sets the state; it does not claim financial accuracy.

## 4. Where this project stands

| Need | Current home | State for M-002 |
| --- | --- | --- |
| Product outcome | Product §5.3 M-002 | Named. No pitch link |
| Testable obligations | SR-4.4.1–SR-4.4.3 | Draft. No slice coverage |
| Investor path | J-TFI-1.1, frame W2b | Provenance is named. Missing, stale, and forbidden-source stories are not |
| Runtime collaboration | `RUNTIME_AND_INTEGRATION_FLOWS.md` | Skeleton, version 0.0 |
| Lineage policy | `docs/domains/data/POLICY_AND_CONSTRAINTS.md` | Skeleton. Planned section 5 is "Data Lineage and Audit Trail" |
| Storage realization | `docs/domains/data/TECHNICAL_DESIGN.md` | Skeleton, version 0.0 |
| Pipeline decision | ADR-SYS-004 | Accepted ELT direction. A pre-defined provider list is used automatically; out-of-list sources require explicit user approval. Licensing is deferred |
| Payload shape | `docs/openapi.yaml` | No M-002 evidence contract yet |
| Agent Vietnam data | `specs/tool-system-m2b.3/` | Verified fixture-backed Agent capability. Not the Data Hub, and not production ingestion |
| Legacy read path | `src/core/data_manager.py` and market-data schema | Can fall back to yfinance and persist OHLCV without required provenance |

The Agent milestone M2B.3 must not be cited as delivery of Product milestone M-002. The research proposal on ELT and medallion layers is input to ADR-SYS-004. It is not the pitch scope. ADR-SYS-004 already excludes that proposal's gold-layer naming for Core identities.

## 5. Approaches

### Approach A — Put the flows in the pitch

Write user steps, sequence diagrams, and a data model into `specs/pitches/M-002-*.md`.

| For | Against |
| --- | --- |
| One file to read | Breaks the one-page pitch and "IA zones, no tech" |
| Fast to start | Pitch references are not requirements, so the flows would look authoritative and not be |
| | Agents would implement from the pitch instead of from a slice spec |

Use only the pitch's allowed ingredients: one problem story, appetite, zone-level sketch, rabbit holes, no-gos, and the SRS lines that "Done means".

### Approach B — Finish the long-lived documents first

Draft the runtime view, data policy, data technical design, and an OpenAPI evidence schema before shaping the pitch.

| For | Against |
| --- | --- |
| Clean homes for every flow | Methodology says promote by need, not before a bet |
| | Documents planned behaviour as if it were settled |
| | Blocks the pitch on design work the bet may cut |

Use this only for a fact that is already true and stable. The runtime file and both data documents are skeletons, so they are the destination, not the next edit.

### Approach C — Layered shaping, then promote

Recommended.

1. Keep this study as the non-authoritative catalogue.
2. Shape one pitch for M-002. The problem is UF-1, with UF-2 and UF-3 named as rabbit holes or no-gos, not as extra scope.
3. Solution sketch stays in IA zones: Insights shows provenance; the chart and thesis do not become the work.
4. After the pitch is a bet, the first slice spec carries the Given/When/Then. Its `plan.md` may hold one candidate sequence and one candidate provenance record.
5. After verification, promote only the stable residue: a short journey note if the product path changed, two or three runtime scenarios, a lineage rule in data policy, and the payload in a contract.

| For | Against |
| --- | --- |
| Matches governance and methodology | The first slice can proceed after OI-6 and provider approval are represented in the SRS/pitch |
| Keeps agents from treating research as scope | Needs a Product Owner pass on the pitch before specify |
| Small enough to re-shape | |

### Approach D — Specify from the research note

Run Spec Kit specify now, with this study or a `research.md` as the feature description.

| For | Against |
| --- | --- |
| Produces a spec quickly | SR-4.4 is still draft and provider/coverage gaps need resolution, but OI-6 is resolved |
| | No pitch exists, so the slice would have no appetite, no-gos, or Milestone link |
| | M2B.3 could be mistaken for the baseline to extend |

Not recommended as the next step.

## 6. Ownership map

Purpose: show promotion direction across M-002 shaping and post-verification documentation sync. A dashed line means a decision is opened from the pitch, not written into it.

```mermaid
---
title: "M-002 Artifact Ownership and Post-Verification Promotion Map (Non-Authoritative Study)"
---
flowchart TB
  subgraph now ["Now: non-authoritative"]
    Study["This study"]
  end
  subgraph bet ["After Product Owner shapes the bet"]
    Pitch["specs/pitches/M-002-*.md"]
    Slice["specs/NNN-*/spec.md"]
  end
  subgraph later ["After verification, smallest owner only"]
    Journey["User journeys"]
    Runtime["Runtime and integration flows"]
    Policy["Data policy"]
    Design["Data technical design"]
    Contract["Executable contract"]
    ADR["ADR, only for a new decision"]
  end
  Study --> Pitch
  Pitch --> Slice
  Slice --> Journey
  Slice --> Runtime
  Slice --> Policy
  Slice --> Design
  Slice --> Contract
  Pitch -.-> ADR
```

*Figure 2 — Artifact ownership and promotion direction for M-002 (non-authoritative study): solid arrows trace progression from study to pitch, slice spec, and post-verification long-lived owners; the dashed arrow indicates opening a new ADR from a pitch rather than embedding architecture decisions inside it.*

| Artifact | Conduct it how | Draft location | Stable owner | Must not own |
| --- | --- | --- | --- | --- |
| Problem story | One specific investor story, status quo versus better outcome | Pitch `Problem` | Journeys, only if the product path changes | SRS prose, ADR |
| Zone sketch | Fat-marker placement: where provenance appears in W2b / Z3 | Pitch `Solution sketch` | IA map, only if zones change | Component diagram |
| UX acceptance | Given/When/Then for the decided display, after a design row if one is needed | Slice `spec.md` | Slice spec until verified; then the smallest design or journey note | Pitch draft rows, `frontend/design-lab` |
| Runtime scenarios AF-1–AF-3 | One Mermaid sequence each, containers only, plus the failure path | Slice `plan.md`, labeled candidate | `RUNTIME_AND_INTEGRATION_FLOWS.md` | SRS, pitch body |
| Provenance record | Table of entity, activity, agent, time, derivation, and explicit "unknown" | Slice `data-model.md` | Data technical design for realization; contract for payload fields | A PROV-RDF store, unless a later ADR chooses it |
| Lineage and retention rules | Short policy statements: what may be stored, for how long, and what legacy rows mean | Pitch rabbit hole until decided | `POLICY_AND_CONSTRAINTS.md` | The ELT research proposal |
| Provider and approval | Pre-defined provider list plus explicit approval outside the list | ADR-SYS-004 | ADR plus source policy | SRS provider policy; not provider names in the pitch |
| Confidence | OI-6 resolved in SR-4.4.2 | SRS baseline | System SRS | A financial-accuracy score invented in a spec |
| Source register | Table of pre-defined providers, market, and approval state outside the list | Research or data policy | Data policy or the ADR that accepts the provider model | Hard-coded provider lists in the pitch |
| Degraded states | Catalogue: missing, stale, forbidden, source down | Slice spec | Contract error examples, plus runtime scenario AF-1 | Silent fallback |
| Legacy rows | Classify current `market_data` as unsourced. Do not backfill a fake source | Pitch no-go or rabbit hole | Data policy, then a runbook if migration is approved | A migration script before the decision |
| Observability | Which attribution failures must be logged or counted | Slice plan, if in appetite | Operations policy, after the behaviour exists | A new telemetry platform |
| Traceability | Pitch link in the M-002 roadmap cell; slice `srs_mapping` when a spec exists | `specs/pitches/` and `specs/spec-traceability.yaml` | Those files, updated together | Hand-written reverse links |

Notation, when a diagram is eventually promoted: Mermaid sequence for application flow, one abstraction level per diagram. A data-flow picture may be a small Mermaid flowchart. Do not use BPMN unless a human approval or recovery handoff is the point. Do not use color as the only status signal.

## 7. Other artifacts that are easy to miss

These are not extra flow types. They are the facts a pitch cannot honestly omit.

| Gap | Why the pitch must name it | Suggested treatment in the first bet |
| --- | --- | --- |
| OI-6 confidence | SR-4.4.2 now defines the Phase 1 confidence state | Resolve accepted format details in the contract/spec; do not turn confidence into a financial-accuracy score |
| Provider and user approval | ADR-SYS-004 now defines pre-defined providers and approval for sources outside the list | Keep the provider registry and approval path in scope or explicitly defer each outside-list source |
| yfinance already persisted | Current code can store bars without provenance | No-go: do not present those rows as sourced evidence; do not delete them in the pitch |
| Identity boundary | Market evidence may be shared reference data, not a per-user Core object | Rabbit hole. Do not assume ADR-SYS-001 applies unchanged, and do not decide it here |
| SR-4.4.3 display | "Display provenance" has no minimum fields | If the display is more than text, add a proposed pre-spec design row. Do not change DESIGN_LOCK |
| Traceability baseline | Specs register against a named SRS version | When a slice is created, set `baseline_version` to the SRS version actually in force. Do not hand-edit reverse traces |
| M2B.3 | Agents will see a verified Vietnam market-data spec | Rabbit hole: fixture-backed Agent tools are not the Data Hub |

## 8. Scope clarified by the Product Owner (not a pitch)

The scope direction is now broader than the study's original minimal UF-1 example:

1. The investor finds/adds a Vietnam-listed symbol to the active Insights work.
2. The investor enters or uploads supporting symbol information for the governed ELT ingestion path.
3. The investor inspects accepted resulting data and provenance in Z3 before continuing to the Working Thesis.

The updated [Product roadmap row](../system/PRODUCT_SPECIFICATION.md#m-002) and [J-TFI-1.1](../system/USER_JOURNEYS_WITH_WIREFRAMES.md) express this direction. The journey's wireframe remains proposed, not a design lock. Existing SRS items do not explicitly cover symbol attachment or user-provided/uploaded material, so the Product Owner and Requirements Lead must reconcile those lines before the pitch can claim full closure. OI-6 is resolved by the valid-and-machine-readable confidence state. ADR-SYS-004 defines the pre-defined provider list and user approval outside it; licensing is deferred and not an M-002 gate.

Approach C still applies: pitch at product level, acceptance in the slice, and architecture/data details in their owning docs when stable. This study does not create the pitch file or authorize implementation.

## 9. Next actions

| Order | Action | Owner | Not this |
| --- | --- | --- | --- |
| 1 | Review the updated M-002 scope and J-TFI-1.1 concept; decide whether it matches the intended bet | Product Owner | Treat this study as an authority |
| 2 | Add or clarify SRS lines for symbol attachment, user-provided/uploaded information, and ingestion outcomes; retain the resolved confidence and provider-approval decisions | Requirements Lead drafts; Product Owner approves; Architecture advises on ADR follow-ups | Let the pitch claim uncovered requirements |
| 3 | Shape `specs/pitches/M-002-<slug>.md` from the governance template and link it from the M-002 roadmap cell | Product Owner | Put sequences, schemas, or implementation layers in the pitch |
| 4 | If the Z3 intake presentation needs a design decision, run the UX-UI loop after pitch shaping and before specify | UX Designer; Product Owner decides | Treat the proposed wireframe as a lock or import `frontend/design-lab` into product code |
| 5 | Only after the pitch is a bet and the relevant SRS baseline is settled, specify the first slice | Delivery | Treat M2B.3 as M-002 |
| 6 | After verification, promote only stable residue into journeys, runtime flows, data policy/design, and contracts | Documentation sync | Copy this study into those documents unchanged |

## 10. Sources

- arc42, section 6, Runtime View: <https://docs.arc42.org/section-6/>
- C4 model, dynamic diagram: <https://c4model.com/diagrams/dynamic>
- W3C PROV Overview, 30 April 2013: <https://www.w3.org/TR/prov-overview/>
- W3C PROV Primer, 30 April 2013: <https://www.w3.org/TR/prov-primer/>
- Shape Up, chapter 6, Write the Pitch: <https://basecamp.com/shapeup/1.5-chapter-06>
- Project boundaries: [methodology §11.2](../study-hub/project-documentation-and-specification-methodology.md), [governance §2.3](../system/REQUIREMENTS_METHOD_AND_GOVERNANCE.md)
- Project inputs: [Product §5.3](../system/PRODUCT_SPECIFICATION.md#m-002), [SR-4.4](../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-1), [J-TFI-1.1](../system/USER_JOURNEYS_WITH_WIREFRAMES.md), [ADR-SYS-004](../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)

The ISO page consulted for this study did not return extractable text. No ISO requirement was added from it.
