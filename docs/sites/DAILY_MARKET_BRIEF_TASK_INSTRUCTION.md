# Daily Market Brief — Task Instruction

**Status:** living document — this file is the source of truth. Chat history and the Grok automation prompt must not invent a parallel spec.
**Version:** 2.6.1
**Updated:** 2026-09-30 (GMT+7)
**Owner:** Phan Duy / DP Stock-Investment Assistant
**Canonical path:** `docs/sites/DAILY_MARKET_BRIEF_TASK_INSTRUCTION.md` on branch `project-website-pages`
**Automation:** `Market daily brief` (`fc7b3b17-89d9-4107-a578-b4ce780a2911`) — the automation prompt only loads and follows this file.

**Proven:** v2.0 Pages JSON bind 2026-09-18. v2.1 dashboard. v2.1.1 UTF-8 + Be Vietnam Pro. v2.2 monthly/weekly + hash hub. v2.3 schema lock (golden `week-38.json`). v2.3.1–2.3.4 sources.json, news URLs, Prettier JSON, sources-first. v2.4 day shards after MCP could not push a fat week-39. v2.5 consolidates the live automation guardrails into this file. v2.5.1: day file MUST go through `gh api` Contents PUT (not MCP content=), never commit stubs. v2.6.0: raw + ranked news file + same-job analysis; no 25 KB news cap; newf319 sentiment; Phase 1 = Grok automation + git/`gh` only.

---

## How to use this file

1. Automation MUST load this file first (`get_file_contents`, owner `d-dragon`, repo `dp-stock-investment-assistant`, path `docs/sites/DAILY_MARKET_BRIEF_TASK_INSTRUCTION.md`, ref `refs/heads/project-website-pages`).
2. Then load `docs/sites/data/schema/day.schema.json`, `week.schema.json`, `catalog.schema.json`, `docs/sites/data/schema/README.md`, and `docs/sites/data/sources.json`.
3. If a field is ambiguous, copy the **report shape** from `docs/sites/data/2026-09/week-38.json` `days[].report` — not from a drifted week-39 blob.
4. After each run, log process gaps in **Changelog**. Do not put market numbers in this file.

---

## Changelog

| Date | Version | Change |
| 2027-01-02 | 2.6.1 | Run 2027-01-02: Saturday weekend preopen; VN prior 1.579,95 locked StockBiz/multiple; foreign ~+316 HoSE (VCB~81, ACB~73); proprietary not locked; US SPX -0.90% DJI -0.88%; Asia closed holiday; DXY ~107.45 WTI ~80.87; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2027-01-01 | 2.6.1 | Run 2027-01-01: Friday holiday preopen; VN prior locked multiple; foreign HoSE locked; proprietary not locked; US overnight risk-off oil/Iran; Asia thin; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-12-31 | 2.6.1 | Run 2026-12-31: Thursday preopen; VN prior 1.574,46 locked StockBiz/multiple; foreign ~+237 HoSE (TCB~106.5); proprietary ~+867 (put-through); US SPX -0.84% Nasdaq Comp -0.83%; Asia Nikkei soft Kospi -1.16% chip; DXY ~106.9; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-12-30 | 2.6.1 | Run 2026-12-30: Wednesday preopen; VN prior 1.571,66 locked Vietstock/multiple; foreign ~+557 HoSE (TCB~112, VCB~104, VIC~-324); proprietary ~-37 StockBiz (AMY put-through); US SPX -0.34% Nasdaq Comp -0.61%; Asia Nikkei soft Kospi -1.5% chip; DXY ~106.6; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-12-28 | 2.6.1 | Run 2026-12-28: Monday preopen; VN prior 1.573,14 locked StockBiz/multiple; foreign ~-499 HoSE (VIC ~-464); proprietary ~-54 VnEconomy; US SPX +0.71% Eve closed 25 reopen 28; Asia Nikkei ~-0.3% chip; DXY ~106.15; HNX transfer first session; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-12-24 | 2.6.1 | Run 2026-12-24: Thursday preopen; VN prior 1.605,59 locked StockBiz/multiple; foreign ~-230 HoSE (HDB ~-158); proprietary ~+597 StockBiz (put-through); US SPX +0.82% Nasdaq Comp +1.14% chip; Asia Nikkei ~+1.1% trade truce; DXY ~106.35; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-12-22 | 2.6.1 | Run 2026-12-22: Tuesday preopen; VN prior 1.618,66 locked StockBiz/multiple; foreign ~-765 HoSE (VJC ~-525); proprietary ~+30-41 24h/CafeF/nmquan (matched positive); US SPX +0.66% Nasdaq Comp +0.52% DJI +0.45%; Asia futures mixed; DXY ~106.17; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-12-21 | 2.6.1 | Run 2026-12-21: Monday preopen; VN prior 1.643,33 locked StockBiz/multiple; foreign ~+108 HoSE; proprietary ~+946 24h/nmquan (put-through); US SPX +1.46% Nasdaq +1.92%; Nikkei futures ~+1.5% HSI ~+0.61%; DXY ~106.3; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-12-17 | 2.6.1 | Run 2026-12-17: Thursday preopen; VN prior 1.657,60 locked StockBiz/multiple; foreign ~-589 HoSE; proprietary ~-156 24h/Fili (matched); US SPX +1.17% Nasdaq +1.48% chip rebound; Nikkei futures ~+1.2% HSI futures ~-0.44%; DXY ~106.55; community thin; day/n/raw/a/week/catalog pushed via gh. |
| 2026-12-16 | 2.6.1 | Run 2026-12-16: Wednesday preopen; VN prior 1.659,18 locked StockBiz/multiple; foreign ~+125 HoSE; proprietary ~-202 24hMoney (put-through); US SPX -1.30% DJI -1.62% Nasdaq -0.87%; Nikkei futures ~-1% HSI ~-0.6%; DXY ~105.85; community thin; day/n/raw/a/week/catalog pushed via gh. |
| 2026-12-15 | 2.6.1 | Run 2026-12-15: Tuesday preopen; VN prior 1.662,02 locked StockBiz/multiple; foreign ~-400 HoSE (HDB ~-696); proprietary ~+846 24hMoney (put-through); US SPX -1.15% Nasdaq -1.18% AI/chip; Nikkei ~-0.8% HSI futures ~-0.6%; DXY ~105.9; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-12-14 | 2.6.1 | Run 2026-12-14: Monday preopen; VN prior 1.660,10 locked StockBiz/multiple; foreign ~-735 HoSE Vietstock; proprietary ~-771 VietnamBiz prior; US SPX +0.28% Nasdaq +1.09%; Nikkei ~+1.9% HSI ~-0.88%; DXY ~105.49; community thin; day/n/raw/a/week/catalog pushed via gh. |
| 2026-12-13 | 2.6.1 | Run 2026-12-13: Sunday preopen; VN prior 1.660,10 locked StockBiz/multiple; foreign ~-734 HoSE; proprietary ~-771 VietnamBiz; US SPX +0.28% Nasdaq +1.09%; Nikkei -3.76% HSI -0.88%; DXY ~105.49; community thin; day/n/raw/a/week/catalog pushed via gh. |
| 2026-12-12 | 2.6.1 | Run 2026-12-12: Saturday preopen; VN prior 1.660,10 locked StockBiz/multiple; foreign ~-734 HoSE; proprietary ~-771 VietnamBiz; US SPX +0.28% Nasdaq +1.09%; Nikkei -3.76% HSI -0.88%; DXY ~105.49; community thin; day/n/raw/a/week/catalog pushed via gh. |
| 2026-12-07 | 2.6.1 | Run 2026-12-07: Monday preopen; VN prior 1.659,55 locked StockBiz/multiple; foreign ~+165 HoSE; proprietary ~+348 VietnamBiz; US S&P -1.47% Nasdaq -2.37% AI/NVDA; Nikkei -2.70% HSI -1.17%; DXY ~104.9; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-12-06 | 2.6.1 | Run 2026-12-06: Sunday preopen; VN prior 1.659,55 locked StockBiz/multiple; foreign ~+165 HoSE; proprietary not locked; US S&P -1.47% Nasdaq -2.37% AI/NVDA; Nikkei -2.70% HSI -1.17%; DXY ~104.9; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-12-05 | 2.6.1 | Run 2026-12-05: Saturday preopen; VN prior 1.659,55 locked StockBiz/multiple; foreign ~+165 HoSE; proprietary PDF not locked; US S&P ~-1.5% Nasdaq deeper AI/jobs; Nikkei -2.70% HSI -1.17%; DXY ~104.9; community thin; day/n/raw/a/week/catalog pushed via gh. |
| 2026-12-01 | 2.6.1 | Run 2026-12-01: Tuesday preopen; VN prior 1.652,64 locked StockBiz/multiple; foreign ~-630 HoSE; proprietary prints disagree; US S&P +0.65% Nasdaq Comp +1.45%; Nikkei ~60k HSI +0.92%; DXY ~104.42; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-11-30 | 2.6.1 | Run 2026-11-30: Monday preopen; VN prior 1.653,90 locked StockBiz/multiple; foreign ~+560-611 HoSE; proprietary ~-50; US S&P +1,60% Nasdaq Comp +2,31% Dow +1,18% early close; Nikkei +2,11% HSI +2,11%; DXY ~104; community thin; day/n/raw/a/week/catalog pushed via gh. |
| 2026-11-29 | 2.6.1 | Run 2026-11-29: Sunday preopen; VN prior 1.653,90 locked StockBiz/multiple; foreign ~+560-611 HoSE; proprietary ~-50; US S&P +1,60% Nasdaq Comp +2,31% Dow +1,18% early close; Nikkei +2,11% HSI +2,11%; DXY ~104; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-11-28 | 2.6.1 | Run 2026-11-28: Saturday preopen; VN prior 1.653,90 locked StockBiz/multiple; foreign ~+560-611 HoSE; proprietary ~-50; US S&P +1,6% Nasdaq Comp +2,3% Dow +1,18% early close; Nikkei +2,11% HSI +2,11%; DXY ~104; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-11-26 | 2.6.1 | Run 2026-11-26: Thursday preopen; VN prior 1.687,45 locked StockBiz/CafeF; foreign ~-5.681 HoSE record (VIC dominant); proprietary PDF published not locked; US S&P -0,25% Nasdaq -0,62% Dow +0,33% recovery from AI dump, Thanksgiving closed; Nikkei -2,78% HSI -1,14%; DXY ~103,7; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-11-25 | 2.6.1 | Run 2026-11-25: Wednesday preopen after Culture Day holiday (no 24/11 session); VN prior 1.697,14 locked CafeF/multiple; foreign ~-419 HoSE; proprietary nmquan +357,5; US S&P -0,50% Nasdaq -1,48% chip selloff; Nikkei +3,91% HSI -0,73%; DXY ~103,85; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-11-24 | 2.6.1 | Run 2026-11-24: Tuesday preopen; VN prior 1.697,14 locked CafeF/multiple; foreign ~-419 HoSE; proprietary nmquan +357,5; US S&P +4,73% Nasdaq +6,51% Huang/NVDA; Nikkei closed (prior -5,06%); HSI -0,12%; DXY ~104,3; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-11-22 | 2.6.1 | Run 2026-11-22: Sunday preopen; VN prior 1.688,79 locked StockBiz/multiple; foreign ~-895 3 sàn CafeF; proprietary ~-227 HOSE; US S&P -3,70% Nasdaq -5,28%; Nikkei -5,06% HSI -1,89%; DXY ~103,8; community thin; day/n/raw/a/week/catalog pushed via gh. |
| 2026-11-17 | 2.6.1 | Run 2026-11-17: Tuesday preopen; VN prior 1.736,89 locked StockBiz/multiple; foreign ~+21 HoSE CafeF; proprietary nmquan -33,7; US S&P -1,92% Nasdaq -2,49%; Nikkei -2,42% HSI +0,49%; DXY ~103,5; community thin; day/n/raw/a/week/catalog pushed via gh. |
|---|---|---|
| 2026-11-14 | 2.6.1 | Run 2026-11-14: Saturday preopen; VN prior 1.734,93 locked StockBiz/multiple; foreign ~+337.5 HoSE VnEconomy; proprietary ~154 CafeF/nmquan +140; US S&P -0.40% Nasdaq -0.91%; Nikkei +0.53% HSI -1.55%; DXY ~103.29; community thin; day/n/raw/a/week/catalog pushed via gh. |
| 2026-11-13 | 2.6.1 | Run 2026-11-13: Friday preopen; VN prior 1.734,75 locked StockBiz/multiple; foreign ~-876 HoSE StockBiz; proprietary nmquan +305,8 / VnEconomy +324,8; US S&P -0,35% Nasdaq -0,39%; Nikkei -0,70% HSI -1,26%; DXY 103,17; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-11-06 | 2.6.1 | Run 2026-11-06: Friday preopen; VN prior 1.740,73 locked StockBiz/multiple; foreign ~-170.6 HoSE StockBiz; proprietary nmquan +327; US S&P -4,36% Nasdaq -5,52% AI selloff; HSI +3,67%; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-11-02 | 2.6.1 | Run 2026-11-02: Monday preopen; VN prior 1.741,62 locked StockBiz/multiple; foreign ~-634 HoSE; proprietary nmquan +92,8; US S&P -1,82% Nasdaq -2,86%; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-11-01 | 2.6.1 | Run 2026-11-01: Sunday preopen; VN prior 1.741,62 locked StockBiz/multiple; foreign ~-634 HoSE; proprietary nmquan +92,8; US S&P -1,82% Nasdaq -2,86%; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-10-29 | 2.6.1 | Run 2026-10-29: Thursday preopen; VN prior 1.766,65 locked BSC/multiple; foreign ~-267 HoSE; proprietary nmquan -418,8; Fed hold US +0.28%; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-10-28 | 2.6.1 | Run 2026-10-28: Wednesday preopen; VN prior 1.761,87 locked StockBiz/multiple; foreign ~-441 HoSE; proprietary nmquan +227,3; Nasdaq +1.18% overnight; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-10-26 | 2.6.1 | Run 2026-10-26: Monday preopen; VN prior 1.774,15 locked StockBiz; foreign ~-478 HoSE; proprietary nmquan +10,5; US Dow -1.23%; community thin; day/n/raw/a/week/catalog pushed via git. |
| 2026-10-20 | 2.6.1 | Run 2026-10-20: Tuesday preopen; VN 1.689,84 locked multiple sources; foreign ~-800 to -850 HoSE; proprietary VnEconomy 281; WTI/gold/DXY sources disagree; Nasdaq +1.11% overnight; community thin; day/n/raw/a/week/catalog pushed via gh. |
|---|---|---|
| 2026-10-09 | 2.6.1 | Run 2026-10-09: Friday preopen; VN 1.738,97 StockBiz vs CafeF 1.738/−11đ; foreign −446,42 vs 415/451,22; proprietary VnEconomy only; WTI/gold/DXY disagree; NDX vs Composite; no SBV page 9/10; newF319/FireAnt thin; day/n/raw/catalog pushed after gh auth recovered. |
| 2026-10-08 | 2.6.1 | Run 2026-10-08: Thursday preopen; StockBiz vs DNSE volume; foreign StockBiz vs press; proprietary VietnamBiz only; WTI/gold/DXY disagree; NDX vs Composite; no SBV page for 8/10; newF319 thin. |
| 2026-10-07 | 2.6.1 | Run 2026-10-07: Wednesday preopen; VN 1.759,08 locked StockBiz/Nhân Dân; volume 827m/19.579 vs DNSE 791,55m/18.715; foreign HoSE −2.613 vs matched +134,3; proprietary 274,5 VnEconomy; WTI/DXY/UST disagree; NDX vs Composite; no SBV page; FireAnt/F247 thin. |
| 2026-10-06 | 2.6.1 | Run 2026-10-06: Tuesday preopen; VN 1.753,20 vs 1.752,97; volume 575,75m vs match 432,27m; foreign HoSE 279 vs 281,6; proprietary unlocked; WTI/gold/DXY disagree; NDX vs Composite; FireAnt/newF319 thin; no SBV page. |
| 2026-10-05 | 2.6.1 | Run 2026-10-05: Monday preopen; VN close sources 1.737,71 vs 1.737,11; volume 615/678/829m; foreign HoSE vs broader print; Nikkei/HSI futures only; FireAnt/newF319 thin. |
| 2026-10-04 | 2.6.1 | Run 2026-10-04: Sunday preopen; foreign HoSE vs broader print disagree; volume 615m vs 829m; DXY sources disagree; no SBV print; newF319/FireAnt thin. |
| 2026-10-03 | 2.6.1 | Run 2026-10-03: weekend preopen; foreign prints disagree (HoSE vs whole market); proprietary only Fili; newF319/F247/FireAnt thin; no SBV print for Saturday. |
| 2026-10-02 | 2.6.1 | Run 2026-10-02: Nikkei sources disagreed; proprietary and newF319/F247 thin; FTSE board uses AP percent not a locked print. |
| 2026-09-30 | 2.6.1 | Analysis MD is a narrative investor note (coverage + takeaways). Hub right pane tab **Phân tích** renders `a/YYYY-MM-DD.md`. Catalog `analysisPath`. |
| 2026-09-30 | 2.6.0 | Phase 1 collector on this automation + git/`gh` only (no Grok bot). One 08:35 window = prior EOD + overnight + pre-open. Raw one-file + `n/` ranked feed (no 25 KB cap) + same-job `a/*.md`. Sentiment: FireAnt, F247, newf319.com (not f319.com). Loader scrolls impact-sorted feeds. |
| 2026-09-30 | 2.5.1 | Day-file transport: `gh api` PUT Contents from a local file. Ban stub/placeholder commits. Verify remote `size` == local bytes. MCP only for thin week + catalog. |
| 2026-09-29 | 2.5.0 | Migrated live automation guardrails (branch lock, one-commit rule, day-shard publish, MCP size) into this file. Automation prompt reduced to “load and follow this file”. |
| 2026-09-26 | 2.4.0 | Day shards: publish `data/YYYY-MM/d/YYYY-MM-DD.json` + thin `week-WW.json`. Loader prefers `catalog.dayPath`. week-38 stays embedded. |
| 2026-09-23 | 2.3.4 | Sources-first: scrape/search registered `sources.json` domains before unconstrained search. |
| 2026-09-23 | 2.3.3 | Prettier JSON (2-space, single-space colon, unescaped UTF-8). Ban PowerShell `ConvertTo-Json` artifacts. |
| 2026-09-23 | 2.3.2 | Append-only week updates, clickable news URLs, keep Vietnamese diacritics. |
| 2026-09-23 | 2.3.1 | Canonical `data/sources.json`. |
| 2026-09-22 | 2.3.0 | Formal `week.schema.json` + `catalog.schema.json`. Golden `week-38.json`. |
| 2026-09-21 | 2.2.0 | Monthly folders + weekly JSON. Catalog 2.0. Hash hub. |
| 2026-09-18 | 2.1.1 | UTF-8 mandatory. Be Vietnam Pro. |
| 2026-09-18 | 2.1.0 | Multi-pane dashboard. Chart.js. No TradingView HOSE:VNINDEX. |
| 2026-09-18 | 2.0.0 | Split HTML into template + CSS/JS. |

---

## Role / mission

Financial research analyst + front-end engineer. For **today in Asia/Ho_Chi_Minh (GMT+7)** collect global news + impact, Vietnam news + macro, VN-Index / volume / value / foreign / proprietary / retail, world + crypto quotes and series, listed-company events, outlook. Publish structured JSON bound by the existing dashboard. Do not ship a monolithic HTML file with hardcoded numbers.

---

## Branch and commit guardrails (from live automation)

- Repo: `https://github.com/d-dragon/dp-stock-investment-assistant`
- Write **only** on branch `project-website-pages` (`refs/heads/project-website-pages`).
- **Never** commit, push, create/update files, or add GitHub Actions workflows on `main`, `master`, or any other branch.
- **Never** use a temporary CI/workflow-on-main (or any out-of-scope branch) as a large-file or MCP push workaround. If a file cannot be pushed on `project-website-pages`, STOP, leave a local handoff artifact, and report the blocker to Phan.
- Do not merge to `main` unless Phan explicitly asks in that run.
- Before reporting success, verify the publish commit is on `project-website-pages`, not `main`.
- Follow skill: GitHub branch guardrail.

**Commits**

- Target **one Git commit per routine run** when possible. In practice: **day file via `gh api`**, then thin week + catalog via MCP if they stay small.
- Assemble the day JSON **on disk first**. Never paste the day body into MCP `create_or_update_file` / `push_files` `content` — that envelope truncates (~30–40 KB tool JSON) and produced the 2026-09-30 stubs (`see-local`, empty arrays).
- If a write fails, STOP and report. **Never** commit a placeholder, skeleton schema, stripped-diacritic draft, or `see-local` so the path exists.
- After every day PUT: remote `content.size` MUST equal local `wc -c`. If not, treat the commit as invalid.
- Commit message: `Publish daily market brief YYYY-MM-DD (dashboard v2.6 feed+shard)`.

---

## Repository layout

Pages root: `docs/`. Hub: `docs/sites/index.html`.

```text
docs/sites/
  DAILY_MARKET_BRIEF_TASK_INSTRUCTION.md
  index.html
  assets/css/report.css
  assets/js/report-app.js
  assets/js/schema-validate.js
  templates/daily-report.html
  data/index.json
  data/sources.json                     # Canonical scrapable sources
  data/schema/week.schema.json          # week index (v2.0 embedded | v2.1 shards)
  data/schema/day.schema.json           # ENFORCE per-day payload
  data/schema/catalog.schema.json
  data/schema/README.md
  data/schema/news.schema.json          # ranked feed file
  data/YYYY-MM/week-WW.json             # thin index when schemaVersion=2.1.0
  data/YYYY-MM/d/YYYY-MM-DD.json        # tape + outlook + short news fallback
  data/YYYY-MM/n/YYYY-MM-DD.json        # full impact-ranked news + feeds
  data/YYYY-MM/raw/YYYY-MM-DD.json      # optional one-file raw (market/news_events/sentiment)
  data/YYYY-MM/a/YYYY-MM-DD.md          # same-job analysis / narrative
```

Do **not** create `data/YYYY-MM-DD/` folders or a new `YYYY-MM-DD.html` dashboard.
Do **not** embed today’s report inside `week-WW.json`.
Hub loader (`report-app.js`) prefers `catalog.newsPath` for the scrollable news list.

---

## Schema lock (v2.6 — non-negotiable)

Machine contract: `docs/sites/data/schema/day.schema.json` + `week.schema.json` + `news.schema.json`.
Human map: `docs/sites/data/schema/README.md`.
Golden **report shape**: `docs/sites/data/2026-09/week-38.json` `days[].report` (do not copy week-38 as the publish unit).

Day file (`d/`, tape + outlook; keep compact):

```json
{
  "schemaVersion": "1.0.0",
  "date": "YYYY-MM-DD",
  "newsPath": "2026-09/n/YYYY-MM-DD.json",
  "report": {},
  "sources": { "schemaVersion": "1.0.0", "sources": [] }
}
```

There is **no 25 KB product cap on news/feeds**. Put the long ranked list in `n/YYYY-MM-DD.json`. Soft engineering warning only: keep any one JSON under ~1 MB.

Thin week index (`schemaVersion: "2.1.0"`, `storage: "day-shards"`):

```json
{
  "schemaVersion": "2.1.0",
  "yearMonth": "2026-09",
  "week": { "isoYear": 2026, "isoWeek": 39, "id": "2026-W39", "start": "YYYY-MM-DD", "end": "YYYY-MM-DD" },
  "updatedAt": "ISO-8601+07:00",
  "storage": "day-shards",
  "days": [{ "date": "YYYY-MM-DD", "dayPath": "2026-09/d/YYYY-MM-DD.json", "newsPath": "2026-09/n/YYYY-MM-DD.json", "status": "preopen" }]
}
```

Each `report` keeps `schemaVersion: "1.0.0"` and **exactly** these keys:

`schemaVersion`, `id`, `type` (`daily_market_brief`), `locale` (`vi-VN`), `timezone` (`Asia/Ho_Chi_Minh`), `generatedAt`, `coverage`, `marketSession`, `disclaimer`, `ui`, `snapshot`, `globalNews`, `vietnamNews`, `vietnamMacro`, `equityMarket`, `worldMarkets`, `cryptoMarkets`, `companies`, `outlook`, `series`

Hard rules:

- `outlook` is an **object** `{ watchpoints, levels, events }`. Never an array.
- `series` must include all ten ids: `vnindex`, `dji`, `ndx`, `spx`, `dxy`, `nky`, `hsi`, `btcUsd`, `vnindexVolume5d`, `foreignNet5dVndBn`.
- Numbers are JSON numbers. Missing print = `null` + `note`. Never invent an official close.
- Visible strings are Vietnamese with diacritics. Keys stay English.
- Do not add keys outside the schema (`category`, `region`, `tags`, `asOf`, `venue`, `outlook` as list).
- Each news item must have a clickable source in `url` and/or `id` (http/https). `report-app.js` uses `resolveNewsUrl`.
- UTF-8 only. Never strip Vietnamese diacritics (`ệ`, `ư`, `ả`) in JSON or JS chrome.

### JSON formatting

- 2-space indentation (`JSON.stringify(..., null, 2)` / Prettier), matching `week-38.json`.
- Single space after colon: `"key": "value"`, never `"key":  "value"`.
- Ban PowerShell `ConvertTo-Json` artifacts: no 40+ space depth, no `\u0026` / `\u0027` / `\u003c` / `\u003e` entity escaping.

### Minima (so panes are not empty)

| Field | Min | Max |
|---|---|---|
| `snapshot.quotes` | 10 | 16 |
| `globalNews` / `vietnamNews` fallback inside `d/` | 8 | 12 |
| Ranked feed `n/*.json` `items` | 8 | none (collect as many as sources yield) |
| `vietnamMacro` | 8 | 12 |
| `worldMarkets.quotes` | 6 | 10 |
| `cryptoMarkets.quotes` | 2 | 6 |
| `companies` | 5 | 8 |
| `outlook.watchpoints` / `levels` / `events` | 2 | 6 |
| `sources.sources` | 4 | 32 |
| line series `points` | 2 | 40 |

Required snapshot symbols: `VNINDEX`, `HNX`, `DXY`, `DJI`, `NDX`, `SPX`, `NKY`, `HSI`, `WTI`, `XAU`, `BTC`, plus `USDVND` when available.
World board: `DXY`, `DJI`, `NDX`, `SPX`, `RUT`, `FTSE`, `NKY`, `HSI` (drop RUT/FTSE only if missing, keep ≥6).
Crypto board: `BTC`, `ETH`.

Cap string lengths in the **day shard**. The feed file may keep a short `excerpt` per item. Omit `image` unless there is a real thumbnail. Do not dump dense intraday ticks.

### Binding (must keep working)

`index.html` → `data/index.json` → `reports[].dayPath` + optional `newsPath`.
`report-app.js` `resolveDay()` loads `./data/{dayPath}`; `attachNewsFeed()` loads `./data/{newsPath}` or `YYYY-MM/n/YYYY-MM-DD.json` and sorts by `impactScore`.

Catalog (`data/index.json`): `schemaVersion: "2.0.0"`, `layout: "monthly-weekly"`, reports newest-first with `weekId`, `weekPath`, `dayPath`, optional `newsPath`, `path: "index.html#/YYYY-MM-DD"`.

Routes: `#/` and `#/latest` open the newest brief (`#/YYYY-MM-DD`). Header calendar lists catalog dates only.

---

## Phase 1 collector (Grok automation + git/`gh` only)

Do **not** use a separate Grok bot, DataFeed API, Vietstock login, Drive, or Gist in this phase.

**Clock:** one run at 08:35 Asia/Ho_Chi_Minh.

- `briefDate` = calendar D
- `eodDate` = last completed session (usually D−1, skip weekend)
- `briefKind` = `eod_prev+overnight+preopen`
- `marketSession` / catalog `status` = `preopen` unless an official D close already exists
- Never invent today’s HOSE close. Label prior close vs pre-open.

**Pipeline**

1. Load this file + schemas + `sources.json` + catalog + yesterday shard.
2. Collect public sources only (Vietstock public pages + RSS, CafeF, Yahoo, SBV/NSO when relevant).
3. Sample public community threads: FireAnt, F247, **https://newf319.com/**. Do not use shutdown `f319.com`. Sentiment is color, not a print.
4. Write one raw file `data/YYYY-MM/raw/YYYY-MM-DD.json` with objects `market`, `news_events`, `sentiment`, `gaps`.
5. Rank every usable headline/feed item by impact (`high` / `medium` / `low` + `impactScore` 0–100). Heuristic: official prints and exchange actions first; VN30 / foreign-flow extremes; overnight US/Asia gap risk; sector-wide stories; single-name color; community last.
6. Write the full ranked list to `data/YYYY-MM/n/YYYY-MM-DD.json` (`news.schema.json`). No 25 KB cap.
7. Compose `d/YYYY-MM-DD.json` (schema-locked report). Keep a short news fallback inside `d/` so the hub still works if `n/` is late.
8. Write `a/YYYY-MM-DD.md` in the **same** run using the **Analysis note** template below.
9. Upsert thin week + catalog with `dayPath`, `newsPath`, and `analysisPath`.
10. Publish large files with `gh` / git — never MCP `content=`.

**Feed item**

```json
{
  "id": "n-YYYY-MM-DD-001",
  "impact": "high",
  "impactScore": 86,
  "rank": 1,
  "kind": "news",
  "board": "vn",
  "title": "",
  "url": "https://...",
  "sourceId": "src-vietstock",
  "publishedAt": "2026-09-30T07:12:00+07:00",
  "tickers": ["VCB"],
  "excerpt": "",
  "whyImpact": ""
}
```

`kind`: `news` | `disclosure` | `macro` | `market` | `community`. Community rows must stay labeled.

## Analysis note (`a/YYYY-MM-DD.md`)

This file is the **reasoner output** the hub tab **Phân tích** renders. Vietnamese, diacritics on. 500–900 words. Not a bullet dump of the shard. Do not invent a close. Cite `sourceId` or outlet in prose.

**Required sections (use these headings):**

```markdown
# Nhật ký phiên YYYY-MM-DD — [một câu thesis]

**Cửa sổ:** EOD {eodDate} + overnight + pre-open {briefDate} (GMT+7).
**Thesis:** [1–2 sentences: what the tape is saying and what would invalidate it]

## Nhà đầu tư nắm gì
- [3–5 grab-able insights: bias for the session, sectors/tickers in play, risk that would change the plan]
- Mỗi ý: hành động hoặc quan sát được, không khẩu hiệu.

## Bức tranh phiên
Narrative 1 short paragraph: index, breadth, liquidity vs 20-session feel, who supplied/demanded.

## Dòng tiền
Foreign / proprietary / retail if known. Name the 3–5 tickers that explain the print. Say what is *not* known.

## Thế giới chồng lên VN
What overnight US/Asia/FX/rates/oil actually transmits to VN today. Skip decoration quotes.

## Sự kiện & cổ phiếu
Rights, floors, weight names, sector tapes that can gap the index.

## Sentiment (không phải print)
FireAnt / F247 / newF319 tone vs the tape. One sentence on agreement or disagreement.

## Kế hoạch phiên
- Kịch bản cơ sở / nghiêng / rủi ro
- Mốc: hỗ trợ — kháng cự (from raw/outlook, labeled)
- Ấn số còn lại (today’s official close if pre-open, scheduled data)
```

**Quality bar**

- Lead with a thesis an investor can use before the open or into the session.
- Cover: tape, liquidity, three investor groups when data exists, overnight transmission, 2–4 names, community only as color.
- Insights must be falsifiable (“mất 1.760 thì bias đổi”, not “thị trường sẽ tăng”).
- No buy/sell order. No invented prints. Community ≠ foreign flow.

Hub: `report-app.js` loads `analysisPath` or `YYYY-MM/a/YYYY-MM-DD.md` into the right-pane tab **Phân tích**. Companies + compact outlook stay on tab **Doanh nghiệp**.

## Publish (every run)

1. Compute ISO week (Monday start) and today’s date in `Asia/Ho_Chi_Minh`.
2. Collect data (sources-first, Phase 1 collector above). Validate `d/` with `schema-validate.js` `validateDayFile`.
3. Write `raw/`, `n/`, `d/`, and `a/` for today.
4. Fetch existing thin `docs/sites/data/YYYY-MM/week-WW.json`. If it is still an embedded v2.0 blob, convert to `schemaVersion: "2.1.0"` / `storage: "day-shards"` **without deleting sibling dates**. Upsert today’s `{date, dayPath, newsPath, status}` pointer. Never put `report` back into the week file. Never replace `days` with `[todayOnly]`.
5. Upsert `docs/sites/data/index.json` newest-first with `weekPath` + `dayPath` + `newsPath` + `analysisPath`.
6. Publish on `project-website-pages` with **`gh` / git** (required for `raw/`, `n/`, `d/`, `a/`):
   1. Assemble files on disk.
   2. Prefer `git add && git commit && git push origin project-website-pages`.
   3. Or `gh api --method PUT repos/.../contents/... --input` from a local payload file.
   4. MCP `create_or_update_file` is allowed **only** for thin week + catalog (a few KB). Never paste `n/` or `raw/` into an MCP `content` field.
7. Spot-check UTF-8 (`ệ` / `ư` / `ả`) in the remote JSON. Confirm commit SHA is on `project-website-pages`.
8. Do not create a new dashboard HTML.

### Day-file transport (`gh api` — required)

GitHub Contents API accepts ~1 MB. Connected MCP tools wrap `content` in a JSON tool call; that envelope failed on 2026-09-30 (local 23347 B valid file became remote 9 B then 1045 B stubs). Official MCP server does not cap file size; the Grok tool-argument packer does.

Required pattern (sandbox `gh` + `GH_TOKEN`):

```bash
REPO=d-dragon/dp-stock-investment-assistant
PATH_IN_REPO=docs/sites/data/YYYY-MM/d/YYYY-MM-DD.json
LOCAL_FILE=/path/to/YYYY-MM-DD.json
SHA=$(gh api "repos/${REPO}/contents/${PATH_IN_REPO}?ref=project-website-pages" --jq .sha || true)
python3 -c 'import base64,json,pathlib,sys; raw=pathlib.Path(sys.argv[1]).read_bytes(); body={"message":sys.argv[2],"content":base64.b64encode(raw).decode(),"branch":"project-website-pages"};
print("local",len(raw)); pathlib.Path("/tmp/put-day.json").write_text(json.dumps(body),encoding="utf-8")' "$LOCAL_FILE" "Publish daily market brief YYYY-MM-DD (dashboard v2.5 day-shard)"
# add sha into /tmp/put-day.json when updating an existing file
gh api --method PUT "repos/${REPO}/contents/${PATH_IN_REPO}" --input /tmp/put-day.json
```

Reject the commit unless returned `content.size` equals local byte length and `snapshot.quotes` length is at least 10.

`week-38.json` stays embedded (legacy). New weeks use day shards.

---

## Data sources (sources-first)

Load `docs/sites/data/sources.json` as the canonical registry (`src-*` ids, URLs, categories, reliability).

Priority:

1. **Direct fetch** of registered URLs (`reliability: "primary"` first).
2. **Domain-constrained search** on registered domains (`site:cafef.vn`, `site:vietstock.vn`, `site:finance.vietstock.vn`, `site:sbv.gov.vn`, `site:gso.gov.vn` / `site:nso.gov.vn`, `site:vneconomy.vn`, `site:barrons.com`, `site:bloomberg.com`, `site:fireant.vn`, `site:newf319.com`).
3. **Unconstrained search** only if a registered source is unreachable or lacks a breaking item. Attribute every item to a real source in `sources.sources[]` with today’s `accessedAt`.

Categories in `sources.json`:

- Vietnam market / indices: CafeF, Vietstock, StockBiz, 24hMoney, Yahoo VN.
- Vietnam macro / policy: SBV/NHNN, NSO/GSO, VnEconomy, VietnamBiz.
- Global / commodities / crypto: Barron’s, Bloomberg Asia, Yahoo BTC.
- Community sentiment (not prints): FireAnt, F247, **newF319** (`https://newf319.com/`).

Do not invent official HOSE prints. Every quote, news item, company item, and macro metric must have a valid `sourceId` mirrored in `sources.sources[]`. Community items use `src-fireant` / `src-f247` / `src-newf319` and `kind: "community"`.

---

## Automation prompt (keep in sync)

The Grok automation named **Market daily brief** must contain only this text (plus the schedule). All operating rules live above.

```text
Load and follow docs/sites/DAILY_MARKET_BRIEF_TASK_INSTRUCTION.md
from repo d-dragon/dp-stock-investment-assistant
branch project-website-pages (ref refs/heads/project-website-pages).

That file is the only spec. Do not invent a parallel workflow from chat history
or from a previous automation prompt.

Then run today's daily market brief for Asia/Ho_Chi_Minh exactly as the file
instructs (Phase 1 collector, ranked n/ feed, day-shard, analysis md,
thin week pointer, catalog upsert, sources-first, gh/git publish,
schema + UTF-8 checks). Report the project-website-pages commit SHA or the blocker.
```

