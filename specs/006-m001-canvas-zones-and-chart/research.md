# Research: M-001 spec 1, S1 wave with S3 specified and blocked

## Decision: Dock the locked arrangement at 1440 px and above

- **Decision**: `WorkspaceShell` renders `DockedWorkbench` when `window.innerWidth >= 1440`. Below that, the B3 rail and drawer stay.
- **Rationale**: DDR-001 locks 1920×1080 and 1440×768. The 768 px wide layout is deferred to D7 (G-08). Replacing the rail now would drop the track icons the B3 width check still requires.
- **Alternatives considered**: Promote the whole design-lab studio, including insight cards and the inline SVG chart. Rejected for this wave. The lab SVG is not the chart engine, and S3 is blocked by SP-1.

## Decision: Stage mark is local, track stays on the URL

- **Decision**: Insights, Thesis, Decision, and Portfolio live in component state. Crossing tracks navigates with `routeForTrack`. Cancel leaves the stage unchanged. The store gains no Decision field.
- **Rationale**: ADR-FRONTEND-003 owns the track in the URL. ADR-SYS-002 forbids a working gate. S1-D5 allows only the stage mark and the track mark to change.
- **Alternatives considered**: Writing the stage into the workspace store. Rejected. That would look like a saved decision.

## Decision: English chrome in the launch catalogue

- **Decision**: Shell chrome values in `frontend/src/platform/i18n/messages/vi-VN.ts` are English. No `en*.ts` file is added. Chat and insight strings that the catalogue test locks stay as they are.
- **Rationale**: ADR-FRONTEND-005 as amended, and the existing test that forbids a second catalogue file.
- **Alternatives considered**: A parallel English map. The catalogue test rejects it.

## Decision: Chart frame without a library

- **Decision**: The insights stage shows a frame with the symbol, the Sample tag, and range pills. Pressing a pill changes `aria-pressed` only. No fetch and no `lightweight-charts` or `chart.js` import.
- **Rationale**: The locked frame has a dock. ADR-FRONTEND-004 and the pitch say the lab SVG is not the engine. S3 owns the series, and SP-1 blocks S3.
- **Alternatives considered**: Copying `DockChart.tsx` from the design lab. Rejected for this wave.

## Decision: Pane math copied from the locked source

- **Decision**: `layoutPanes` uses the DDR-001 bounds: Z1 200–360, Z4 320–560, Z3 at least 480, step 16, large step 64.
- **Rationale**: Those numbers are the decided values in DDR-001. The old percentage panels jumped by more than 40 px, which is why the keyboard check now expects a step above 8 px.
- **Alternatives considered**: Keep `react-resizable-panels` for the docked row. Rejected. It does not express the locked pixel bounds.

## Decision: Keep the current S1-D1 Storybook as the layout target

- **Decision**: Restore the tracked tree `frontend/design-lab/S1-D1/` (`OptionD.stories.tsx`, `shared.tsx`, and `optionD/`) from this branch. The deletion is uncommitted. The last commit that contains those files is `53420bd`. The live title stays `ZoneLayout/S1-D1`, with exports `Final1920`, `Final1440x768`, and `Final1920Bone`. Keep `frontend/design-lab/figma/**` and the Storybook glob `design-lab/**/*.stories.tsx`. Do not add a second story under `src`. Do not import the design lab from `src`. The lab SVG chart stays in the lab. `platform/chart` stays the product engine. Prove the catalogue with the filesystem test under `frontend/src/test/`: the story file exists, it carries that title and those exports, the lock record and the hi-fi spec exist, and no story under `src` is titled `ZoneLayout/S1-D1`. Update `frontend/design-lab/README.md` so the S1-D1 section presents that story as live. The workspace proof stays the existing 1920 px shell test: four zones, both tracks, and the dot-and-border mark. That is the arrangement the story shows. This correction does not rebuild the shell and does not undo the S3 chart.
- **Rationale**: The Product Owner correction of 2026-12-16 withdraws the archive reading of FR-013. Principle VIII says the decided Storybook story plus the DDR values bind the look when the Figma import is structural only (DWF-039). Pitch row S1-D2 names Final1920 and Final1440x768 as the review surface. TECHNICAL_DESIGN §3.1 keeps the design lab outside the module tree. §3.3 forbids `src` from importing the lab. `b5-story-bound.test.ts` still counts stories under `src` only. ADR-FRONTEND-008 keeps Storybook out of the production bundle. ADR-FRONTEND-004 keeps the lab SVG out of the chart engine. The lock captures under `docs/` stay unedited (FR-012).
- **Alternatives considered**: Leave the stories deleted and treat the workspace as the only target. Rejected. The corrected spec says removing the story fails User Story 6. Copy Option D into `src` as a new `ZoneLayout/S1-D1` story. Rejected. That adds a second story, presses the spec 005 bound, and imports the lab chart. Move the files under a design-lab folder whose name hides them. Rejected. The glob would still be the catalogue, and the spec asks for the current title. Replace `platform/chart` with `optionD/DockChart.tsx`. Rejected. Matching the story means the locked zone arrangement, not the lab drawing. Rewrite the studio by hand. Rejected. The tracked files are the current story.

## Decision: Constitution 2.8.0 and the 2026-12-16 clarification

- **Decision**: This plan records Principle VIII and the clarified pitch scope. Spec 006 covers every S1 and S3 row. The S3 chart tasks T015–T021 are already in the tree. The open correction is User Story 6: the live `ZoneLayout/S1-D1` story returns and stays the layout target. S2 stays in spec 2. The 768 px viewport named on S1-D1 and S3-D1 stays at D7. The product shell is the docked workspace in `src/app/layout`. No `src` story is titled `ZoneLayout/S1-D1`.
- **Rationale**: The 2026-12-16 clarify session closed the coverage gap (SC-008). Principle VIII says a DDR is not a requirement source, `rows:` is the gate field, `ddr:` is additive, and DESIGN_LOCK, DESIGN_SYSTEM, and `tokens/source` change at D9. The same day the Product Owner adopted DDR-002, so S3-D1 is acceptance in UX-8. The decided chart rules are: no band lines, no pinned tags, the English "Sample" tag, visual-only 1D–1Y pills, and a dock at 45% of the Z3 inner height, minimum 160 px, maximum 70%, until D9. The later Product Owner correction withdraws the archive. Restoring the story does not reopen those chart rules.
- **Alternatives considered**: Leave S3 out of the spec. Rejected. The clarification requires every S3 row to be named. Treat the archive tasks as still binding. Rejected. They contradict the corrected FR-013.

## Decision: DDR-002 closes UX-8

- **Decision**: Adopt the chart values in DDR-002 as S3-D1 acceptance. List `ddr: [DDR-001, DDR-002]`. Remove the UX-8 clarification marker. Keep S3-D2 and S3-D3 proposed until the SR-1.3.5 amendment is approved. The S3 tasks stay as already written. User Story 6 does not change them.
- **Rationale**: The Product Owner directed this resolve on 2026-12-16. SP-1's three conditions are met. The open work is the corrected story, not a second chart design.
- **Alternatives considered**: Leave the marker until a separate L2 loop writes new chart behaviour. Rejected. The recorded chart values are the decision.

## Unresolved

- The SR-1.3.5 amendment is still pending, so S3-D2 and S3-D3 stay proposed against that amended wording. DESIGN_LOCK still says a 55% dock and price lines until D9. T022–T025 restored `ZoneLayout/S1-D1`. The open work is T026–T029, the Final1920 insight studio in the workspace. The lock PNG stays human review.
