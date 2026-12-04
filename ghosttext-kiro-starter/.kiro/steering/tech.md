---
inclusion: always
---
# Tech stack and conventions

- Vite + TypeScript (strict), no UI framework. The screen is a DOM `<pre>` grid (accessible), not a canvas.
  The only canvas is the share card.
- Tests: Vitest for unit tests and **fast-check** for property-based tests. `npm test` must pass before
  any task is marked done. `npm run check` runs lint, page validation, tests and the secret scan.
- Scripts: `dev`, `build`, `test`, `test:report`, `lint`, `generate`, `validate:pages`, `ledger`, `scan:secrets`,
  `check:design`, `presubmit`, `mcp`, `mcp:ledger`, `mcp:smoke`.
- No backend. A build-time generator writes `public/pages.json` (content pages plus Ghost Ledger pages).
  Live weather uses Open-Meteo (no API key) at runtime with a cached fallback.
- Offline: hand-written service worker + web manifest. Cache the shell and `pages.json`.
- Pure functions in `src/core/` (layout, render, nav, pack, signal, settings, demo, card, ledger). No DOM there.
- MCP servers are hand-rolled JSON-RPC over stdio (no SDK): `tools/mcp` (render/validate pages) and
  `tools/ghost-ledger-mcp` (list_specs, trace_feature, coverage_report).
- Commit subjects name the spec task they implement as `<spec>#<task>`, e.g. `share-card#2: draw and share`,
  so the Ghost Ledger can link commits.
- Never add a dependency without a one-line reason in the task notes. Never commit secrets or personal paths;
  the secret-scan hook blocks agent commits that contain them.
- Hosting: Render static site from `render.yaml` (Node from `.node-version`). It serves strict security
  headers (CSP allows only self, Google Fonts and Open-Meteo). Add any new origin to `render.yaml` (and to
  `netlify.toml`, kept as an alternative host) in the same change.
- Keep every file small and readable; judges and automated review read this repo.
