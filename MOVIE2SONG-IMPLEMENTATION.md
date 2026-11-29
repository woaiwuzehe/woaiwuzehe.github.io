# Movie2Song status and implementation provenance

## Current case versus earlier pilot

The active two-scene case has a verified anonymous research snapshot: 5 respondents, 20 response slots, 19 valid song choices and 1 unable-to-judge answer. Four saved live judgments exist for gpt-4.1-mini-2025-04-14. Completion labels are derived from those artifacts; missing human data or incomplete live results never inherit a completed status. These labels do not claim completed formal evaluation.

The earlier 16-pair pilot remains human-annotation incomplete under the closed **Earlier study design & supplementary data** section. The original 64-pair template, nDCG, manifest path/hash and strict protocol remain there. Current strict unanimity/opposite-preference eligibility is still 0/2 and its rate is not computable, not 0%. That limitation is under **Study details — current case** beside the exploratory agreement table.

## Verified remote source

- Repository: https://github.com/woaiwuzehe/movie2song
- HEAD/main, verified with git ls-remote and authenticated GitHub Contents API: `9c01f812c911044f3aa61a622627d5804ea2797f`.
- File: `movie2song/curated_evaluation.py`, remote Git blob `efa494b611f6c6714ae1d8cb69fd28ea1218463c`.
- `answer`, lines 41–47: fixed survey A/B → song IDs, equal and None normalization.
- `evaluate_case_study`, excerpt lines 99–101: human usability / vote collection. Function signature is retained in excerpt metadata.
- View implementation: https://github.com/woaiwuzehe/movie2song/blob/9c01f812c911044f3aa61a622627d5804ea2797f/movie2song/curated_evaluation.py#L41-L47

The repository is **private**. These are verified existing remote links, but an anonymous visitor cannot open them without access. No visibility change, commit or push was made. Tracked local ML code matches that remote commit; the pre-existing untracked .vscode directory was left alone.

## Important implementation distinction

That ML commit implements mapping, human usability, vote summaries and the original strict consensus metric. It does **not** implement the current exploratory per-person joint agreement. The latter is the existing homepage `scripts/export-movie2song-research.py`, lines 83–97, displayed as an exact 15-line excerpt. Its source/version and code SHA-256 are recorded in `public/movie2song/implementation.json`. No invented ML function or nonexistent remote link was used for it.

The homepage exporter keeps unable, blank, equal and listening states distinct, while the ML importer maps unable/blank to None. Joint agreement includes only participants with explicit song IDs on both dimensions, pairing within a scene. A model tie/absent prediction cannot match both songs; eligible human pairs stay in its denominator. The source evaluator rejects failed/incomplete saved live runs. Statistical definitions and research snapshots were not changed.

## Static excerpt update

The browser only fetches `public/movie2song/implementation.json`; it never reads the ML filesystem. Excerpts contain code and provenance only, no questionnaire records or credentials.

```powershell
# First verify the new remote commit and file through GitHub; do not guess a SHA.
& E:/book-2-song/.venv/Scripts/python.exe -B scripts/export-movie2song-code.py E:/book-2-song --verified-remote-commit 9c01f812c911044f3aa61a622627d5804ea2797f
& E:/book-2-song/.venv/Scripts/python.exe -B tests/test_movie2song_implementation.py E:/book-2-song
npx.cmd playwright test tests/movie2song-implementation.spec.ts tests/movie2song-results.spec.ts tests/movie2song.spec.ts --workers=4
npm.cmd run build
npm.cmd run test:pages
```

`--verified-remote-commit` records an external verification; the exporter itself makes no network request. Omitting it falls back to a repository-home link and marks the export unverified. If later changing repository visibility, update the privacy metadata after checking GitHub.

## Executed checks

- Five homepage Python checks: exact excerpt/source equality and hashes; song ID identity under reversed display order; distinct unable/blank/equal/listening states; per-person paired agreement versus a product of marginal rates; model tie/absent predictions and explicit-song denominators.
- Four ML tests: all three tests in `tests/test_curated_evaluation.py`, plus `tests/test_curated_live.py::test_failed_probe_stops_before_judgments_and_is_not_repeated`. They use temporary synthetic workbooks or a fake client. No model API calls.
- Browser checks cover conditional completion labels, preserved interactions, closed earlier pilot, pinned links, keyboard expansion, actual clipboard contents (Windows newline normalization), static excerpts and no page overflow at 1440/1024/390/375px. Published build audits exclude private worksheets, participant records, secrets and local absolute paths.

## Homepage file changes

The existing Under the hood disclosure now also contains a closed **Recommendation pipeline code** subsection. Its first excerpt is copied from the local `movie2song/pipeline.py` runner (actual rewrite → embedding retrieval → rerank order); its validation dependency is the original `Ranking.check` in `movie2song/core.py`. Exact ranges, code hashes and the real function signature are in `public/movie2song/implementation.json`. The local unpushed runner has no fabricated commit link: its repository link opens the repository homepage. The unchanged original Engine validation uses the previously verified pinned commit. The paired-agreement excerpt and mapping/validity dependencies are retained separately. No model request or ML-source modification is needed to refresh these static excerpts.

`src/Movie2Song.tsx`, `src/Movie2SongResearch.tsx`, `src/Movie2SongResults.tsx`; new `src/Movie2SongImplementation.tsx` and `src/movie2song-implementation.css`; new `scripts/export-movie2song-code.py` and `public/movie2song/implementation.json`; new `tests/test_movie2song_implementation.py` and `tests/movie2song-implementation.spec.ts`; existing browser tests updated to wait for loaded song entries before checking restoration. ML repository tracked files were not modified.

Screenshots are in `artifacts/movie2song-status-{desktop,mobile}-{default,results,code}.png`.
