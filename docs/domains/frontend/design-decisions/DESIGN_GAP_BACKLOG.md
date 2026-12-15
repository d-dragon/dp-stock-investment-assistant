# Design gap backlog

Doc gaps found during UX-UI intake and review (DWF-028). One row per gap: id, gap, source docs, found in, handling (fix now / note / later), owner, status.

Created 2026-12-15 with the seed gaps from the workflow (§5, 5.3) and the gaps recorded in DDR-001 and DDR-002. Long-lived docs (DESIGN_LOCK, DESIGN_SYSTEM, IA map, tokens) are changed only at D9 after verification, or earlier with a plan approved by the Product Owner (DWF-036).

| ID | Gap | Source docs | Found in | Handling | Owner | Status |
|---|---|---|---|---|---|---|
| G-01 | `track.*` and `surface.z1–z4` tokens are undefined | DESIGN_SYSTEM | Pilot intake | later | UX Designer role | open |
| G-02 | No Market Watch / watchlist zone in the IA | IA map | Pilot intake | later | UX Designer role | open |
| G-03 | IA §2.2 "current stage marked" vs the pitch's empty Lifecycle frame; Option D marks the current step | IA map §2.2, §8; M-001 pitch S1-D1 | Pilot intake, DDR-001 | note; review at D9 | UX Designer role | open |
| G-04 | Language rule vs ADR-FRONTEND-005 | ADR-FRONTEND-005, DESIGN_LOCK §8, DESIGN_SYSTEM §9 | Pilot intake | fix now | UX Designer role | resolved 2026-12-15 (amendment, DWF-029; short tags refined by DWF-038) |
| G-05 | Z1 stage navigation and Decision gate dialogs in Option D vs "status cues, not clickable chips" and "must not look like a working gate" | IA map §2.2; M-001 pitch | Option D, Product Owner request 2026-12-15 | note; kept as requested exploration; real gate is M-006 | UX Designer role | recorded in DDR-001 |
| G-06 | No Trần/TC/Sàn lines on the chart vs DESIGN_LOCK §7 and S3-D1 | DESIGN_LOCK §7; M-001 pitch S3-D1 | Option D, Product Owner request 2026-12-15 | note; update at D9 | UX Designer role | recorded in DDR-002 |
| G-07 | Z1/Z4 show/hide controls on the zones vs DESIGN_LOCK §1.1 (Z4 toggle in Z2 utilities corner) | DESIGN_LOCK §1.1 | Option D | note; update at D9 if kept | UX Designer role | recorded in DDR-001 |
| G-08 | 768 px wide layout (Z1 rail, Z4 overlay drawer) missing in Option D | DESIGN_LOCK §1.1; S1-D1 | Review 2026-12-15 | later: promotion (D7), Product Owner 2026-12-15 | Coding Orchestrator role | open |
| G-09 | Zone states not shown in Option D | DESIGN_LOCK zone states; lab checklist | Review 2026-12-15 | later: promotion (D7), Product Owner 2026-12-15 | Coding Orchestrator role | open |
| G-10 | Ambient glow uses `state.*` and `market.*` colours for decoration; the flow-chart series now use neutral steps derived from surface colours | DESIGN_SYSTEM §2, §3 | Option D r5/r6 | later: review the glow at D7; a decorative token may be needed | UX Designer role | open (flow chart neutral since the final cleanup) |
| G-11 | Custom SVG icons instead of Lucide | DESIGN_SYSTEM §7 | Review 2026-12-15 | later: D7 | Coding Orchestrator role | open |
| G-12 | Be Vietnam Pro 500/600 missing | DWF-034 | Option D review | fix now | Coding Orchestrator role | resolved 2026-12-15: 500/600 latin and vietnamese added (Product Owner approved, 12:26) |
| G-13 | Cool accent is a design-lab custom property (`--accent-cool`), not a token; Bone accent default in tokens | DESIGN_SYSTEM tokens | Final Option D, Product Owner decision 2026-12-15 (12:24): Cool default, Bone reserved | later: promote at D9 | UX Designer role | open |
