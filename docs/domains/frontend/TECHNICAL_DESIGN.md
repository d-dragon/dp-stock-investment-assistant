# Frontend Technical Design — Realization (M-000 → M-009)

> **Viewpoint:** how the Frontend target in [ARCHITECTURE.md](./ARCHITECTURE.md) is built: module tree, boundary enforcement, store and query shapes, API and SSE clients, component contracts, the token pipeline, tests per gate, and the CRA → Vite migration.
> **Not here:** structure and decisions ([ARCHITECTURE.md](./ARCHITECTURE.md), ADR-FRONTEND-001 … 006); pixel values and patterns ([DESIGN_LOCK.md](./DESIGN_LOCK.md), [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)); wire schemas ([`docs/openapi.yaml`](../../openapi.yaml)).
> **Depth:** M-000 (Pitch B, gates G1–G6) is specified in full. The wide sandbox studio from verified spec 006 (M-001 slices S1 and S3) is §3.6. The rest of M-001 … M-009 stays an outline until that slice is verified.

**State labels:** **Current** = as built. **Target** = committed for a named Milestone. **Transition** = migration step. **Future** = beyond M-009, seam only. **Proposed** = a choice made in this document that the owner has not yet confirmed.

---

## 1. Document control

| Field | Value |
|-------|-------|
| **Document** | Frontend technical design (realization) |
| **Version** | 0.6 |
| **Status** | Draft — M-000 full, delivery 1 recorded as transition, spec 006 wide studio current, remaining M-001 … M-009 outline |
| **Canonical path** | `docs/domains/frontend/TECHNICAL_DESIGN.md` |
| **Owner** | Software Engineer (realization and maintenance) |
| **Reviewers** | Software Architect (fit to ARCHITECTURE / ADRs) · UX Designer (fit to DESIGN_LOCK / DESIGN_SYSTEM) |
| **Date** | 2026-12-17 |

### Traceability

| Source | What this document realizes |
|--------|-----------------------------|
| ARCHITECTURE §4.3 | Building blocks and the five dependency rules → §3 module tree and §3.3 lint |
| ARCHITECTURE §6 · ADR-FRONTEND-003 | State ownership → §4 URL, store, query keys |
| ARCHITECTURE §6.3b · ADR-FRONTEND-002 | Z4 stream → §6.3 SSE client |
| ARCHITECTURE §6.5 | Untrusted Agent output → §6.5 safe rendering |
| ADR-FRONTEND-004 · SR-1.3.5 | Chart adapter and M-001 chart proof of concept → §3.4, §3.6, §11 M-001 / M-006 |
| [specs/006-m001-canvas-zones-and-chart](../../../specs/006-m001-canvas-zones-and-chart/spec.md) (Verified) · [DDR-001](./design-decisions/DDR-001-s1-d1-zone-layout.md) · [DDR-002](./design-decisions/DDR-002-s3-d1-docked-chart.md) | Wide sandbox studio and docked sample chart → §3.6, §6.3a |
| ADR-FRONTEND-005 | i18n seam → §8.3 |
| ADR-FRONTEND-007 (Accepted) · DESIGN_SYSTEM §2 | Token pipeline and `market.*` / `state.*` rule → §8.1, §8.2 |
| ARCHITECTURE §8.2 | Gates G1–G6 → §9 tests, §10 migration |
| SR-1.4.1, SR-1.4.2, SNR-6.1.4, SNR-8.1.2 | Cited per gate in §9.2 |

---

## 2. Domain scope and boundaries

**In scope:** the `frontend/` package: source layout, build, tooling, client libraries, shell and feature code, tests.

**Out of scope:** Backend endpoints and SSE event schema (changes go to `docs/openapi.yaml` first, then the Backend); identity flows (ADR-SYS-001, Pitch A; token storage is decided as Backend-for-Frontend, and the Frontend side is in §3.4 and §6.1); token values and copy (Designer).

**Invariants carried from ARCHITECTURE:**

1. Browser → Frontend → Backend only. No Agent, Data Hub, LLM or market-vendor endpoint is called from the browser.
2. HTTPS REST + SSE only (SNR-8.1.2). No WebSocket client in the bundle.
3. The Frontend presents Core objects and the Decision gate; the Backend decides.
4. No secrets in the bundle. Only `VITE_*` public settings are read at build time.

---

## 3. Module and component architecture

### 3.1 Module tree

**Current (verified spec 004, 2026-11-18).** Delivery 1 (slices B0, B1, B2, B4) is in the tree. Spec 005 still owns the shell, router, and store.

```text
frontend/
  index.html                  # lang=vi, data-theme=dark, data-density=compact
  vite.config.ts              # /api proxy → http://127.0.0.1:5000
  tsconfig.json               # strict: true; moduleResolution bundler; noUncheckedIndexedAccess is not set
  eslint.config.js            # flat config; §3.3
  tailwind.config.ts          # present; no market.* or state.* colours; the Tailwind package is not installed
  src/
    index.tsx                 # entry. Not main.tsx
    App.tsx                   # shell until spec 005
    components/models/ModelSelector.tsx
    platform/                 # api, stream, auth (NoAuthAdapter), format, i18n
    platform/chart/           # empty seam
    platform/stat-chart/      # empty seam
    design-system/            # dark tokens; patterns PriceCell, Delta, StatusBadge
    test/                     # Vitest setup and MSW handlers
```

`platform/workspace`, `platform/observability`, `design-system/primitives`, and `stylelint.config.js` are not in that baseline. The fence is the spec 004 tree, not the whole package. The wide sandbox studio from spec 006 is §3.6: `app/layout`, `features/canvas`, and a real `platform/chart`.

**Target (M-000).** The fence below is the intended tree. It is not a claim that every path exists.

```text
frontend/
  index.html
  vite.config.ts
  tsconfig.json                 # strict: true, noUncheckedIndexedAccess: true
  eslint.config.js              # flat config; boundary rules §3.3
  stylelint.config.js
  src/
    main.tsx                    # createRoot, providers, router
    app/                        # SHELL — composition only
      providers.tsx             # QueryClientProvider, theme, i18n seam, error reporting
      router.tsx                # route table §5
      layout/
        WorkspaceShell.tsx      # Z2 over (Z1 | Z3 | Z4) panels
        ZoneHost.tsx            # error boundary + zone state frame per zone
      routes/                   # thin route components; read params, mount features
    features/                   # FEATURES — one folder per surface (§3.2)
      companion/                # M-000 chat in Z4 (reasoning view in M-008)
      models/                   # M-000 model catalog / selector in Z2
      canvas/                   # M-001
      ...                       # added per Milestone, see §11
    platform/                   # PLATFORM — never imports features or app
      api/                      # typed REST client, error model, generated types
        generated/schema.d.ts   # openapi-typescript output; not hand-edited
      stream/                   # fetch-based SSE client + event adapter
      workspace/                # Zustand store + URL sync hook
      auth/                     # AuthAdapter interface; NoAuthAdapter for Pitch B, BFF adapter from Pitch A
      chart/                    # ChartEngine (§3.6). Markers, band lines, and named levels stay later
      stat-chart/               # Chart.js seam for non-price charts. Still empty. First consumer is a later milestone
      i18n/                     # t() passthrough
      format/                   # number formatters (price, change, pct, VND, volume); Intl for date/time
      observability/            # reportError(), boundary hooks
    design-system/              # DESIGN SYSTEM
      tokens/                   # tokens source + generated CSS (§8.1)
      primitives/               # Radix / shadcn wrappers: Button, Dialog, Tabs, Tooltip ...
      patterns/                 # PriceCell, Delta, StatusBadge, AiOrigin, MessageBody, ZoneFrame ...
    test/                       # setup, MSW handlers, render helpers
```

### 3.2 Feature module contract

Every feature folder has the same shape:

```text
features/<name>/
  index.ts          # PUBLIC API: route elements, zone slots, hooks other code may use
  components/       # private
  hooks/            # private; queries and mutations use platform/api
  model/            # private types and pure functions
  <name>.test.tsx   # behaviour tests through the public API
```

- Only `index.ts` is importable from outside the folder.
- A feature never imports another feature. When two surfaces must cooperate (for example insights adding markers to the chart), the shell composes them, or they meet through platform state (workspace store, query cache).
- A feature never calls `fetch`. It uses `platform/api` or `platform/stream`.

### 3.3 Boundary enforcement (Target G2)

ARCHITECTURE §4.3 rules 1–5. **Transition:** `frontend/eslint.config.js` enforces the outcomes with ESLint core rules. `eslint-plugin-boundaries` and Stylelint are not installed. `npm run lint` is `eslint src`, so it does not scan `frontend/eslint-fixtures/`. `npm run build` does not run lint. CI runs lint as its own step before `tsc --noEmit`.

| Rule | Mechanism |
|------|-----------|
| 1. app → features → platform / design-system, never reverse | **Transition.** Core `no-restricted-imports` on the planted fixture `eslint-fixtures/b1-rule1-reverse-import.ts`. `eslint-plugin-boundaries` stays proposed until `app/` and `features/` exist |
| 2. No sibling-feature or deep imports | **Transition.** Same core rule on `eslint-fixtures/b1-rule2-deep-import.ts` only. Not applied to `src/` by `npm run lint` |
| 3. Only platform talks to the Backend | **Current** on `src/app`, `src/features`, `src/design-system`, and `src/platform`, except `platform/api` and `platform/stream`. `fetch`, `XMLHttpRequest`, `EventSource`, and `WebSocket` are blocked there, as are `socket.io-client` and `axios` |
| 4. Only patterns read `market.*` / `state.*` | **Current** for `var(--market-` and `var(--state-` outside `design-system/patterns/`. Stylelint is not configured |
| 5. Third-party engines behind adapters | **Current** for `lightweight-charts` outside `platform/chart` and `chart.js` outside `platform/stat-chart`. `platform/chart` exports `loadChartEngine` (§3.6). `platform/stat-chart` still exports nothing |
| i18n raw strings (ADR-005) | **Target.** `react/jsx-no-literals` is off (spec 004 open item O7). The allow-list in the previous row stays the target rule |
| Agent output | **Current.** `react/no-danger` is an error. No exceptions |

### 3.4 Platform contracts (interfaces only)

```ts
// platform/auth — Pitch B ships `NoAuthAdapter` (getSession → null, csrfHeaders → {}, signIn / signOut / onUnauthorized are no-ops);
// Pitch A replaces it with the Backend-for-Frontend adapter below (§6.1a). Same interface, so no caller changes.
// No global `X-User-ID` header in any adapter: ADR-SYS-001 retires the caller-set `X-User-ID` header.
// Backend-for-Frontend (Product Owner, 2026-11-13; ADR-SYS-001): the browser never holds OAuth tokens.
// Flask keeps them server-side; the browser holds only an HttpOnly `__Host-` session cookie.
export interface AuthAdapter {
  getSession(): Promise<SessionInfo | null>;  // null = signed out / anonymous (Pitch B); no tokens in the result
  csrfHeaders(): Record<string, string>;      // added to state-changing requests (POST/PUT/PATCH/DELETE)
  signIn(ctx: { returnTo: string }): void;    // full-page redirect to the Backend login route
  signOut(): Promise<void>;
  onUnauthorized(ctx: { returnTo: string }): Promise<void>; // 401 = session expired: flush the Z4 draft to sessionStorage first, then signIn({ returnTo: current URL }) in the same tab (ARCHITECTURE §6.3d; DESIGN_LOCK §2–3)
}
export interface SessionInfo { userId: string; displayName?: string; expiresAt: string }

// platform/chart — current seam for the spec 006 sandbox proof (ADR-FRONTEND-004).
// loadChartEngine() dynamic-imports lightweightEngine. Features never import lightweight-charts.
// ChartTheme is the up and down colours. SeriesKind is 'candle' | 'line'.
export interface ChartEngine {
  mount(el: HTMLElement, theme: ChartTheme): void;
  setSeries(price: OhlcBar[], volume?: VolumeBar[], kind?: SeriesKind): void;
  setRange(range: TimeRange): void;
  resize(): void;
  destroy(): void;
}
// Later, not this delivery: setPriceLines (supplied ref/ceiling/floor only), setMarkers,
// and setLevels for M-006 named Thesis / Decision levels (SR-1.3.4). The proof draws none of those.

// platform/stat-chart — target seam, not the spec 006 price chart. Chart.js (Product Owner, 2026-11-13) for non-price charts:
// allocation, fundamentals, scenario and comparison charts. Price and time-series charts
// stay on ChartEngine (ADR-FRONTEND-004); a feature never picks the engine itself.
export interface StatChartProps {
  kind: 'bar' | 'line' | 'doughnut' | 'scatter';
  series: { id: string; label: MessageKey; points: { x: string | number; y: number }[] }[];
  valueFormat: 'price' | 'pct' | 'vnd' | 'count';  // goes through platform/format, never Chart.js defaults
  ariaLabel: MessageKey;                         // plus a visually hidden data table fallback (canvas is not readable)
}
export function StatChart(props: StatChartProps): JSX.Element; // lazy chunk; registers only the controllers it uses; colours from tokens

// platform/observability
export function reportError(error: unknown, ctx: { zone?: ZoneId; route?: string }): void;
```

### 3.5 Shell and zone component contracts (Target G2)

The table is the M-000 target. The wide sandbox host is §3.6. That host uses `PaneSplitter` and component state.

| Component | Props / inputs | Renders | Guarantees |
|-----------|----------------|---------|-----------|
| `WorkspaceShell` | none (reads workspace store for pane sizes) | Z2 header; `PanelGroup` Z1 \| Z3 \| Z4 (`react-resizable-panels`) | Z2 fixed height, not resizable; Z1 and Z4 collapsible; design first at 1920 px, supported from 768 to 1920 px (Product Owner, 2026-11-13); narrow-width collapse of Z1/Z4 per DESIGN_LOCK; landmarks: Z2 `header`, Z1 `nav`, Z3 `main`, Z4 `aside` |
| `ZoneHost` | `zone: 'z1'\|'z2'\|'z3'\|'z4'`, `children` | Error boundary + `ZoneFrame` | A throw inside one zone renders that zone's error frame with retry and calls `reportError`; other zones keep rendering (ARCHITECTURE §7.2 resilience) |
| `ZoneFrame` (pattern) | `state: 'empty'\|'loading'\|'error'\|'stale'\|'interrupted'\|'streaming'\|'ready'`, `onRetry?` | DESIGN_LOCK §5 matrix per zone | `data-zone`, `data-state` attributes for tests; `aria-busy` on loading/streaming |
| `Z2` slot | `features/models` selector, track, symbol, Core-object chips | Context chrome | Never contains Z1 content |
| `Z1` slot | track A / B lists | Both tracks visible together | Switching track navigates (URL), never only mutates store |
| `Z3` slot | route outlet | Core object surface; chart dock from M-001 | — |
| `Z4` slot | `features/companion` | Header with the model selector (moved from Z2 per DESIGN_LOCK), thread, composer, stop, retry ("Tạo lại" = regenerate) | Streams via `platform/stream`; AI messages carry `data-origin="ai"` |

**Provenance hook (all patterns):** any element showing Agent-produced content sets `data-origin="ai"` and, once the investor confirms it, `data-origin="investor"`. Styling (dashed vs solid edge + label) keys off the attribute; tests assert it. Naming of the confirmed value follows DESIGN_LOCK §4 when the Designer fixes it.

**Keyboard path (Target M-000):** focus order Z2 → Z1 → Z3 → Z4; a "skip to workspace" link; `F6` zone cycling and its tests move to M-001 (Product Owner, 2026-11-17); every resize handle reachable and operable by keyboard (built into `react-resizable-panels`).

### 3.6 Wide insight studio (Current, spec 006)

Current on the Research Sandbox at 1440 px and wider. Slice S2, the 768 px layout, the zone-state matrix, and promotion into DESIGN_LOCK, DESIGN_SYSTEM, or `tokens/source` stay later. Below 1440 px the earlier shell remains.

The shell composes the studio. `frontend/design-lab` stays the catalogue reference, including `ZoneLayout/S1-D1`. Product code does not import it.

```mermaid
flowchart LR
  Shell["WorkspaceShell"] --> Dock["DockedWorkbench"]
  Dock --> Studio["features/canvas"]
  Dock --> Chart["platform/chart"]
  Dock --> Prices["platform/api/marketPrices"]
  Chart --> Engine["lightweight-charts chunk"]
```

| Piece | Responsibility |
|-------|----------------|
| `features/canvas` | Pane math, stage ids, `InsightStudio`, inline marks. Public API is `index.ts` |
| `app/layout/DockedWorkbench` | Wide Z1–Z4 host. Owns pane and chart-dock state. Loads the series |
| `app/layout/PaneSplitter` | Pointer and keyboard resize for this studio |
| `platform/chart` | `ChartEngine`. Lazy Lightweight Charts. Attribution slot inside the frame |
| `platform/api/marketPrices` | `fetch` of `GET /api/market/prices/{symbol}`. The shared API client still rejects that path |
| `frontend/design-lab/S1-D1` | Catalogue reference. Not a product module |

Pane sizes stay in component state. Z1 is 200–360 px, default 260. Z4 is 320–560 px, default 400. A collapsed rail is 28 px. The splitter is 8 px. The keyboard step is 16 px, or 64 px with Shift.

While Insight is open the chart dock defaults to 45% of the Z3 inner height, with a 160 px minimum and a 70% maximum. While Insight is collapsed the chart splitter is unmounted and the chart uses `flex: 1 1 auto` with no 70% cap, above a 36 px Insight strip. `ChartEngine` resizes through `ResizeObserver`.

The chart frame is the Insights stage on Track A. `/sandbox` opens `/sandbox/VCB`. The frame shows the English Sample tag through `t()`. Empty, loading, and error show an icon and a label and pass no bars. Range pills are visual-only. Reference, ceiling, and floor stay readout values. The engine draws no band line. The visible credit is the engine attribution slot.

Hide controls on Tracks, Chart, Insight, and Assistant are icon-only and keep their accessible names. Data sources stays a text button.

Refs: [spec 006](../../../specs/006-m001-canvas-zones-and-chart/spec.md); [review.md](../../../specs/006-m001-canvas-zones-and-chart/review.md); [s3-blocked.md](../../../specs/006-m001-canvas-zones-and-chart/contracts/s3-blocked.md); ADR-FRONTEND-004; [DDR-001](./design-decisions/DDR-001-s1-d1-zone-layout.md); [DDR-002](./design-decisions/DDR-002-s3-d1-docked-chart.md); `frontend/src/app/layout/DockedWorkbench.tsx`; `frontend/src/features/canvas/paneLayout.ts`; `frontend/src/platform/chart/types.ts`.

---

## 4. State management and data flow

### 4.1 Ownership (from ARCHITECTURE §6.1)

| State | Home | Realization |
|-------|------|-------------|
| Route, `symbol`, `coreObjectRef` | URL | React Router params (§5) |
| Mirrors of the above | Zustand `workspace` slice | Written only by `useUrlSync()`; read-only to features |
| `activeTrack`, pane sizes, UI flags | Zustand | `workspace` + `layout` + `ui` slices |
| Server data | TanStack Query | Keys in §4.3 |
| Z4 stream | `platform/stream` | Run state in `features/companion` (local reducer) |
| Z4 thread identity | Backend `sessionRef` | Held in companion state; sent with every chat request |

### 4.2 Zustand store (Target G3)

```ts
type Track = 'sandbox' | 'portfolio';
type CoreObjectRef = { type: CoreObjectType; id: string };   // type list grows per Milestone

interface WorkspaceSlice {
  // mirrors — the URL owns symbol, coreObjectRef and track; these are set only by useUrlSync
  symbol: string | null;
  coreObjectRef: CoreObjectRef | null;
  activeTrack: Track;          // mirror of the :track route param; the URL owns it (ADR-003, ARCH §6.1)
  // open work kept per track (SR-1.3.2)
  lastRouteByTrack: Record<Track, string | null>;
}
type InstrumentCode = string;  // a stock ticker (FPT) or an index code (VNINDEX, VN30)
interface SymbolContext {      // SR-1.3.2: context is stored per symbol / index (Product Owner, 2026-11-13)
  lastCoreObjectRef: CoreObjectRef | null;
  chart: { range: TimeRange; interval: BarInterval; seriesType: 'candle' | 'line' }; // chart preferences per symbol
  z4ScrollTop: number;
}
interface ContextSlice {
  bySymbol: Record<InstrumentCode, SymbolContext>; // restored when the user switches back to a symbol
}
interface LayoutSlice {
  paneSizes: Record<Track, [z1: number, z3: number, z4: number]>; // session only until M-009
  collapsed: { z1: boolean; z4: boolean };
}
interface UiSlice { theme: 'dark' | 'light'; density: 'compact' | 'comfortable'; } // M-000 sets 'dark' only; 'light' and switching land in M-001
```

- One store, four slices (`workspace`, `context`, `layout`, `ui`), `zustand/middleware` `devtools` in development only.
- **Persistence:** `context` and pane sizes persist to `sessionStorage` (same tab, survives reload and the sign-in redirect). Durable per-user preferences wait for Pitch A / M-009 (ARCHITECTURE §6.4).
- **Chart range lives in the store, not the URL:** it is a per-symbol preference, so it does not appear in links.
- **Z4 draft (Product Owner, 2026-11-13):** the unsent composer text is saved to `sessionStorage` keyed by the Z4 conversation reference, restored after reload or an auth redirect, and cleared on send. It holds draft text only, never tokens or credentials.
- Features select with narrow selectors (`useWorkspace(s => s.symbol)`) to avoid re-render storms; no React Context carries fast-changing values.
- **Write rule (ADR-003):** a component that wants to change symbol, object or track calls `navigate()`. `useUrlSync()` (mounted once in the shell) parses params and writes the mirror. A unit test asserts the store never changes these fields without a navigation.

### 4.3 Query key taxonomy (Target M-000, grows per Milestone)

Keys are built by one factory in `platform/api/keys.ts`, so invalidation is typed and greppable.

```ts
export const qk = {
  health:        () => ['health'] as const,
  config:        () => ['config'] as const,
  models:        (provider: string) => ['models', provider] as const,
  // M-001+
  workspace:     (id: string) => ['workspace', id] as const,
  prices:        (symbol: string, range: TimeRange) => ['prices', symbol, range] as const,
  // M-003+
  evidence:      (symbol: string) => ['evidence', symbol] as const,
  // M-005+
  thesis:        (id: string) => ['thesis', id] as const,
  // M-006+
  decision:      (id: string) => ['decision', id] as const,
  // M-007+
  positions:     (track: 'portfolio') => ['positions', track] as const,
};
```

Defaults (Proposed): `staleTime` 30 s for catalog/config, 0 for Core objects; `retry` only for `ApiError.retriable`; `refetchOnWindowFocus` on for Core objects. Mutations invalidate by key prefix (for example the gate submit invalidates `thesis` and `positions`, ARCHITECTURE §6.3c).

---

## 5. Routing and navigation (Target G3)

React Router (data router, `createBrowserRouter`). Routes are a public surface (ADR-003 consequence), so each path below needs a test that a deep link renders the right zone content.

| Path | Meaning | Milestone |
|------|---------|-----------|
| `/` | Redirect to `/sandbox` | M-000 |
| `/:track` | Track home; `track ∈ {sandbox, portfolio}`; anything else → not found | M-000 |
| `/:track/:symbol` | Symbol or index in context (uppercase ticker or index code such as `VNINDEX`, validated by pattern) | M-000 |
| `/:track/:symbol/:coreType/:coreId` | Core object open; `coreType ∈ {evidence, thesis, decision, position}` as each ships (no `case` type until a Milestone introduces it) | M-001+ |
| `*` | Not-found frame inside the shell | M-000 |

- Parsing and validation live in `platform/workspace/routeParams.ts` (pure functions, unit tested).
- A valid-looking ref the Backend answers with 404 or 403 renders the not-found state (ADR-003); the Frontend never decides access.
- Route components are lazy (`lazy()` per feature) for code-splitting (ARCHITECTURE §7.2).
- Search params are reserved for shareable view options; none ship in M-000. Chart range is a per-symbol preference in the store (§4.2), not a URL param.
- **Chart dock is Sandbox only** (SR-1.3.5, L6): `app/` mounts the chart slot in Z3 only when `track === 'sandbox'`; on `/portfolio/...` the slot is absent (a route test asserts it).

---

## 6. API integration and streaming

### 6.1 Typed REST client (Target G1; types when codegen wired)

- **Source of truth:** `docs/openapi.yaml` (hand-written today). `npm run gen:api` runs `openapi-typescript ../docs/openapi.yaml -o src/platform/api/generated/schema.d.ts`. CI fails if the generated file differs from the committed one.
- **Client (current):** a hand-written `fetch` wrapper in `frontend/src/platform/api/client.ts`. `openapi-fetch` was not adopted (spec 004 open item O1) and stays proposed. Chat sends `conversation_id` and omits `sessionId` (`frontend/src/platform/api/sessionRef.ts`; open item O2). The instance:
  - base URL from `import.meta.env.VITE_API_BASE_URL` (empty = same origin via dev proxy);
  - `credentials: 'same-origin'` on every request, so the session cookie rides along. The SPA and the Backend are served from one origin (the dev proxy locally, one host at the ingress), because a `__Host-` cookie can't cross origins. No `Authorization` header and no token anywhere in JS, storage or MSW fixtures;
  - a request hook that adds `AuthAdapter.csrfHeaders()` to state-changing requests, including `POST /api/chat`. The chat stream uses the same `fetch` client and reader (§6.2), so streaming needs nothing extra;
  - a response hook that maps every non-2xx to `ApiError` and calls `AuthAdapter.onUnauthorized` on 401;
  - no global `X-User-ID` header. [ADR-SYS-001](../../architecture/DECISIONS/ADR-SYS-001-IDENTITY-AND-PER-USER-ISOLATION.md) retires the caller-set `X-User-ID` header; identity comes from the session cookie once Pitch A lands.
- **Pitch B scope:** the client calls only the health, config, `models/*` and chat paths already in `docs/openapi.yaml`, with `NoAuthAdapter` (§3.4). The cookie, CSRF and 401 hooks above are wired against the `AuthAdapter` interface in Pitch B and become active when Pitch A swaps in the Backend-for-Frontend adapter (§6.1a). `/api/auth/*` stays in Pitch A.
- **One error model:**

```ts
export class ApiError extends Error {
  constructor(
    readonly status: number,          // HTTP status, 0 = network
    readonly code: string,            // Backend error code if present, else 'http_<status>' / 'network'
    message: string,                  // safe to show; never raw HTML
    readonly retriable: boolean,      // network, 502–504, 429
  ) { super(message); }
}
```

- **Drift guard:** the contract test HOWTO (Schemathesis against the running Backend) covers Backend ↔ spec; generated types cover spec ↔ Frontend. Both must pass for a contract change.

### 6.1a Sign-in through the Backend-for-Frontend (Target Pitch A; ADR-SYS-001)

Flask is the OAuth client and holds the tokens. The Frontend only redirects, sends cookies and attaches CSRF proof. Route names below are **Proposed** until they are added to `docs/openapi.yaml`.

| Concern | Frontend realization | Backend side (follow-up for the Backend technical design) |
|---|---|---|
| Routes (Proposed) | `signIn` does a full-page `location.assign('/api/auth/login?returnTo=<same-origin path>')`; `signOut` POSTs `/api/auth/logout`; `getSession` GETs `/api/auth/session` (TanStack Query `qk.session`, no tokens in the body) | `/api/auth/callback` checks `state` and PKCE, swaps the code for tokens, stores them server-side and sets the session cookie |
| Cookies | None readable by JS | Session cookie `__Host-` prefix, `Secure`, `HttpOnly`, `SameSite=Strict`, `Path=/`. The short-lived login cookie that holds `state` and PKCE is `SameSite=Lax` (a `Strict` cookie is not sent on the cross-site return from Auth0, [MDN SameSite](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie#samesitesamesite-value)) and is deleted in the callback |
| Return after login | `returnTo` must be a same-origin path (`/`-prefixed, no `//`); anything else falls back to `/` | The callback ends with a **same-site 302 to `returnTo`**, so the first page load already sends the `Strict` session cookie and never flashes a signed-out screen (DESIGN_LOCK §3) |
| CSRF | `csrfHeaders()` returns `{ 'X-CSRF-Token': <value from /api/auth/session> }` on POST/PUT/PATCH/DELETE, including `POST /api/chat` | Synchronizer token bound to the server session (Proposed); reject state-changing calls without it with 403 |
| Expiry and refresh | 401 → flush Z4 draft → `signIn({ returnTo })` (§3.4). The Frontend never refreshes tokens | Flask refreshes tokens server-side; session lifetime per SR-10 |
| Dev | Vite `server.proxy` sends `/api` to Flask, so the SPA and API share `localhost:5173` and the `__Host-` cookie works over a local HTTPS dev cert (`Secure` needs HTTPS outside `localhost` exceptions) | Auth0 dev tenant callback set to the proxied origin |
| Tests | MSW handlers for `/api/auth/session` (signed in / signed out / 401), a CSRF-header test on the client hook, an open-redirect test on `returnTo`, and a Playwright re-auth path that keeps the Z4 draft | Backend tests for `state`/PKCE, cookie flags and CSRF rejection |

### 6.2 Today's stream contract (Current)

`POST /api/chat` with `stream: true` answers `text/event-stream`; the schema in `docs/openapi.yaml` is `type: string` with this example:

```text
data: {"event":"meta","provider":"openai","model":"gpt-4"}
data: {"chunk":"AAPL "}
data: {"event":"done","fallback":false,"provider":"openai","model":"gpt-4"}
data: [DONE]
```

No `id:` fields, no typed tool events, no cancel endpoint, no heartbeat.

**Stream delivery requirements (Backend contract ask, Target G6):** the chat stream response sends `Cache-Control: no-cache` and `X-Accel-Buffering: no` so proxies don't buffer it, plus a comment heartbeat (`: ping`) at least every 15 s so idle connections aren't dropped (interval Proposed). The ingress serves HTTP/2, because browsers allow only six HTTP/1.1 connections per origin and open streams would starve REST calls. Future behaviour, once the later Backend heartbeat pitch ships: the client may then treat a missed heartbeat window as `interrupted`. Until then the client uses only the idle timeout from `VITE_STREAM_IDLE_TIMEOUT_MS` (60000 ms default, below).

**Split of the heartbeat work (Product Owner decision recorded in `specs/pitches/M-000-B-frontend-foundation.md`, 2026-11-17):** the Backend side (stream headers, `: ping` emission, HTTP/2 ingress) is a later Backend pitch. The Frontend side is in M-000 Pitch B, slice B2: `platform/stream` ignores `:` comment lines, applies an idle window and ends the run as `interrupted` when it passes. B2 proves this against an MSW stream fixture that sends the headers and `: ping` comments, so the Backend work plugs in without a Frontend change. **Idle timeout (Product Owner, 2026-11-17):** 60000 ms in live mode from `VITE_STREAM_IDLE_TIMEOUT_MS` (§10.1), configurable and never hard-coded; MSW tests use 15000 ms with fake timers. Any received line, including `:` comments, resets the timer. On timeout the stream aborts and moves to `interrupted` with the "Tạo lại" (Retry) action; the Z4 draft and any partial message stay. This is a stopgap until the Backend sends heartbeats in the later Backend pitch, when the default can drop with no code change.

### 6.3 SSE client (Target G1 / G6)

`platform/stream` reads the response body with `fetch` + `ReadableStream` + `TextDecoderStream`. The parser is in-house: `frontend/src/platform/stream/parseSse.ts` (WHATWG fields `data:` / `event:` / `id:` / `retry:`, `:` comments ignored, blank line dispatches). `eventsource-parser` was not adopted (spec 004 open item O3) and stays proposed. `EventSource` is not used (no POST, no headers). The live idle timeout is `VITE_STREAM_IDLE_TIMEOUT_MS`. A missing or non-positive value throws. The mode env files set `60000`. Tests pass `15000` or `60000` themselves.

```ts
export type StreamEvent =
  | { type: 'meta';  provider: string; model: string }
  | { type: 'token'; text: string }
  | { type: 'final'; provider: string; model: string; fallback: boolean }
  | { type: 'error'; error: ApiError };
  // 'tool' and 'citation' events join when the contract defines them (M-003 / M-008)

export interface StreamHandle {
  events: AsyncIterable<StreamEvent>;
  abort(): void;                        // AbortController; closes the reader
}

// Parser output: every WHATWG field is kept (id, event, retry, data), even though today's adapter ignores id/retry
export interface SseFrame { id?: string; event?: string; retry?: number; data: string }

export interface StreamAdapter {           // legacyChatAdapter today; a typed-event adapter later
  toEvents(frame: SseFrame): StreamEvent[] | 'end';
}

export function openChatStream(
  body: ChatRequest,                    // generated type from openapi.yaml
  opts?: { signal?: AbortSignal; idleTimeoutMs?: number },  // idleTimeoutMs defaults to VITE_STREAM_IDLE_TIMEOUT_MS
): StreamHandle;
```

**Event adapter (`legacyChatAdapter`):** maps today's frames to the union — `{"event":"meta"}` → `meta`, `{"chunk"}` → `token`, `{"event":"done"}` → `final`, `[DONE]` → end of iterable, `{"error"}` or a malformed frame → `error`. It implements `StreamAdapter`. When the contract gains named, typed events, a second adapter replaces this one; features do not change. Stream event names appear only in the `StreamEvent` union and the adapter (lint-enforced).

**One open stream per tab:** `openChatStream` aborts any stream still open in the tab before starting a new one, so open streams never compete for HTTP/1.1 connections.

**Seams for the later Backend streaming pitch:** the kept `id:` / `event:` / `retry:` fields, the `StreamAdapter` interface, `idleTimeoutMs` and the one-stream rule are the hooks that resume (`Last-Event-ID`), typed events and Backend heartbeats plug into without a feature change (Transition table below).

**Companion run states (`features/companion`):** `idle → streaming → (done | interrupted | error)`; `stop` from `streaming` → `interrupted`. `interrupted` and `error` show retry, labelled "Tạo lại" (DESIGN_LOCK §5); an idle timeout ends in `interrupted` and keeps the Z4 draft and partial message. Retry sends the same user message again as a new run; there is no mid-run resume (Target).

**Transition (needs a contract change, Backend follow-up):**

| Capability | Contract change in `docs/openapi.yaml` | Frontend change |
|-----------|------------------------------------------|-----------------|
| Resume | Every event has `id:`; short replay buffer per run | Reconnect with `Last-Event-ID`; new adapter |
| Cancel | `POST` cancel by `runId` | `abort()` also sends cancel |
| Heartbeat | `:` comment every N s (later Backend pitch) | Not a Transition item: heartbeat-tolerant client and idle timeout → `interrupted` ship in Pitch B slice B2, proven on an MSW stream fixture (§6.2) |
| Typed events | Named events (`token`, `tool`, `citation`, `final`, `error`) with JSON schemas | New adapter, generated payload types |

### 6.3a Mock price data for the M-001 proof of concept (Product Owner, 2026-11-13)

The sandbox chart runs on prepared mock data. It is not a production price feed.

- **Current shape:** `PriceSeries` in `frontend/src/platform/api/marketPrices.ts`: `symbol`, `exchange`, `interval`, `tradingDate`, `bars` (`t`, `o`, `h`, `l`, `c`, `v`), stored `reference`, `ceiling`, `floor`, and `source: "mock"`. The Frontend does not compute bands.
- **Fixtures:** `frontend/src/mocks/market/fixtures/prices/<SYMBOL>.json`. A known symbol in any letter case resolves. An unknown symbol is 404.
- **Serving:** `loadPriceSeries` calls `GET /api/market/prices/{symbol}` with `fetch` inside `platform/api`. The shared API client still rejects that path. The Vite dev server answers it and that middleware is absent from the production build. Tests use the MSW handler in `frontend/src/mocks/market/prices.ts`. The path is not in `docs/openapi.yaml`.
- **Honesty:** the chart frame shows the English Sample tag through `t()` (`shell.sample`). Reference, ceiling, and floor are readout values. The engine draws no band line.
- **Exit:** the real endpoint goes into `docs/openapi.yaml` (Backend + data source per ADR-SYS-004) before any production use; then the dev middleware and the test handler are removed and generated types replace this shape.

### 6.4 Socket.IO removal (Current for the client)

`webSocketService.ts`, `WebSocketTest.tsx`, `socket.io-client`, and `@types/socket.io-client` are gone. `frontend/eslint.config.js` blocks `socket.io-client`. The last verification of spec 004 did not re-run `rg socket.io dist`. End-to-end HTTPS+SSE proof stays with the later Backend pitch.

### 6.5 Safe rendering of Agent output (Target M-000, must)

Agent output is untrusted (ARCHITECTURE §6.5, OWASP LLM05).

- **Pattern:** `design-system/patterns/MessageBody` renders model text with `react-markdown` + `remark-gfm`. No `rehype-raw`; `skipHtml` on; default `urlTransform` (blocks `javascript:` and other unsafe schemes); links render with `rel="noopener noreferrer nofollow"` and `target="_blank"`; images off until a need is shown.
- **Lint:** `react/no-danger` is an error (§3.3). There is no sanctioned `dangerouslySetInnerHTML` in the codebase.
- **Tests (G5):** `<img src=x onerror=alert(1)>`, `<script>alert(1)</script>`, `[x](javascript:alert(1))` and an `<a onclick>` render inert (no element with an event handler attribute, no `script` element, no `javascript:` href). Markdown tables, lists and bold still render.
- **Current:** `MessageFormatter.js` is deleted (spec 004, T0). `App.tsx` still renders message text as React text, which escapes it. `design-system/patterns/MessageBody` is not built.
- **Remaining:** spec 005 (step T4) adds `MessageBody` and the XSS cases above. Do not treat sanitized markdown as current.

---

## 7. Accessibility and responsive behaviour

| Item | Realization | Test |
|------|-------------|------|
| WCAG 2.2 AA floor | Radix primitives for focus management; tokens meet DESIGN_SYSTEM §3.3 contrast table | axe on shell routes (G5); the token contrast-check script moves to M-001 |
| Never colour alone | `PriceCell` / `Delta` always render sign or arrow; `StatusBadge` always icon + label | Pattern unit tests assert the glyph / label |
| Keyboard zones | Focus order and skip link (§3.5) | M-000: one Playwright keyboard-order test at 1920 px (skip link, then Z2, Z1, Z3, Z4), G5. `F6` zone-cycling tests move to M-001 |
| Reduced motion | Motion tokens collapse under `prefers-reduced-motion: reduce` | Unit test on token output |
| Streaming announcements | Z4 thread `aria-live="polite"`; announce at message end, not per token | RTL test |
| Viewport | Design first at 1920 px; supported range 768–1920 px (Product Owner, 2026-11-13). Below 768 px is Future. Which zones collapse at which breakpoint is the UX Designer's call in DESIGN_LOCK; SNR-7.1.1 follows | Playwright + axe at 1920, 1440, 1024 and 768 (DESIGN_LOCK breakpoints: Z4 becomes a drawer below 1440, Z1 an icon strip below 1024); no horizontal scroll and every zone reachable at each. Pitch B fallback if the week runs short: 1920 and 768 only |
| Vietnamese text | Be Vietnam Pro with Vietnamese subset; `lang` attribute from the locale setting | Visual check in Storybook |

---

## 8. Design system realization

### 8.1 Token pipeline (Target G4)

Target pipeline. The current tree commits dark CSS directly. Style Dictionary and `npm run tokens` are not wired.

```mermaid
flowchart LR
  SRC["tokens/source/*.json<br/>(DTCG format)"] --> BUILD["npm run tokens<br/>(Style Dictionary — Proposed)"]
  BUILD --> CSS["tokens/generated/tokens.css<br/>:root (dark); light overrides in M-001"]
  BUILD --> TW["tokens/generated/tailwind-preset.ts"]
  CSS --> APP["app global stylesheet imports"]
  TW --> TWC["tailwind config presets"]
```

- One source, three tiers (primitive → semantic → component), values owned by the UX Designer in DESIGN_SYSTEM.
- **Current:** dark tokens are committed under `frontend/src/design-system/tokens/`. `<html>` carries `data-theme="dark"` and `data-density="compact"`. There is no Style Dictionary step and no `npm run tokens`. Light overrides, theme switching, and the contrast script stay M-001.
- **Transition:** `frontend/tailwind.config.ts` exposes surface, text, border, and accent utilities and does **not** expose `market.*` or `state.*`. The Tailwind package and Radix primitives are not installed. `comfortable` density stays M-006.
- Fonts are self-hosted from `frontend/public/fonts` (Pitch B slice B4): Be Vietnam Pro for UI text, IBM Plex Mono on `[data-fmt]`.

### 8.2 Pattern rules

| Pattern | Reads | Contract |
|---------|-------|----------|
| `PriceCell` | `market.up/down/ref/ceiling/floor` | Props: `value`, `reference`, `ceiling?`, `floor?` — all Backend-supplied; picks colour by comparison only, never computes bands; tabular digits; sign or arrow for any non-zero value; zero shows `0.00` with no sign in `market.ref`; missing shows `—` |
| `Delta` | `market.up/down` | Props: `change`, `percent?`; sign or arrow for any non-zero value; zero shows `0.00` with no sign in `market.ref`; missing shows `—` |
| `StatusBadge` | `state.*` | Props: `status`, `label`; icon + label always |
| `AiOrigin` | `ai.*` | Wraps content; sets `data-origin`; dashed vs solid edge + label |
| `MessageBody` | text tokens | §6.5 |
| `ZoneFrame` | surface, text | §3.5 |

**Current patterns:** `PriceCell`, `Delta`, and `StatusBadge`. `AiOrigin`, `MessageBody`, and `ZoneFrame` are target (spec 005).

Storybook (ADR-FRONTEND-008, M-000; built in spec 005, `frontend/.storybook/`): spec 005 ships a minimal set of about 15 stories, dark theme only, compact density (Product Owner, 2026-11-17): zone states, `PriceCell`, `Delta`, `StatusBadge` and `MessageBody`. Token pages, the remaining patterns, the light theme and visual snapshots move to M-001.

### 8.3 i18n and locale seam (Target M-000, ADR-FRONTEND-005)

```ts
// platform/i18n — passthrough until adoption
export type MessageKey = keyof typeof messages;      // launch: English chrome catalogue (e.g. messages/en.ts) + Vietnamese data catalogue (ADR-FRONTEND-005 amendment, Product Owner 2026-12-15); was messages/vi-VN.ts (2026-11-13)
export function t(key: MessageKey, params?: Record<string, string | number>): string;

// platform/format — the only place numbers and dates are formatted (custom number formatters; Intl for dates only)
export const fmt = {
  price(v: number): string;               // board style: integer VND → thousands, dot decimal, two places: 25300 → '25.30'
  change(v: number): string;              // signed price change, dot decimal: 1750 → '+1.75', -450 → '−0.45' (U+2212), 0 → '0.00'
  pct(v: number): string;                 // signed percent, dot decimal: 0.0698 → '+6.98%', -0.0698 → '−6.98%', 0 → '0.00%'
  vnd(v: number): string;                 // whole VND, comma grouping, ' ₫' suffix: 25300000 → '25,300,000 ₫'
  volume(v: number): string;              // whole shares, comma grouping, no decimals, no compact notation: 1234500 → '1,234,500', 0 → '0'
  dateTime(d: Date | string): string;     // standard vi-VN Intl; timeZone: 'Asia/Ho_Chi_Minh' by default
};
```

- **Current:** locale and time zone live in `frontend/src/platform/format/localeSettings.ts` (`vi-VN`, `Asia/Ho_Chi_Minh`), not inside the formatter bodies. `UiSlice` arrives with the workspace store (spec 005). Delta direction phrases in the catalogue stay unresolved (`[NEEDS CLARIFICATION]`).
- **Price notation (Product Owner, 2026-11-13): price-board style.** `fmt.price` is its own formatter, not `Intl` (which would print `25,30`): it takes integer VND and shows thousands of VND with a dot decimal and two decimals (25,300 ₫ → `25.30`). All numbers render in IBM Plex Mono, because Be Vietnam Pro has no fixed-width digits (DESIGN_LOCK). `fmt.volume` never goes through the price formatter: volume is a whole number of shares with comma grouping and no decimals (`1,234,500`), so in a market row the dot always means a decimal and the comma always means thousands (Product Owner, 2026-11-13). Price change and percent change in market rows also use a dot decimal, so one row never mixes `.` and `,` (Product Owner, 2026-11-13): `fmt.change(1750) === '+1.75'`, `fmt.pct(0.0698) === '+6.98%'`. Money totals are whole VND with comma grouping and a ` ₫` suffix (`fmt.vnd(25300000) === '25,300,000 ₫'`; Product Owner, 2026-11-13), built by the same formatter rather than `Intl` `vi-VN` currency (which would print `25.300.000 ₫`). Dates use standard `vi-VN` `Intl` formatting. Tests: `fmt.price(25300) === '25.30'`, ceiling and floor values, the change and percent cases, `fmt.vnd(25300000) === '25,300,000 ₫'`, plus `fmt.volume(1234500) === '1,234,500'`, so the styles can't get mixed up.
- **Edge cases (Product Owner, 2026-11-17; pitch rows P1–P4, DESIGN_LOCK):** negatives use the true minus U+2212, never a hyphen (`fmt.change(-450) === '−0.45'`, `fmt.pct(-0.0698) === '−6.98%'`); zero shows `0.00` / `0.00%` with no sign; a missing value (`null`, `undefined`, `NaN`) shows `—` with the `aria-label` key "Không có dữ liệu", never `0` or blank; a traded volume of zero stays `0`. Tests cover each case.
- No string concatenation for sentences; parameters go through `t()`.
- Exchange sessions, price bands and ref/ceiling/floor come from the Backend (ADR-005); no constants for them in the Frontend.
- `react/jsx-no-literals` (§3.3) is the target rule. It is off in the current ESLint config.

---

## 9. Testing

### 9.1 Pyramid

| Layer | Tool | Scope | Runs |
|-------|------|-------|------|
| Unit | Vitest | Pure functions: route params, SSE parser and adapter, formatters, query keys, store write rule | `npm test` |
| Component | Vitest + React Testing Library + `@testing-library/user-event` | Patterns, zone frames, companion run states | `npm test` |
| Network | MSW (ADR-FRONTEND-008, in M-000) | REST and SSE handlers built from `docs/openapi.yaml` examples | inside component tests |
| E2E + a11y | Playwright + `@axe-core/playwright` (Proposed) | Shell boot, deep links, layout and axe at 1920/1440/1024/768 px, one keyboard-order test at 1920 px (M-000), chat round-trip against MSW or local Backend | `npm run e2e` |
| Contract | openapi-typescript diff (FE) · Schemathesis (Backend) | Spec ↔ code drift | CI |

Rules: test behaviour through public APIs (feature `index.ts`, rendered DOM), not internals; tests select by role, label and the `data-zone` / `data-state` / `data-origin` hooks, never by CSS class.

### 9.2 Tests mapped to gates

| Gate | Requirement | Status after spec 004 | Done when (evidence) |
|------|-------------|----------------------|----------------------|
| **G1** Vite + chat smoke | SNR-6.1.4 path | **Met** for Vite, dev, Vitest, and the MSW chat smoke, including the idle-window fixture | `npm run build` and `npm run dev` work on Vite; Vitest runs; a component test sends a chat and renders streamed tokens from an MSW SSE handler using the §6.2 frames. The heartbeat fixture (`: ping` comments, then silence past the idle window → `interrupted`) belongs to Pitch B slice B2 and is evidence for G6 |
| **G2** Z1–Z4 shell | SR-1.4.1 | **Target.** Spec 005 | Shell test: four landmarks present; Z2 not resizable; a throw in Z3 shows Z3 error frame while Z1, Z2, Z4 still render; lint fails on a planted forbidden import (fixture) |
| **G3** Context store + URL | SR-1.4.2, ADR-003 | **Target.** Only the opaque `sessionRef` shape is in `platform/api`. Spec 005 | Deep link `/sandbox/FPT` sets mirrors; track switch navigates and restores `lastRouteByTrack`; store never changes `symbol` without navigation; unknown track → not found |
| **G4** Tokens wired | DESIGN_LOCK | **Partial.** Dark tokens, three patterns, self-hosted fonts, and colour lint are in. No contrast script and no Storybook | `tokens.css` (dark) committed; `<html>` carries `data-theme="dark"` (theme toggle moves to M-001); lint fails on `var(--market-up)` outside patterns; `PriceCell`/`Delta`/`StatusBadge` tests assert sign/icon + label |
| **G5** Baseline green | SNR-6.1.4 | **Partial.** Formatter and pattern tests run in CI. Axe, the zone matrix, and `MessageBody` do not. Spec 005 | All of the above green in CI; DESIGN_LOCK §5 zone state matrix covered including Z4 interrupted + retry; §6.5 XSS cases inert; axe finds no serious/critical issues on shell routes at 1920/1440/1024/768 px |
| **G6** SSE only | SNR-8.1.2 | **Frontend part met** against the MSW fixture. End-to-end waits on the Backend pitch | `socket.io-client` absent from `package.json`; lint rule present; chat stream works over SSE only; the client tolerates `: ping` comments and marks the run `interrupted` when the idle window passes, against the MSW stream fixture (Pitch B slice B2). The last spec 004 pass did not re-run `rg socket.io dist` |

---

## 10. Build, deployment and migration

### 10.1 Build and run (Target)

| Item | Value |
|------|-------|
| Node | Node 26 LTS (Product Owner, 2026-11-17): `frontend/.nvmrc` = `26`; `engines.node` = `">=26.13.0"`; `frontend/.npmrc` with `engine-strict=true`; Docker build image `node:26-alpine`. Verified on Node v26.13.1 |
| Scripts (current) | `dev` (`vite`), `build` (`vite build`), `test` (`vitest run`), `lint` (`eslint src`), `gen:api`, `clean`. `preview`, `e2e`, `tokens`, and `test:watch` are not scripts. Typecheck is `npx tsc --noEmit` in CI, not part of `build` |
| Env | `VITE_API_BASE_URL` (empty = same origin); `VITE_STREAM_IDLE_TIMEOUT_MS` (`60000` in `frontend/.env.development`, `.env.production`, and `.env.test`). `VITE_USE_MOCKS` is not set. MSW runs inside Vitest only. The browser worker stays target (ADR-FRONTEND-008, spec 005) |
| Dev proxy | Vite `server.proxy` `/api` → `http://127.0.0.1:5000` |
| Output | Static `dist/`; hosting and CDN are a Backend/infra decision (TBD) |
| Headers (Proposed for hosting) | CSP `default-src 'self'; connect-src 'self' <api origin>; script-src 'self'; style-src 'self' 'unsafe-inline'` (Radix/Tailwind inline styles) — confirm when hosting is chosen |
| CI (current) | `.github/workflows/frontend-ci.yml`: lint → `tsc --noEmit` → Vitest → build → `gen:api` drift check. Playwright and Storybook are not in this workflow |

### 10.2 CRA → Vite migration (Transition → G1 … G6)

Each step is one reviewable change on the assigned branch, with its own test evidence. The rule is a named git worktree. Spec 004 delivery 1 was made in the primary checkout on `features/pitch-m000-B-frontend-foundation` (review finding M1). That deviation is recorded. It does not change the rule.

**Strategy (Product Owner, 2026-11-17): fresh, clean rebuild.** Pitch B rebuilds the Frontend rather than refactoring it: legacy code is replaced, not preserved for its own sake. New code never imports from the old `src/components/**`, and the legacy `App.css` and `index.css` are deleted. The steps below are the order of the rebuild, not a line-by-line port. The Accepted ADRs, `docs/openapi.yaml` and `backend/` do not change.

| Step | Change | Evidence | Gate |
|------|--------|----------|------|
| **T0 subtract** | Delete unused files: `components/OptimizedApp.js`, `components/PerformanceProfiler.js`, `components/WebSocketTest.tsx`, `components/MessageFormatter.js`, `services/apiService.ts`, and `utils/performance.js` if still unreferenced (none is imported today, verified by import scan). Removes the latent XSS in `MessageFormatter.js` (§6.5) | Import scan empty; `rg dangerouslySetInnerHTML src` empty; app builds and chat works | pre-G1 |
| **T1 types fix** | Align `@types/react` / `@types/react-dom` with React 18 (currently `^19`) | `tsc --noEmit` clean | pre-G1 |
| **T2 Vite** | Replace `react-scripts` with Vite + `@vitejs/plugin-react`; move `public/index.html` to root `index.html`; `REACT_APP_*` → `VITE_*`; add Vitest + RTL + MSW and the first chat smoke test | G1 row | G1 |
| **T3 platform/api + stream** | Fold `restApiClient.js` and `modelsApi.ts` into `platform/api` (one client, `ApiError`) and `platform/stream` (§6.3); convert remaining JS to TS | Adapter and parser unit tests; chat smoke still green | G1 |
| **T4 shell** | Split `App.tsx` (262 lines) into `app/` shell + `features/companion` + `features/models`; add `MessageBody` (§6.5) and turn on `react/no-danger` | G2 row; §6.5 XSS cases inert | G2 |
| **T5 router + store** | React Router, `platform/workspace`, `useUrlSync` | G3 row | G3 |
| **T6 tokens + Tailwind + Radix + format/i18n seam** | Dark token pipeline, Tailwind preset, the primitives and patterns the shell needs (light theme and theme toggle move to M-001); delete `UI_CONFIG.THEME` and the legacy `App.css` / `index.css`; `platform/format` and `platform/i18n` with the vi-VN catalogue (§8.3) — Pitch B slice B4 | G4 row; §8.3 formatter tests | G4 |
| **T7 boundary lint + a11y** | ESLint/Stylelint rules §3.3; Playwright + axe smoke. The chart-library import rules (§3.3 rule 5: `lightweight-charts` only in `platform/chart`, `chart.js` only in `platform/stat-chart`) ship early, with Pitch B slice B4 | G5 row; lint fails on a planted feature-level chart-library import (fixture) | G5 |
| **T8 drop Socket.IO** | §6.4 | G6 row | G6 |

Order rationale: subtract first so later steps move less code; Vite before the shell so every later step has tests; Socket.IO last only because nothing live uses it (it can move earlier at no risk).

**Pitch B slice ↔ step map** (`specs/pitches/M-000-B-frontend-foundation.md`): B0 = agent-instruction rewrite (no T-step); B1 = T0 + T1 + T2 plus the CI skeleton in §10.1 (verified, spec 004); B2 = §6.1 codegen + the hand-written client + T3 + T8, plus the heartbeat MSW fixture (§6.2) (verified, spec 004); B3 = T4 + T5 (spec 005); B4 = dark tokens, fonts, format/i18n, and the T7 chart-library import rules (verified, spec 004). Tailwind package, Radix, and Style Dictionary were not part of that slice; B5 = the rest of T7 (Playwright + axe, one keyboard-order test) and minimal Storybook (§8.2, ADR-FRONTEND-008) (spec 005). Slice order: B0 → B1 → B2 alongside B4 → B3 → B5. Deferred to M-001: chart interfaces, price mocks (§6.3a), light theme and switching, the contrast script, token Storybook pages, `F6` tests and visual snapshots.

---

## 11. Milestone outlines (M-001 … M-009)

Detailed when each Milestone is shaped. Each line names the new feature module, platform work, patterns, and the main test.

| Milestone | Feature module | Platform / design-system work | Key tests |
|-----------|----------------|-------------------------------|-----------|
| **M-001 wide studio** (spec 006, Verified, slices S1 and S3) | `features/canvas` plus `app/layout/DockedWorkbench` | §3.6. Lazy `ChartEngine`, mock `PriceSeries` (§6.3a), Sample tag, dock 45% / 160 px / 70% while Insight is open. Sandbox only | Studio landmarks in `insightStudio.test.tsx`; catalogue test that `ZoneLayout/S1-D1` stays; chart engine loads from `platform/chart` only |
| **M-001 still later** | S2 context on symbol switch; 768 px layout; zone states | `setPriceLines`, `setMarkers`, `setLevels`; `qk.prices`; pane context per track; token promotion at D9. No Portfolio chart rule | Spec 2; D7; D9. Playwright for this studio was not part of the spec 006 unit proof |
| **Chart.js (`StatChart`)** (Product Owner, 2026-11-13) | `platform/stat-chart` | Supported for non-price charts. The first consumer is the first Milestone that needs one (candidates: M-007 allocation, M-003 evidence comparisons); themed from tokens | Formatter and token use, hidden data table present, not in the initial chunk |
| **M-002** Data provenance | none | `SourceTag` / freshness pattern; stale state in `ZoneFrame` | Stale badge from Backend timestamp |
| **M-003** Insights / evidence | `insights` | Evidence row pattern; citation events in stream adapter (needs contract); evidence markers into chart via shell composition | Citation rendering; marker sync without feature-to-feature import |
| **M-004** Dual-track | `dual-track` | Track-scoped query keys; Z1 both tracks; guard that research writes never target Portfolio endpoints | Track switch keeps work per track; write-guard test |
| **M-005** Thesis | `thesis` | Thesis card, Bull/Bear stance, change view ("what changed since last review") from Backend diff | Change view renders Backend diff; `data-origin` on AI-proposed changes |
| **M-006** Decision gate + chart enhanced | `decision-gate` | Gate panel; submit with idempotency key; chart yields space at the gate (SR-1.3.4); comfortable density; named levels via `setLevels` from Backend Thesis/Decision data; indicators/annotations via engine plugin API | Retry with same key renders same outcome; yield layout test |
| **M-007** Portfolio / position | `portfolio` | Position row pattern; link to its Thesis or Decision (no Case object until ARCH defines one) | Position view only in portfolio track |
| **M-008** Companion reasoning | `companion` (extended) | Reasoning/tool events in stream adapter (needs contract); `ai.*` provenance across Z4 | Tool/reasoning events typed; AI-suggested vs confirmed assertions |
| **M-009** Layout presets | `layouts` | Per-user presets via Backend after Pitch A; `LayoutSlice` hydrates from server | Preset save/restore round-trip |
| **Future** | monitoring, journal, memory, generated UI | Real-time channel (undecided); `platform/genui` registry (ADR-006); i18n library adoption (ADR-005) | — |

---

## 12. Domain-specific constraints and open items

| Item | Owner | Status |
|------|-------|--------|
| SSE ids, replay buffer, cancel, typed events; Backend heartbeat emission, `Cache-Control: no-cache` / `X-Accel-Buffering: no`, HTTP/2 at ingress | Backend + `docs/openapi.yaml`; hosting | Follow-up (later Backend pitch); blocks resume (§6.3). The client-side heartbeat handling and its MSW fixture are not a follow-up: they ship in Pitch B slice B2 |
| Auth flow details: login, callback, session and CSRF route names; CSRF scheme | ADR-SYS-001 (Pitch A) + `docs/openapi.yaml` | Storage decided: Backend-for-Frontend with HttpOnly cookie (Product Owner, 2026-11-13); route names open; `AuthAdapter` ready |
| Performance budgets | SNR owners | TBD; measure after T2 before setting numbers |
| Error reporting tool | This document | Open; `reportError` seam in M-000, console sink only |
| Accent | UX Designer | **Bone** accepted by Product Owner (2026-11-10); values in DESIGN_SYSTEM |
| `track.a` / `track.b` token values | UX Designer | Open in DESIGN_SYSTEM |
| ADR-FRONTEND-002 colour line vs DESIGN_SYSTEM | Software Architect | Replaced by ADR-FRONTEND-007 (Accepted 2026-11-13); colour values live only in DESIGN_SYSTEM |
| Frontend context ↔ Backend workspace / session / conversation mapping (`qk.workspace`, `sessionRef`) | Software Architect (ARCH §6.1) | Accepted fix 2026-11-13; TD §4 follows ARCH |
| Mock price fixtures rules (bands, ticks, sessions, edge cases) | Research Analyst spec → Software Engineer | **Current** for the sandbox proof (§6.3a). OpenAPI registration and a live feed stay a Backend follow-up |
| `MessageFormatter.js` | Spec 004 | **Deleted** (T0). `MessageBody` remains spec 005; §6.5 |
| MSW and Storybook | ADR-FRONTEND-008 | **Accepted.** MSW runs in Vitest (spec 004) and answers the price path in tests (§6.3a). `frontend/design-lab` holds the live `ZoneLayout/S1-D1` reference (spec 006). Product code does not import it. The browser worker and the spec 005 story set stay with spec 005 |
| `openapi-fetch`, `eslint-plugin-boundaries`, Style Dictionary, `eventsource-parser` | This document | **Still proposed.** Spec 004 shipped a hand-written client, core ESLint rules, committed dark CSS, and `parseSse.ts` |
| Playwright + axe | Spec 005 | **Target.** `@playwright/test` is a devDependency. It is not a CI job |

---

## 13. References

- [ARCHITECTURE.md](./ARCHITECTURE.md); [DESIGN_LOCK.md](./DESIGN_LOCK.md); [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)
- ADR-FRONTEND-001 … 007 in [DECISIONS/](./DECISIONS/)
- [`docs/openapi.yaml`](../../openapi.yaml); SYSTEM_REQUIREMENTS_SPECIFICATION.md (SR-1.4.1, SR-1.4.2, SNR-6.1.4, SNR-8.1.2)
- [WHATWG HTML — Server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html)
- [OWASP GenAI — LLM05 Improper Output Handling](https://genai.owasp.org/llmrisk/llm052025-improper-output-handling/)
- [openapi-typescript / openapi-fetch](https://openapi-ts.dev/)
- [react-markdown — security](https://github.com/remarkjs/react-markdown#security)
- [eslint-plugin-boundaries](https://github.com/javierbrea/eslint-plugin-boundaries)
- [Lightweight Charts](https://tradingview.github.io/lightweight-charts/)
- [Design Tokens Community Group format](https://tr.designtokens.org/format/)

---

## 14. Revision history

| Version | Date | Author | Change |
|---------|------|--------|--------|
| 0.0 | 2026-04-03 | GitHub Copilot | Skeleton |
| 0.1 | 2026-11-10 | Software Engineer | Full M-000 realization (module tree, boundary lint, store and query keys, routes, typed REST and SSE clients, shell contracts, safe rendering, token pipeline, i18n seam, tests per gate, CRA → Vite steps) and M-001 … M-009 outline; WebSocket section retired; stale stack line removed; Product Owner calls of 2026-11-10 folded in (SR-1.3.5 chart PoC, ADR-FRONTEND-007 token line, Bone accent, latent XSS fixed in Pitch B slices T0 / T4) |
| 0.2 | 2026-11-13 | Software Engineer | §6.1a Backend-for-Frontend realization (routes Proposed, `Lax` login cookie and same-site callback redirect, CSRF synchronizer token, dev proxy, tests); sign-in uses the Backend-for-Frontend with an HttpOnly cookie: `AuthAdapter` holds no tokens, the client sends cookies same-origin and adds CSRF headers (§3.4, §6.1); mock prices served on the planned real path, with no "mock" in the URL; ₫ totals use comma grouping (`25,300,000 ₫`); volume `1,234,500`; track is URL-owned (store mirror); MSW and Storybook in M-000 per ADR-FRONTEND-008. Chart.js via `platform/stat-chart` for non-price charts; dot decimal for change and percent in market rows. Viewport 768–1920 px, design first at 1920; board-style price format; stream headers, heartbeat and HTTP/2 (§6.2). Review round fixes per Product Owner: mock price data for M-001 (§6.3a); per-symbol/index context with chart preferences in `sessionStorage`; Z4 draft in `sessionStorage`; M-006 named levels via `setLevels`; vi-VN launch catalogue; 1920 primary width; chart Sandbox only; `case` route removed; `jsx-no-literals` allow-list |
| 0.3 | 2026-11-17 | Software Engineer | Aligned with `specs/pitches/M-000-B-frontend-foundation.md`: client-side heartbeat handling and its MSW stream fixture move from Transition / Follow-up to Pitch B slice B2; Backend headers, heartbeat emission and HTTP/2 stay a later Backend pitch (§6.2, §6.3, §9.2 G1 / G6, §12). `VITE_USE_MOCKS` added to the §10.1 env table. `App.tsx` corrected to 262 lines. Format/i18n seam owned by T6 and chart-library import rules by T7, both delivered in slice B4; slice ↔ step map added (§10.2). §8.3 formatter block made consistent with the prose (`change` and `pct` added, board-style `price`, volume without compact notation, custom formatters rather than `Intl` wrappers, also in the §3.1 module tree) |
| 0.4 | 2026-11-17 | Software Engineer | Product Owner decisions of 2026-11-17 (thin initial stage): stream idle timeout 60000 ms via `VITE_STREAM_IDLE_TIMEOUT_MS` (15000 ms in MSW tests), "Tạo lại" keeps draft and partial message (§6.2, §6.3, §10.1); stream seams for the later Backend pitch: `openChatStream(body, { signal, idleTimeoutMs })`, parser keeps `id` / `event` / `retry`, `StreamAdapter`, one open stream per tab (§6.3); no global `X-User-ID` (ADR-SYS-001), Pitch B calls health, config, `models/*` and chat with `NoAuthAdapter` (§3.4, §6.1); Node 26 (`.nvmrc` 26, engines `>=26.13.0`, `engine-strict`, `node:26-alpine`) (§10.1); number edge cases: true minus, unsigned zero, `—` for missing, volume `0` (§8.3); chart interfaces to M-001 S3, Pitch B keeps the import lint (§3.1, §3.4); dark theme only, light theme, toggle and contrast script to M-001 (§4.2, §7, §8.1, §9.2, §10.2); Storybook about 15 dark stories (§8.2); one keyboard-order test at 1920 px, `F6` tests to M-001 (§3.5, §7, §9.1); fresh, clean rebuild note and B0 in the slice map (§10.2); role names instead of agent names (§1, §7, §8.1, §10.2, §12, §14) |
| 0.5 | 2026-11-18 | Software Engineer | Spec 004 verified delivery recorded as transition. Current tree, lint mechanism, hand-written client, in-house SSE parser, Socket.IO client removal, deleted `MessageFormatter`, partial G4, and CI skeleton (§3.1, §3.3, §6, §8, §9.2, §10). Shell, router, store, `MessageBody`, Storybook, and Playwright stay target for spec 005. B3 and B5 are not marked current |
| 0.6 | 2026-12-17 | Software Engineer | Spec 006 wide sandbox studio promoted as current (§3.4, §3.6, §6.3a, §11). `ChartEngine` matches the built seam. Sample tag, mock `PriceSeries`, and the 45% / 160 px / 70% dock are recorded. S2, 768 px, zone states, band lines, markers, named levels, and DESIGN_LOCK / DESIGN_SYSTEM / token promotion stay later |
