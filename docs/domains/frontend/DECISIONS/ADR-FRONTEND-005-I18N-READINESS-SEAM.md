# ADR-Frontend-005: Reserve an i18n and Locale Seam Now; Adopt Translation Later

## Document Control

| Field | Value |
|-------|-------|
| **ADR ID** | ADR-Frontend-005 |
| **Domain** | Frontend |
| **Standards Stance** | Practice-Based ADR discipline |
| **Status** | Accepted |
| **Date** | 2026-11-10 |
| **Last Updated** | 2026-12-15 |
| **Decision Owners** | Engineering · Architecture · Frontend maintainers |

## Context

DP Stock AI is Vietnam-first. The Product Owner decided on 2026-11-10 that translation (Vietnamese and English) is **future work**, but the architecture must make it cheap to adopt. Retrofitting text keys and number formats after many feature modules exist is expensive. Vietnamese market display also needs consistent VND, price, percent and lot formatting and the `Asia/Ho_Chi_Minh` time zone. Exchange sessions and price bands (for example HOSE ±7%, HNX ±10%, UPCoM ±15%) change over time ([FPTS on HOSE](https://www.fpts.com.vn/customer-service/securities-trading/stock-trading-guide/trading-regulations/hose-trading-regulations/), [HSC on HNX](https://www.hsc.com.vn/en/12-hnx-trading-regulations)).

## Decision

- From M-000, every user-facing string goes through **one message layer** (`t()` keys), even with one language shipped.
- Every number, price, percent, currency and date goes through **one locale-format helper**, with locale and time zone as settings. Numbers use the custom board formatters in [TECHNICAL_DESIGN.md](../TECHNICAL_DESIGN.md) §8.3. Dates use the browser `Intl` APIs. The helper is not an `Intl` wrapper for prices (Product Owner, 2026-11-17).
- Exchange sessions, price bands and reference/ceiling/floor prices come from the Backend as data, never hard-coded in the Frontend.
- Layouts tolerate longer strings; fonts cover Vietnamese diacritics (design rules in DESIGN_LOCK / `DESIGN_SYSTEM.md`).
- **Launch UI language: chrome in English by default, data and information in Vietnamese**, with `Asia/Ho_Chi_Minh`. Chrome (buttons, tabs, zone titles, tooltips, placeholders, control status text, time-range pills) uses an English launch catalogue, and the chart labels "Today" and "Candle HH:mm" (Product Owner, 2026-12-15). Data and information (market data and labels, insight and evidence content, AI answers) stay Vietnamese. Short fixed tags are chrome and English: provenance tags such as "AI" and "Verified", and sample-data tags such as "Sample" (Product Owner, 2026-12-15, DWF-038), and the Vietnamese catalogue remains the source for data strings. Locale `vi-VN` for numbers and dates is unchanged. This amends the 2026-11-13 rule "Launch language is Vietnamese (`vi-VN`) … the source message catalogue is Vietnamese" (Product Owner direction 2026-12-14; amendment approved by the Product Owner 2026-12-15, DWF-029).
- **Prices use the Vietnamese price-board style:** thousands of VND, always two decimals, dot decimal (for example `25.30` for 25,300 ₫). Volume is a whole number and never goes through the price formatter. **The dot is only ever a decimal mark and the comma only ever groups thousands**: percent change is `+6.98%`, volume is `1,234,500`, and other whole numbers and ₫ totals group the same way; dates use `vi-VN`. One formatter owns these rules (Product Owner decisions 2026-11-13).
- **More languages are Future:** further languages (for example a Vietnamese chrome catalogue or an English data catalogue) and the library choice (react-i18next or FormatJS) are decided when translation is scheduled, by amending this ADR.

## Considered Options

| Option | Outcome |
|--------|---------|
| Seam now, adoption later (chosen) | Low cost now, no retrofit |
| Full i18n now | Rejected: cost before need |
| Nothing now | Rejected: costly retrofit across every module |

## Consequences

- Positive: translation drops in without touching feature code.
- Negative: small discipline cost; a lint check for raw strings belongs in TECHNICAL_DESIGN.

## Requirement Alignment

| Requirement | Relevance |
|-------------|-----------|
| **SNR-7** Usability, Accessibility, and Responsive Behavior | Consistent, locale-correct presentation |
| **SNR-6** Maintainability and Testability | Avoids cross-module retrofit |

## Related Documents

- [Frontend Domain Architecture](../ARCHITECTURE.md) §4.3, §7.1

## References

- [MDN — Intl](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl)
- [FPTS — HOSE trading regulations](https://www.fpts.com.vn/customer-service/securities-trading/stock-trading-guide/trading-regulations/hose-trading-regulations/)
- [HSC — HNX trading regulations](https://www.hsc.com.vn/en/12-hnx-trading-regulations)

## Revision History

| Version | Date | Author | Change Summary |
|---------|------|--------|----------------|
| 0.1 | 2026-11-10 | Software Architect Assistant | Proposed; horizon M-000 to M-009 agreed with the Product Owner |
| 0.2 | 2026-11-13 | Software Architect Assistant | Accepted by the Product Owner; launch UI `vi-VN` with a Vietnamese source catalogue; board-style price format |
| 0.3 | 2026-11-13 | Software Architect Assistant | Same-day correction before first commit: board style applies to prices only; volume is a grouped whole number |
| 0.4 | 2026-11-13 | Software Architect Assistant | Product Owner chose the dot decimal for every number, including percent change (`+6.98%`) |
| 0.5 | 2026-11-13 | Software Architect Assistant | Product Owner chose comma grouping for thousands (`1,234,500`), so the dot only ever marks a decimal |
| 0.6 | 2026-11-18 | Software Engineer | The format helper is custom board formatters for numbers and `Intl` for dates. Realization is TECHNICAL_DESIGN §8.3 |
| 0.7 | 2026-12-15 | UX Designer role | Amended by the Product Owner (2026-12-15): UI chrome English by default, data and information Vietnamese (Product Owner direction 2026-12-14); vi-VN number and date formats unchanged (DWF-029) |
| 0.8 | 2026-12-15 | UX Designer role | Refined by the Product Owner (2026-12-15): short provenance tags ("AI", "Verified") and sample-data tags ("Sample") are English chrome; other data stays Vietnamese (DWF-038) |
| 0.9 | 2026-12-15 | UX Designer role | Refined by the Product Owner (2026-12-15 13:57): the chart labels "Today" and "Candle HH:mm" are English chrome (DWF-038) |
