# Zeheng Wu — Constellation

React + TypeScript + Vite portfolio with five public map entries: DesignRepair, Goal Mode, Little Orbits, Movie2Song and the collage-only Design into Motion. Stable URLs are independent of display numbering; the old project-03 URL remains unpublished.

## Local development

On desktop, Contact and Resume are below the home biography. On mobile they are in About, opened from the compact sticky name bar. Home settings are icon-only motion and theme buttons with keyboard/hover tooltips; all five project headers reuse the same theme control. `ThemeProvider` owns one state across route changes, system-preference updates and browser storage events.

The toolbar theme switch follows the operating-system color scheme on first visit, then saves an explicit choice in `atlas-theme`. An early head script applies it before CSS paints. `src/theme-palette.css` holds the shared light/dark role palettes; `src/theme.css` handles vector artwork and chart markers. Photos, collages and the isolated Little Orbits product screen retain their own colors. Motion is a separate setting. Single-column project prose spans the shared body container; genuine side-by-side demos, diagrams and code keep their own layouts.

Node.js 22.12+ and npm are required. Run `npm.cmd install`, `npm.cmd run dev`, and open the URL Vite prints. `npm.cmd run build` checks TypeScript and builds `dist/`.

## Editable data

- `src/projects.ts`: five entries, slugs, descriptions, illustration alternatives, coordinates and fixed tape patterns. Movie2Song keeps Project 04's slug and placement, with a miniature isometric screening stage (one screen, two vinyl records), date `2026` and type `AI / Retrieval`. Unspecified dates/types display `—`. Each route is `/projects/project-01` through `/projects/project-05`.
- `src/personal.ts`: supplied biography, contact addresses and resume data. Email, GitHub, LinkedIn and the meeting link are configured; Resume is a Google Drive file preview configured by a single file ID; its text and PDF are not copied into this repository. No fake links are displayed.
- `src/profile.ts`: actual portrait URL `/images/30ecc5b4-c0f5-459b-9c6b-fb82025fbf26.png`. The configured file is currently absent. No portrait request or placeholder is rendered unless a real supported image exists in public/images.

The four write-ups retain previous/next navigation. Design into Motion has only its supplied title, subtitle, drawing, collage and source note; it is outside the write-up loop.

## Mobile navigation and current releases

The home page opens on the map. Map and List share `projectSlots`; About, project previews and Contents use native dialogs with keyboard close and browser-back handling. `atlas-mobile-state` in session storage keeps the view, zoom and selection for return navigation. The original desktop map and rail remain. Contents is part of the sticky project header and expands as an overlay, with its labels read from actual headings and offsets measured from the header.

There is no Service Worker. Known project URLs are generated as directory-index pages by `scripts/prepare-pages.mjs`. Deployments build `dist` from `main` through the existing GitHub Pages workflow.

## DesignRepair

The current page reads `public/designrepair/designrepair-study.json`: 119 scored frozen cases, with 35 passes for the original NF4, 87 for Direct and 99 for Feedback-mixed. The figures are saved outputs, not inference performed in the browser. Three paired comparisons, the training conditions, limitations and reproducibility links use the same frozen data. `study-report.html` is the supplied full report. The confirmed source commit is `15e379c5991a0ad8793a4e5619a2dbfe560706fe` in `woaiwuzehe/designrepair`.

The earlier BF16 and smoke results remain in Development history, separate from the frozen test. `designrepair-final.json` and its final-cases assets are preserved, alongside the current study-cases assets. The production build checks row agreement between snapshots and checks every referenced image before deployment.

## Movie2Song preview

Open `/projects/project-04`: **Two songs. One scene.** The homepage window keeps the screening-stage icon and now uses that same sentence. Two visible scene buttons switch Turning Down the Role / Back on Set. Both scenes use the same two songs and one randomized A/B order. `Movie2SongAnswers.ts` stores independent drafts and completed answers by scene and song ID, under session key `movie2song-two-scenes-v2`. Returning to a scene restores its answers. Each scene reveals only after its two questions; the cross-scene Story/Feeling table appears only after both scenes are complete. There are no model calls, telemetry or answer submissions.

`public/movie2song/movie2song-preview.json` is a byte-for-byte import of `E:\book-2-song\artifacts\portfolio-live\movie2song-preview.json` (schema 2). Current comparisons are four saved **real LLM judgments**, not an offline baseline: `gpt-4.1-mini-2025-04-14`, completed November 12, 2026 Pacific time. Both scenes choose As It Was for Story and 帰ろう for Feeling. Complete reasons, response IDs and written inputs remain in Run details; the model did not hear audio.

`research-results.json` adds identity-free human counts, within-scene paired combinations and post-collection exploratory agreement. Five participants contributed 20 slots: 19 song choices and one explicit unable-to-judge response, not a blank. Dots show human votes, separate magenta diamonds show model choices, and SVG lines show actual anonymous within-scene changes. Equally fitting, unable and unfilled are separate states. Counts are keyed by song ID independently of shuffled visitor A/B order. Each scene unlocks after its two answers; Skip to results unlocks charts without inventing responses. Formal 16-question pilot results remain pending in a collapsed section. See [data provenance and exact update commands](public/movie2song/README.md).

Both development and production use the supplied restaurant and corridor PNGs mapped in `scene-media.json`, despite their misleading filenames. No hand-drawn SVG is used as a scene image or fallback. The restaurant is already one frame. The corridor's exact scene identity and frame usage status remain recorded as unverified in **Scene credits**; changing the production image does not imply verification or CC0 status. The previous build-time PNG removal plugin has been removed.

The imported pair fixes **Listen ↗** to Fujii Kaze's official Kaerou video (`youtube:goU1Ei8I8uk`) and Harry Styles' official As It Was video (`youtube:H5v3kku4y6Q`), as specified and verified by the source repository. Existing album-cover thumbnails are retained separately from the recording links; their original Apple cover-source credits remain in Run details. A missing Listen URL never falls back to a different recording. Missing/failed covers use a black-and-white record. `curated-example.json` is a legacy schema-1 asset, not the current source of pair identity.

The source now has **16 locked formal pairs**, 8 scenes and 8 songs; independent human labels are still pending. Its protocol requires at least two annotators and complete unanimous judgments, with opposite preferences for eligibility. The curated visitor example is excluded. The page shows **Evaluation in progress**, with 16 locked items and no computed hit rate. The old 64-row description labels and nDCG@5 are supplementary. Screenshots are `artifacts/movie2song-results-desktop.png` / `movie2song-results-mobile.png`, with `*-initial.png` showing the unanswered state. Production checks complete both scenes on desktop/mobile and verify delayed cross-scene comparison.

Refresh with `npm.cmd run preview:movie2song -- E:\book-2-song artifacts/portfolio-live`. The importer reads the saved source export, validates hashes and generates an anonymous research aggregate using the source mapping/usability rules. It does not run a model. Raw spreadsheets and normalized answers are excluded from production. The legacy reconstruction command must not replace the current export.

`src/movie2song-config.ts` holds the preview URL and optional public `fullDemoUrl`. The demo link is hidden while the URL is empty; provide the deployed Movie2Song URL to enable it. Contact/resume settings are separate and unchanged.

Focused checks: `npx.cmd playwright test tests/movie2song.spec.ts tests/navigation.spec.ts tests/map-layout.spec.ts --workers=4`. The full suite also checks the real portrait: its configured PNG is currently missing from `public/images/`, so the two portrait tests fail until the original file is restored. No replacement image has been fabricated.

## Presentation and behavior

`src/palette.css` uses pure white `#FFFFFF` for both columns, the toolbar and the map. Grid colors are `#ECECE8` every 24px and `#DDDDD6` every 120px. Opaque building faces, gray archive windows, the original red/blue portrait and magenta accents are unchanged.

`src/home-alignment.css` defines shared desktop toolbar/body/footer rows. The map uses CSS subgrid so its frame and the name/portrait header start on the same row. The header places a single-line 42px name at left and the portrait at right, vertically centered with at least 24px separation. The portrait prefers 150px and can shrink to 120px. Its right edge matches the index edge (both capped at 400px). The biography starts 24px below the entire header. A container query stacks the header only when the available column cannot fit both items; mobile retains natural document flow. Archive windows show only a file icon and project title; unspecified window types are omitted.

`src/sidebar-type.css` scopes the left-column typography: a regular 42px sans-serif name; 16px/24px normal-width system monospace notes; regular 15px monospace project links; 12–13px headers and metadata. Biography line breaks and the 16px paragraph gap are preserved, with 28px before the index. The right map styling and shared footer tracks are unchanged.

`src/five-projects.css` defines the five-unit desktop constellation and natural mobile flow. Each grid area reserves space for the illustration and its permanent archive window. Small viewports may scroll rather than shrink text. The footer cells share a parent grid row.

`src/Device.tsx` selects the project SVG devices. `src/HalftoneTerrain.tsx` draws static monochrome density patches at the upper-right and lower-left edges, plus a small, much lighter horizontal patch near the bottom between Projects 04 and 05, biased toward 05. It uses crisp `#252525` squares and fixed ordered thresholds. The central map remains clear. Drawing and text zones are protected, with backing-store resolution capped at two million pixels/DPR 2. There are no colored fields, background drift, rendering timers or random noise; redraws happen only on layout changes. `src/MapFeedback.tsx` preserves all five index-slot selection mappings and the existing magenta conceptual feedback loop, controlled by Motion as before.

Retro controls use locally loaded VT323 with its OFL license under `public/fonts/`. Pointer cursors are local SVGs under `public/cursors/`; touch and text use native cursors. `src/PersonalDialogs.tsx` implements Contact me and Resume with focus trapping, Escape/close/backdrop dismissal and focus restoration. Real configured links/clipboard/PDF actions are tested with isolated fixtures; sample test data is never shipped in the profile.

The inline `in orbit` button is a user-triggered easter egg. `src/Satellite.tsx` creates one 24px pixel satellite with a 44px target, derives a collision-safe route from the existing orbit waypoints, and completes a lap in 28 seconds. The shared dashed route adapts only after launch to keep the whole target clear of links/windows/title. Hover, focus, dialogs and hidden pages pause flight; Motion Off, reduced-motion and touch layouts park it safely at the upper right. Re-launch highlights the same satellite. Its transmission uses the shared accessible dialog and contains only the supplied sentence. The entry's pixel star is shown only on hover/focus; there is no automatic launch, audio or persistent toolbar hint.

## Verification and hosting

With Vite serving port 5173, run `npx.cmd playwright test --workers=4`. Tests use the local Chrome executable configured in `playwright.config.ts`; change it for another machine. Screenshots are written under ignored `test-results/`.

Vite supports direct route access and refresh. The production build provides static directory-index entry files for every known project and a friendly `404.html` for unknown URLs; GitHub Pages requires no SPA rewrite.

For GitHub Pages, `npm.cmd run build` now generates a real directory-index entry for each of the five project routes, so Pages does not need a rewrite. The deployment prefix is configured by `PAGES_BASE_PATH` and automatically discovered in `.github/workflows/pages.yml`. Run `npm.cmd run test:pages` to verify the built site on strict static hosting, including a repository subpath. See [deployment setup and verification](DEPLOYMENT.md). The final public URL and branch must come from the actual target GitHub repository, which was not present in this checkout's original Git metadata.
# Goal Mode / Project 02

The public source is https://github.com/woaiwuzehe/goal-mode. The page separates
historical model failure, deterministic acceptance tests and manual repair.
It fetches only static public artifacts, never a local workspace or model API.

To refresh evidence, run the source repository's offline exporter into a **new**
directory, commit and push its safe artifacts, then sync the committed version:

```powershell
# In the Goal Mode repository (no model request):
python -B examples/offline_demo.py --output .goal-agent/new-evidence
# In this website repository; --evidence is relative to the source repository:
python scripts/sync-goal-mode.py --source "E:\coding agent" --evidence .goal-agent/new-evidence
npm.cmd run build
npm.cmd run test:pages
```

For the checked-in release use `--evidence evidence/published-2026-11-30`.
The complete usage example is a scripted, actually executed temporary-workspace
run in `examples/walkthrough.py`, not an autonomous model success. Reproduce it with
`python -B examples/walkthrough.py --output .goal-agent/walkthrough.json` and pass
`--walkthrough .goal-agent/walkthrough.json` to the sync command for a new export.
The default uses `evidence/walkthrough-2026-11-30/walkthrough.json`.
Only the public evidence JSON, walkthrough JSON, committed-code excerpts and two reviewed diffs are copied. Validation occurs before
replacement; a copy failure restores the earlier files. The snapshot records the
source commit and pinned implementation URL. `export-goal-mode.py` remains a
compatibility entry point for the same schema-2 sync, without the old `--fake` option.
Raw logs, conversations, environment files and ZIP archives stay local.


Readable project order is DesignRepair, Goal Mode, Little Orbits, Movie2Song. The index has five slots: Design into Motion has a collage-only page at `/projects/future-project-05` and is excluded from the four-write-up navigation loop. Stable slugs and `mapSlot` are independent of display numbering. The unpublished Project 03 record is retained outside the public list; its legacy URL shows an unpublished message. Contact addresses and the external Google meeting link are configured in `src/personal.ts`; no meeting backend or embedded calendar is used.

The five concept collages use the final JPEGs unchanged under `public/images/projects/`. Their actual sizes are 2400 × 1051, except Little Orbits at 2400 × 951. `src/projects.ts` stores caption text and source links as structured data for the shared `ProjectConceptImage` component. Earlier image bytes are retained under `public/images/projects/archive/`. Captions describe visual references; they are not complete attribution for every collage element.

## Goal walkthrough and resume

Goal Mode's interactive steps read saved results from `public/goal-mode/walkthrough.json`. `walkthrough-code.json` contains excerpts and diffs extracted from the matching committed `examples/walkthrough.py`, not invented model output. Regenerate it with `python scripts/goal_walkthrough.py --source "E:\coding agent"`; the existing sync command also exports it. The UI only browses static data.

`src/personal.ts` stores one `resume.driveFileId` and derives the Drive view and preview URLs. The Resume window always provides a direct Open resume link, independent of the embedded viewer. There is no automatic cross-origin load-success detection, copied CV text or local PDF. Sharing permissions are managed by the file owner in Drive.
