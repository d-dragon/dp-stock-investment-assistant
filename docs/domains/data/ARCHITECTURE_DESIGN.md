# Data Domain — Architecture Design

> **Viewpoint:** ISO/IEC/IEEE 42010 static and information-boundary domain view; arc42 §5 Building Block View (Level 2) + §8 Cross-Cutting Provenance/Lineage; C4 Level 2–3 logical data platform structure.
>
> **Companion documents:** Concrete MongoDB collections, GridFS schemas, field definitions, `$jsonSchema` validators, indexes, idempotency mechanics, and Redis TTL conventions live in [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md). Retention, source-admission, lineage, backup, and licensing policies live in [POLICY_AND_CONSTRAINTS.md](./POLICY_AND_CONSTRAINTS.md). Runtime interaction sequences live in [RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md).

**Status labels:** `[Current]` implemented at baseline `c916b2b` · `[M-002]` authoritative initial pipeline slice, not yet built · `[Target: M-nnn]` planned direction for a named milestone · `[Future]` directional, unscheduled. Statements without an `[M-002]` label are target direction and create no current delivery obligation.

---

## 1. Document Control and Viewpoint

| Field | Value |
|-------|-------|
| Project | DP Stock Investment Assistant |
| Document Type | Domain Architecture Design |
| Domain | Data |
| Standards Stance | Aligned to ISO/IEC/IEEE 42010, arc42 §5/§8, and C4 Model (L2–L3) per [Documentation Methodology](../../system/DOCUMENTATION_AND_SPECIFICATION_METHODOLOGY.md#21-standards-stance--arc42--c4-mapping) (§2.1, §4–§5) |
| Technology Baseline | Logical medallion on MongoDB + Redis live cache path |
| Date | 2026-12-29 |
| Status | v1.3 — Authoritative M-002 data architecture (accepted upload files land in bronze raw storage with silver evidence extracted from bronze; EODHD directory/EOD conform directly to provider silver; non-accepted payloads discarded with short-term lightweight outcome metadata only; [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)). Generic platform scope (§2.1) stays target-labelled. |
| Baseline | `features/m002-data-hub-ingestion @ c916b2b` |

### 1.1 Stakeholders, Concerns, and Authority Boundaries

| Aspect | Declaration |
|--------|-------------|
| **Stakeholders** | Product Owner (scope, source policy, provenance trust), backend engineers (mutation ownership & repository boundary), frontend engineers (provenance display expectations), future M-003/M-014 implementers (schema stability) |
| **Concerns addressed** | Project-wide data-platform purpose and milestone staging; medallion layer boundaries and mutation ownership; governed ingestion pathways; bronze-vs-only-accepted reconciliation; conceptual provenance, lineage, and confidence; domain-to-data concept alignment; evolution path |
| **Owns** | Medallion layer definitions, layer-to-responsibility allocation, governed ingestion pathways, bronze reconciliation rationale, conceptual domain-to-data boundary mapping, evolution staging |
| **Must not own** | System requirements ([Master System SRS](../../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md)), product/roadmap meaning ([PRODUCT_SPECIFICATION.md](../../system/PRODUCT_SPECIFICATION.md)), API payload schemas ([docs/openapi.yaml](../../openapi.yaml)), runtime sequences ([RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md)), backend layering ([backend/ARCHITECTURE.md](../backend/ARCHITECTURE.md)), field-level schemas/indexes/validators ([TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md)), retention/licensing rules ([POLICY_AND_CONSTRAINTS.md](./POLICY_AND_CONSTRAINTS.md)) |

### 1.2 Authority Note

The [ELT data-pipeline research proposal](../../research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md) is **non-authoritative input** (its `ADR-DATA-001`..`003` remain Proposed). What governs is [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) (Accepted, amended 2026-12-18, 2026-12-19, 2026-12-29) and the [Master System SRS](../../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md). Adopted research concepts are reconciled explicitly in §4 and §9.1; if this document and `ADR-SYS-004` disagree, the ADR prevails.

---

## 2. Purpose and Scope

### 2.1 Generic Project Scope and Platform Purpose `[Target]`

The Data domain is the project's **data platform**: it acquires external and user-provided facts about Vietnam-first instruments, admits them only through governed ingress (approved provider list or explicit per-submission approval), conforms them into typed provenance-carrying records, curates analytical products from them, and serves interactive reads through a cached live path — so every Investment Core object (Insights, Thesis, Decision, Portfolio, Monitoring, Journal; [PRODUCT_SPECIFICATION.md](../../system/PRODUCT_SPECIFICATION.md) §4.3, §4.5) can cite where its facts came from, when they were observed and received, and how far they may be trusted. The data platform supports the Investment Core; it never replaces Core objects.

| Milestone | Data-Platform Concern (`[Target]` unless noted) |
|-----------|-------------------------------------------------|
| **M-002** | `[M-002]` Authoritative initial slice (§2.2, §5): symbol directory + on-demand EOD (provider silver), one-shot sourced evidence with provenance (accepted upload files in bronze raw storage with silver extracted from bronze; manual/link directly to silver), `investment_stages` lifecycle aggregate creation |
| **M-000-A** | Claim migration re-keying pre-auth visitor records to authenticated Auth0 ownership (`SNR-3.2.1`) |
| **M-003** | Accepted evidence matured into curated Insights with AI attribution (`SR-9.1.1`, `SR-9.1.2`); re-extraction from retained accepted-file bronze as curation requires |
| **M-005–M-007** | Thesis, Decision, and Position records referenced by `investment_stages`; Decision-gate atomicity resolved under `ADR-SYS-002` before M-006 |
| **M-010–M-012** | Monitoring drift inputs, event briefings, and Journal records |
| **M-013 / M-023** | AI memory records — explicitly excluded from gold marts (§3 rule 2) |
| **M-014** | Fundamentals / Company 360° (`SR-4.1.2`): conformed fundamentals silver; gold scoring begins |
| **M-015 / M-019 / M-021** | Industry 360°, macro drivers, micro-to-macro continuum inputs |
| **M-020 / M-022** | Drift/invalidation signals; custom multi-factor scoring (gold) |
| **M-024** | Global data extensibility beyond Vietnam-first instruments |
| **`[Future]`** | Document/PDF pathway + embeddings (gold-excluded), scheduled/bulk refresh (requires a new pitch), agent-triggered ELT, object-store bronze migration at scale, commercial licensing |

Platform invariants that hold at every milestone: governed source admission before content validation for off-list sources; mandatory provenance with observation times never invented; only accepted data persists or exposes as evidence; no silent fallback and no fabricated values; the Agent never writes data directly; session analyses, idea records, and vector memory are never gold marts or Core objects.

### 2.2 M-002 Authoritative Coverage `[M-002]`

M-002 is the **first functioning slice** of the medallion platform — designed so every M-002 entity, provenance rule, and quality gate carries forward into M-003 curation and M-014 fundamentals without breaking schema continuity. Where §2.1 or §4 describe broader target capabilities than §5, **§5 governs current M-002 delivery**.

Explicitly out of M-002 scope: PDF/OCR document ingestion, remote web-page scraping, scheduled/cron bulk refresh, agent-triggered ingestion, retry/dead-letter queues, interactive column-mapping wizards, saved custom allowlists, and company fundamentals (deferred to M-014).

---

## 3. Governing Rules (ADR-SYS-004 + SRS)

1. **Logical medallion on one store:** Raw (bronze) → conformed (silver) → curated (gold) share one operational store, separated logically by namespace, mutation ownership, validation gates, and lifecycle rules, paired with a cached live path for interactive reads ([ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)).
2. **Gold naming exclusion:** Session analyses, idea records, and vector memory are **not** gold marts and never replace a Working Thesis, Position, or Insight (`ADR-SYS-004`).
3. **Source admission before validation:** Automatic ingestion uses the pre-defined Vietnam-first approved provider list; off-list sources require explicit per-submission user approval prior to content validation (`SR-4.4.1`, [POLICY_AND_CONSTRAINTS.md](./POLICY_AND_CONSTRAINTS.md#4-source-policy)).
4. **Ingress confidence semantics:** Phase 1 confidence is positive only for a valid machine-readable provider payload, structured manual entry, accepted-format upload, or URL-validated link reference accompanied by structured metadata (no remote fetching/scraping). Confidence attests valid ingress, never financial accuracy (`SR-4.4.2`, `ADR-SYS-004`).
5. **Only accepted evidence persists and exposes:** Non-accepted user submissions are discarded with outcome and reason codes only in short-term lightweight metadata (`SR-4.4.3`, `SR-4.4.4`). Retained bronze files of accepted uploads are processing/lineage artifacts and are never displayed as evidence.
6. **Mandatory provenance:** Every silver record carries source, source posture (`predefined` | `user_approved`), and received/retrieved timestamp; observation or trading timestamps are recorded when available and never invented (`SR-4.4.2`, `SR-9.1.3`).
7. **No silent fallback or fabrication:** Governed paths never fall back silently to legacy Yahoo feeds, never invent exchange/board labels or Vietnam price bands, and never surface legacy unsourced records as evidence.
8. **Licensing deferred from M-002 gate:** Commercial/multi-user redistribution licensing is deferred to a later ADR; M-002 targets personal single-investor use under EODHD Free terms ([POLICY_AND_CONSTRAINTS.md](./POLICY_AND_CONSTRAINTS.md#7-licensing-and-redistribution)).

---

## 4. Medallion Architecture (Target and M-002 Slice)

Adopted from the ELT research proposal (§4–§10) and reconciled to [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md); full reconciliation trace is recorded in §9.1.

### 4.1 Principles (Reconciled)

- **Governed ELT over ad-hoc ETL:** Retain raw source artifacts so extraction logic can evolve and re-run without re-obtaining inputs. **M-002 reconciliation:** for user-uploaded files, machine-readable validation gates acceptance *before* bronze landing, ensuring retained bronze holds only accepted, processable inputs (§6). Admitted provider directory and EOD feeds conform directly to provider silver with operational sync/quota metadata (no raw provider-payload bronze in M-002).
- **One store, logical separation:** Bronze, silver, and gold reside logically on one MongoDB store using standard collections rather than rigid native time-series collections, avoiding cross-store operational overhead while keeping clear mutation boundaries.
- **Reactive ingestion, no agent-inline ELT:** Ingestion is triggered by operator sync, on-demand market fetches, or explicit user submissions — never inline inside an Agent turn. Scheduled bulk refresh is `[Future]` and requires a new pitch.
- **Decoupled live cache path:** Interactive legacy market/tool reads use Redis caching (labelled stale past freshness). On governed M-002 paths, EOD reads are cache-first against durable provider silver and **fail closed** past freshness, while the symbol directory may serve **stale-labelled** data on refresh failure.

### 4.2 Layers, Pathways, and Trust Boundaries

**Diagram scope (`transition-state`: `[M-002]` solid flows, `[Target]` dashed flows):** Illustrates how admitted provider data and user submissions move across logical medallion layers and the live cache path. Runtime sequences live in [RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md) §6–§7.

```mermaid
flowchart LR
  subgraph Sources["Governed Data Sources"]
    EODHD["Admitted Provider (EODHD)<br/>Directory & EOD [M-002]"]
    UF["User File Upload<br/>(Validated, Accepted) [M-002]"]
    UML["User Manual Entry /<br/>Link Reference (No Fetch) [M-002]"]
  end

  subgraph Store["MongoDB — One Store, Logical Medallion Layers"]
    BRONZE[("Bronze<br/>Accepted-File Raw Storage<br/>(Lineage Only, Never Displayed)")]
    SILVER[("Silver<br/>Conformed Provider &<br/>Accepted Evidence + Lifecycle")]
    GOLD[("Gold<br/>Curated Analytical Products<br/>[Target: M-014+]")]
  end

  CACHE[("Redis<br/>Live Read Cache<br/>[Current]")]

  EODHD -->|"Direct conformance<br/>(provider silver) [M-002]"| SILVER
  UF -->|"Raw landing after<br/>acceptance [M-002]"| BRONZE
  BRONZE -->|"Versioned extraction<br/>with lineage link [M-002]"| SILVER
  UML -->|"Direct conformance<br/>(no bronze) [M-002]"| SILVER
  SILVER -.->|"Curation & scoring [Target]"| GOLD
  SILVER -.->|"Ephemeral live reads [Target]"| CACHE
```

| Layer | Architectural Role | Contents & Status | Mutation Owner |
|---|---|---|---|
| **Bronze — Raw Landing** | Immutable, exact-fidelity source artifact enabling lineage and future re-extraction; **never displayed as evidence** | Accepted user-uploaded files with source metadata `[M-002]`; future unstructured document uploads `[Future]`. No non-accepted payloads, no `FAILED` records, and no raw provider-payload bronze in M-002 (§6) | Ingestion adapters only |
| **Silver — Conformed** | Parsed, typed, schema-validated, deduplicated, provenance-bearing records | Admitted symbol directory & EOD bars (provider silver), accepted user evidence (extracted from bronze for files; conformed directly for manual/link), `investment_stages` lifecycle aggregate `[M-002]`; fundamentals & indicators `[Target: M-014+]` | ELT & domain services via repositories |
| **Gold — Curated** | Aggregated or scored analytical marts | Market snapshots & multi-factor scoring `[Target: M-014+]`. Explicitly excludes session analyses, idea records, and vector memory (§3 rule 2). M-002 W2g KPI cards are UI derivations over accepted silver evidence, not persisted gold | Backend services (AI enriches, never owns Core meaning) |
| **Live Cache Path** | Ephemeral low-latency acceleration bypassing ELT; never source of truth | Legacy quote and tool caches `[Current]` | Market / agent services |

**Trust boundaries:** User-submitted files and metadata are untrusted input requiring edge safety checks, source-policy admission, machine-readable format/schema/symbol validation, and strict size capping before acceptance (concrete caps and validators live in [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md) §6). Provider APIs are admitted-source input checked for structure and numeric sanity. Corporate disclosures are semi-trusted `[Future]`.

**Platform & quality-gate posture:** No dedicated workflow orchestrator (e.g., Airflow/Dagster) is introduced; ingestion runs synchronously inside modular-monolith services or operator sync commands. One-shot terminal outcomes replace dead-letter queues, async worker polling, and partial-file acceptance in M-002. GridFS serves as the initial bronze binary mechanism inside MongoDB until batch volume warrants external object storage (`[Future]`; concrete schema and trade-off in [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#38-accepted-file-bronze-gridfs--raw_file_metadata-m-002)).

### 4.3 Service and Agent Integration Boundary

- All data access is mediated through repositories behind backend services; routes and the Agent never touch collections or bronze storage directly ([backend/ARCHITECTURE.md](../backend/ARCHITECTURE.md#4-c4-level-3--conceptual-building-blocks-and-dependency-rules)).
- Agent tools execute read-only queries against governed silver repositories (and future gold marts) via the thin tool gateway; the Agent never writes Core or evidence data directly.
- Future vector memory and agent refinement loops remain outside gold marts and outside Investment Core ownership (§3 rule 2); AI-assisted attribution (M-003) marks provenance without promoting AI output automatically into Core authority.

### 4.4 Conceptual Domain-to-Data Boundary Map

**Diagram scope (`transition-state`: `[M-002]` solid relationships, `[Target]` dashed relationships):** Maps conceptual product concepts ([PRODUCT_SPECIFICATION.md](../../system/PRODUCT_SPECIFICATION.md) §4) to logical Data-domain record families and layers. Concrete MongoDB collection names, foreign-key fields, and entity-relationship cardinality live in [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#21-domain-model--data-model-mapping) and [§3.4](./TECHNICAL_DESIGN.md#34-entity-relationships-m-002).

```mermaid
flowchart LR
  subgraph Product["Product Domain Concepts (Product §4)"]
    SYM["Instrument / Benchmark"]
    MKT["Market Price History (EOD)"]
    EV["Supporting Evidence"]
    PROV["Provenance & Confidence"]
    LIFE["Investment Lifecycle<br/>(Dual-Track, 6 Stages)"]
    CORE["Investment Core Objects<br/>(Case · Thesis · Decision · Position)"]
    INS["Curated Insight [Target: M-003]"]
    FUND["Fundamentals & Scoring [Target: M-014+]"]
  end

  subgraph Data["Logical Data Domain Entities"]
    D_SYM[("Symbol Directory<br/>(Provider Silver) [M-002]")]
    D_EOD[("EOD Price History<br/>(Provider Silver) [M-002]")]
    D_OPS[("Sync & Quota State<br/>(Operational) [M-002]")]
    D_BRZ[("Accepted-File Raw Artifact<br/>(Bronze, Lineage Only) [M-002]")]
    D_EV[("Accepted Evidence Store<br/>(Silver, Exposed) [M-002]")]
    D_META[("Lightweight Outcome Metadata<br/>(Operational, Not Evidence) [M-002]")]
    D_STG[("investment_stages Aggregate<br/>(Silver Lifecycle) [M-002]")]
    D_FUT[("Fundamentals Silver &<br/>Analytical Gold [Target]")]
  end

  SYM --> D_SYM
  MKT --> D_EOD
  D_OPS -.->|"Governs sync & budget"| D_SYM
  D_OPS -.->|"Governs budget"| D_EOD
  EV -->|"Accepted"| D_EV
  EV -->|"Accepted file raw copy"| D_BRZ
  D_BRZ -->|"Versioned extraction"| D_EV
  EV -.->|"Non-accepted: discarded,<br/>outcome + reason only"| D_META
  PROV -.->|"Mandatory on every silver record"| D_EV
  PROV -.-> D_EOD
  PROV -.-> D_SYM
  LIFE --> D_STG
  D_EV -->|"Linked to lifecycle instance"| D_STG
  D_STG -.->|"References only; never replaces"| CORE
  INS -.->|"Consumes accepted evidence [Target]"| D_EV
  FUND -.-> D_FUT
```

---

## 5. M-002 Initial Pipeline (Authoritative Slice) `[M-002]`

Step-by-step runtime sequences live in [RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md) §6–§8; concrete schemas, indexes, and gates live in [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md) §3–§6.

### 5.1 Governed Sources and Layer Landing

| Source | Trigger / Pathway | Layer Landing | Governing |
|---|---|---|---|
| **EODHD Symbol Directory** | Operator-triggered sync under quota discipline | Provider silver directory + operational sync/quota state (no raw provider bronze) | `SR-4.2.1`, `ADR-SYS-004` |
| **EODHD EOD Market Data** | On-demand, cache-first, quota-checked (up to 1 year, incl. benchmark indices) | Provider silver EOD history + provenance (no raw provider bronze; fail-closed past freshness) | `SR-4.1.1`, `ADR-SYS-004` |
| **User Manual Entry** | One-shot submission, source-policy gated | Conformed silver evidence directly on acceptance (already structured; no bronze artifact needed) | `SR-4.4.1`–`SR-4.4.4`, `SR-9.1.3` |
| **User File Upload (`.json`/`.csv`/`.xlsx`)** | One-shot submission, source-policy gated + pre-acceptance machine-readable validation | If accepted: bronze raw artifact → versioned extraction to silver evidence with lineage link. If non-accepted: payload discarded, outcome + reason only in lightweight metadata | `SR-4.4.1`–`SR-4.4.4`, `ADR-SYS-004` |
| **User Web-Link + Structured Metadata** | One-shot submission, source-policy gated; **never fetched or scraped** | Conformed silver reference directly on acceptance (nothing fetched to land in bronze) | `SR-4.4.2`, `ADR-SYS-004` |

### 5.2 Investment Lifecycle Aggregate (`investment_stages`)

`investment_stages` realizes the 6-stage Dual-Track Investment Lifecycle per `(owner, symbol)` instance. M-002 creates the aggregate at `insights` (Track A), sets current focus, and links accepted evidence to it; transitions ship with M-005–M-012. Stored stage and track are authoritative and are never derived at read time from Core object references, evidence presence, history replay, URL state, or UI state. Thesis ≠ Position ≠ Case is preserved: Core objects are referenced, never replaced. Aggregate schema and transition table: [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#4-investment_stages--lifecycle-realization-m-002).

### 5.3 M-002 Realization Handoff Index

Each architectural commitment in this slice is realized in [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md) and [POLICY_AND_CONSTRAINTS.md](./POLICY_AND_CONSTRAINTS.md):

- **Directory & EOD provider silver:** [TECHNICAL_DESIGN.md §3.1–§3.2](./TECHNICAL_DESIGN.md#31-symbols--silver-directory-sr-421)
- **Accepted-only silver evidence & accepted-file bronze:** [TECHNICAL_DESIGN.md §3.3](./TECHNICAL_DESIGN.md#33-evidence--silver-accepted-only-sr-913-sr-444), [§3.8](./TECHNICAL_DESIGN.md#38-accepted-file-bronze-gridfs--raw_file_metadata-m-002)
- **Lightweight outcome metadata (non-accepted discard):** [TECHNICAL_DESIGN.md §3.5](./TECHNICAL_DESIGN.md#35-lightweight-ingestion-metadata-m-002), [POLICY_AND_CONSTRAINTS.md §5](./POLICY_AND_CONSTRAINTS.md#5-data-lineage-and-lightweight-ingestion-metadata)
- **Lifecycle aggregate & transition contract:** [TECHNICAL_DESIGN.md §4](./TECHNICAL_DESIGN.md#4-investment_stages--lifecycle-realization-m-002)
- **Validation, indexing, idempotency, quality gates & retention:** [TECHNICAL_DESIGN.md §3.6–§3.7, §5–§9](./TECHNICAL_DESIGN.md#36-schema-validation-strategy-reconciled-elt-extraction), [POLICY_AND_CONSTRAINTS.md §2–§8](./POLICY_AND_CONSTRAINTS.md#2-consistency-and-durability-policy)

---

## 6. Bronze Reconciliation: Only-Accepted vs Raw Landing

The non-authoritative ELT research proposal appends every raw submission to bronze first, marking failures `FAILED` and routing bad rows to a dead-letter queue. However, `SR-4.4.4` prohibits persisting or exposing non-accepted user submissions as evidence and mandates one-shot terminal outcomes. Retaining unapproved, corrupt, or invalid user files would conflict with `SR-4.4.4` and introduce unnecessary PII and licensing retention risk.

[ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) reconciles both goals for M-002 through **accepted-file bronze landing**:

1. **Validate before acceptance, land after acceptance:** Machine-readable validation runs in memory prior to acceptance. Only an **accepted** uploaded file lands exact-fidelity in bronze raw storage, and silver evidence is extracted from it by a versioned transform within the same one-shot submission.
2. **Non-accepted submissions are discarded:** A `needs_attention`, `rejected`, or source-rejected user payload is never landed in bronze, never marked `FAILED`, never dead-lettered, and never partially accepted. Only outcome and reason codes are returned and recorded in short-term lightweight outcome metadata (no heavy audit trail in the short term).
3. **Bronze is lineage storage, never evidence display:** No UI list, preview, or evidence read exposes raw bronze artifacts. Only conformed silver evidence persists and exposes as evidence (`SR-4.4.4`).
4. **No bronze for manual, link, or M-002 provider silver:** Manual entries are already structured and conform directly to silver; link references are never fetched; EODHD directory/EOD feeds conform directly to provider silver with operational sync/quota metadata (no raw provider-payload bronze collection in M-002).
5. **Cascade retention:** Accepted-file bronze lives and dies with its linked silver evidence so lineage never dangles (research 90-day auto-prune is not adopted under live evidence; [POLICY_AND_CONSTRAINTS.md §3](./POLICY_AND_CONSTRAINTS.md#3-retention-and-expiration-rules)).

---

## 7. Provenance, Lineage, and Confidence (Conceptual)

- **Provenance on every silver record:** Source attribution, admission posture (`predefined` vs `user_approved`), mandatory received/retrieved timestamp, optional observation/trading timestamp (explicitly unavailable when absent, never invented), positive ingress confidence, and owner scope for user-owned records.
- **End-to-end M-002 lineage:** Provenance fields + payload checksum + lightweight outcome metadata, plus — for accepted file uploads — a mandatory **silver → bronze lineage link** paired with the **extraction transform version** so future curation or re-extraction can trace and reprocess retained bronze artifacts cleanly.
- **Presentation rules:** Provenance renders with Vietnamese locale formatting and explicit unavailable cues (`SR-4.4.3`); status badges never display raw `Active`/`Accepted` labels ([DDR-004](../frontend/design-decisions/DDR-004-b3-d1-evidence-desk.md)). Field-level schema: [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#33-evidence--silver-accepted-only-sr-913-sr-444).

---

## 8. Evolution Path

| Stage | Data Platform Evolution |
|-------|-------------------------|
| **M-002 (Current Target)** | Provider silver (directory + fail-closed EOD), one-shot evidence (accepted-file bronze → silver extraction; manual/link direct to silver; non-accepted discard with lightweight metadata), quota ledger, `investment_stages` aggregate |
| **M-003** | Curated Insights consuming stable accepted-evidence identifiers with AI-assisted attribution (`SR-9.1.1`, `SR-9.1.2`); optional re-extraction tooling from retained accepted-file bronze |
| **M-000-A** | Claim migration re-keying visitor-partitioned records (silver evidence, accepted-file bronze metadata, `investment_stages`) to authenticated Auth0 ownership (`SNR-3.2.1`) |
| **M-014** | Company 360° fundamentals (`SR-4.1.2`): conformed fundamentals silver and initial analytical gold scoring reusing M-002 adapter, quota, and provenance patterns |
| **Phase 2–3** | Monitoring drift inputs, Industry 360°, macro drivers; scheduled refresh introduced only via a dedicated pitch |
| **Future** | Unstructured PDF/document pathway + vector embeddings (gold-excluded), broader exchange coverage, commercial licensing ADR, external object storage for bronze at scale, streaming/feature store |

---

## 9. Traceability and Research Reconciliation

| Requirement / Decision | Addressed In |
|---|---|
| `SR-4.1.1` (Governed EOD) | §5.1, §5.3 |
| `SR-4.2.1` (Symbol directory & lifecycle attach) | §5.1, §5.2 |
| `SR-4.4.1` (Source policy) | §3 rule 3, §5.1 |
| `SR-4.4.2` / `SR-4.4.3` (Provenance & display) | §3 rules 4 & 6, §7 |
| `SR-4.4.4` (Only-accepted persistence/exposure) | §3 rule 5, §6 |
| `SR-9.1.3` (Basic accepted evidence) | §4.4, §5.1, §7 |
| `SNR-3.2.2` / `SNR-3.3.1` / `SNR-4.1.1` | §4.2, §5.3, §8 |
| [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) | §3, §4, §6 |

### 9.1 ELT Research Extraction Trace

Source: [DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md](../../research/DATA_PIPELINE_PROCESS_ELT_RESEARCH_AND_PROPOSAL.md) (non-authoritative input, §1.2).

| Research Section | Adopted / Routed To | Disposition & Reconciliation |
|---|---|---|
| §4 Principles (ELT, one store, reactive, live path) | This doc §4.1 | Adopted as reconciled: accepted-file-only bronze after validation (§6), no cron in M-002, no silent Yahoo fallback, fail-closed governed EOD |
| §5 Boundaries, pathways, trust | This doc §4.2 | Adopted with source-admission gate added before validation (`SR-4.4.1`) and M-002 size caps in [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md#6-quality-gates-m-002-instantiation) |
| §6 Medallion layers | This doc §4.2, §4.4 | Adopted as reconciled: bronze holds accepted uploads only in M-002; gold-layer exclusion enforced (`ADR-SYS-004`) |
| §7 Runtime flows | [RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md) §6–§9 | Not duplicated here; async worker/queue flow rejected for M-002 one-shot outcomes |
| §8 Storage, schema, index, retention | [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md) §3.6–§3.8, §8 | Adopted as reconciled: provider silver (`symbols`/`eod_bars`), GridFS for accepted uploads only, 90-day bronze auto-prune not adopted under live evidence |
| §9 Repository, agent, vector | This doc §4.3 | Adopted; agent write-back to gold/Core rejected (§3 rule 2) |
| §10 Idempotency, DLQ, observability | [TECHNICAL_DESIGN.md](./TECHNICAL_DESIGN.md) §5.1, §6–§6.1 | Idempotency & quality gates adopted; DLQ, `FAILED` bronze, and partial success rejected for M-002 (§6) |
| §11 Option analysis | This doc §4.1–§4.2 (rationale) | Lakehouse deferred and ad-hoc polling rejected (rationale only) |
| §13 `ADR-DATA-001`..`003` | This doc §4, §6 | Remain Proposed; `ADR-SYS-004` governs instead (promotion/retirement open) |

---

## 10. Revision History

| Version | Date | Author | Notes |
|---------|------|--------|-------|
| 1.0 | 2026-12-28 | Muse (researcher/assistant), PO decisions D1–D9 applied | Created per D8 M-002 targeted/scoped promotion: medallion target + M-002 initial pipeline. |
| 1.1 | 2026-12-29 | Muse (researcher/assistant) | Refinement steps 3–4: generic project scope target-labelled (§2.1), M-002 authoritative coverage (§2.2), ELT research extraction reconciled (§4, §6, §9.1), domain-to-data diagram (§4.4), consistency pass (stored stage/track authoritative, provider silver-adjacent, W2g KPI not gold). |
| 1.2 | 2026-12-29 | Muse (researcher/assistant), Emily D1/C5 reconciliation | Accepted user files land bronze GridFS (`fs.files`/`fs.chunks` + `raw_file_metadata`) after machine-readable validation; silver `evidence` extracted from bronze with lineage FK + transform version; non-accepted payloads discarded with lightweight outcome metadata only (no heavy audit short-term). |
| 1.3 | 2026-12-29 | Antigravity | Methodology §9.2/§9.3/§11.2 refinement: lifted to conceptual domain-architecture abstraction (relocated collection/field/index/threshold specifics cleanly to `TECHNICAL_DESIGN.md`), upgraded Medallion and Domain-to-Data Mermaid diagrams with §9.3 scope captions and state labels, converted `/docs/...` paths to repository-relative links, and replaced internal workshop shorthand in normative prose with ADR/SRS references. |
