# GitHub Pages deployment

Repository: https://github.com/woaiwuzehe/woaiwuzehe.github.io

The owner explicitly authorized creating this public user-homepage repository.
It was checked before creation and did not exist. The default branch is `main`.
The site target is https://woaiwuzehe.github.io/ and its base path is `/`.
Do not change repository visibility or force-push over remote history.

## Build and routing

This is a static React + TypeScript + Vite portfolio. No backend, model service,
OpenAI call, local drive or private API is required by the published site.
Visitors read the bundled JSON and assets; interactions run in the browser.

`npm run build` checks TypeScript, builds `dist`, generates five real directory
entries (`projects/project-01/index.html` through `project-05/index.html`),
and audits the output. Project 01 is DesignRepair, 04 is Movie2Song and 05 is
Little Orbits. Direct access and refresh need no server rewrite or hash router.
`404.html` retains the friendly unmapped-project page; it is not a redirect hack.

`src/site-paths.ts` applies Vite's deployment prefix to links and resources.
The Actions workflow uses `actions/configure-pages` to discover the real base.
Root and a simulated project prefix were verified with strict static hosting.
For this username.github.io repository the discovered prefix is empty (`/`).

## Automatic deployment

`.github/workflows/pages.yml` builds only the repository's actual default
branch. It runs npm ci, production build/security audit, and desktop/mobile
production tests, then uploads only `dist` and deploys with GitHub Pages.
No deployment token is stored in the repository; the job uses GITHUB_TOKEN
with scoped Pages and OIDC permissions.

Pages source must be **GitHub Actions** under:
https://github.com/woaiwuzehe/woaiwuzehe.github.io/settings/pages

Runs are listed at:
https://github.com/woaiwuzehe/woaiwuzehe.github.io/actions/workflows/pages.yml

## Later updates

From the website repository:

```powershell
npm.cmd run build
npm.cmd run test:pages
git status
git add <the-reviewed-files>
git commit -m "Update portfolio"
git push origin main
```

An ordinary push to main builds and publishes the new version. A failed build
does not replace the last successful deployment. Run the workflow manually
from its Actions page if needed. Do not use `[skip ci]` on normal updates.

## Public-source boundaries

`.gitignore` excludes environment files, node_modules, dist, screenshots and
local runtime artifacts, model weights, checkpoints, databases and raw human
evaluation workbooks. Preview snapshots contain only explicitly exported
public cases, aggregate statistics, code excerpts and approved media.
The build removes local import diagnostics and Markdown from the deployed
artifact, verifies required SVG/PNG/JSON resources, and rejects recognizable
credentials, private survey records and local absolute paths in output.

The checked-in scripts may name local research folders for optional read-only
exports. Neither GitHub Actions nor the deployed browser needs those folders:
all published previews are already in public/.

Known existing limitation: the configured portrait image is missing locally;
the established PORTRAIT ASSET PENDING fallback is retained, not fabricated.
Mobile browser checks use emulated viewports, not physical-device validation.
