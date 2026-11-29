# Shared sky, product and portfolio — 2026-11-15

Product: `http://127.0.0.1:5174/demo` (fictional isolated Demo).
Portfolio: `http://localhost:5175/projects/project-05`.
Authenticated product spaces retain their real member names, authorization,
version checks, polling, quota and persistence. No private data or backend
business rules were changed. The default language is English unless the user
already selected Chinese.

The exact same `SharedSky.tsx` and `shared-sky.css` are used in the product's
`frontend/` and the portfolio's `src/little-orbits-art/`. They own the two
large clickable worlds, responsive canvas, primary actions and accessible
bottom sheet (Escape, focus trap, return focus, internal long-content scroll).
Product handlers remain in its main.tsx. Portfolio presets/session storage
remain in LittleOrbitsDemo.tsx; no paid model or private API is called.

The product reuses its existing confirmed-send animation; the portfolio keeps
its local one-shot animation. Both target the common canvas's actual dock
positions, respect reduced motion and visibility, and cancel on reset.
Satellites are not persistently drawn on the shared sky. This changes their
presentation, not the product's version-bound satellite records.

Product changes: frontend/main.tsx, i18n.ts, Satellite.tsx; added SharedSky.tsx,
shared-sky.css, sky-product.css. The original main.tsx was backed up under the
portfolio's artifacts before targeted edits. No .env or database was copied.

Portfolio changes: LittleOrbitsDemo.tsx, little-orbits-demo.css; added shared
components; updated demo tests and added tests/shared-sky.spec.ts. Home cover
and independent orbit easter egg remain unchanged.

Checks (run without calling Jev):
```
# portfolio, product Vite on 5174 and portfolio on 5175
$env:PLAYWRIGHT_BASE_URL='http://localhost:5175'
npx.cmd playwright test tests/shared-sky.spec.ts tests/little-orbits-demo.spec.ts tests/little-orbits.spec.ts tests/satellite.spec.ts --workers=2
npm.cmd run build
npm.cmd run test:pages
# product
npm.cmd run build
.venv/Scripts/python.exe -B -m pytest -q -p no:cacheprovider tests/test_satellites.py tests/test_backend.py
```

Browser verification covers 320×568 / 390×844: both planets, names and actions
visible without canvas scrolling; detail, edit, publish, send, reset, keyboard
and Motion Off. Desktop uses the same canvas inside the iPhone frame; labels,
reset and demo notice are outside the device. These are Chromium viewport
checks, not physical iPhone/Safari or native iOS validation.

Artifacts: shared-sky-product-{320,390,desktop,mobile}.png;
shared-sky-demo-phone-{320,390}.png; shared-sky-portfolio-{desktop,mobile}.png;
little-orbits-demo-walkthrough.webm.
