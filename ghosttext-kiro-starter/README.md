# GhostText

**Teletext, resurrected, for people on weak connections.** Type a three-digit page number, press a coloured
key, and read a 40x24 text page capped at 2 KB. The median mobile home page weighs 2,559 KB
([HTTP Archive Web Almanac 2025](https://almanac.httparchive.org/en/2025/page-weight)).

Built with Kiro for Kiroween 2026, Resurrection category.

- Live demo: https://ghosttext-9sna.onrender.com (guided tour: https://ghosttext-9sna.onrender.com/#demo)
- Demo video (under 3 minutes): TODO add the YouTube link
- No login, no account, no API key. Judges can open the live URL with `#demo` for a 30-second guided tour.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/vikassharma270907-alt/ghosttext)

<!-- TODO: press Share on page 200, save the PNG as docs/card.png, and add ![GhostText page 200](docs/card.png) here -->

## What makes it different
- **Honest data.** Every header says `LIVE` (fetched in the last 10 minutes), `CACHED` (saved earlier) or
  `SAMPLE` (illustrative). LIVE turns into CACHED on screen as soon as it goes stale.
- **The haunting means something.** The older a page's data, the stronger its ghost image. Fresh LIVE data is
  crisp; a day-old cache rolls like a weak broadcast. Calm and High contrast modes switch the effects off.
- **The Ghost Ledger.** Page 810 traces every acceptance criterion in `.kiro/specs` to the task that built it,
  the property test that checks it and the commit that changed it. Kiro can query it over MCP.
- **Works offline** after one visit (service worker), with a reload-able no-signal page if the pack fails.
- **Share card.** The Share button turns the current page into a 1200x630 PNG.

## Run it (3 commands)
```bash
npm install
npm run dev          # http://localhost:5173  (generates the page pack first)
npm run check        # typecheck + design check, page validation, 18 properties, secret scan
```
Production build with offline mode: `npm run build && npm run preview`. The service worker only runs there.

## Demo steps for judges
1. Open the live URL and press **Demo**, or open `/#demo` to start the tour automatically. It visits 100, 200, 600, 888, 810.
2. Press any key to take over. Type `200` for weather: the header shows LIVE, and the page decays if you wait.
3. Type `810` for the Ghost Ledger, then `811`-`816` for one page per spec.
4. Press **Calm** and **Contrast** to see the comfort modes; press **Share** to share or save the page as a PNG.
5. In DevTools, go offline and reload the production build: pages still navigate and weather shows CACHED.

Keys: `0-9` page number, `←/→` prev/next page, `↑/↓` subpage, `H` hold, `R G Y C` (or F1-F4) coloured links,
`Backspace` back, `Esc` stops the demo. Every key also has an on-screen button.

## Other commands
| Command | What it does |
| --- | --- |
| `npm test` / `npm run test:report` | Vitest + fast-check (P1-P18); the report feeds the ledger's PASS/FAIL |
| `npm run validate:pages` | every page fits 40x24 and 2048 bytes |
| `npm run ledger` | writes `docs/GHOST_LEDGER.md` |
| `npm run scan:secrets` | keys, tokens and personal paths in tracked files |
| `npm run presubmit` | the automated part of `docs/PRESUBMIT_CHECKLIST.md` |
| `npm run mcp:smoke` | starts both MCP servers and checks their replies |

## Data honesty
Only weather is live (Open-Meteo, CC BY 4.0). Notices, market prices and transport are clearly labelled sample
content. Helpline numbers (112, 1098, 1930) were checked against official sources in December 2026.

## Built with Kiro
Six specs, six steering files, six v1 hooks, three custom agents (plus Crew versions), two MCP servers and
18 correctness properties. See [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md) and the generated
[docs/GHOST_LEDGER.md](docs/GHOST_LEDGER.md).

## License
[MIT](LICENSE)
