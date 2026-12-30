# Backend Domain — Technical Design

## 1. Document Control

| Field | Value |
|-------|-------|
| Project | DP Stock Investment Assistant |
| Document Type | Domain Technical Design |
| Domain | Backend |
| Standards Stance | Aligned design practice |
| Technology Stack | Python 3.10+ (Docker/Studio 3.11, spec-trace CI 3.12), Flask 3.1.1, Flask-SocketIO 5.5.1 (legacy, server-side only — §4.3), Gunicorn + Eventlet (verified vs `requirements.txt`, `IaC/Dockerfile.api` @ c916b2b) |
| Date | 2026-12-30 (initial draft 2026-04-03) |
| Status | Current implemented architecture @ c916b2b, plus M-002 targeted delta (§10, aligned to [ADR-SYS-001](../../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) and [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)). Boundaries and rules: [ARCHITECTURE.md](./ARCHITECTURE.md) |
| Audience | Engineering, architecture, and technical documentation maintainers |

## 2. Domain Scope and Boundaries

### 2.1 What This Domain Owns

The backend domain owns the API surface layer, service orchestration, business workflows, and integration mediation between the frontend, agent, and data domains. Specifically:

- HTTP REST endpoints (Flask blueprints)
- SSE streaming delivery
- Legacy Socket.IO event registration, server-side only (§4.3); the streaming contract for new work is SSE-over-fetch, and no new Socket.IO features are added
- Service-layer business logic
- Dependency injection and factory wiring
- Configuration loading and environment management
- Health check aggregation
- OpenAPI contract (executable, authoritative for schema shape)

### 2.2 What This Domain Does Not Own

- **AI reasoning and tool orchestration** — owned by the agent domain
- **Persistence schema and index policy** — owned by the data domain
- **UI rendering and client-side state** — owned by the frontend domain
- **Release and deployment policy** — owned by the operations domain
- **System-level requirements** — owned by the [master system SRS](../../system/SYSTEM_REQUIREMENTS_SPECIFICATION.md)

### 2.3 Allocated Requirements

This domain is the **primary owner** for: SR-2 (Lifecycle), SR-5 (Streaming), SR-6 (Model Selection), SR-7 (Admin), SR-8 (Contracts), SNR-1 (Performance), SNR-3 (Security), SNR-5 (Observability), SNR-6 (Maintainability).

It is a **contributing domain** for nearly all other requirement families because the backend mediates cross-domain coordination.

## 3. Architecture Overview

### 3.1 Layered Architecture

The backend follows a downward-only layered architecture inside one modular-monolith process, combining deterministic service/repository execution with in-process AI Agent and multi-provider LLM mediation ([ARCHITECTURE.md](./ARCHITECTURE.md#4-c4-level-3--conceptual-building-blocks-and-dependency-rules), [RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md#2-request-lifecycle-generic)):

| Layer | Realization Modules | Responsibility & Boundary |
|-------|---------------------|---------------------------|
| **Routes & Guards Layer** | `src/web/routes/` (Flask blueprints), M-002 `visitor_context` & `csrf_guard` middleware (§10.1–§10.2) | HTTP framing, input validation, owner/CSRF guard resolution, response/SSE framing, and single-point error mapping. No business logic or direct DB/Agent access. |
| **Service Layer** | `src/services/` (`BaseService`, `ServiceFactory`, `protocols.py`) | Business invariants, owner scoping, workflow orchestration, cache policy, health aggregation, and AI turn orchestration (`ChatService` via `AgentProvider` protocol). Sole writer of Investment Core and governed evidence state. |
| **In-Process Agent & Model Layer** | `src/core/` (`StockAssistantAgent`, `ToolSurfaceBuilder`, `ToolGateway`, `ModelClientFactory`) | ReAct reasoning, route-filtered tool orchestration, short-term memory checkpointer binding (`MongoDBSaver`), and primary/fallback AI Model Provider calls. Advisory only — never writes Core state directly (`[Current]` legacy tools read `SymbolRepository`/`DataManager` directly; `[Target]` governed reads route through `ToolGateway` → services). |
| **Adapter & Repository Layer** | `src/data/repositories/` (`MongoGenericRepository`, `RepositoryFactory`), `src/utils/cache.py`, M-002 `src/data/providers/` & `evidence_parsers/` (§10.1) | Centralized MongoDB (including M-002 GridFS bronze), Redis cache, and external provider/parser I/O with deterministic test doubles. No business policy. |

**Design rule**: Dependencies point downward only. Routes depend on services; services depend on protocols, adapters, and repositories (and invoke the in-process Agent via `AgentProvider`); governed Agent tools call back into read-only service capabilities rather than writing storage; adapters and repositories isolate external providers and database drivers.

### 3.2 Entry Points

| Entry Point | File | Use |
|-------------|------|-----|
| Local development | `src/main.py` | CLI runner with mode selection (cli/web/both) |
| Production WSGI | `src/wsgi.py` | Gunicorn, eventlet worker, 1 worker × 4 threads (`IaC/Dockerfile.api`); exposes Flask `app` and the legacy `socketio` object |
| App factory | `src/web/api_server.py` | `APIServer` class — Flask app factory with blueprint registration and SocketIO setup |

### 3.3 Component Diagram

**Diagram scope (`transition-state`: `[Current]` modules @ `c916b2b` solid, `[Target]` governed tool callback dashed; M-002 modules listed in §10.1):** Shows in-process Backend composition across routes, services, the in-process Agent & Model Factory layer, repositories, and external backing stores/providers.

```mermaid
graph TB
    subgraph Routes["Routes Layer (Flask Blueprints)"]
        HR["service_health_routes"]
        CR["ai_chat_routes"]
        MR["models_routes"]
        UR["user_routes"]
        WR["workspace_routes"]
        SR["session_routes"]
        CVR["conversation_routes"]
    end

    CTX["APIRouteContext\n(frozen dataclass DI)"]
    Routes --> CTX

    subgraph Services["Service Layer (src/services)"]
        CS["ChatService"]
        US["UserService"]
        WS["WorkspaceService"]
        SS["SessionService"]
        CVS["ConversationService"]
        SYM["SymbolsService"]
        RRS["RuntimeReconciliationService"]
    end

    SF["ServiceFactory"] --> Services
    CTX --> SF

    subgraph AgentCore["In-Process Agent & Model Layer (src/core)"]
        AG["StockAssistantAgent"]
        TGW["ToolSurfaceBuilder &\nToolGateway"]
        MCF["ModelClientFactory"]
    end

    subgraph Repositories["Repository Layer (src/data/repositories)"]
        URep["UserRepository"]
        WRep["WorkspaceRepository"]
        SRep["SessionRepository"]
        CVRep["ConversationRepository"]
        CRep["ChatRepository"]
        SYMRep["SymbolRepository"]
        direction LR
        Others["+ 12 dormant repositories"]
    end

    RF["RepositoryFactory"] --> Repositories
    SF --> RF

    Services --> Repositories

    subgraph External["Backing Stores & External Providers"]
        MDB["MongoDB\n(Operational + Checkpoints)"]
        RD["Redis\n(CacheBackend)"]
        LLM["AI Model Providers\n(OpenAI / Grok)"]
        MKT["Market Data Feeds\n(Legacy DataManager;\nM-002 EODHD in §10.1)"]
    end

    CS -->|"AgentProvider protocol"| AG
    AG --> MCF
    MCF --> LLM
    AG --> TGW
    AG -.->|"MongoDBSaver STM"| MDB
    TGW -.->|"Target governed reads"| Services
    TGW -->|"Current legacy tool reads"| SYMRep
    TGW -->|"Current legacy live feed"| MKT
    Repositories --> MDB
    Repositories --> RD
    Services --> RD
```

## 4. Routes Layer

### 4.1 Blueprint Organization

Each domain concern is implemented as a separate Flask blueprint, registered through the app factory (`APIServer`). All blueprints receive their dependencies through the immutable `APIRouteContext` dataclass.

| Blueprint | File | URL Prefix | Purpose |
|-----------|------|------------|---------|
| Health | `service_health_routes.py` | `/api/health` | Component health check aggregation |
| Chat | `ai_chat_routes.py` | `/api/chat` | Chat request handling, SSE streaming |
| Models | `models_routes.py` | `/api/models` | Model catalog, selection, default setting |
| Users | `user_routes.py` | `/api/users` | User profile CRUD |
| Workspaces | `workspace_routes.py` | `/api/workspaces` | Workspace lifecycle (CRUD, archive) |
| Sessions | `session_routes.py` | `/api/sessions` | Session lifecycle (CRUD, close, archive) |
| Conversations | `conversation_routes.py` | `/api/conversations` | Conversation lifecycle (CRUD, archive, summary) |

### 4.2 Dependency Injection Pattern

```python
@dataclass(frozen=True)
class APIRouteContext:
    app: Flask
    agent: StockAgent
    config: Mapping[str, Any]
    logger: Logger
    chat_service: Optional[ChatService] = None
    model_registry: Optional[OpenAIModelRegistry] = None
    service_factory: Optional[ServiceFactory] = None
    user_service: Optional[UserService] = None
```

Blueprints are created by factory functions that receive `APIRouteContext` and return a `Blueprint`. This pattern ensures:

- immutability (frozen dataclass prevents mutation after construction)
- testability (context can be constructed with mock dependencies)
- explicit dependencies (no global state or app-level singletons)

### 4.3 WebSocket Events

Socket.IO events are still registered server-side, separately from HTTP blueprints, through `SocketIOContext` and `register_chat_events()` (`src/web/sockets/chat_events.py`: `connect`/`disconnect`/`chat_message`). The frontend carries no socket.io-client, WebSocket, or EventSource, so this registration has no product client: it is legacy surface awaiting a retirement gate, not an integration contract. New real-time work uses SSE (§4.4); do not add Socket.IO events.

### 4.4 Streaming Protocol

Chat responses are delivered via SSE using Flask `Response` + `stream_with_context`:

- Content-Type: `text/event-stream`
- Chunked transfer encoding
- Uses `batched()` from `service_utils.py` for controlled iteration
- The agent produces tokens; the backend routes them as SSE events; the frontend reads the `ReadableStream`

## 5. Service Layer

### 5.1 BaseService Contract

All services extend `BaseService` (`src/services/base.py`), which provides:

- `health_check() -> Tuple[bool, Dict[str, Any]]` — mandatory health reporting contract
- `LoggingMixin` — structured logging with component context
- `CacheBackend` integration — optional cache injection
- Time provider — injectable for deterministic testing

### 5.2 ServiceFactory

`ServiceFactory` (`src/services/factory.py`) centralizes dependency wiring:

- Receives `config`, `agent`, `repository_factory`, `cache_backend`, and `checkpointer`
- Produces singleton service instances via `get_<service>()` methods
- Each service receives only the repositories and dependencies it needs

### 5.3 Current Services

| Service | File | Key Responsibilities |
|---------|------|---------------------|
| `ChatService` | `chat_service.py` | Chat request processing, agent invocation, streaming orchestration |
| `UserService` | `user_service.py` | User profile management |
| `WorkspaceService` | `workspace_service.py` | Workspace CRUD, archival, user scoping |
| `SessionService` | `session_service.py` | Session lifecycle, context management, archival |
| `ConversationService` | `conversation_service.py` | Conversation lifecycle, message limits, archival, summary |
| `SymbolsService` | `symbols_service.py` | Stock symbol search and resolution |
| `RuntimeReconciliationService` | `runtime_reconciliation_service.py` | Operator-only drift detection (invoked via scripts, not routes) |

### 5.4 Cross-Service Dependencies

Services use **protocols** (`src/services/protocols.py`) for cross-service dependencies to avoid circular imports. For example, `ChatService` depends on `AgentProvider` protocol rather than importing `StockAssistantAgent` directly.

### 5.5 Cache Integration

- Services receive `CacheBackend` via constructor
- `CacheBackend` (`src/utils/cache.py`) auto-falls back to in-memory if Redis is unavailable
- Created via `CacheBackend.from_config(config)` for environment-aware setup
- TTL constants are defined as class attributes on each service (e.g., `WORKSPACE_CACHE_TTL = 300`)

## 6. Repository Layer

### 6.1 Base Repository

All repositories extend `MongoGenericRepository` (`src/data/repositories/mongodb_repository.py`), which provides:

- Standard CRUD operations (find, insert, update, delete)
- MongoDB connection management
- Collection-level schema validation
- Common query patterns

### 6.2 RepositoryFactory

`RepositoryFactory` (`src/data/repositories/factory.py`) centralizes repository creation:

- Singleton instances via `get_<repository>()` methods
- Shared MongoDB connection and configuration
- No ad-hoc database access outside of repositories

### 6.3 Current Repositories

The repository layer currently contains 18 domain repositories (users, workspaces, sessions, conversations, chats, symbols, portfolios, positions, watchlists, trades, market snapshots, technical indicators, notes, tasks, notifications, accounts, analysis, investment ideas) plus a Redis cache repository. Only workspace/session/conversation/symbol/user/chat are exercised by services and routes; the portfolio/position/trade/watchlist/account/idea/snapshot/indicator repositories are dormant (no service or route) and must not be treated as implemented capability (§10.8).

### 6.4 Repository Design Rules

1. All MongoDB access goes through repositories — no ad-hoc queries in routes or services
2. Use `db.command("listCollections")` for existence checks (not `list_collection_names()` — auth issues in restricted contexts)
3. Repository methods return domain objects or dictionaries, never raw cursors
4. Schema validation is applied at the MongoDB collection level via `src/data/schema/`

## 7. Configuration and Environment

### 7.1 Hierarchical Configuration Loading

`ConfigLoader` (`src/utils/config_loader.py`) loads configuration in this order:

1. Base YAML (`config/config.yaml`)
2. Environment overlay (`config.{APP_ENV}.yaml`) — `APP_ENV` values: `dev`, `local`, `k8s-local`, `staging`, `production`
3. Environment variable overrides — mode controlled by `CONFIG_ENV_OVERRIDE_MODE` (all/secrets-only/none)
4. Cloud secrets — optional Azure Key Vault (`USE_AZURE_KEYVAULT=true`)

### 7.2 Model Configuration

- `ModelClientFactory` creates cached provider-specific AI model clients
- Clients keyed by `{provider}:{model_name}` for cache efficiency
- Primary provider set via `config["model"]["provider"]` or `MODEL_PROVIDER` env var
- Per-request override via `provider` parameter on chat endpoints
- Fallback order configurable via `model.allow_fallback` and `model.fallback_order`

## 8. Health Check Architecture

The backend aggregates health from all critical components through the `/api/health` endpoint:

```mermaid
graph LR
    HC["GET /api/health"] --> API["API Server"]
    HC --> DB["MongoDB"]
    HC --> Cache["Redis Cache"]
    HC --> Agent["Agent"]
    HC --> Services["Service Layer"]
```

Each service implements `health_check() -> Tuple[bool, Dict[str, Any]]` per the `BaseService` contract. Target behaviour is for the health blueprint to aggregate component reports into a single response with per-component status; as built @ c916b2b, `GET /api/health` is a static `{"status":"healthy"}` stub, so probes prove process-up only. M-002 health (directory freshness, quota state) is specified in §10.6.

Container health probes use `GET /api/health` on port 5000 for both liveness and readiness.

## 9. Domain-Specific Constraints

### 9.1 Operator Boundary

Reconciliation and migration services are **operator-only**. They are invoked via scripts (`scripts/reconcile_stm_runtime.py`, `scripts/migrate_legacy_threads.py`), not through Flask routes. No reconciliation or migration blueprints should be added to the API server.

### 9.2 Streaming Constraint

The backend uses Gunicorn with an eventlet worker for SSE support (and the legacy Socket.IO registration, §4.3). Only **one worker** is used (4 threads) in single-instance deployments, which also avoids Socket.IO session-affinity issues while that registration remains.

### 9.3 Contract Governance

Per the constitution's same-change rule, the OpenAPI contract must be updated in the same change set as any API surface change. The contract lives at `docs/openapi.yaml` (v1.4.0, 28 operations @ c916b2b) and prevails for schema shape; `docs/domains/backend/api/` is currently an empty placeholder, and any move there happens only via a governed migration (methodology §11.4.3).

## 10. M-002 Delta — Symbol Intake and Evidence Desk (targeted, not yet implemented)

> Scope: M-002 targeted backend realization aligned to
> [ADR-SYS-001](../../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md)
> and [ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)
> (accepted upload files land in bronze GridFS, silver evidence is extracted from bronze,
> EODHD data conforms directly to provider silver, and non-accepted submissions are
> discarded with only short-term lightweight outcome metadata retained). Nothing in this
> section is implemented at the `c916b2b` baseline. Domain boundaries and dependency rules
> are owned by [ARCHITECTURE.md](./ARCHITECTURE.md); system-level runtime sequences by
> [RUNTIME_AND_INTEGRATION_FLOWS.md](../../architecture/RUNTIME_AND_INTEGRATION_FLOWS.md);
> schemas, indexes, and retention by the data domain
> ([ARCHITECTURE_DESIGN.md](../data/ARCHITECTURE_DESIGN.md),
> [TECHNICAL_DESIGN.md](../data/TECHNICAL_DESIGN.md),
> [POLICY_AND_CONSTRAINTS.md](../data/POLICY_AND_CONSTRAINTS.md)). Spec 1 API contracts
> land in `docs/openapi.yaml` in the same change as implementation (§9.3); §10.6 below is
> pre-contract design intent until then.

### 10.1 New modules (inside the existing layering)

| Layer | New/changed | Responsibility |
|---|---|---|
| routes | `symbols_routes`, `market_routes`, `investment_stage_routes`, `evidence_routes` blueprints | HTTP, edge validation, outcome/error mapping; no logic |
| middleware | `visitor_context`, `csrf_guard` | cookie issue/resolve `owner_id`; double-submit CSRF (§10.2) |
| services | `SymbolDirectoryService` (hardens `SymbolsService`: ticker+name search, escaped regex, raise typed errors instead of swallowing), `MarketDataService`, `InvestmentStageService`, `EvidenceIngestionService` (approval/validation/classification and the bronze-landing-plus-extraction outcome), `EvidenceExtractionService` (extracts silver evidence from a bronze GridFS object), `SourcePolicyService`, `ProviderQuotaService` | orchestration, classification, policy, invariants |
| adapters | `src/data/providers/eodhd.py` (+ fixture adapter for CI; symbols/EOD conformed to provider silver), parsers `evidence_parsers/{manual,json,csv,xlsx,link}.py` shared by machine-readable validation (in-memory, pre-acceptance) and extraction (bronze stream, post-landing) | external I/O and parsing isolated, mockable |
| repositories | `SymbolRepository` (extend), `EodBarRepository`, `BronzeGridFsRepository` (the only GridFS access path; accepted upload files only, owner-scoped file metadata), `EvidenceRepository` (silver evidence), lightweight outcome-metadata repository, `InvestmentStageRepository`, `QuotaRepository` | Mongo only (GridFS included), owner-filtered where owner-keyed |
| config | `config/source_policy.yaml` allowlist (seeded with EODHD, Vietstock, HOSE/HNX/SSC; exact hostnames verified in Spec 1); provider and cap settings in the §7.1 cascade; EODHD key via env/Key Vault only, never in docs or fixtures | governed, reviewable |

Delivery dependency order: identity foundation (`B1`) lands first because symbol
attachment requires an owner partition; symbol directory/EOD (`A1+A2`) and evidence
ingestion (`B2`) then proceed in parallel on disjoint collections; frontend specs (`A3`,
`B3`) start after their respective Spec 1 contracts land in `docs/openapi.yaml`, with
`B3` additionally following `A3`.

### 10.2 Identity, CSRF, and owner scoping (B1)

- First M-002 API call without a cookie mints an opaque UUIDv4 visitor id:
  `Set-Cookie: dp_visitor=<id>; HttpOnly; SameSite=Lax; Path=/api; Max-Age=180d`
  (+`Secure` outside local dev). Silent — no UI, no profile; the frontend keeps
  `credentials:'same-origin'` and never sends `X-User-ID` on M-002 paths.
- `visitor_context` resolves `owner_id = "visitor:<id>"` into the request context; routes
  never read the cookie directly. Absent/invalid cookie on write → issue new and proceed
  (never 401 pre-auth); on read → empty result, not an error.
- CSRF (Product Owner decision, 2026-12-28): `SameSite=Lax` alone is insufficient for
  cookie-authenticated mutations. Double-submit — non-HttpOnly `dp_csrf` cookie echoed by
  the SPA as `X-CSRF-Token`, constant-time compare in `csrf_guard` on every mutation
  (missing/mismatched → `403 csrf_failed`). The same pattern carries into the M-000-A BFF
  session ([ADR-SYS-001](../../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md)).
- Owner scoping is enforced in the service layer: every owner-keyed repository call
  carries `owner_id`; cross-owner read on M-002 paths returns `404` with nothing revealed.
  This is partitioning, not authenticated isolation (`SNR-3.2.2` ≠ `SNR-3.2.1`). It is a
  scoped exception to `ADR-SYS-001`'s pre-auth Core-write block: Insights-stage intake
  only (aggregate create/focus at `insights`/Track A, accepted silver evidence with its
  bronze GridFS source file, short-term lightweight outcome metadata), no transitions or
  Thesis/Decision/Position writes, ending at the M-000-A claim migration (re-key
  `visitor:<id>` → `sub:<sub>` for evidence, bronze GridFS file metadata, and aggregates,
  append-only merge, `owner_migrations` audit; merge-conflict and outcome-metadata
  disposition rules designed in M-000-A). In the BFF target the browser never sends
  `Authorization: Bearer`; the JWT stays server-side and the session cookie + CSRF proof
  is the browser credential. Isolation test: two cookies, zero cross-read.

### 10.3 Symbol directory, EOD, and provider quota (A1/A2)

- Search (`GET /api/symbols?q=&limit=10`, ticker-prefix + name-contains, regex-escaped)
  and resolve (`GET /api/symbols/{ticker}`) read the local Mongo directory only — zero
  external quota on interactive paths — and carry directory freshness (`as_of` of last
  successful sync + stale flag), so a stale directory is served labelled; attach from a
  stale-labelled directory is permitted for a resolved entry, and fails closed (no
  aggregate) on `404`/`503`. Resolve distinguishes `404 symbol_not_found` (unresolved, no
  attach) from `503 directory_unavailable` (never synced / DB down); degraded is never
  reported as not-found.
- Directory sync is operator/CLI-triggered (no cron): EODHD `exchange-symbol-list/VN`
  (+`INDX` for indices) = 1–2 calls. Upsert keyed by provider code into provider silver
  `symbols`; delisted symbols are marked, never hard-deleted, so evidence links survive.
  Each run records a `directory_sync` entry; failure keeps the last-good directory and
  health reports degraded.
- `ProviderQuotaService` keeps a ledger document per `(provider, UTC day)`, incremented
  **before** the call and checked against budget (default 18/20, reserve 2 of the EODHD
  Free 20 calls/day). Exhausted → skip sync / serve stale labelled with `as_of`; never
  silently exceed the Free quota.
- On-demand EOD is cache-first (`eod_bars`, fresh to the next Vietnam trading day
  15:30 ICT + jitter); a miss spends one quota-checked EODHD call (≤1Y OHLCV) and stores
  bars with provenance in provider silver `eod_bars` (VND thousands unit stated). EOD
  fails closed: quota/provider failure on a miss or past-freshness cache → `503
  market_data_unavailable`, and past-freshness bars are never served. Never a `yfinance`
  fallback. Price bands `reference/ceiling/floor` stay `null` (explicit unavailable) and
  `previousClose` is labelled separately. Index bars are in scope; the live EODHD gate is
  closed (PO-verified 2026-12-28) — exact HOSE/HNX/UPCoM coverage and index codes remain
  to be recorded as Pitch A Spec 1 evidence, and an unknown index code degrades to
  directory-only with a cue, never fabricated bars. Exchange/board labels are never
  fabricated (`exchange: null` when the provider does not supply one).

### 10.4 Investment lifecycle aggregate (A1)

`investment_stages` realizes the investment lifecycle ([ARCHITECTURE.md](./ARCHITECTURE.md)
§6.1; aggregate shape, glossary, indexes, and transition table in
[data/TECHNICAL_DESIGN.md](../data/TECHNICAL_DESIGN.md) §4). Backend realization:

- Attach (`PUT /api/investment-stages/current/symbol`) validates the directory entry, then
  get-or-creates the aggregate for `(owner_id, symbol)` at `current_stage: insights`,
  `track: A`, appending the creation history event, and sets it as current focus.
  Re-attach returns the existing aggregate unchanged (stage/history preserved) and only
  moves focus. The URL `/sandbox/:ticker` remains the navigation writer
  ([ADR-FRONTEND-003](../frontend/DECISIONS/ADR-FRONTEND-003-URL-OWNED-SHAREABLE-STATE.md));
  focus is a restore-on-load hint, never a redirect over an explicit URL.
- Stored `current_stage` and `track` are authoritative, never derived at read time from
  `refs`, evidence, history replay, the URL, or UI state.
- `InvestmentStageService` is the only writer of `current_stage`, `track`, and `history`.
  Its guarded `transition()` seam validates `from → to` against the data-domain table,
  appends history, and bumps `version` (optimistic concurrency; stale write → `409
  stage_conflict`). M-002 exposes create/focus/read only — no transition endpoint;
  transitions arrive with M-005–M-012 specs. Only the Decision-gate Pass (M-006) flips
  `track: A → B` and creates a Position; gate atomicity
  ([ADR-SYS-002](../../architecture/DECISIONS/ADR-SYS-002-DECISION-GATE.md)) is decided
  before M-006, not pre-built here.
- Evidence records carry `investment_stage_id` alongside `(owner_id, symbol)`.

### 10.5 Evidence ingestion (B2)

One-shot submission, approval before validation (`SR-4.4.1`–`SR-4.4.4`,
[ADR-SYS-004](../../architecture/DECISIONS/ADR-SYS-004-DATA-PIPELINE-AND-RECORDS.md)):

1. Edge validation only: size cap, content type, symbol attached and resolvable, declared
   source present. Spec 1 must enumerate this pre-approval list explicitly.
2. `SourcePolicyService` checks the declared source/host against
   `config/source_policy.yaml` (seeded with EODHD, Vietstock, HOSE/HNX/SSC). A typed
   declared-source name on manual/file submissions never by itself confers `predefined`
   posture or provider attribution; the exact manual/file posture assignment is a Pitch B
   Spec 1 decision. Off-list without approval → `200 awaiting_approval` plus a stateless
   HMAC submission token (payload hash + owner + 10 min expiry); nothing is validated or
   persisted. The client re-POSTs the same payload with approve/reject — the same
   submission, not a retry loop; no server-side pending submission is stored. Reject →
   `200 rejected` / `source_rejected`, terminal, payload discarded, lightweight outcome
   metadata only.
3. Machine-readable mode validation runs only after approval, and **before acceptance and
   before extraction**: manual schema, file format/parseability and required fields
   (`.json`/`.csv`/`.xlsx`, validated in memory — nothing is landed yet), or link URL +
   structured metadata. Required fields and the 5 MB file cap: manual = title + ≥1
   metric/note field; link = `url` + `title` + `declared_source`; observed/published
   timestamps optional-null, never invented.
4. Classification: policy/security/format failure → `rejected`; readable but
   missing/mismatched fields → `needs_attention`; valid → `accepted` (`201`). Outcomes are
   domain results (`200`/`201`), not HTTP errors. Persistence happens only on acceptance,
   and for a file upload it is bronze-first: `EvidenceIngestionService` lands the original
   file in **bronze GridFS** via `BronzeGridFsRepository` (owner-scoped file metadata
   defined in [data/TECHNICAL_DESIGN.md](../data/TECHNICAL_DESIGN.md) §3.8), then
   `EvidenceExtractionService` reads that bronze object back as a stream and **extracts
   the silver evidence from bronze**, persisting it via `EvidenceRepository` with
   provenance linking to the bronze GridFS metadata id. An accepted manual entry or link
   reference has no file to land and persists directly as silver evidence. Landing plus
   extraction is one ingestion outcome: if either fails, no silver evidence is persisted
   and the bronze object is removed (compensating GridFS delete), so no orphan bronze file
   survives a non-accepted outcome. EODHD symbols/EOD (§10.3) are provider silver
   alongside this extracted user evidence; reading provider silver never creates a user
   evidence row.

Ingress safety: extension + magic sniffing, `.xlsx` zip-bomb guards (entry count and
uncompressed-size caps), in-memory validation parse, values only (no macros/formulas),
uploads never written to local disk — the only durable file write is an accepted upload
landing in bronze GridFS, read back as a stream for extraction — link mode `https://` only
and never fetched or scraped. Raw landing (`ADR-SYS-004`): accepted upload files land in
bronze GridFS and silver evidence is extracted from bronze (step 4); non-accepted payloads
(including source-rejected) are discarded — never landed in bronze, never extracted, never
persisted or exposed as evidence. The outcome and reason codes are returned and only
short-term lightweight outcome metadata is retained (owner, mode, declared source,
outcome, reason codes, payload hash, timestamp — no payload); no heavy audit trail is
built for this in the short term. That metadata is not evidence and is never listable (its
short retention period, covering the 24 h idempotency replay window where replay is
metadata-served, and the `SR-4.4.4` statement are set in Pitch B Spec 1). Only accepted
silver evidence persists or is exposed as evidence; the bronze file is an owner-scoped
source artifact and is not served by the provenance read. W2g KPI cards are presentation
derivations over accepted evidence in M-002, not a backend KPI endpoint or persisted gold;
curated KPI is M-003-owned, exact definitions in Pitch B Spec 2. Optional
`Idempotency-Key` replays the original outcome for 24 h on double-submit without creating
retry semantics and without landing a second bronze file or duplicating silver evidence.
Provenance read (`GET /api/evidence?symbol=&cursor=`) is cookie-scoped, newest first,
cursor paginated; non-accepted outcomes and bronze files are never listable.

### 10.6 M-002 API surface sketch and error taxonomy (pre-OpenAPI intent)

`docs/openapi.yaml` is the executable contract and prevails for schema shape (§9.3). The
M-002 route sketch below is realization intent to publish in OpenAPI with Spec 1
implementation:

```text
GET  /api/symbols?q&limit                   200 {items:[SymbolSummary], as_of, stale} | 503
GET  /api/symbols/{ticker}                  200 Symbol{..., as_of, stale} | 404 symbol_not_found | 503 directory_unavailable
PUT  /api/investment-stages/current/symbol  200 InvestmentStage | 404 | 403 csrf_failed
GET  /api/investment-stages/current         200 InvestmentStage|null
GET  /api/investment-stages                 200 [InvestmentStage]
GET  /api/investment-stages/{symbol}        200 InvestmentStage | 404
// POST /api/investment-stages/{symbol}/transitions  [Target: M-005+, not exposed in M-002]
GET  /api/market/prices/{ticker}            200 PriceSeries{source,retrieved_at,trading_date,bands:null} | 404 | 503 (fail-closed)
POST /api/evidence                          201 accepted | 200 awaiting_approval/needs_attention/rejected | 400/413/415 | 403
GET  /api/evidence?symbol&cursor            200 [EvidenceItem+provenance]
security: cookieAuth (dp_visitor) on investment-stage/evidence; symbols/prices public-read (personal deployment)
```

Error taxonomy (typed `DomainError(code, http_status)` raised in services, mapped once in
routes; no `None`/`[]` swallowing on M-002 paths):

- `symbol_not_found` (`404`)
- `directory_unavailable` / `market_data_unavailable` / `quota_exhausted` (`503`, with
  `Retry-After` where known)
- `validation_error` (`400`) · `payload_too_large` (`413`) · `csrf_failed` (`403`)
- `stage_conflict` (`409`, future lifecycle transitions)
- Domain outcome reason codes on `200` responses: `missing_fields`, `symbol_mismatch`,
  `unsupported_format`, `corrupt_file`, `oversized`, `invalid_url`, `policy`,
  `source_rejected`

Frontend client allowlist extends only with these contracts, adding a governed multipart
path for evidence upload.

### 10.7 Errors, health, and testing

- Health gains honest dependency reporting for M-002 surfaces (MongoDB reachability,
  directory freshness / `last_sync_at`, provider quota state, model availability) on top
  of the current static stub (§8); `degraded` is a first-class status distinct from
  `healthy` and `down`.
- Structured logging with per-request correlation id; ingestion logs outcome and reason
  codes (lightweight metadata only per `ADR-SYS-004`); secrets never logged. Metrics and
  tracing (`OI-5`) and inbound rate limiting (`OI-2`) remain deferred.
- Tests mock network/LLM/DB (GridFS included, via a `BronzeGridFsRepository` double) and
  use the EODHD fixture adapter; M-002 adds owner-isolation, quota-ledger, classification,
  approval-transport, parser-safety, and bronze-GridFS/silver-extraction suites (accepted
  file present in bronze with provenance-linked silver evidence; non-accepted payload in
  neither bronze nor silver, lightweight outcome metadata only; landing/extraction failure
  leaves no orphan bronze object) with requirement row IDs in test names. Coverage gate:
  `pytest tests/ --cov=src --cov-fail-under=56`.
- Open items carried into Spec 1: exact allowlist hostnames, manual/file declared-source
  posture assignment, lightweight outcome-metadata retention period, pre-approval
  edge-check enumeration, recorded EODHD coverage/index-code fixtures. M-003 consumes the
  stable evidence `_id` and provenance without schema break; M-014 reuses the
  adapter/quota/provenance pattern; agent tools read evidence via the service layer only,
  owner-scoped, never direct DB access, and M-002 adds no agent write path.

### 10.8 As-built baseline debt (`@ c916b2b`)

Verified against the repository at baseline `c916b2b`:

- **Composition & routes:** `src/web/api_server.py` (`APIServer`) wires 7 blueprint
  factories (§4.1) plus legacy server-side Socket.IO (`src/web/sockets/chat_events.py`,
  no frontend client). `SymbolsService` is unreachable over HTTP and swallows DB errors as
  `None`/`[]`; `SymbolRepository.search_by_name` uses unescaped `$regex`.
- **Identity divergence:** OpenAPI v1.4.0 (`docs/openapi.yaml`, 28 operations) has no
  `securityScheme` and no symbols/market/evidence paths. Existing workspace, session, and
  conversation routes accept a caller-set `X-User-ID` header (missing → `400`; ownership
  violation → `403`, versus the M-002 `404` non-disclosure contract); chat and user routes
  take no identity.
- **Platform debt:** dual error shapes (management codes vs ad-hoc `{'error'}`), no global
  error handler, untyped config dict, hardcoded `SECRET_KEY` default, static
  `GET /api/health` stub (`{"status":"healthy"}`), no structured logging/correlation
  enforcement or backend CI coverage gate, standalone MongoDB 5.0 (EOL; no multi-document
  transactions — Decision-gate atomicity constraint at M-006), single eventlet worker, and
  layering enforced by convention only (no import-direction test).

## 11. Revision History

| Version | Date | Author | Notes |
|---------|------|--------|-------|
| 0.1 | 2026-04-03 | GitHub Copilot | Initial draft: documented current layered architecture, blueprint organization, service/repository patterns, DI model, configuration, health checks, and domain constraints based on implemented codebase |
| 0.2 | 2026-12-28 | Muse (research/assistant), PO decisions D1–D9 applied | Minimal stale-stack corrections verified @ c916b2b (Python/Flask/Flask-SocketIO versions, Socket.IO legacy server-side only, repository count/dormancy, health stub, OpenAPI location) and §10 M-002 technical-design delta (D8 targeted/scoped). No other sections rewritten |
| 0.3 | 2026-12-29 | Muse (researcher/assistant) | Consistency pass with the refinement (§10 only): stored stage/track authoritative, directory stale-labelled vs EOD fail-closed, scoped pre-auth exception and BFF no-Bearer clarification, manual/file posture guardrail, audit-not-evidence, W2g KPI boundary, agent write boundary, per-pitch Spec sequencing. |
| 0.4 | 2026-12-29 | Muse (researcher/assistant) | D1/C5 reconciliation (Emily, 2026-12-29), §10 only: new `EvidenceExtractionService` and `BronzeGridFsRepository` modules (§10.1); machine-readable validation before acceptance and extraction, accepted upload file to bronze GridFS, silver evidence extracted from bronze with provenance link, compensating delete on landing/extraction failure, non-accepted payloads discarded with outcome/reason codes and only short-term lightweight outcome metadata — no heavy audit trail in the short term (§10.5); claim migration re-keys bronze file metadata (§10.2); logging, tests, and open items aligned (§10.6). |
| 0.5 | 2026-12-29 | Antigravity | Methodology §9.2/§11.2 abstraction alignment: absorbed M-002 API surface sketch and error taxonomy (§10.6) and as-built baseline debt (§10.8) relocated from `ARCHITECTURE.md` and `RUNTIME_AND_INTEGRATION_FLOWS.md`; replaced internal workshop shorthand in normative prose with ADR/SRS references. |
| 0.6 | 2026-12-30 | Antigravity | Aligned §3.1 Layered Architecture (replacing 3-tier ASCII box with 4-layer Markdown table) and §3.3 Component Diagram with `RUNTIME_AND_INTEGRATION_FLOWS.md` v1.4 (§2) and `ARCHITECTURE.md` v0.5: moved `StockAssistantAgent` into an explicit in-process Agent & Model layer alongside `ToolGateway` and `ModelClientFactory` → `AI Model Providers`, corrected repository count note (6 listed + 12 dormant = 18 per §6.3), and distinguished retiring current-state direct tool reads from target service-mediated reads. |
