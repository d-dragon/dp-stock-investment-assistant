# Product Definition and Specification

| Field | Value |
|---|---|
| Document | Product Definition and Specification (short name: Product) · DP Stock-Investment Assistant |
| Version | v1.8.11 |
| Date | 2026-12-29 |
| Status | Working source of truth · ontology frozen 2026-09-24 |
| Owner | Product Owner |
| Related | [IA map v1.0.4](./CONCEPTUAL_IA_MAP.md) · [Journeys v1.0.19](./USER_JOURNEYS_WITH_WIREFRAMES.md) · [Capabilities charter](./PRODUCT_CAPABILITIES%5BReserved%5D.md) (2026-09-03) |

---

> **Core Thesis**  
> DP Stock is a **Cognitive AI-powered Investment Workspace** built from two cooperating layers:
> - a **Platform** (Workspace, AI Agents + Memory, Data/Information) that enables work, and
> - an **Investment Core** of complementary domains (Insights, Thesis + Principles, Decision + Journal, Portfolio, Monitoring) that holds investment meaning.
>
> Work moves from a **Working Thesis** in the Research Sandbox through an explicit **Decision gate**. **Pass** creates a **Position** on the Execution Portfolio; **Fail** keeps a Decision record (outcome Fail), creates no Position, and the user revises. An **Investment Case** is an optional narrative binder, never required (rules: §4.6).
>
> The product's job is to make the investment path (Insights → Thesis → Decision → Portfolio → Monitoring → Journal) visible, disciplined, and continuously improved through an Intelligence Loop.

---

## 0. Vision alignment *(working freeze)*

> **Purpose.** Fix how this document relates to the [Capabilities charter](./PRODUCT_CAPABILITIES%5BReserved%5D.md) ("Product Vision and Core Capabilities", `docs/system/PRODUCT_CAPABILITIES[Reserved].md`), so vision → IA → UX work has one trusted working document.\
> **Rule.** Prefer this document for product vision, model and concepts. The charter is complementary material to merge into this document later, not a parallel backlog or a second source of truth.

### 0.1 Document roles

| Document | Role now | Later |
|---|---|---|
| **This Product Definition and Specification** | Trusted working doc for the vision statement, product model, personas, lifecycle, Phase intent and conceptual IA/UX; owns the glossary (§0.2) and the ontology (§4.6) | Continues as the product source of truth |
| **[Capabilities charter](./PRODUCT_CAPABILITIES%5BReserved%5D.md)** | North-star capability charter (obstacles, pillars, VN microstructure depth, 360° lenses, workspace metaphors) | Fold useful content into this document as appendices or capability notes; retire dual-truth usage |
| **[IA map](./CONCEPTUAL_IA_MAP.md) / [Journeys](./USER_JOURNEYS_WITH_WIREFRAMES.md)** | Own zones and the layout lock (IA) and journeys, steps and frames (Journeys) | Follow this document |
| **README / SRS / FE engineering docs** | Portal, requirements pool, implementation | Out of scope for this conceptual lane |

### 0.2 Glossary *(the only glossary; other docs point here)*

| Term | Meaning in this document | Do not confuse with |
|---|---|---|
| **Product** | Short name for this document, the Product Definition and Specification | A spec-kit `spec.md` (a slice spec) |
| **Milestone** | A roadmap row in §5.3 with a stable ID `M-nnn`; the unit of the delivery plan | A spec-kit slice; a pitch |
| **Platform** | Workspace + AI/Memory + Data; enables work, does not own investment meaning | The whole product |
| **Layer** | In this document, only the two product layers: Platform and Investment Core. The architecture's five layers are a separate, technical view (architecture overview) | Architecture layers |
| **Investment Core** | Insights, Thesis + Principles, Decision + Journal, Portfolio, Monitoring | Chat UI alone |
| **Thesis** | The reasoned investment argument, and the name of the workspace stage where it is built | Position; Case |
| **Working Thesis** | The Thesis before Pass: the Sandbox research state (also after Fail → Revise) | A Position; an early Case |
| **Thesis (why we hold)** | The Thesis after Pass, attached to the Position as the reason it is held | A new object; the Position itself |
| **Living Thesis** | Capability name only: a versioned, evolving Thesis with parallel Bull/Bear stances (Multi-stance). Not a stage and not a state | A stage in the flow |
| **Multi-stance** | Parallel reasoned views inside one Thesis (at least Bull / Bear) | Dual-Track |
| **Decision gate** | Explicit promotion gate (pre-mortem checklist) between Track A and Track B | A state of the Thesis |
| **Pass / Fail / Revise** | Pass and Fail are the Decision gate outcomes; Revise is the action taken after Fail (no separate Fail button; §4.6) | Buttons for every outcome |
| **Position** | Track B execution-risk object created by Pass (size, stop, official book) | The Thesis argument; the Case |
| **Investment Case** (Case) | Optional narrative binder / dossier thread grouping related Core objects when the user wants one story; can start any time (often at Thesis); not born at Pass; not the Position; never required | A Pass object; a mandatory container |
| **Case-on / Case-off** | Whether the current work is linked to a Case; the Case chip shows only when Case-on | Pass / Fail |
| **Investment Lifecycle** | Product lifecycle of 6 stages: Insights → Thesis → Decision → Portfolio → Monitoring → Journal; the workspace shows 4 of them in Phase 1 (mapping in §4.5) | A single screen or feature |
| **Dual-Track** | Two cooperating tracks, both always present: **Track A · Research Sandbox** (short: Sandbox) and **Track B · Execution Portfolio** (short: Portfolio); charter §5.1 | Multi-stance |
| **Adaptive Workspace** | Conceptual multi-surface environment that preserves context across Core domains | A specific FE stack or component library |
| **Zones Z1–Z4** | Z1 Left sidebar · Z2 Top chrome · Z3 Main workspace · Z4 AI companion; defined and locked in IA §2 | Screens, routes, components |
| **Intelligence Loop** | Outcomes and the Journal feed learning back into the Thesis and Memory | An autonomous mentor product in Phase 1 |
| **TFI** | Techno-Fundamental Investor, the primary persona (§0.3) | — |

### 0.3 Primary persona for Phase intent

- **Primary journey owner: Techno-Fundamental Investor (TFI)** (secondary aliases: Compounder / Swing-to-Invest). Picks businesses on fundamentals, times entries, adds and stops with technical analysis, and works AI-native.
- **"Techno" has two meanings on purpose:**
  1. **Technical analysis** (chart, volume, structure) for entries, adds and stops, while fundamentals decide *what* to own.
  2. A **technology-adopting investor** who deliberately uses AI abilities (agents, evidence gathering, memory, pre-mortem support) across their investment life.

  The AI meaning does not change the Decision gate, whose check stays fundamental ↔ technical alignment. Later sections use TFI.
- **Process variant:** Active Retail Investor (same path; heavier writing and Case use).
- **Learning variant:** Learning Investor (more guidance later; not the Phase 1 center).

### 0.4 Phase 1 conceptual cut line *(what we prove next)*

**In (skeleton path):** one Adaptive Workspace with Dual-Track separation; the user moves Insights → Working Thesis → Decision gate → Portfolio; Pass creates a Position, Fail keeps a Decision record (outcome Fail) and creates no Position (§4.6); the Case stays optional; evidence and provenance are first-class; Multi-stance lives inside the Thesis.

**Out of Phase 1 conceptual scope** (charter backlog until this document pulls them in): the full Gen-UI artifact set, Behavioral Mentor and deep risk coaching, proactive long-term memory and autonomy, the full 360° knowledge graph, community and social surfaces, global/US depth beyond the Vietnam-first foundation.

**Gate for any charter capability ask:** does it make Insights → Thesis → Decision → Portfolio more *completable and understandable* for a Vietnamese retail user in this phase? If not, keep it on the charter backlog; it is not Phase 1 in this document.

### 0.5 Conceptual product shape *(IA seed, not implementation)*

```text
Adaptive Workspace (Platform · Workspace)
├── Lifecycle orientation across the Investment Core
│     Insights → Thesis → Decision → Portfolio  (+ Monitoring / Journal later)
├── Dual-Track: Track A · Research Sandbox | Track B · Execution Portfolio (both visible)
├── Optional Investment Case chip / thread (Case-on / Case-off), binder only
├── Main workspace for the active domain object
└── AI companion (supports; not the whole product)

Pre-Pass (Sandbox): Insights and/or Working Thesis, no Position yet
Pass: creates a Position on Portfolio; the Thesis attaches as why we hold
Fail: Decision record kept (outcome Fail), no Position; Revise the Working Thesis in the Sandbox
Case: optional narrative binder at any time, not born at Pass
```

> **Spatial shell.** Zones and the layout lock are owned by the IA map: see [IA map §2.6](./CONCEPTUAL_IA_MAP.md) (Z2 Top chrome with context + utilities slot; Z1 Left sidebar left of Z3; Z3 Main workspace + Z4 AI companion) and IA §2.4 for the Sandbox chart lock.

### 0.6 Related docs and status

1. **IA map v1.0.0** (done): [`CONCEPTUAL_IA_MAP.md`](./CONCEPTUAL_IA_MAP.md): zones, layout lock, domain placement.
2. **Journeys v1.0.0** (done): [`USER_JOURNEYS_WITH_WIREFRAMES.md`](./USER_JOURNEYS_WITH_WIREFRAMES.md): J-TFI-1 (Pass → Position) and J-TFI-2 (Fail → Revise), 8 frames as snapshot release journey-v1.0.0.
3. **Charter merge** (open): select content from the [Capabilities charter](./PRODUCT_CAPABILITIES%5BReserved%5D.md) into this document; keep one working truth (§7).

---

## 1. Product Vision

### 1.1 Problems We Solve

Vietnamese retail investors and active traders face four structural problems:

| Problem | Description | Consequence |
|---------|-------------|-------------|
| **Information Asymmetry** | Fragmented, low-signal data; hard to separate noise from evidence | Poor research quality, reactive decisions |
| **Cognitive Overload** | Too many tabs, tools, and mental models; no single workspace | Abandoned theses, inconsistent process |
| **Single-Lens Myopia** | Analysis trapped in one perspective (technical, fundamental, or sentiment) | Blind spots and confirmation bias |
| **Emotional & Process Drift** | No persistent record of reasoning; outcomes rarely feed back into process | Repeated mistakes, no compounding skill |

### 1.2 Vision Statement

> Build the **Cognitive AI Workspace** for Vietnamese retail investors and active traders — a system where Platform capabilities (Workspace, AI + Memory, Data) enable a multi-domain Investment Core (Insights, Thesis, Decision + Journal, Portfolio, Monitoring). Users work along a clear **lifecycle** (Insights → Working Thesis → Decision gate → Position on Portfolio, then Monitoring and Journal). The optional Investment Case can bind those objects into one story but does not own the lifecycle (§4.6). The system improves through an Intelligence Loop.

### 1.3 Goals

| Horizon | Goal |
|---------|------|
| **Near-term (MVP)** | A user can work Insights → Working Thesis → Decision gate → Portfolio, with Decision gate outcomes per §4.6. |
| **Medium-term (v1–v1.5)** | Monitoring, Journal, and learning signals close the loop; domains complement each other with clear contracts. |
| **Long-term (v2+)** | The system becomes a proactive partner across many Cases and domains, compounding user skill via Memory. |

### 1.4 Strategy

1. **Vietnam-first, globally extensible** — Start with high-quality local data, provenance, and market microstructure; design data layer for later expansion.
2. **Complementary domains over single-root rigidity** — Investment Core domains support one another; the Position is the post-Pass execution object and the Investment Case an optional binder across domains (§4.6).
3. **Lifecycle as a path across domains** — Prefer finishing the closed path (Insights → … → Journal) over isolated tools.
4. **Progressive intelligence** — Ship skeleton first, then layer AI assistance, memory, and autonomy.
5. **Process over prediction** — Optimize for better decision process and reduced bias, not for “beating the market” claims.

### 1.5 Product Principles

```text
1. Complement over containment  → Domains reference each other; avoid forcing every object under one parent.
2. Platform enables, Core means → UX, AI, and Data serve Investment Core; they do not define investment logic.
3. Case is a thread, not a god  → The Case is an optional binder; Pass creates the Position, Fail creates no Position (§4.6); never require a Case.
4. Lifecycle integrity           → The path Insights → Thesis → Decision → Portfolio → Monitoring → Journal must remain coherent.
5. Evidence over opinion         → Provenance and confidence are first-class.
6. Dual-Track workspace          → Separate Track A · Research Sandbox from Track B · Execution Portfolio; promote only via the Decision gate.
7. Multi-stance Thesis           → Bull and Bear (or alternative) views stay available on the Thesis (Living Thesis capability).
8. Closed-loop learning          → Outcomes and Journal feed Thesis quality and personal Memory.
9. Cognitive respect             → Reduce load; preserve context; make the next action obvious.
10. Lean delivery                → Ship the skeleton, then deepen. Avoid premature sophistication.
```

---

## 2. Product Abstraction

### 2.1 Primary Personas

| Persona | Description | Primary Jobs-to-be-Done |
|---------|-------------|-------------------------|
| **Active Retail Investor** | Holds 5–30 positions, researches independently, values process | Build coherent investment work across domains; reduce emotional decisions |
| **TFI** (primary; see §0.3) | Long-term business conviction (moats, pricing power, balance-sheet solvency, capital-allocation discipline) paired with tactical technical execution (market structure, VSA, Wyckoff, Volume Profile / VWAP, Stage Analysis per Minervini / O'Neil) for entries, pyramids and strict stops | Build a Thesis with Multi-stance evidence; time entries, exits and pyramids with structure and volume; promote Sandbox work to the Portfolio only via the Decision gate; journal process quality |
| **Learning Investor** | Newer to structured investing; wants to improve over time | Guided process, bias flags, ability to revisit past work for lessons |

*Secondary:* Mentors / community leaders who may review shared work (future).

### 2.2 Foundational Concepts

```mermaid
---
title: "DP Stock Foundational Concepts — Platform, Investment Core, and Linking"
---
mindmap
  root((DP Stock))
    Platform
      Workspace + UX/UI
      AI Agents + Memory + Tools
      Data / Information
    Investment Core
      Insights
      Thesis + Principles
      Decision + Journal
      Portfolio
      Monitoring
    Linking
      Investment Case
      Investment Lifecycle path
      Intelligence Loop
```

*Figure 1 — Conceptual taxonomy of DP Stock showing the Platform enabling layer, five Investment Core business domains, and cross-cutting linking concepts (target product model).*

#### Concept Definitions

| Concept | Definition |
|---------|------------|
| **Platform** | Enabling layer: Workspace + UX/UI (Multi-pane Visual Canvas, Context preserved, Generative UI, etc.), AI Agents + Memory + Tools (Personalization), Data/Information (Knowledge Hub). Always available; does not own investment meaning. |
| **Investment Core** | Set of complementary business domains: Insights, Thesis + Principles, Decision + Journal, Portfolio, Monitoring. |
| **Investment Case** | Optional narrative binder across Core objects (Insights ↔ Thesis ↔ Decision ↔ Position ↔ Monitoring / Journal). Glossary §0.2; rules §4.6. |
| **Position** | Track B execution-risk object created by Pass. Glossary §0.2; rules §4.6. |
| **Thesis / Working Thesis** | The reasoned argument with Multi-stance; Working Thesis before Pass, Thesis (why we hold) after. Glossary §0.2. |
| **Investment Lifecycle** | The coherent path across domains: Insights → Thesis → Decision → Portfolio → Monitoring → (Outcome) → Journal (workspace mapping in §4.5). |
| **Intelligence Loop** | Continuous improvement: evidence/analysis → thesis → decision → monitoring → learning → memory. |
| **Adaptive Workspace** | Visual, multi-pane environment that preserves context and surfaces Core domains without forcing tool-switching. |
| **Dual-Track Workspace** | Continuous workload paradigm with two cooperating tracks, Track A · Research Sandbox and Track B · Execution Portfolio (§2.5; charter §5.1). |
| **Multi-stance Thesis** | Parallel reasoned views inside one Thesis (at least Bull / Bear, or alternatives). Distinct from Dual-Track. |

### 2.3 Product Model (Conceptual)

```mermaid
---
title: "Conceptual Product Model — Platform Enabling Investment Core"
---
flowchart TB

    subgraph Core["INVESTMENT CORE"]
        INS[Insights<br/>Research / Analysis]
        TH[Investment Thesis<br/>+ Principles]
        DEC[Decision + Journal]
        MON[Monitoring]
        PF[Portfolio]
    end
    subgraph Platform["PLATFORM"]
        WS[Workspace + UX/UI]
        AI[AI Agents + Memory + Tools]
        DATA[Data / Information <br/>Knowledge Hub]
    end

    Platform -.->|enables & serves| Core

    INS <--> TH
    TH <--> DEC
    DEC <--> PF
    PF <--> MON
    MON <--> INS
    DEC <--> MON
```

*Figure 2 — High-level conceptual product model illustrating how Platform capabilities enable and serve the interacting Investment Core domains (target product model).*

### 2.4 Core User Flow (Lifecycle Path)

```mermaid
---
title: "Core User Flow — 6-Stage Investment Lifecycle Path"
---
stateDiagram-v2
    [*] --> Insights: Start research / open work
    Insights --> Thesis: Evidence sufficient
    Thesis --> Decision: Thesis ready
    Decision --> Portfolio: Pass → Position
    Decision --> Thesis: Fail → Revise (no Position)
    Portfolio --> Monitoring: Position live
    Monitoring --> Journal: Capture learning / close
    Journal --> Insights: New or updated work
    Journal --> [*]: Work archived or Case closed

    note right of Thesis
        Working Thesis (Living Thesis capability)
        Multi-stance (Bull / Bear)
        Principles & assumptions
    end note

    note right of Monitoring
        Thesis-drift alerts
        Event briefings
        Health signals
    end note

    note right of Journal
        Reflection
        Bias flags
        Feeds Personal Memory
    end note
```

*Figure 3 — End-to-end 6-stage Investment Lifecycle path across Insights, Thesis, Decision (Pass → Position vs. Fail → Revise), Portfolio, Monitoring, and Journal (target product lifecycle; Phase 1 covers Insights through Portfolio with light Monitoring status).*

### 2.5 Dual-Track Workspace Paradigm

Origin: [Capabilities charter §5.1](./PRODUCT_CAPABILITIES%5BReserved%5D.md). The platform treats investing as a continuous, long-lived workload. Dual-Track is the workspace and IA contract that keeps exploration safe and execution honest:

1. **Track A · Research Sandbox**
   - Idea screening, exploratory charting, financial modeling and Thesis drafting.
   - Operates freely **without** altering official Portfolio risk metrics.
2. **Track B · Execution Portfolio**
   - Official holdings, realized/unrealized P&L, risk budgeting and position sizing.
   - Enforces risk rules; research promotes into the Portfolio only after it passes the Decision gate (pre-mortem checklist).

**Relationship to other concepts**

| Concept | Role relative to Dual-Track |
|---------|-----------------------------|
| **Investment Lifecycle** | The path Insights → … → Journal still runs; Dual-Track constrains *where* work lives (Sandbox vs Portfolio) and *when* promotion is allowed. |
| **Position** | Born at Pass on Track B; does not collapse Dual-Track (§4.6). |
| **Investment Case** | Optional binder; may link the Position after Pass; does not collapse Dual-Track (§4.6). |
| **Multi-stance Thesis** | Bull/Bear (or alternatives) inside the Thesis, **not** a synonym for Dual-Track. |
| **Closed-loop / Intelligence Loop** | Outcomes and Journal feed learning; Dual-Track ensures portfolio mutation stays intentional. |

### 2.6 Key Features & Capabilities (by Domain)

| Domain / Pillar | Capabilities |
|-----------------|--------------|
| **Knowledge Hub · Data & Information** | Vietnam-first data, news, filings, provenance, source confidence; later macro and industry layers. |
| **AI-powered Assistant** | Research acceleration, Thesis drafting, event briefings, generative UI, multi-factor scoring, autonomous Thesis invalidation. |
| **360° Synthesis** | Multi-lens analysis (company → industry → macro), progressive depth across phases. |
| **Visual Canvas · Adaptive AI-Assisted Workspace** | The primary interface for the investor's continuous, long-lived workload: data, reasoning, decisions and augmented memory. Adaptive multi-pane workspace, generative UI, saved layouts, context preserved across symbol and work switches. |
| **Dual-Track Workspace** | Separate Track A · Research Sandbox (explore, model, draft a Thesis without touching official risk) from Track B · Execution Portfolio (holdings, P&L, risk budgeting, sizing). Promotion only via the Decision gate. |
| **Living Thesis + Multi-stance** | The Thesis becomes a persistent, evolving decision record rather than a static research document. Explicit Bull/Bear (or alternative) stances, versioning, assumption tracking, drift detection. |
| **Risk-Aware Portfolio & Mentor** | Connects investment decisions with the investor's broader Portfolio and capital allocation. Position sizing, pre-trade checklist, scorecard, risk overlay, Behavioral Mentor (later). |
| **Cognitive AI Agents with Memory, Tools & Personalization** | Gradually builds a persistent understanding of the investor's process, preferences, reasoning patterns and decision history from longitudinal work. Outcome capture, Journal, bias flags, personal long-term memory, process-improvement suggestions. |
| **Evidence-Driven Monitoring** | Keeps track of the Thesis, Decisions and Portfolio: continuously monitors the market, runs evidence-grounded research and connects new information to the investor's Theses, Decisions and Positions. |
| **Insights** | Evidence collection, 360° synthesis (progressive), structured analysis notes. |
| **Thesis + Principles** | Living Thesis, Multi-stance (Bull/Bear), versioning, assumptions, catalysts, standing principles. |
| **Decision + Journal** | Scorecard, pre-mortem checklist, Decision record, Journal, bias flags, lessons. |
| **Portfolio** | Positions, allocation views, basic risk overlay, position-sizing helpers. |
| **Monitoring** | Market watch and dashboard, Position and Case health, event briefings, Thesis-drift alerts. |

---

## 3. System Context and Boundaries

### 3.1 System Context

DP Stock-Investment Assistant is a Cognitive AI Workspace. Platform capabilities sit between the user and external information sources; Investment Core domains hold investment meaning.

```mermaid
C4Context
    title System Context – DP Stock-Investment Assistant

    Person(investor, "Investor", "Active Retail Investor, TFI, or Learning Investor")
    Person(mentor, "Mentor / Reviewer", "Future: reviews shared work")

    System(dp, "DP Stock Workspace", "Platform + Investment Core")

    System_Ext(market, "Market Data Providers", "Prices, fundamentals, corporate actions (Vietnam-first)")
    System_Ext(news, "News & Filings Sources", "News, disclosures, announcements with provenance")
    System_Ext(ai, "AI Model Providers", "LLM / reasoning services")
    System_Ext(broker, "Broker / Portfolio Sources", "Optional: positions, fills (future)")

    Rel(investor, dp, "Works across Platform and Investment Core")
    Rel(mentor, dp, "Reviews shared work (future)")
    Rel(dp, market, "Fetches market & fundamental data")
    Rel(dp, news, "Ingests news & filings with provenance")
    Rel(dp, ai, "Sends context; receives reasoning, drafts, alerts")
    Rel(dp, broker, "Imports positions / trades (future)")
```

*Figure 4 — Product-level C4 Level 1 system context showing DP Stock Workspace boundaries with primary and future external actors and providers (target product model; technical protocols live in System Architecture Overview).*

### 3.2 Actors

| Actor | Type | Description | Primary Interaction |
|-------|------|-------------|---------------------|
| Investor | Primary User | Active Retail Investor, TFI, or Learning Investor | Works in Workspace; advances Insights → Thesis → Decision → Portfolio → Monitoring → Journal |
| Mentor / Reviewer | Secondary (future) | Experienced investor or community lead | Views / comments on shared work or Cases |
| System (DP Stock) | Internal | Platform + Investment Core | Enforces domain contracts, provenance, and learning path |
| Market Data Providers | External | Price, fundamental, corporate-action feeds | Supply Data / Information |
| News & Filings Sources | External | News, disclosures, announcements | Supply evidence with provenance |
| AI Model Providers | External | LLM / reasoning services | Power Agents, synthesis, drift detection, memory |
| Broker / Portfolio Sources | External (future) | Trading / custody systems | Optional position and fill import |

### 3.3 In-Scope vs Out-of-Scope

#### In-Scope (Core Product)

- Platform: Adaptive Workspace, AI Agents + Memory, Data/Information with provenance
- Investment Core domains: Insights, Thesis + Principles, Decision + Journal, Portfolio, Monitoring
- Decision gate with Pass / Fail / Revise and the Position / Case rules of §4.6
- Lifecycle path across domains and Intelligence Loop foundation
- Vietnam-first Knowledge Hub with progressive 360° synthesis (company → industry → macro over phases)
- Dual-Track Workspace paradigm (Track A · Research Sandbox vs Track B · Execution Portfolio) as IA contract
- Living Thesis capability: Multi-stance (Bull/Bear) and versioning
- Decision support (scorecard, checklist, basic position sizing)
- Monitoring linked to Positions / optional Cases (events, thesis-drift)
- Outcome capture, Journal, and foundation of Intelligence Loop / Personal Memory

#### Explicitly Out-of-Scope (at least through v1.5)

- Automated order execution or direct brokerage trading
- Guaranteed investment performance or “alpha” claims
- Social trading / copy-trading network
- Full multi-broker portfolio aggregation (beyond optional import)
- Tax reporting or formal financial advice
- Non-equity asset classes as first-class citizens in early phases
- Real-time ultra-low-latency trading infrastructure

### 3.4 Phase Boundaries

| Phase | Primary Boundary Focus | Still Deferred |
|-------|------------------------|----------------|
| **Phase 1 – MVP** | Workspace + Insights → Working Thesis → Decision gate → Portfolio (§4.6 outcomes) | Full Monitoring depth (Phase 1 shows only a light status on the Position), Outcome attribution, rich Memory |
| **Phase 2 – v1** | Monitoring signals, event briefings, thesis-drift, Journal foundation | Full Behavioral Mentor, industry/macro depth |
| **Phase 3 – v1.5** | Decision quality, risk overlay, industry 360°, mentor support | Autonomous invalidation, cross-Case learning at scale |
| **Phase 4 – v2+** | Proactive multi-Case intelligence, long-term memory, global data | Full external ecosystem / marketplace |

### 3.5 Integration & Trust Boundaries

- **Data ingress**: External data entering Insights or Monitoring must carry provenance (source, timestamp, confidence).
- **AI boundary**: AI suggestions are advisory. Final Thesis stances, Decisions, and Journal entries remain user-owned. Accepted AI outputs are tagged as AI-assisted.
- **Isolation**: One user’s work and Personal Memory are not visible to others unless explicitly shared.
- **Governance gate**: New capabilities should strengthen Platform enablement or Investment Core complementarity (and the lifecycle path), not add isolated tools.

### 3.6 External Dependencies (architecture-derived)

These come from the architecture and technical design, not from product decisions in this document. Detail lives in the [architecture overview](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md).

| Dependency | Product role |
|---|---|
| Chart provider (TradingView) | Charts in the workspace |
| Identity provider (Auth0) | Sign-in and user identity |
| External AI agents | Optional outside assistants; advisory only (§3.5) |

---

## 4. Domain Model and Contracts

### 4.1 Domain Map (High-Level)

```mermaid
---
title: "Domain Map — Platform Enabling Investment Core Domains"
---
flowchart TB
    subgraph Platform["PLATFORM"]
        direction TB
        WS[Workspace + UX/UI]
        AI[AI Agents + Memory]
        DATA[Data / Information]
    end

    subgraph Core["INVESTMENT CORE"]
        direction TB
        INS[Insights]
        TH[Thesis + Principles]
        DEC[Decision + Journal]
        MON[Monitoring]
        PF[Portfolio]
    end

    Platform -.->|enables| Core
    INS <--> TH
    TH <--> DEC
    DEC <--> PF
    PF <--> MON
    MON <--> INS
    DEC <--> MON
```

*Figure 5 — High-level domain map separating the three Platform enabling domains from the five interacting Investment Core domains (target domain model).*

**Positioning one-liner:**  
Platform (Workspace, AI+Memory, Data) enables a multi-domain Investment Core (Insights, Thesis, Decision+Journal, Portfolio, Monitoring), with the Investment Case as an optional binder across the lifecycle.

### 4.2 Platform Domains

| Domain | Responsibility | Key Concepts (abstract) | Complements |
|--------|----------------|-------------------------|-------------|
| **Workspace + UX/UI** | Working environment, layout, navigation, multi-pane canvas, context preservation | Workspace, Layout, Canvas context, View | All Investment Core domains |
| **AI Agents + Memory** | Reasoning, assistance, personalization, longitudinal learning | Agent, Tool use, Suggestion, User Memory Profile | Insights, Thesis, Decision, Monitoring, Journal |
| **Data / Information** | Market data, news, filings, provenance, knowledge access | Instrument, Quote, News, Filing, Provenance | Insights, Monitoring, Portfolio, Thesis |

**Platform rule:** Platform domains may be used independently (e.g. free-form exploration). When used in an investment workflow, they attach context to Investment Core objects rather than replacing them.

### 4.3 Investment Core Domains

| Domain | Responsibility | Key Concepts (abstract) | Main relationships |
|--------|----------------|-------------------------|--------------------|
| **Insights (Research / Analysis)** | Gather, structure, and interpret evidence | Evidence, Analysis note, Insight, Source confidence | Feeds Thesis; uses Data; observed by Monitoring |
| **Investment Thesis + Principles** | Living investment reasoning and standing principles | Thesis, Version, Assumption, Catalyst, Principle / stance | Consumes Insights; guides Decision; checked by Monitoring |
| **Decision + Journal** | Commit to actions and capture learning | Decision, Rationale, Journal entry, Lesson, Bias flag | Uses Thesis; affects Portfolio; feeds Memory |
| **Portfolio** | Capital allocation and exposure | Position, Allocation, Portfolio view, Risk snapshot | Realizes Decisions; observed by Monitoring |
| **Monitoring** | Keep theses, decisions, and positions honest over time | Alert, Drift signal, Event briefing, Health state | Observes Thesis, Portfolio, Insights; can trigger new Insights or Decisions |

**Linking and execution concepts:** the Position (created by Pass) and the optional Investment Case are defined in §0.2; their rules are in §4.6.

### 4.4 Entity Summary (High-Level)

#### Platform

| Entity / Concept | Domain | Responsibility | Architecture home |
|------------------|--------|----------------|-------------------|
| Workspace | Workspace + UX/UI | Container for user work and layouts | [§4.2.1](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#421-logical-building-blocks) Workspace shell, [§4.2.3](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#423-layered-boundaries) Presentation |
| Canvas / Layout context | Workspace + UX/UI | Preserves multi-pane working context | [§4.2.1](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#421-logical-building-blocks) Workspace shell, [§4.2.3](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#423-layered-boundaries) Presentation |
| Agent | AI Agents + Memory | Reasoning and tool-using assistant | [§4.2.1](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#421-logical-building-blocks) AI Companion, [§4.2.2](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#422-responsibility-and-dependency-boundaries) Agent write rule; [ADR-SYS-005](../architecture/DECISIONS/ADR-SYS-005-EXTERNAL-AI-AGENT-ACCESS.md) (proposed) |
| User Memory Profile | AI Agents + Memory | Longitudinal process & preference model | [§4.3](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#43-information-view) |
| Instrument / Symbol | Data / Information | Tradable or researchable identity | [§4.2.1](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#421-logical-building-blocks), [§4.3](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#43-information-view); [ADR-SYS-004](../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md); [§4.7](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#47-cross-cutting-concepts) |
| Market data / News / Filing | Data / Information | External facts with provenance | [§4.2.1](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#421-logical-building-blocks), [§4.3](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#43-information-view); [ADR-SYS-004](../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md); [§4.7](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#47-cross-cutting-concepts) |

#### Investment Core

| Entity / Concept | Domain | Responsibility | Architecture home |
|------------------|--------|----------------|-------------------|
| Evidence / Insight | Insights | Structured research input or conclusion | [§4.2.1](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#421-logical-building-blocks), [§4.3](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#43-information-view); [ADR-SYS-003](../architecture/DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md) (proposed); [ADR-SYS-001](../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) (partly accepted) |
| Thesis | Thesis + Principles | Investment argument (Working Thesis before Pass; why we hold after) | [§4.2.1](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#421-logical-building-blocks), [§4.3](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#43-information-view); [ADR-SYS-003](../architecture/DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md) (proposed); [ADR-SYS-001](../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) (partly accepted) |
| Principle / Stance | Thesis + Principles | Standing rules or Multi-stance (Bull/Bear) views | [§4.2.1](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#421-logical-building-blocks), [§4.3](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#43-information-view); [ADR-SYS-003](../architecture/DECISIONS/ADR-SYS-003-BACKEND-MODULAR-MONOLITH.md) (proposed); [ADR-SYS-001](../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) (partly accepted) |
| Decision | Decision + Journal | Explicit investment action record | [§4.2.2](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#422-responsibility-and-dependency-boundaries); [ADR-SYS-002](../architecture/DECISIONS/ADR-SYS-002-DECISION-GATE.md) (proposed) |
| Journal entry | Decision + Journal | Reflection and lessons | [§4.2.1](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#421-logical-building-blocks) |
| Position / Allocation | Portfolio | Capital exposure; the Position is born at Pass (§4.6) | [§4.2.2](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#422-responsibility-and-dependency-boundaries); [ADR-SYS-002](../architecture/DECISIONS/ADR-SYS-002-DECISION-GATE.md) (proposed) |
| Monitoring signal / Alert | Monitoring | Drift, event, or health indication | [§4.2.1](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#421-logical-building-blocks) |
| Investment Case *(optional binder)* | Cross-core narrative | Optional dossier thread (§4.6) | [§4.2.1](../architecture/SYSTEM_OVERVIEW_AND_BOUNDARIES.md#421-logical-building-blocks) |

### 4.5 Lifecycle Path (Contract Across Domains)

```text
Insights → Thesis → Decision → Portfolio → Monitoring → Journal
     ↑                                                      |
     └──────────── (new insights / re-open) ────────────────┘
```

The 6-stage product lifecycle is the definition. The workspace (IA map, Journeys, Z1 Lifecycle group) shows the 4 workspace stages of Phase 1. This is a mapping, not a contradiction:

| Product lifecycle stage (6) | Workspace stage (4) | Phase |
|---|---|---|
| Insights | Insights | Phase 1 |
| Thesis | Thesis (Working Thesis) | Phase 1 |
| Decision | Decision (Decision gate) | Phase 1 |
| Portfolio | Portfolio (Position) | Phase 1 |
| Monitoring | Portfolio: Phase 1 shows a light status on the Position; the full Monitoring view is Phase 2 | Phase 1 light / Phase 2 |
| Journal | Decision + Journal (later; closes the Intelligence Loop) | Phase 2 |

**Rules:**

1. The lifecycle is a **path across domains**, not the internal state of one entity. Its stored realization is the `investment_stages` lifecycle record: the stored stage and track on that record are **authoritative** for where the work currently sits (Product Owner decision, 2026-12-29); a derived or inferred stage or track must not override them.
2. After Pass, the Position holds execution risk on this path (§4.6).
3. Backward moves are allowed with a recorded reason.
4. The Journal and Memory are the primary learning sinks; Monitoring is the primary ongoing honesty mechanism.

### 4.6 Decision Gate and Object Ontology (normative)

This is the only normative statement of the ontology (frozen 2026-09-24). Other sections and docs point here.

1. **Decision gate.** An explicit promotion gate (pre-mortem checklist) between Track A · Research Sandbox and Track B · Execution Portfolio; not a state of the Thesis. **Checklist meaning:** the checklist is fixed when the gate is opened; Pass needs every mandatory item met; a Fail lists the items not met. Who authors the items and the default set are open (§7).
2. **Outcomes and action.** Pass and Fail are the gate outcomes. **Pass** creates a Position. **Fail** means the checklist is not met; the user's action is **Revise**, which returns the work to the Working Thesis. There is no separate Fail button: the gate offers **Pass → Position** and **Revise**. Parking or archiving a Working Thesis is a later, optional step (Journeys J-TFI-B4).
3. **Position.** Track B execution-risk object (size, stop, official book), created only by Pass. Fail never creates a Position and never mutates Portfolio risk.
4. **Thesis states.** Before Pass the Thesis is the Working Thesis (Sandbox). After Pass the Thesis attaches to the Position as "why we hold". Living Thesis names the capability (versioned, parallel Bull/Bear), not a state.
5. **Investment Case.** Optional narrative binder / dossier thread; can start any time (often at Thesis); not born at Pass; not the Position; never required to research or promote. Pass may attach the Position to an existing Case, or the UI may offer "Start a Case for this Position". Case-on / Case-off is independent of Pass / Fail.
6. **Distinctness.** Thesis ≠ Position ≠ Case.
7. **Lifecycle record.** The `investment_stages` record realizes the Investment Lifecycle for a symbol: its stored stage and track are authoritative (§4.5 rule 1). It is the attachment point for Insights work on that symbol; it is not the Thesis, the Position, or the Case, and recording a stage on it does not by itself pass the Decision gate or create a Position.

### 4.7 Core Invariants

1. **Complement over containment**: Core domains reference each other; do not require every object to live under a single parent.
2. **Platform does not own investment meaning**: final Thesis stances, Decisions and Journal entries are user-owned.
3. **Provenance**: evidence and accepted AI contributions carry source and attribution metadata.
4. **Dual-Track Workspace**: Research Sandbox work must not silently mutate Execution Portfolio risk; promotion requires the Decision gate.
5. **Multi-stance readiness**: the Thesis supports at least two parallel stances (e.g. Bull / Bear).
6. **Memory isolation**: the User Memory Profile is private to the user.
7. **Case is a thread, not a god**: when Case-on, related objects should not contradict the Case narrative; the rest of the Case rules are §4.6.
8. **Gate outcome is recorded with its Decision record**: a gate outcome and its Decision record are recorded together; Pass never creates a Position without its Decision record.

### 4.8 Key Domain Events (Cross-Domain Contracts)

| Event | Typical source domain | Typical consumers |
|-------|----------------------|-------------------|
| Evidence / Insight added | Insights | Thesis, Agents |
| Thesis updated | Thesis + Principles | Monitoring, Decision, Journal |
| Gate outcome recorded (Pass / Fail) | Decision + Journal | Portfolio (Pass only), Journal, Memory, process metrics |
| Decision taken | Decision + Journal | Portfolio, Journal, Memory |
| Position changed | Portfolio | Monitoring, Decision |
| Drift / alert raised | Monitoring | Thesis, Insights, user |
| Journal entry created | Decision + Journal | Memory, learning metrics |
| Memory profile updated | AI Agents + Memory | Future assistance across domains |

### 4.9 Bounded Contexts (Logical)

| Bounded Context | Group (Platform or Core) | Owns / focuses on |
|-----------------|-------|-------------------|
| Workspace / Canvas | Platform | Layout, context, navigation |
| AI Agents + Memory | Platform | Agent runtime, suggestions, User Memory Profile |
| Data / Information | Platform | Instruments, market data, news, provenance |
| Insights | Core | Evidence, analysis, synthesis |
| Thesis + Principles | Core | Thesis, versions, assumptions, stances |
| Decision + Journal | Core | Decisions, rationales, journal, lessons |
| Portfolio | Core | Positions, allocations, risk snapshots |
| Monitoring | Core | Alerts, drift, event briefings, health |
| Position | Core (Portfolio) | Born at Pass (§4.6) |
| Investment Case *(optional binder)* | Cross | Narrative dossier; not execution (§4.6) |

---

<a id="product-roadmap"></a>
## 5. Product Roadmap

### 5.1 Strategic Priorities

```mermaid
quadrantChart
    title Delivery Focus
    x-axis Low Lifecycle Impact --> High Lifecycle Impact
    y-axis Later --> Now
    quadrant-1 Do next
    quadrant-2 Do now
    quadrant-3 Later / Maybe
    quadrant-4 Foundation first
    Workspace + Canvas: [0.20, 0.85]
    Insights + Data Hub: [0.35, 0.80]
    Living Thesis: [0.55, 0.75]
    Decision path: [0.60, 0.65]
    Monitoring: [0.70, 0.50]
    Intelligence Loop: [0.85, 0.35]
    Long-term Memory: [0.80, 0.25]
    Global Data: [0.50, 0.15]
```

*Figure 6 — Strategic delivery priority quadrant balancing lifecycle impact against delivery horizon across Phases 1–4 (planning view).*

### 5.2 High-Level Timeline (12 Months)

```mermaid
gantt
    title DP Stock – 12-Month Delivery Horizon
    dateFormat  YYYY-MM
    axisFormat  %b %Y

    section Phase 1 – MVP
    Workspace Shell + Canvas       :p1a, 2026-10, 4M
    Data Hub + Insights foundation :p1b, 2026-10, 4M
    Thesis + Decision path         :p1c, 2026-11, 3M
    Portfolio basic + Case linking :p1d, 2026-11, 3M

    section Phase 2 – v1
    Monitoring signals + drift     :p2a, 2026-12, 3M
    Journal + learning foundation  :p2b, 2027-01, 3M
    360° synthesis basic           :p2c, 2027-02, 2M

    section Phase 3 – v1.5
    Decision quality + risk        :p3a, 2027-04, 3M
    Industry layer + mentor        :p3b, 2027-04, 3M

    section Phase 4 – v2+
    Deeper Monitoring + autonomy   :p4a, 2027-06, 3M
    Active Memory + multi-Case     :p4b, 2027-07, 3M
    Global data extensibility      :p4c, 2027-08, 2M
```

*Figure 7 — 12-month planning timeline across Phases 1–4 (target horizon; dates are owner-confirmed planning targets, not delivery commitments).*

*Dates are planning targets, owner-confirmed 2026-10-14.*

### 5.3 Phase Goals & Prioritized Deliverables

The roadmap defines the delivery plan as Milestones. Each Milestone has a stable ID `M-nnn` (for example M-001) and lists the SRS IDs it needs in its Requirements column. The ID carries no phase, priority or order, which live in their own columns; IDs are never renumbered or reused, a new Milestone takes the next free number, and gaps are fine.

#### Phase 1 – MVP
**Goal:** the user can move Insights → Working Thesis → Decision gate → Portfolio, with the outcomes of §4.6.

| Milestone | Priority | Deliverable | Why | Requirements | Pitches |
|----|----------|-------------|-----|--------------|---|
| <a id="m-000"></a>M-000 | **P0** | Platform foundation (identity + FE shell) | Platform: modern FE shell plus authenticated identity and full owner isolation (Pitch A auth lands after M-002); appetite flexible / agentic OK across pitches | [SR-10.1.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-10-1-1), [SR-10.1.2](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-10-1-2), [SR-10.1.3](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-10-1-3), [SR-1.4.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-1-4-1), [SR-1.4.2](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-1-4-2), [SR-5.1.2](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-5-1-2), [SNR-3.2.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-1), [SNR-6.1.4](SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-6-1-4), [SNR-7.1.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-7.1.1), [SNR-7.2.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-7.2.1) | [M-000 Identity & session](../../specs/pitches/M-000-A-identity-and-session.md) *(planned; after M-002)*; [M-000 Frontend foundation](../../specs/pitches/M-000-B-frontend-foundation.md) *(planned)*; Pitch C deferred |
| <a id="m-001"></a>M-001 | **P0** | Adaptive Visual Canvas (multi-pane, context preserved) | Platform: keeps work in one place | [SR-1.3.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-1-3-1), [SR-1.3.2](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-1-3-2), [SR-1.3.5](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-1-3-5) | [M-001 Adaptive Visual Canvas](../../specs/pitches/M-001-adaptive-visual-canvas.md) *(shaped; prerequisites: [M-000 Identity & session](../../specs/pitches/M-000-A-identity-and-session.md), [M-000 Frontend foundation](../../specs/pitches/M-000-B-frontend-foundation.md))* |
| <a id="m-002"></a>M-002 | **P0** | Vietnam-first symbol intake and sourced evidence with provenance | Platform/Core: let the investor add a Vietnam-listed symbol or benchmark index to Insights (persisted on its `investment_stages` lifecycle record at Insights / Track A), inspect on-demand EOD market context with provenance, provide supporting information (manual, file, or link reference + structured metadata), and inspect basic accepted evidence, provenance and ingestion outcome in Z3 under the scoped pre-auth exception (Insights, its evidence and `investment_stages` only; claim-migrated to the Auth0 account on sign-in); see [J-TFI-1.1](./USER_JOURNEYS_WITH_WIREFRAMES.md) and the data-ingress boundary in [ADR-SYS-004](../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md) | [SR-4.1.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-1-1), [SR-4.2.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-2-1), [SR-4.4.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-1), [SR-4.4.2](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-2), [SR-4.4.3](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-3), [SR-4.4.4](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-4), [SR-9.1.3](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-9-1-3), [SNR-3.2.2](SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-2), [SNR-3.3.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-3-1), [SNR-4.1.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-4-1-1) | [M-002 Vietnam symbol intake, indices, persisted attachment & EOD context](../../specs/pitches/M-002-A-vietnam-symbol-directory-and-attachment.md) *(draft)*; [M-002 User-submitted evidence & Z3 provenance desk](../../specs/pitches/M-002-B-user-evidence-and-provenance-desk.md) *(draft; prerequisite: M-002-A)*; [M-002 Admitted provider market, EOD & fundamentals](../../specs/pitches/M-002-C-admitted-provider-market-and-fundamentals.md) *(cut: C1 consolidated into M-002-A; C2 SR-4.1.2 moved to M-014)* |
| <a id="m-003"></a>M-003 | **P0** | Insights foundation (matured evidence capture & curation) | Core: mature accepted evidence into structured Insights, curation and AI-assisted attribution (builds on M-000 auth & M-002 basic evidence) | [SR-9.1.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-9-1-1), [SR-9.1.2](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-9-1-2) | — |
| <a id="m-004"></a>M-004 | **P0** | Dual-Track Workspace IA (Sandbox vs Portfolio) | Platform/Core: prevent research from mutating portfolio risk | — (pending) | — |
| <a id="m-005"></a>M-005 | **P0** | Living Thesis Builder v1 + Multi-stance (Bull/Bear) | Core: heart of reasoning | — (pending) | — |
| <a id="m-006"></a>M-006 | **P0** | Basic Decision gate + checklist | Core: commit actions | [SR-1.3.4](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-1-3-4) | — |
| <a id="m-007"></a>M-007 | **P0** | Basic Portfolio view + Position after Pass (+ optional Case link) | Core: the Position; Case optional | — (pending) | — |
| <a id="m-008"></a>M-008 | **P1** | Basic AI Reasoning Assistant | Platform: acceleration | — (pending) | — |
| <a id="m-009"></a>M-009 | **P1** | Saved layout presets | Platform: speed across work | — (pending) | — |

Each Milestone links down to the [master SRS](SYSTEM_REQUIREMENTS_SPECIFICATION.md) IDs it needs and to the pitches that deliver them. A pitch turns a Milestone into time, cost and work against those IDs (rules: [Requirements Method and Governance](REQUIREMENTS_METHOD_AND_GOVERNANCE.md)).

**M-002 scope and traceability note.** M-002 is the P0 milestone that delivers Vietnam symbol attachment, on-demand EOD market context, sourced user-evidence ingestion, and basic accepted-evidence storage/display in Z3; M-003 delivers matured Insights evidence capture, curation, and AI-assisted attribution. [SR-4.2.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-2-1) covers search, resolution from the admitted Vietnam symbol directory (accepting the ~586 active-ticker EODHD `VN` subset for the initial personal MVP if `HOSE` and key target tickers resolve, plus in-scope benchmark indices), and persisted attachment to the symbol's `investment_stages` lifecycle record, whose stored stage and track are authoritative (§4.6 #7). A stale symbol directory may be served only when explicitly labelled stale; EOD numbers fail closed — no stale EOD price is shown; [SR-4.1.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-1-1) covers P0 on-demand market price and EOD historical retrieval (with absent exchange price bands explicitly marked unavailable rather than fabricated, and EOD numbers failing closed rather than showing a stale price); [SR-4.4.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-1)–[SR-4.4.4](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-4-4) cover approved/out-of-list sources, provenance, evidence display, and manual/file/link+metadata submission outcomes (web links are stored as validated URL references with structured metadata, without remote page scraping). Per [ADR-SYS-004](../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md), ELT validation checks machine-readable formats before acceptance: accepted upload files land raw in bronze storage with conformed silver evidence extracted from bronze, EODHD market and directory data conform directly to provider silver, non-accepted payloads are discarded (no bronze retention, no silver record, and no heavy audit trail short-term), and only accepted evidence persists or is exposed; [SR-9.1.3](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-9-1-3) covers basic symbol-linked accepted-evidence records (fully scoped to M-002); [SNR-3.2.2](SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-2) covers the scoped pre-auth exception — simple user-identifier partitioning for Insights, its basic evidence, and `investment_stages` only, prior to M-000 authentication, with claim migration of those records to the Auth0 account on sign-in ([ADR-SYS-001](../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md)); [SNR-3.3.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-3-1) and [SNR-4.1.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-4-1-1) (P0) cover input, ingress, and persistence validation. Matured Insights capture ([SR-9.1.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-9-1-1)) and AI-assisted attribution ([SR-9.1.2](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-9-1-2)) are fully scoped to M-003, authenticated user data isolation ([SNR-3.2.1](SYSTEM_REQUIREMENTS_SPECIFICATION.md#snr-3-2-1)) is fully scoped to M-000 Pitch A, and P1 fundamental provider enrichment ([SR-4.1.2](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-1-2)) is deferred to Phase 2 Milestone [M-014](#m-014). The scope ends at basic accepted evidence or a visible stopped ingestion outcome in Z3. Commercial provider licensing and multi-user redistribution remain deferred (Phase 1 EOD retrieval targets personal single-investor use). M-002 is delivered by two active vertical shaped-draft pitches with zero cross-pitch `partly`/`closes` overlap—[M-002-A](../../specs/pitches/M-002-A-vietnam-symbol-directory-and-attachment.md) (`SR-4.2.1`, `SR-4.1.1`) and [M-002-B](../../specs/pitches/M-002-B-user-evidence-and-provenance-desk.md) (`SR-4.4.1`–`SR-4.4.4`, `SR-9.1.3`, `SNR-3.2.2`, `SNR-3.3.1`, `SNR-4.1.1`)—while [M-002-C](../../specs/pitches/M-002-C-admitted-provider-market-and-fundamentals.md) is marked `cut`; the non-authoritative [M-002 flow and artifact study](../research/M-002-PITCH-FLOW-ARTIFACTS-STUDY.md) records the initial shaping study.

#### Phase 2 – v1
**Goal:** Monitoring and Journal begin closing the loop; domains complement each other in production use.

| Milestone | Priority | Deliverable | Why | Requirements | Pitches |
|----|----------|-------------|-----|--------------|---|
| <a id="m-010"></a>M-010 | **P0** | Monitoring signals + thesis-drift alerts | Core: honesty over time | — (pending) | — |
| <a id="m-011"></a>M-011 | **P0** | Automated event briefings | Core: keep Thesis relevant | — (pending) | — |
| <a id="m-012"></a>M-012 | **P0** | Journal foundation | Core: learning sink | — (pending) | — |
| <a id="m-013"></a>M-013 | **P1** | AI Memory (user-style + work-linked) | Platform: start Intelligence Loop | — (pending) | — |
| <a id="m-014"></a>M-014 | **P1** | Enhanced company-level 360° | Core: deeper Insights | [SR-4.1.2](SYSTEM_REQUIREMENTS_SPECIFICATION.md#sr-4-1-2) | — |

#### Phase 3 – v1.5
**Goal:** Raise quality and discipline across Decision, Portfolio, and Insights.

| Milestone | Priority | Deliverable | Why | Requirements | Pitches |
|----|----------|-------------|-----|--------------|---|
| <a id="m-015"></a>M-015 | **P0** | Industry-level 360° layer | Deeper Insights | — (pending) | — |
| <a id="m-016"></a>M-016 | **P0** | Behavioral Mentor support | Stronger Decision quality | — (pending) | — |
| <a id="m-017"></a>M-017 | **P1** | Richer Thesis management & versioning | Better Thesis evolution | — (pending) | — |
| <a id="m-018"></a>M-018 | **P1** | Position sizing + risk overlay | Stronger Portfolio | — (pending) | — |
| <a id="m-019"></a>M-019 | **P1** | Selected macro drivers | Broader Insights context | — (pending) | — |

#### Phase 4 – v2+
**Goal:** Proactive multi-work / multi-Case partnership and compounding Memory.

| Milestone | Priority | Deliverable | Why | Requirements | Pitches |
|----|----------|-------------|-----|--------------|---|
| <a id="m-020"></a>M-020 | **P0** | Stronger autonomous drift / invalidation signals | Tighter Monitoring → Thesis loop | — (pending) | — |
| <a id="m-021"></a>M-021 | **P0** | Micro-to-macro continuum + stress views | Highest-quality Insights | — (pending) | — |
| <a id="m-022"></a>M-022 | **P1** | Custom multi-factor scoring | Personalized Decision support | — (pending) | — |
| <a id="m-023"></a>M-023 | **P1** | Active Long-Term Memory | Intelligence compounds | — (pending) | — |
| <a id="m-024"></a>M-024 | **P1** | Global data extensibility | Broader universe of work | — (pending) | — |

### 5.4 Lifecycle Path × Phase (Simplified)

| Path stage | Phase 1 | Phase 2 | Phase 3 | Phase 4 |
|------------|---------|---------|---------|---------|
| Insights | Foundation + Hub | Stronger evidence tools | Industry / macro depth | Full continuum |
| Thesis | Living Thesis + Multi-stance | Drift awareness | Richer versioning | Autonomous signals |
| Decision + Journal | Basic decision path | Journal foundation | Mentor + quality | Smarter support |
| Portfolio | Basic view + linking | — | Risk overlay | — |
| Monitoring | Light status on the Position | Signals + briefings | — | Deeper autonomy |
| Memory / Loop | — | Foundation | — | Active compounding |

### 5.5 Success Metrics

| Category | Metrics | Source events (§4.8) |
|----------|---------|---------|
| **Product Adoption** | Active work threads or Cases / user / month · % reaching Journal or explicit close · Time in Insights vs Decision · Retention after ≥3 completed threads | Evidence / Insight added · Journal entry created |
| **Process Quality** | Thesis update frequency before Decision · % Decisions with explicit rationale/scorecard · Journal completion rate · Bias flags acknowledged | Thesis updated · Gate outcome recorded · Journal entry created |
| **Learning Signal** | Revisits of past work for lessons · Self-reported process improvement · Reduction in repeated error patterns · Memory utilization rate | Journal entry created · Memory profile updated |

### 5.6 Delivery Governance Rule

> Prefer capabilities that strengthen **Platform enablement** or **Investment Core complementarity** and the lifecycle path Insights → … → Journal.  
> Sprint review question: *“Does this make the path more complete, the domains more coherent, or the Intelligence Loop tighter?”*  
> Isolated tools that neither enable Platform nor advance Core domains are deferred.

---

## 6. Spec-Driven & Agentic Development Guidance

This document feeds Spec-Driven Development (SDD) and agentic coding workflows (GitHub Copilot, Codex, Cursor, Aider and similar). Process governance lives in `REQUIREMENTS_METHOD_AND_GOVERNANCE.md`; this section only says how to derive work from this document.

### 6.1 Delivery hierarchy

```text
Product Definition and Specification (this file) — Milestones
    └── Pitch (specs/pitches/M-nnn-<slug>.md)
            └── SRS lines (SR- / SNR-)
                    └── Spec-kit slice (spec.md → plan → tasks → code)
```

### 6.2 Deriving work from this document

| Source in this doc | Becomes |
|---|---|
| Platform vs Investment Core split (§2.2, §4.1) | Bounded contexts / module boundaries |
| Domain definitions + Entity Summary (§4.2–§4.4) | Domain model and aggregate choices |
| Lifecycle path, ontology and events (§4.5–§4.8) | Cross-domain contracts and integration tests |
| Milestones (§5.3) | Pitch → SRS lines the Milestone lists → spec-kit slice `spec.md` → code |
| Governance Rule (§5.6) | Acceptance gate on PRs and agent tasks |
| Success Metrics (§5.5) | Instrumentation requirements |

### 6.3 Agentic Workflow

```mermaid
---
title: "Spec-Driven Delivery Flow — Product Milestones to Verified Evidence"
---
flowchart LR
    A[Product Milestones] --> B[Pitch]
    B --> C[SRS lines]
    C --> D[Spec-kit slice]
    D --> E[Code + tests]
    E --> F{Verified?}
    F -->|Yes| G[Evidence back to SRS]
    F -->|No| D
```

*Figure 8 — End-to-end Spec-Driven Development workflow linking Product Milestones through Pitches, SRS lines, Spec Kit slices, implementation/tests, and verification evidence back to the SRS (current governance process).*

**Rules for agents:**

1. Inject the Platform vs Investment Core boundaries, the lifecycle path and the §4.6 ontology into system prompts or rules files.
2. Prefer vertical slices that advance the path (e.g. Insights → Thesis) over purely technical layers.
3. Every new capability declares whether it is Platform, Core or Case-linking, and which domains it strengthens.
4. Treat the Governance Rule (§5.6) as a hard review gate.
5. Keep User Memory and Agent interfaces stable so Core domains can evolve independently.

### 6.4 Example Spec Skeleton

```markdown
# Spec: Living Thesis Builder v1

## Context
Milestone M-005 (Living Thesis Builder). Serves Product §5.3; SRS lines TBD on that Milestone.
Pre-Pass work is the Working Thesis; ontology per Product §4.6. Slice cites its pitch and those SRS lines.

## Invariants
- Thesis is versioned
- Dual-Track: Research Sandbox changes do not alter Execution Portfolio metrics
- Multi-stance (at least Bull / Bear) supported
- Assumptions and catalysts first-class
- Changes emit events usable by Monitoring later

## Acceptance
- [ ] User can create / update the Working Thesis in the Workspace without leaving context
- [ ] Previous versions recoverable
- [ ] Dual-Track separation visible in the Workspace (Sandbox vs Portfolio)
- [ ] Multi-stance (Bull/Bear) views available
- [ ] Works without a Case; Decision gate outcomes follow §4.6
- [ ] Spec tests pass; provenance of AI-assisted content preserved
```

---

## 7. Document Control & Next Actions

**Done:**
1. Vision alignment (§0).
2. Conceptual IA map: [IA map v1.0.0](./CONCEPTUAL_IA_MAP.md).
3. Journeys and frames: [Journeys v1.0.0](./USER_JOURNEYS_WITH_WIREFRAMES.md), snapshot release journey-v1.0.0.

**Next (conceptual lane first):**
1. Keep Figma (`frames.json`) and the Journeys snapshots in step; re-export after text changes.
2. Merge selected content from the [Capabilities charter](./PRODUCT_CAPABILITIES%5BReserved%5D.md) into this document (note: the charter's §4.1 persona name predates the TFI rename).
3. Shape M-000 pitches (identity-and-session; frontend-foundation) then M-001 (chain: Product Milestone → Pitch → SRS lines → slice); Pitch C under M-000 deferred.

**Open questions:**
1. Decision gate checklist: who authors the items, and what is the default set (§4.6)?

---

## 8. Change log

| Version | Date | Change |
|---|---|---|
| v1.8.11 | 2026-12-29 | Methodology §9.2 moderate abstraction refinement: removed storage-engine (`GridFS`), field-syntax (`current_stage`/`track`, `asset_type='index'`), operational gate-status, and internal workshop shorthand (`D1/C5`) from §4.5, §4.6 #7, and §5.3 while preserving canonical decision anchors (`investment_stages`, bronze/silver, Auth0, EODHD) and aligning with SRS 0.4.2 and Journeys v1.0.19. |
| v1.8.10 | 2026-12-29 | Product Owner decision D1/C5 (2026-12-29): M-002 ELT validation is machine-readable-format validation; accepted upload files land in bronze GridFS per the ELT research and silver evidence is extracted from bronze + EODHD; non-accepted payloads are discarded (no bronze, no silver, no heavy audit trail short-term); only accepted evidence persists or is exposed (§5.3 M-002 note). Aligned with SRS 0.4.1 and Journeys v1.0.18. |
| v1.8.9 | 2026-12-29 | Product Owner decisions C1–C4 (2026-12-29): `investment_stages` stored `current_stage`/`track` are authoritative for the lifecycle (§4.5 rule 1, §4.6 #7, M-002 attachment target); EODHD live-access gate recorded closed (PO-verified 2026-12-28); stale symbol directory allowed only when labelled stale, EOD numbers fail closed with no stale price shown; pre-auth exception scoped to Insights/evidence/`investment_stages` only with claim migration to Auth0 (§5.3 M-002 note). Aligned with SRS 0.4.0; pitch alignment handled separately. |
| v1.8.8 | 2026-12-22 | Reconciled M-002 with the `vietnam-symbol-list` assessment `go` decision (Option B) and SRS 0.3.9: `SR-4.2.1` now includes benchmark indices (`asset_type='index'`) alongside listed symbols, accepts EODHD's ~586 active-ticker `VN` subset for the initial personal MVP if `HOSE` + key targets resolve, and persists the attached symbol reference on an existing Backend Insights work item (`M-002-A` provisional appetite updated to 2–3 wk). |
| v1.8.7 | 2026-12-22 | Reconciled M-002 with the `vietnam-market-data-providers` assessment decision and SRS 0.3.8: consolidated `SR-4.1.1` (on-demand market price & EOD retrieval) with `SR-4.2.1` (admitted Vietnam symbol directory) into `M-002-A` (2 wk), kept manual spreadsheet/user uploads in `M-002-B` (2 wk), marked `M-002-C` `cut`, and moved deferred P1 fundamental provider enrichment (`SR-4.1.2`) to Phase 2 Milestone `M-014`. |
| v1.8.6 | 2026-12-21 | Partitioned M-002 across three shaped-draft vertical pitches in §5.3: `M-002-A` (Vietnam symbol directory & attachment, `SR-4.2.1`), `M-002-B` (User-submitted evidence & Z3 provenance desk, `SR-4.4.1`–`SR-4.4.4`, `SR-9.1.3`, `SNR-3.2.2`, `SNR-3.3.1`, `SNR-4.1.1`), and `M-002-C` (Admitted provider market, EOD & fundamentals, `SR-4.1.1`, `SR-4.1.2`). |
| v1.8.5 | 2026-12-19 | Reconciled M-002 with SRS 0.3.7: baselined SR-4.2.1, SR-4.4.1–4.4.4, SNR-3.3.1 and SNR-4.1.1 (P0), marked SR-4.1.2 as P1 secondary enrichment, separated partial requirements into standalone IDs (**SR-9.1.3** and **SNR-3.2.2** fully scoped to M-002; **SR-9.1.1**/**SR-9.1.2** fully scoped to M-003; **SNR-3.2.1** fully scoped to M-000 Pitch A), clarified web-link reference + structured metadata ingress (no scraping), and updated related-document versions. |
| v1.8.4 | 2026-12-18 | Clarified M-002 as symbol intake, user-provided supporting information, and provenance in Insights; linked J-TFI-1.1 and ADR-SYS-004, mapped related existing SRS lines, and recorded user-upload/ingestion-outcome coverage gaps for SRS reconciliation. No SRS baseline changed. |
| v1.8.3 | 2026-11-10 | M-001 adds SR-1.3.5, a docked price chart proof of concept. Richer charting and chart-yield stay with M-006 (SR-1.3.4). |
| v1.8.2 | 2026-11-05 | Add Milestone M-000 Platform foundation (P0, before M-001) with planned pitches M-000-identity-and-session and M-000-frontend-foundation; M-001 lists those pitches as prerequisites; SRS IDs SR-10.1.x / SR-1.4.x / SNR-6.1.4 cited. Pitch C deferred.
| v1.8.1 | 2026-11-05 | SR-1.3.4 moves fully to M-006 (removed from M-001). §6 hierarchy, workflow and next items follow Product → Pitch → SRS → slice → code. |
| v1.8.0 | 2026-10-19 | Renamed "Product Definition and Specification", short name Product, so "spec" means only a spec-kit `spec.md`; file path unchanged. §5.3 roadmap rows become Milestones `M-001`–`M-024` (column "Milestone", anchors `m-001`…), replacing `RM-nn`; each Milestone links down to its SRS IDs and, in a new Pitches column, to the pitches that deliver it. Header Owner is now the Product Owner role. §0.2 adds Product and Milestone. §6.2 maps Milestones to pitch and slice. No product meaning changed. |
| v1.7.5 | 2026-10-17 | §5.3 roadmap items gain stable IDs (`RM-nn`, e.g. RM-01) and an explicit `product-roadmap` anchor. The Spec links only down to SRS IDs, never to pitches. No other change. |
| v1.7.4 | 2026-10-16 | §4.4 Entity Summary tables gain an "Architecture home" column (links to the architecture overview and ADRs only). No other change. |
| v1.7.3 | 2026-10-16 | §5.3 roadmap tables gain a Requirements column (master SRS IDs for the first three Phase 1 P0 items; others pending) and a one-line trace note. No other change. |
| v1.7.2 | 2026-10-14 | Review fixes M1–M9 (no technical detail): new §3.6 architecture-derived external dependencies; §4.6 checklist meaning; §4.7 #8 gate outcome recorded with its Decision record; Monitoring is a light Position status in Phase 1 (§3.4, §4.5, §5.4); Gantt dates owner-confirmed; §4.8 gate-outcome event and §5.5 source-event column; "Layer" glossary entry and §4.9 column renamed; §7 open question. |
| v1.7.1 | 2026-10-08 | Fail wording aligned to Phan's 2026-10-08 decision: Fail keeps a Decision record (outcome Fail) and creates no Position (header, §0.4, §0.5, §1.5 #3). No other change. |
| v1.7.0 | 2026-09-25 | Cleanup release. Uniform header; H1 "Product Specification". Vision references retargeted to the Capabilities charter (`PRODUCT_CAPABILITIES[Reserved].md`). §0.2 is the single glossary (Thesis / Working Thesis / Living Thesis, Pass / Fail / Revise, Case-on / Case-off, canonical track and zone names). New §4.6 holds the normative Decision gate and ontology (no Fail button: Fail = outcome, Revise = action); later §4 sections renumbered; repeated ontology text elsewhere replaced by pointers. §4.5 maps the 6 product lifecycle stages to the 4 workspace stages. §2.3 Mermaid direction fixed (LR); §2.4 adds Pass / Fail edges. §2.6 typos and capitalization. §6 tightened. §0.6 and §7 mark IA map and Journeys as done. Change log added. |
| v1.6.0 | 2026-09-25 | Primary persona renamed Techno-Fundamental Investor (TFI) with the two "Techno" meanings; IA v0.9.1 shell cross-link. |
| v1.5.0 | 2026-09-24 | Freeze: Pass → Position; Case = optional binder; Working Thesis. |

---

*End of Product Definition and Specification · v1.8.11 · 2026-12-29*
