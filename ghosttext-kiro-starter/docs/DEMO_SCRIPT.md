# Demo video script (target 2:45, hard limit 3:00)

Record the live site at 1920x1080 in a clean browser profile. Turn on captions in the editor; keep the
voice-over short. No copyrighted music: silence or room tone is fine.

| Time | Shot | On screen | Voice-over (say it in your own words) |
| --- | --- | --- | --- |
| 0:00–0:15 | This PC, DevTools device mode throttled to "Slow 3G" | A heavy page still loading, with no brand or logo visible; then GhostText's TUNING IN screen turning into page 100 | "The median mobile page is 2.5 megabytes. On a weak signal that is a minute of waiting. Teletext did it in 2 kilobytes a page." |
| 0:15–0:35 | Desktop, page 100 | Type 2-0-0; static flash; weather with LIVE in the header | "GhostText brings teletext back. Three digits, a coloured key, and you are there. Every header says whether the data is LIVE, CACHED or SAMPLE." |
| 0:35–0:55 | Page 200, then DevTools offline | Reload offline; header changes to CACHED with the fetch time; ghost image appears | "Go offline and it keeps working. The older the data, the stronger the ghost. The haunting is the freshness indicator." |
| 0:55–1:10 | Page 600, then 888 | Helplines; then the dead-signal easter egg | "Helplines first, spooky second. And every teletext service hid a secret page." |
| 1:10–1:25 | Calm and Contrast buttons | Effects switch off; text stays identical | "If motion or glow is a problem, one press turns it off. The meaning stays in the words." |
| 1:25–1:55 | Page 810, 811 | Ledger summary; per-spec rows | "This is the part I am proudest of. Page 810 is the Ghost Ledger: every requirement in our Kiro specs, traced to its task and commit, and to its property test where one exists, inside the app." |
| 1:55–2:25 | Kiro IDE | `.kiro/specs/ghost-ledger/requirements.md`, then tasks view; a hook firing on save; chat calling `trace_feature` from ghost-ledger-mcp | "Six specs drove the build. Hooks run the tests and a secret scan before every agent commit. Kiro can query the ledger through our own MCP server." |
| 2:25–2:40 | Terminal, `npm run check` | 18 properties passing | "Eighteen fast-check properties, from 'every page is exactly 40 by 24' to 'LIVE is never older than ten minutes'." |
| 2:40–2:50 | Share button, then the PNG | The share card | "Share any page as an image. GhostText: teletext, resurrected, honest about every byte." |
| 2:50–3:00 | End card | Repo URL, live URL, #KiroweenHackathon26 | (silence) |

## Shot list (record these clips first, then edit)
1. Slow 3G capture on this PC (DevTools device toolbar) of a heavy page with no brand visible, then GhostText.
2. Page 100 → 200 by typing, with the static transition.
3. Offline reload on page 200 (DevTools Network → Offline), showing CACHED and the ghost.
4. Pages 600 and 888.
5. Calm and Contrast toggles.
6. Pages 810 and 811.
7. Kiro IDE: spec files, tasks view, hooks panel, MCP tool call in chat.
8. `npm run check` output.
9. Share card PNG.
Tip: `#demo` plays steps 2, 4 and 6 automatically if you need a clean take.
