# Movie2Song research preview

The browser reads static assets only. No API calls or visitor submissions occur. Visitor choices remain in sessionStorage keyed by scene and song ID. Completing either scene, or choosing Show results / Skip to results, unlocks the shared research area for both scenes. This reveal is remembered within the tab independently of scene answers. Skip to results creates no answers.

## Verified data and mapping

Snapshot: E:/book-2-song/artifacts/portfolio-live/movie2song-preview.json, imported byte-for-byte to public/movie2song/movie2song-preview.json.
Human source: artifacts/curated/evaluation/report.json and private normalized answers/import manifest in the source repository. scripts/export-movie2song-research.py validates hashes, source mapping, usability rules and reported counts, then publishes only anonymous totals and within-scene combinations as research-results.json.

Human fixed A = fujii-kaze-kaerou; B = harry-styles-as-it-was. Visitor A/B letters may reverse. Charts use song IDs and names, never letters.

Five participants, 20 slots, 19 explicit song answers. The remaining response is unable_to_judge, not unfilled or equally fitting.

| Scene | Story: 帰ろう / As It Was | Feeling: 帰ろう / As It Was | Both agree with model |
| --- | --- | --- | --- |
| Turning Down the Role | 2 / 2, plus 1 unable | 2 / 3 | 1 / 4 |
| Back on Set | 2 / 3 | 3 / 2 | 2 / 5 |

Joint agreement comes from actual paired records, using the source explicit-song/listening-usability rules. It is not the product of question fractions. This is post-collection exploratory agreement, not accuracy. The original unanimous/opposite-preference criterion has 0/2 eligible cases: not computable, not 0%. Formal 16 questions remain pending; 64-row labels and nDCG@5 are supplementary.

## Saved real model judgments

Model: gpt-4.1-mini-2025-04-14, November 12, 2026 Pacific / November 13 UTC.
Source: artifacts/curated/live-after-credit/ab_results.json.
Prediction SHA-256: 1500d99fdfec721995a05dd0c1ca969994436adb73e3a70f66abd731a8a7fe18.
Both scenes: Story = As It Was; Feeling = 帰ろう. Written inputs only; no audio input.

| Scene / dimension | Response ID |
| --- | --- |
| Turning Down / Story | resp_0b7bc6aec03d3d34006af673ef4f7487d18bb3a509b2d58b1a |
| Turning Down / Feeling | resp_06afd59319e9aead006af673f0b88887d1ae698365a2a01ab4 |
| Back on Set / Story | resp_08358f365be4372f006af673f230c487d1a38cea55dc0b5db1 |
| Back on Set / Feeling | resp_0d0969fcfcf6967c006af673f3ba2c87d183bfc241f8942601 |

Saved successful checkpoints were checked against snapshot IDs. Full inputs/reasons/IDs are in Run details. Offline rankings are supplemental, not the source of these four choices.

## Exact synchronization commands

After changing survey workbooks, run in the source repository. These commands use saved results, not new API calls:

```powershell
Set-Location E:\book-2-song
.\.venv\Scripts\python -X utf8 -m movie2song.cli curated-evaluate --labels D:\personal-website\public\movie2song\eval --results artifacts/curated/live-after-credit/ab_results.json --out artifacts/curated/evaluation
.\.venv\Scripts\python -X utf8 -m movie2song.cli export-preview --results artifacts/curated/live-after-credit/ab_results.json --case-study artifacts/curated/evaluation/report.json --out artifacts/portfolio-live
Set-Location D:\personal-website
npm.cmd run preview:movie2song -- E:\book-2-song artifacts/portfolio-live
npm.cmd run build
npx.cmd playwright test tests/movie2song-results.spec.ts tests/movie2song.spec.ts --workers=4
npm.cmd run test:pages
```

Change results paths consistently when selecting a later run. Import defaults to artifacts/portfolio-live, validates snapshot/report/prediction hashes and regenerates research-results.json. If private pairing records are absent, transitions/joint agreement stay pending; ambiguous coarse nonanswers stay unresolved.

For cross-session transfer copy movie2song-preview.json, research-results.json, scene-resources.json and images/ to D:/personal-website/public/movie2song/. Preserve supplied scene PNGs, scene-media.json, covers-manifest.json and covers/. Never transfer raw questionnaires or normalized participant rows to public output. Build pruning/auditing excludes private XLSX/CSV, diagnostics, environment files, identifiers and credential patterns.

## Materials and pending work

The supplied restaurant and corridor PNGs are selected through scene-media.json; archived hand-drawn SVGs are not production scene images. Corridor scene identity/publication permission remain unverified. Cover credits retain Apple sources. Listen links use Kaerou official video goU1Ei8I8uk and As It Was official video H5v3kku4y6Q. The human study used Harry Styles - Topic wa5gkHMqbls; same audio master has not been independently verified.

Five-person convenience sample, fixed survey order, partial language comprehension and differing human/model scene materials limit interpretation. Human Feeling uses recordings; model Feeling uses written descriptions. Formal independent annotations/results are still pending. Full-demo URL remains unset and its link hidden.

Screenshots: artifacts/movie2song-results-desktop.png and artifacts/movie2song-results-mobile.png.
Components: src/Movie2SongResults.tsx, src/movie2song-results.css, src/Movie2SongResearch.tsx.
Data adapter: src/movie2song-data.ts. Import: scripts/import-movie2song-preview.mjs and scripts/export-movie2song-research.py.
