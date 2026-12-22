# Idea Intake: Vietnam-listed symbol directory and workspace attachment

- **Slug**: vietnam-symbol-list
- **Created**: 2026-12-21
- **Source**: Repository pitch `specs/pitches/M-002-A-vietnam-symbol-directory-and-attachment.md`
- **Type**: new-capability

## Idea (as captured)

> “Milestone M-002 starts with adding an unambiguous Vietnam-listed symbol to the active Insights workspace. Without deterministic symbol search, resolution, and attachment, neither user-submitted evidence nor admitted provider ingestion can bind data to a canonical instrument identity.”
>
> “A curated, repo-owned Vietnam-listed symbol directory (HOSE, HNX, and UPCOM) is loaded idempotently into the reference directory and exposed through read-only search (by ticker or company name) and exact canonical lookup endpoints. Only symbols present in this pre-defined directory resolve; unknown tickers return a deterministic not-found result.”
>
> “Opening `/sandbox` with no symbol attached replaces the temporary `/sandbox/VCB` redirect with the W2b Z3 empty-state symbol intake prompt while keeping Z2's compact symbol switcher available.”

Assessment context consulted:

- The repository [Spec Kit HOW-TO](../../../docs/spec-driven%20development%20(SDD)/spec-kit%20HOW-TO.md) describes assessment as optional discovery within Phase 0; `.specify/assessments/` artifacts do not replace the repository's governed feature artifacts.
- The upstream guide, [Idea Assessment Quickstart](https://github.github.com/spec-kit/guides/assessment.html) (host: `github.github.com`; URL Trust Policy: `confirmed-by-user`), describes a five-stage intake-to-decision flow and says assessment does not automatically start SDD. Excerpt: “Use this process to decide whether an idea deserves investment before committing to a solution.”

## Restated

The proposal is to let people identify Vietnam-listed instruments and attach a canonical symbol to the active Insights workspace. It covers symbol-directory lookup and the workspace states for no symbol, a resolved symbol, or an unresolved symbol.

## Origin & Context

- **Raised by**: Product Owner, Phan Duy (identified by the repository's project ownership guidance and the pitch).
- **Trigger**: The pitch identifies gaps in current symbol entry and resolution; [NEEDS CLARIFICATION: what specific event or user feedback prompted this pitch now].

## First-Glance Unknowns

- [NEEDS CLARIFICATION: Who are the primary users and what unmet need or frequency of use prompted the proposal?]
- [NEEDS CLARIFICATION: What source and maintenance process will keep the curated directory and listing statuses current?]
- [NEEDS CLARIFICATION: What measurable outcome would show that symbol intake solves the identified problem?]
