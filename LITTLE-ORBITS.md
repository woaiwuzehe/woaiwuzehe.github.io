# Little Orbits portfolio integration

Project 05 reuses the existing position, interaction, route and next/previous
navigation. Project 04 / Movie2Song is unchanged. A fifth Device variant draws
two planets and a satellite using the original base and projection.

Sources reviewed, 2026-11-15: `E:/jev-little-star/README.md`,
`docs/satellites-and-round-humans.md`, `docs/ios.md`, the saved Jev smoke
reports, backend services/contracts/mapper/budget and frontend editing logic.
No AGENTS.md or Git metadata was present in the reviewed project root.
Year 2026 is supported by the dated November delivery records.

Only four explicitly fictional Demo/editor screenshots were copied from
`docs/screenshots`; see `public/little-orbits/evidence.txt` for the exact mapping.
Current round-faced residents are preserved. No live private space was opened.
The complete satellite transaction was extracted verbatim to
`public/little-orbits/implementation.json`, including line numbers and file hash.
No source permalink, README URL or demo address is invented. Supply a verified
public repo and hosted Demo URL to enable these links later.

Page sections: Project; How it feels; Under the hood; Engineering decisions;
Validation & next. All styles are scoped to `.little-orbits` or `lo-` classes.

## Interactive English mobile presentation (2026-11-15)

Long screenshots are no longer rendered. The hero reuses the actual product's
Planet, Resident, ResidentShape, LyingResident, GoblinArt and SatelliteArt SVG
components. They match the original sources after LF normalization; hashes are
in `public/little-orbits/art-provenance.json`. Original archived screenshots are
retained, but do not load on the new page. No translation overlays are used.

`LittleOrbitsDemo.tsx` is a small portfolio-only interaction controller, NOT the
product's business application: three preset suggestions, manual scene edits,
explicit local publication, a fixed fictional friend, one-shot satellite and
reset. `little-orbits-demo-data.ts` contains English fictional updates and
illustrative state fixtures, checked against `backend/jev.py` questions and
`backend/mapper.py`. They are not saved model outputs. No arbitrary inference,
provider request, invitation, private space or real synchronization is invoked.
The minimal rendering types and fixed-English translation subset are local.

State uses tab-scoped sessionStorage with schema validation. Draft/published
scenes and avatars are separate. WAAPI animates only an explicit first send;
rendering/reload never replays it. Existing Motion preference, reduced-motion,
visibility and resize cancel flight and expose the static arrival state.
The narrow viewport scrolls naturally within a bounded panel without locking
the document or trapping focus; there are no nested demo dialogs.

What Jev does shows a switchable, explicitly illustrative example, not a new
run. Official Choice documentation was opened and verified. Original backend
security/test/iOS claims and complete transaction excerpt remain separate from
what this local demo proves. No public repository or hosted demo URL was found.

Verification includes `tests/little-orbits-demo.spec.ts`: English UI, edit/publish
isolation, session recovery, cancel/reset, one send/no replay, no private/provider
requests, keyboard focus, 1440/390/360 widths, Motion Off and reduced-motion.
The desktop-only video test records a real walkthrough; its mobile duplicate
is intentionally skipped. Video: `artifacts/little-orbits-demo-walkthrough.webm`.
Screenshots: `artifacts/little-orbits-refined-{desktop,mobile}-full.png`.

Checks:
```
npm.cmd run build
$env:PLAYWRIGHT_BASE_URL='http://localhost:5175'
npx.cmd playwright test tests/little-orbits.spec.ts
npm.cmd run test:pages
# In the source product root, without cache/source bytecode writes:
.venv/Scripts/python.exe -B -m pytest -q -p no:cacheprovider tests/test_satellites.py
```

Product source and business behavior were not changed; no paid AI calls,
deployment, commits or pushes were made. Recorded 43 backend / 22 browser checks
are clearly attributed to source delivery documentation; this integration also
reran the 5 satellite tests independently. iOS remains preparation, not a release.
