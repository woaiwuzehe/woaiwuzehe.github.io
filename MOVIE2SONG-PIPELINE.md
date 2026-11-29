# Movie2Song: traceable recommendation pipeline

## Scope and audit

Neither repository contained an applicable root AGENTS.md. Existing ML changes were inspected; its pre-existing untracked `.vscode/` was preserved. The homepage directory currently has no Git metadata, so no Git history reset/commit was attempted there. No commit, push or deployment was made.

The actual existing `Rewrite+Rerank` branch in `movie2song/core.py` is query rewrite → query embedding/cosine candidate retrieval → rerank. Corpus vectors may be prepared earlier or reused. The fixed-pool supplementary rankings use a different control flow and were not presented as this pipeline. The original multi-method experiment would run extra cases and fixed-pool controls; the new runner deliberately avoids that expansion.

| Capability before this task | Verified state | Reuse / addition |
| --- | --- | --- |
| Scene/song loading and IDs | Implemented, modern corpus has 8 scenes / 8 songs | Existing `load_data`, filter exactly two Sentimental Value scenes |
| Theme/mood descriptions | Existing user-supplied editorial text, verbatim | Story uses theme_description; Feeling uses mood_description; no lyrics/audio inference |
| LLM query rewrite | Implemented; previous full-ranking artifacts were offline identity rewrites | Existing `Engine.rewrite`, now four saved live rewrites |
| Embedding retrieval | Implemented; prior catalog cache had 16 offline vectors and no matching live corpus vectors | Existing `Engine.embed` and `cosine_order`; trace additionally records original cosine values |
| LLM rerank | Implemented; prior full catalog outputs were lexical offline | Existing `Engine.rerank` / `Ranking.check`, now four real eight-song permutations |
| Request cache / audit | Embedding cache and separate curated request checkpoints existed | Reuse `checkpoint_call`; new bounded pipeline run identity, phase states and request files |
| Static export | Existing preview focused on a fixed two-song A/B case | Separate pipeline JSON; the A/B snapshot and human aggregate remain unchanged |

The source description provenance is `data/modern/songs_manifest.json`: **User-supplied editorial descriptions, verbatim**. These are not lyric quotations or measured acoustic features. There are no extra externally verified description-source URLs to invent. Existing cover/media manifests remain responsible for their own credits.

## Completed real run

- Source run: `E:\book-2-song\artifacts\pipeline\live-v2\run.json`.
- Run ID: `live-4c246c4ef25b1ecb`.
- UTC interval: `2026-11-13T04:40:48.553678+00:00` → `2026-11-13T04:41:22.004862+00:00`.
- Both scenes × Story Themes / Song Mood: **4/4 successful**.
- Rewrite: live, actual returned `gpt-4.1-mini-2025-04-14`.
- Retrieval: live embeddings requested with `text-embedding-3-small`; cosine similarity. The existing Engine retains this request model identifier and vector cache, not embedding response IDs. Twenty uncached embedding inputs were recorded (16 mode-specific corpus descriptions + 4 queries).
- Rerank: live, actual returned `gpt-4.1-mini-2025-04-14`. Four eight-song reranks, Top 3 returned to the portfolio. No numeric LLM rerank score was returned: JSON scores are null, never confidence percentages.
- Eight saved successful LLM request checkpoints (4 rewrites + 4 reranks), 6,666 returned total tokens. Automatic SDK retries were disabled. Re-running the same successful command was verified to return the saved run without new requests.
- Historical `artifacts/pipeline/live/` records a local missing-checkpoint-directory error **before any API dispatch**. It is preserved, not reused or represented as successful; the corrected run is `live-v2`.

Input hashes, source dataset hashes, queries, full retrieval/rerank IDs, scores, reasons, phase model names, response IDs and timestamps are retained. `Engine.rerank` sees only the selected dimension's song text for the candidates. Human annotations and fixed-pair answers never enter these requests.

## Published snapshot and synchronization

- ML export: `E:\book-2-song\artifacts\portfolio-pipeline\movie2song-pipeline.json`.
- Frontend: `D:\personal-website\public\movie2song\movie2song-pipeline.json` (byte-identical copy).
- SHA-256: `9dba7a5a208d02a81abc4a26444c07f86145489d2db860b3799ff58057acbd4f`.
- Four case input hashes and the catalog version are in the JSON. The catalog contains all eight IDs, not just the fixed pair.

```powershell
# ML repository: matching completed run is reused, no additional API request.
Set-Location E:\book-2-song
.\.venv\Scripts\python -B -X utf8 -m movie2song.cli pipeline --live --movie-id sentimental-value-2025 --retrieve-k 8 --final-k 3 --out artifacts/pipeline/live-v2
.\.venv\Scripts\python -B -X utf8 -m movie2song.cli export-pipeline --run artifacts/pipeline/live-v2/run.json --out artifacts/portfolio-pipeline --public-resources D:\personal-website\public\movie2song

# Homepage: exports, validates and atomically replaces only its public pipeline JSON.
Set-Location D:\personal-website
npm.cmd run sync:movie2song:pipeline -- --source E:\book-2-song --run artifacts/pipeline/live-v2/run.json
npm.cmd run build
```

The public_resources block records the existing eight cover paths and two scene paths, their available credits/source URLs and verification/usage status. These are companion files already in the homepage; no extra image or unverified replacement was introduced.

The sync command supports `--source`, `--run`, `--export-dir` and an optional destination. `MOVIE2SONG_REPO` / `MOVIE2SONG_PYTHON` may configure local paths. `--from-export` imports an already-exported file. Invalid/incomplete exports leave the previous frontend snapshot intact. Only movie2song-pipeline.json is copied. Windows uses native atomic replacement if rename-over-existing is unavailable; it does not change PowerShell execution policy.  environment files, caches, questionnaire files and request directories are not copied. Machine absolute paths, credentials and individual-answer identifiers are rejected before publication.

For explicit non-paid development, use `pipeline --offline --out artifacts/pipeline/offline`. Its rewrite is an identity preset, vectors are offline-hash-v1, reranking is lexical overlap, and phases are labeled offline. The published snapshot in this delivery is entirely live, not that alternative. Failed/uncertain requests are preserved and not silently retried. Input/config changes require a new output directory; do not rerun a changed paid experiment casually.

## Frontend behavior

The new module is after the shared scene comparison/project note and before collected human judgments. Scene and Story/Feeling controls operate only on the saved pipeline snapshot. Its Top 3 never replaces the fixed two-song A/B question.

Explore the process has four keyboard-operable steps and one shared pane. Query text is labeled as a retrieval query, not hidden reasoning. The retrieval table shows original cosine values and their definition. The rerank view connects song IDs across rank positions, highlights final Top 3 and exposes an equivalent table. Phone layouts show per-song retrieved/reranked/change fields instead of squeezed lines. Real ties are called out; tie-sensitive moves are not advertised as improvements. Missing independent reranks do not generate a diagram. Run provenance and all returned explanations remain expandable.

Recommendation results are unassessed by a separate human retrieval evaluation. No accuracy is claimed or borrowed from the five-person fixed-pair study. Portfolio visitors remain an experience, not formal blind annotators. The browser reads same-site static JSON; it never reads E: paths or invokes OpenAI.

## Changed files

ML source:

- `movie2song/pipeline.py`: bounded tracing runner, cache/checkpoint reuse, validation and export.
- `movie2song/pipeline_media.py`: validates existing portfolio cover/scene paths and attaches source/usage metadata; no new model run.
- `movie2song/cli.py`: pipeline / export-pipeline commands; explicit live/offline selection and K flags.
- `tests/test_pipeline.py`: offline trace, validation failures, request failure, bounded scope, fake-live success and reuse tests.
- `README.md`: appended pipeline/run/export instructions, keeping existing sections.
- Local artifacts: `artifacts/pipeline/live-v2/` and `artifacts/portfolio-pipeline/`; the earlier local failure is retained under `artifacts/pipeline/live/`.

Homepage:

- `src/Movie2SongPipeline.tsx`, `src/movie2song-pipeline-data.ts`, `src/movie2song-pipeline.css`.
- `src/Movie2SongResearch.tsx`: module placement; `src/movie2song-typography.css`: existing helper role applied to the new labels.
- `public/movie2song/movie2song-pipeline.json`.
- `scripts/sync-movie2song-pipeline.mjs`, `package.json`, and `scripts/prepare-pages.mjs` (declared media-file checks).
- `tests/movie2song-pipeline.spec.ts`, `tests/pages/pages.spec.ts`; existing cover-fallback assertion scoped to the original two-song row now that three additional cover thumbnails exist.

## Verification

ML: 15 tests passed (`test_pipeline.py` plus `test_modern.py`), using offline computations/fake clients. The actual four-case paid run above is separate from those tests. A successful run replay was checked for reuse. Public JSON was compared byte-for-byte with its ML export. A media validation test also checks that an unsafe relative asset path cannot replace a previous export.

Frontend checks cover all four traces, ID/rank/score binding, Top 3, step switching, line endpoints, mobile rank lists, offline/mixed/failed/not-run states, ties, missing snapshot, whitelist-only sync and last-good-snapshot preservation. Original A/B answer restoration and human totals remain covered by the existing suites. Builds audit secrets, private records and absolute local paths.

Screenshots: `artifacts/movie2song-pipeline-{desktop,mobile}-{default,ranks}.png`. Mobile uses the equivalent rank list by design. New ML code is local and unpushed; the GitHub source repository remains private. No deployment was performed.
