# Devpost description (draft, edit freely)

**Tagline:** Teletext, resurrected: 2 KB pages for weak connections, honest about every byte.

## Inspiration
Teletext put news, weather and listings on millions of TVs from 1974 until analogue broadcast ended. It
was fast because it had to be: 40 columns, 24 rows, eight colours. Today the median mobile home page weighs
2,559 KB (HTTP Archive Web Almanac 2025). On a weak connection, that is the difference between reading and waiting.

## What it does
GhostText is a teletext service in the browser. Type a three-digit page number or press a coloured key.
Every page is a 40x24 screen capped at 2 KB: live weather for six Indian metros, helplines, safety tips,
sample notices and market prices, and a hidden page 888.
- Every header says whether the data is LIVE (fetched in the last 10 minutes), CACHED or SAMPLE.
- The Halloween theme carries meaning: the older the data, the stronger the ghost image.
- It works offline after one visit.
- Page 810, the Ghost Ledger, traces every requirement in our Kiro specs to its task and commit, and to its
  property test where one exists.
- Demo Mode, Calm and High contrast modes, and a Share button that turns any page into a PNG.

## How we built it
Spec-driven development in Kiro: six specs with EARS requirements and 18 numbered correctness properties, each
checked by a fast-check test. Steering files hold the product rules (40x24, honest tags), the stack rules and
the design system. Six v1 hooks run tests and lint on save, validate pages, scan staged files for secrets
before any agent commit, check new UI against the design system, regenerate the ledger when tasks change and
offer a pre-submit check. Two hand-rolled MCP servers let Kiro render pages and query the ledger. Custom
planner, builder and reviewer agents (with Crew versions) split the work. Vite, TypeScript, no framework, a
hand-written service worker, Open-Meteo for weather, and a Render static site with a strict CSP.

Disclosure: the first spec, the initial steering files and two legacy hooks began as a starter kit drafted
outside Kiro (`START_HERE.md`). Kiro then ran that spec task by task.

## Challenges
Windows Smart App Control blocked Kiro's terminal and Rollup's native binary, so the agent could write code
but not run it; we moved Rollup to WebAssembly and ran every check by hand. Fitting a traceability matrix
into 2 KB teletext pages took a property test that generates random specs.

## Accomplishments
The audit against our own spec found a real honesty bug: a LIVE tag could stay on screen for hours. The fix
is now a property: LIVE is shown only for data between 0 and 10 minutes old.

## What we learned
Writing properties before code finds bugs before they exist. Specs are more useful when the product reads them.

## What's next
Community-submitted pages validated by the same generator, SMS and USSD delivery of the same 2 KB pages, and
more live sources with the same honesty tags. Also a QR "ghost relay" that passes a page from phone to phone
with its original timestamp, so it arrives tagged CACHED and keeps ageing, and a "bytes on air" counter that
shows how little data each visit used.

## Built with
kiro, typescript, vite, vitest, fast-check, service-worker, open-meteo, render, mcp
