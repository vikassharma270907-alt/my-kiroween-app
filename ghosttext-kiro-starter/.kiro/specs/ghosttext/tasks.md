# Implementation Plan — GhostText
Time budget is tight: do tasks in order; 9 and 10 are the first to cut if behind schedule.

Status: `validate:pages` OK (9 pages), `npm test` 24/24 passed (P1-P7 included), `npm run build` OK
(~8 KB gzipped). Manual browser and offline checks still pending.

- [x] 1. Scaffold the project (~20 min)
  - Vite + TypeScript strict, Vitest, fast-check; scripts `dev/build/test/generate/validate:pages`.
  - Keep LICENSE and README; confirm `.kiro/` is not ignored.
  - _Requirements: 8.1, 8.2_
  - Notes: added `tsx` (runs the TypeScript generator and MCP server without a build step). `predev`/`prebuild`
    run `generate`, so `npm run dev` works on a fresh clone with no config.
    `overrides` swaps Rollup's native binary for `@rollup/wasm-node`: Windows Smart App Control blocked
    `rollup.win32-x64-msvc.node` ("An Application Control policy has blocked this file").

- [x] 2. Core text layout (~45 min)
  - Implement `wrap`, `pad`, `paginate` in `src/core/layout.ts`.
  - Property tests P2 and P3.
  - _Requirements: 1.1, 1.2_
  - Notes: added `chunk` (hard split for preformatted lines) and `sanitize` (non-ASCII -> `?` so every
    character is one grid cell; emoji and surrogate pairs would otherwise break P1).

- [x] 3. Screen renderer model (~30 min)
  - `renderPage` producing the 24×40 `Screen` with header, body, fastext row and data tag.
  - Property tests P1 and P6.
  - _Requirements: 1.1, 3.1_
  - Notes: layout is header (1) + title/subpage row (1) + body (21) + fastext (1), so `BODY_ROWS = 21`
    (design.md said 22; the "1/3" indicator needs its own row because the header is exactly 40 chars).
    Paragraph markup: `^R..^O` colour prefix, then `=` for preformatted tables.

- [x] 4. Navigation state machine (~45 min)
  - Digits buffer, fastext, prev/next, hold, auto-rotate tick, not-found page.
  - Property test P5.
  - _Requirements: 2.1–2.5_
  - Notes: also `subnext/subprev` (arrow up/down) and `back` (Backspace: deletes a typed digit, else history).

- [x] 5. Content and adapters (~60 min)
  - Author `content/*.json` for the sample/static pages (keep sample data clearly labelled).
  - Weather adapter (Open-Meteo, 4 s timeout, localStorage cache, CACHED fallback) + formatter; property test P7.
  - _Requirements: 3.1–3.3_
  - Notes: one multi-location Open-Meteo request for all 6 metros. Helpline numbers (112, 1098, 1930) checked
    Dec 2026 against cybercrime.gov.in, wcd.gov.in and i4c.mha.gov.in.

- [x] 6. Page pack generator and validator (~40 min)
  - `scripts/generate.ts` writes `public/pages.json`; `validate:pages` fails with page number + reason.
  - Property test P4. The "validate content" hook should now fire on content edits.
  - _Requirements: 1.3, 5.1, 5.2_
  - Notes: the 2048-byte limit applies to the whole page object (all subpages), measured in UTF-8 bytes.

- [x] 7. UI shell and haunted-CRT skin (~75 min)
  - DOM `<pre>` grid, colored runs, on-screen keypad, keyboard handling, static-noise transition,
    reduced-motion support, hidden plain-text mirror, page 888 easter egg.
  - _Requirements: 2.x, 6.1–6.3, 7.1–7.2_

- [x] 8. Offline support (~30 min)
  - Service worker + manifest; verify navigation works with the network disabled.
  - _Requirements: 4.1, 4.2_
  - Notes: `public/sw.js` is plain JS (the DOM and WebWorker TS libs conflict in one tsconfig). It only
    registers in production builds: test offline with `npm run build && npm run preview`. Manual check pending.

- [x] 9. (Optional) MCP server `tools/mcp/server.ts` (~30 min)
  - Tools `render_page(number)` and `validate_page(json)` so Kiro can preview/validate pages while editing content.
  - Then set `"disabled": false` in `.kiro/settings/mcp.json`. Skip if behind schedule.
  - _Requirements: 5.2_
  - Notes: hand-rolled stdio JSON-RPC, no SDK dependency. Still `disabled: true` until smoke-tested.

- [ ] 10. Deploy and verify (~20 min)
  - Deploy static build (Render); open the live URL in a clean/incognito browser and test on mobile.
  - _Requirements: 8.2_
  - Notes: `render.yaml` is the Blueprint (tests, then build, publish `dist`, Node 22, security headers).
    `netlify.toml` stays as an alternative. Local run before deploy: 47/47 tests passed, build OK.

- [ ] 11. Submission assets (~90 min)
  - README screenshot/GIF, `docs/KIRO_WRITEUP.md`, demo video (<3 min, public on YouTube), blog + social posts
    (written by you), Devpost form with student details, save draft, then final submit.
