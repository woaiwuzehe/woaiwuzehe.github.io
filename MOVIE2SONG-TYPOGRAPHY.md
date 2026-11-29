# Movie2Song typography

All type declarations for Project 04 live in `src/movie2song-typography.css`, scoped to `.movie-project`. The old `font`, `font-*`, `line-height` and `letter-spacing` declarations were removed from the four Movie2Song layout/surface stylesheets rather than overridden with another footer patch. Browser checks enforce this ownership.

## Tokens (16px browser default)

| Token | Desktop | Mobile ≤650px |
| --- | --- | --- |
| `--m2s-hero` | 4rem / 64px | 2.5rem / 40px |
| `--m2s-section` | 2rem / 32px | 1.75rem / 28px |
| `--m2s-heading` | 1.25rem / 20px | same |
| `--m2s-body` | 1rem / 16px | same |
| `--m2s-help` | .875rem / 14px | same |
| `--m2s-meta` | .75rem / 12px | same |
| `--m2s-code` | .875rem / 14px | same |
| `--m2s-subtitle` | 1.5rem / 24px | 1.25rem / 20px |

Families: existing Arial/Helvetica with system Japanese sans fallbacks; Georgia for section headings and the italic subtitle; the existing local Archive Terminal for short chapter labels/window bars/buttons only; Consolas/Liberation Mono/Menlo for code. No added font asset or request. Japanese and English song labels share the same size and family stack.

Weights are 400 / 600. Line heights: hero 1.1, section 1.2, heading 1.3, body 1.6, labels 1.4. Text spacing tokens are .5/1/1.5/2/3/4rem (8/16/24/32/48/64px). Existing image geometry and column spacing remain unchanged.

Model notes, Under the hood and the lightweight method heading use the 20px sans secondary-heading role. All long disclosure labels are 16px sans. Chart question labels and numbers are 16px; response counts and Model labels are 14px. Vote/table numbers use tabular numerals.

## Issues found in computed styles

- Scene names varied between 17, 18 and 20px; section headings between 29 and 38px.
- Vote counts inherited the pixel font; Model labels also used it.
- General `.movie-research p` rules overrode intended helper styles, making cohort text 16px instead of 14px.
- Hero/subtitle and disclosure labels had competing responsive size declarations.
- The original print rules prevented whole human/flow panels (including open tables) from splitting. Fixed-layout cells used overflow-wrap:anywhere, allowing Question to break mid-word.

## Verification artifacts

`tests/movie2song-typography.spec.ts` checks computed font size/family/weight across 1440/1024/390/375px, all summary roles, image-frame dimensions against the pre-pass capture, unchanged chart backgrounds and homepage fonts, tabular data containers, 200% equivalent desktop reflow (720 CSS px at DPR2), doubled root text size, code typography and print styles.

The browser test exports PDFs with backgrounds enabled and disabled. A clearly named, test-only long-table fixture repeats existing rows in a temporary browser DOM to verify pagination; production data is never changed. `scripts/check-movie2song-print.py` checks actual PDF words and coordinates using the source repository's existing PyMuPDF installation. It verifies intact Question headers, repeated headers across table pages and a following scene chart within 140 PDF points of the human-dot legend when there is room on that page. No inference is made from total PDF page count.

Generated artifacts:

- `artifacts/movie2song-type-{desktop,mobile}-{intro,results,full}.png`
- `artifacts/movie2song-type-computed-{desktop,mobile}.json`
- `artifacts/movie2song-type-print-table.png`
- `artifacts/movie2song-type-print-{true,false,long-table}.pdf`
- `artifacts/movie2song-type-print-checks.json`

Run with the Vite server on port 5173:

```powershell
npx.cmd playwright test tests/movie2song-typography.spec.ts tests/movie2song-implementation.spec.ts tests/movie2song-results.spec.ts tests/movie2song.spec.ts --workers=4
& E:/book-2-song/.venv/Scripts/python.exe -B scripts/check-movie2song-print.py
npm.cmd run build
npm.cmd run test:pages
```

Snapshots, figures, model responses, song IDs and scoring definitions are untouched. Printing has separate pagination rules; browser layout is judged from browser screenshots.
