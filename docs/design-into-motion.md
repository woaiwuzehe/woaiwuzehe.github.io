# Design into Motion: local research replay

The fifth project retains `/projects/future-project-05`. It is now a readable project in the existing index and previous/next navigation; Little Orbits keeps its separate `/projects/project-05` URL. No routes were reassigned.

## Generate and synchronize

In the research checkout:

```powershell
cd D:\robotics
python -m pytest -q tests
python -m motion_validation --input examples/runs.json --output exported/replay.json
```

In this portfolio:

```powershell
node scripts/sync-design-motion.mjs --research D:\robotics --python python
npm run build
npm run test:pages
npm run preview -- --host 127.0.0.1 --port 5178
```

`--python` accepts an interpreter path (or the Windows `py` launcher). The current local check used the existing `E:/jev-little-star/.venv/Scripts/python.exe` interpreter; this is not a dependency on the Little Orbits application. The validator itself uses only the standard library, and pytest is a test-only dependency.

The sync command calls the Python exporter into a temporary directory, validates the public record shape and related event IDs, then atomically replaces `public/design-into-motion/replay.json`. It does not copy source media, notebooks, private paths or the rest of the research directory. Failed export/sync keeps the previous snapshot. The frontend reads only that static file through `siteUrl`, including when built for a GitHub Pages base path. It never reads the research directory or recomputes a verdict.

The snapshot includes a deterministic input hash, validator version, coverage assumptions, event sources, checks, verdicts and related IDs. Every run is labeled **Simulated execution trace**. Results are about recorded feedback and tool readiness, not measured physical performance.

## Media locations

`src/DesignIntoMotion.tsx` keeps three text-only markers near the relevant case descriptions:

- Soft, Jiggly, Breathing: `Prototype video — pending` — chamber-unit inflation/deflation clip.
- Soft, Jiggly, Breathing: `Pneumatic circuit diagram — pending` — valves, chamber and pressure sensor identified.
- Whale Chair: `Fabrication images — pending` — component segmentation, robot printing/scraping process or site photographs.

The existing historical concept collage remains a visual reference, not a prototype photograph or simulation output. No public source URL is configured for the research code, so View source is absent rather than pointing at another repository. Before replacing a marker, confirm asset ownership, project attribution and permissions; individual fabrication contributions remain unspecified without supporting records.
