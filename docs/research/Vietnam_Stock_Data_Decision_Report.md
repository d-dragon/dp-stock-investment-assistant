# Vietnam Stock Data Providers – Decision Report
**Project:** DP Stock Investment Assistant  
**Date:** 21 December 2026  
**Status:** Exploratory research input (non-authoritative) — evaluated and narrowed on 22 December 2026 by Spec Kit Idea Assessment [`.specify/assessments/vietnam-market-data-providers/decision.md`](../../.specify/assessments/vietnam-market-data-providers/decision.md) (`go`, Option B)

> **Governance note (2026-12-22).** Per `AGENTS.md`, research notes under `docs/research/` are non-authoritative inputs. Following the `vietnam-market-data-providers` assessment and Product Owner approval:
> - **M-002-A** ([pitch](../../specs/pitches/M-002-A-vietnam-symbol-directory-and-attachment.md)) adopts **EODHD Free** (personal single-investor local MVP, 20 calls/day with local retention) for Vietnam symbol listing (`SR-4.2.1`) and on-demand up to 1-year EOD + latest daily close context (`SR-4.1.1`).
> - **M-002-B** ([pitch](../../specs/pitches/M-002-B-user-evidence-and-provenance-desk.md)) handles manual **Vietstock Finance `.xlsx`** exports through the one-shot user file-upload and source-approval workflow (`SR-4.4.4`).
> - Automatic CafeF / `vnstock` wrapper fallback chains are **not** adopted in M-002, and company fundamentals (`SR-4.1.2`, P1) are deferred to Phase 2 Milestone **M-014** ([M-002-C cut](../../specs/pitches/M-002-C-admitted-provider-market-and-fundamentals.md)).

---

## 1. Executive Decision

**Starting Phase (Now)**  
Use a hybrid free / low-cost stack:

| Layer | Provider | Role | Access Type |
|-------|----------|------|-------------|
| Global / Clean EOD + Fundamentals | **EODHD** | Historical OHLCV, fundamentals, symbol list | Free tier (20 calls/day) + paid upgrade path |
| Local Vietnam Market Data | **Vietstock Finance** | Price, financials, market statistics | Website + paid DataFeed / Updater options |
| Local Free / Semi-free Source | **CafeF** | Real-time-ish quotes, news, company pages | Public endpoints / scraping wrappers |
| Supporting Libraries | vnstock / vietfin / community wrappers | Convenient Python access layer | Open-source |

**Future Expansion (Over Time)**  
Additional providers will be integrated progressively according to need:
- FireAnt (real-time + Metakit / AmiBroker)
- SSI FastConnect / DNSE (broker-grade real-time)
- DataCore Vietnam (clean research datasets + MCP)
- StockInSheet (simple real-time + normalized BCTC)
- FiinGroup (institutional-grade fundamentals)

---

## 2. Why This Starting Combination?

### Strengths of the Chosen Stack

**EODHD**
- Clean, standardized global API
- Vietnam symbols available (`.VN` suffix)
- Good historical depth and fundamental data
- Official Python support and simple REST
- Free tier sufficient for development and light production use
- Easy upgrade path when call volume grows

**Vietstock Finance**
- Long-standing local brand with solid coverage of HOSE, HNX, UPCOM
- Financial statements, trading statistics, and market data
- Available via website, Excel tools, and professional DataFeed
- Good balance between accessibility and data quality

**CafeF**
- Very popular free source among Vietnamese retail investors
- Useful for cross-checking prices, news, and basic company information
- Widely wrapped by community libraries (vnstock ecosystem)

### Strategic Advantages of Starting Lightweight
- Minimal or zero monthly cost during development
- Fast to implement and test
- Avoids lock-in to any single expensive vendor
- Leaves room to add higher-quality or real-time sources later without rewriting the core architecture

---

## 3. Architecture Principles for Starting Phase

1. **Local Cache First**  
   All external calls should be cached (SQLite / Parquet / Redis). Free tiers (especially EODHD’s 20 calls/day) must be protected.

2. **Provider Abstraction Layer**  
   Build a thin internal interface (e.g. `get_price()`, `get_financials()`, `get_history()`) so new providers can be plugged in later without changing the assistant logic.

3. **Fallback Chain**  
   Example priority for daily data:
   - Primary: EODHD (clean & standardized)
   - Secondary: Vietstock / CafeF via vnstock or direct
   - Tertiary: other free sources

4. **Rate-Limit Awareness**  
   Track daily/ monthly usage of each provider and degrade gracefully.

5. **Data Quality Checks**  
   Simple validation (missing values, extreme price jumps, stale timestamps) before feeding data into the assistant.

---

## 4. Provider Landscape Summary (Context)

| Category | Providers | Typical Use |
|----------|-----------|-------------|
| Professional B2B | FiinGroup, Vietstock DataFeed, FireAnt DataFeed | High reliability, real-time, institutional |
| Broker APIs | SSI FastConnect, DNSE, TCBS, VNDirect | Real-time quotes + trading |
| Global Multi-market | EODHD, iTick, Bloomberg, ICE | Standardized history + fundamentals |
| Consumer / Free-ish | CafeF, 24HMoney, FireAnt public API | Quick access, news, retail tools |
| Emerging Modern APIs | DataCore Vietnam, StockInSheet, Algolab | Clean catalogs, MCP, developer experience |
| Community Libraries | vnstock, vietfin, vnstock-js, vdatafeed | Convenient wrappers |

**Key Insight:** True professional real-time data in Vietnam is mostly contract-based. Free and low-friction access relies on public endpoints, membership platforms, and open-source wrappers.

---

## 5. Recommended Next Actions

### Immediate (This Week)
- [ ] Register EODHD free account and obtain API token
- [ ] Test EODHD Vietnam symbols (e.g. `VNM.VN`, `FPT.VN`, `HPG.VN`)
- [ ] Set up basic caching layer
- [ ] Integrate vnstock / CafeF / Vietstock as secondary sources
- [ ] Create simple provider abstraction interface

### Short-term (Next 2–4 Weeks)
- [ ] Implement fallback logic and data quality checks
- [ ] Measure actual call volume and latency
- [ ] Decide whether VietstockUpdater or FireAnt MetaKit is needed for AmiBroker / charting
- [ ] Document data fields mapping across providers

### Medium-term
- [ ] Evaluate DataCore and StockInSheet after free tiers are stress-tested
- [ ] Add real-time capability (SSI / FireAnt / DNSE) if the assistant requires live quotes
- [ ] Consider paid EODHD plan when free tier becomes limiting

---

## 6. Risk Notes

| Risk | Mitigation |
|------|----------|
| EODHD free tier exhaustion | Aggressive caching + fallback to local sources |
| CafeF / public endpoint instability | Treat as secondary; never rely on it as single source |
| Data inconsistency across providers | Normalization layer + quality checks |
| Future real-time requirement | Keep abstraction layer clean so SSI/FireAnt can be added later |

---

## 7. Final Recommendation

**Proceed with EODHD + Vietstock Finance + CafeF (via vnstock/community wrappers) as the starting data foundation.**

This combination offers:
- Lowest friction and cost
- Acceptable data quality for an investment assistant MVP
- Clear upgrade paths
- Flexibility to integrate stronger providers (FireAnt, DataCore, SSI, StockInSheet, FiinGroup) over time

The architecture should be designed from day one around a **provider-agnostic interface + local cache**, so expanding the data sources later remains low-cost and low-risk.

---

*Report compiled from research conducted across December 2026.  
Primary references: official provider sites, GitHub repositories, community libraries, and public pricing pages.*
