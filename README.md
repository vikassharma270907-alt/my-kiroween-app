# GhostText

**Teletext, resurrected, for people on weak connections.**

Type a three-digit page number, press a coloured key, and read a 40x24 text page that is never bigger than
2 KB. For comparison, the median mobile home page weighs 2,559 KB
([HTTP Archive Web Almanac 2025](https://almanac.httparchive.org/en/2025/page-weight)).

Built with [Kiro](https://kiro.dev) for **Kiroween 2026**, Resurrection category.

| | |
| --- | --- |
| **Live app** | https://ghosttext-9sna.onrender.com |
| **30-second guided tour** | https://ghosttext-9sna.onrender.com/#demo |
| **Login or API key needed?** | No. Open the link and start typing page numbers. |
| **License** | MIT |

<!-- Demo video (under 3 minutes): add the YouTube link here -->

---

## Contents
1. [What is GhostText?](#1-what-is-ghosttext)
2. [The problem it solves](#2-the-problem-it-solves)
3. [Features](#3-features)
4. [Page directory](#4-page-directory)
5. [How to use it](#5-how-to-use-it)
6. [Demo steps for judges](#6-demo-steps-for-judges)
7. [How it works](#7-how-it-works)
8. [Tech stack](#8-tech-stack)
9. [Project structure](#9-project-structure)
10. [Run it locally](#10-run-it-locally)
11. [Testing](#11-testing)
12. [How Kiro was used](#12-how-kiro-was-used)
13. [Deployment on Render](#13-deployment-on-render)
14. [Data honesty and credits](#14-data-honesty-and-credits)
15. [Challenges, lessons and next steps](#15-challenges-lessons-and-next-steps)

---

## 1. What is GhostText?
**Teletext** was a text information service shown on TV sets. BBC Ceefax started it in 1974 and it ended in
2012 when analogue TV switched off. You typed a page number on the remote, for example 101 for news, and the
TV showed a page of coloured text: news, weather, sport, TV listings. It was fast because it had to be:
40 columns, 24 rows and eight colours.

**GhostText brings that idea back as a web app.** Every page is a small text screen, so it opens quickly even
on a slow or patchy mobile connection. After your first visit, the whole service works offline.

The "ghost" is the Halloween theme, and it carries meaning: **the older the data on a page, the stronger its
ghost image.** Fresh data looks crisp. Old data flickers and rolls like a weak TV signal.

## 2. The problem it solves
- **Web pages are heavy.** The median mobile home page is 2,559 KB. On a weak connection, that is the
  difference between reading and waiting.
- **Sites rarely say how old their information is.** A weather or transport page can look current while
  showing data from hours ago.

GhostText answers both:
- Every page is at most **2,048 bytes**, and the whole service loads once and then works offline.
- Every page header says exactly how fresh its data is: `LIVE`, `CACHED` or `SAMPLE`.

## 3. Features
| Feature | What it means for the user |
| --- | --- |
| **Pages by number** | Type three digits (for example `200`) to jump to a page, like a TV remote. |
| **Honest data labels** | `LIVE` = fetched in the last 10 minutes. `CACHED` = saved earlier. `SAMPLE` = example content. A LIVE page changes to CACHED on screen as soon as it goes stale. |
| **Signal decay** | The ghost effect grows with the age of the data, so you can see staleness at a glance. |
| **Works offline** | A service worker saves the app and all pages after the first visit. If loading fails, a "no signal" page with a reload button appears. |
| **Ghost Ledger (page 810)** | Traces every requirement in the project's Kiro specs to the task that built it, the test that checks it and the commit that changed it. |
| **Demo Mode** | Open `/#demo` or press **Demo** for a 30-second guided tour. It works offline with sample data. |
| **Calm and High contrast modes** | Turn off the spooky effects, or raise contrast, for comfort and accessibility. |
| **Share card** | The **Share** button turns the current page into a 1200x630 PNG you can share or save. |
| **Keyboard and on-screen keypad** | Every key has an on-screen button, so it works on phones too. |

## 4. Page directory
| Page | Content | Data type |
| --- | --- | --- |
| **100** | Index: the start page with links to everything | Static |
| **200** | Weather for 6 Indian metros: Delhi, Mumbai, Bengaluru, Kolkata, Chennai, Hyderabad | **LIVE** from Open-Meteo, CACHED when offline |
| **300** | Community notices (water supply, vaccination camps and so on) | SAMPLE |
| **400** | Market prices in Rs per kg | SAMPLE |
| **500** | Train and bus status board | SAMPLE |
| **600** | Indian helplines: 112 (emergency), 1098 (Childline), 1930 (cyber crime) | Checked against official sources |
| **700** | Learn: staying safe online (OTP scams, phishing signs) | Static |
| **800** | About: the history of teletext and how GhostText was built | Static |
| **810** | Ghost Ledger summary | Generated from the specs at build time |
| **811-816** | One Ghost Ledger page per spec | Generated from the specs at build time |
| **888** | Hidden "dead signal" page | A Halloween easter egg |

## 5. How to use it
| Key | Action |
| --- | --- |
| `0`-`9` | Type a three-digit page number |
| `←` / `→` | Previous / next page |
| `↑` / `↓` | Previous / next subpage |
| `H` | Hold the page (stop subpages rotating) |
| `R` `G` `Y` `C` (or `F1`-`F4`) | The red, green, yellow and cyan links at the bottom of the page |
| `Backspace` | Go back |
| `Esc` | Stop the demo |

On a phone, use the on-screen keypad. It has a button for every key above.

## 6. Demo steps for judges
1. Open the [live app](https://ghosttext-9sna.onrender.com) and press **Demo**, or open
   [`/#demo`](https://ghosttext-9sna.onrender.com/#demo). The tour visits pages 100, 200, 600, 888 and 810.
2. Press any key to take over. Type `200` for weather. The header shows `LIVE`, and the page starts to decay
   if you wait.
3. Type `810` for the Ghost Ledger, then `811` to `816` for one page per spec.
4. Press **Calm** and **Contrast** to see the comfort modes. Press **Share** to save the page as a PNG.
5. Offline test: in DevTools, switch the network to Offline and reload. Pages still navigate and weather
   shows `CACHED`.

## 7. How it works
```mermaid
flowchart LR
    A["content/*.json<br/>page text"] --> B["scripts/generate.ts<br/>checks 40x24 and 2 KB"]
    S[".kiro/specs<br/>requirements and tasks"] --> L["scripts/ledger.ts<br/>Ghost Ledger pages 810+"]
    L --> B
    B --> P["public/pages.json<br/>one page pack"]
    P --> APP["Browser app<br/>src/main.ts"]
    W["Open-Meteo API"] -->|live weather| APP
    APP --> R["40x24 teletext screen<br/>with signal decay"]
    SW["public/sw.js<br/>service worker"] -.->|offline copy| APP
```

Step by step:
1. **Pages are plain JSON.** Each file in `content/` holds a page number, title, data tag, body lines and the
   coloured links. Short codes like `^Y` set the colour of a line.
2. **The build checks every page.** `scripts/generate.ts` lays each page out on the 40x24 grid and rejects any
   page that is too wide, too tall or over 2,048 bytes. It also adds the Ghost Ledger pages built from
   `.kiro/specs`. The result is one file, `public/pages.json`.
3. **The browser loads everything once.** The app and the page pack load on the first visit, and the service
   worker keeps a copy so later visits work without a connection.
4. **Weather is fetched live.** Page 200 calls Open-Meteo and stores the time of the fetch with the data.
5. **Age decides the label and the ghost.** `src/core/signal.ts` turns the data's age into the `LIVE`,
   `CACHED` or `SAMPLE` tag and into the strength of the decay effect. LIVE is shown only for data between
   0 and 10 minutes old.
6. **Rendering is pure text.** `src/core/render.ts` draws the page into the 40x24 grid. There is no UI
   framework, which keeps the download small.

## 8. Tech stack
| Area | Choice |
| --- | --- |
| Language | TypeScript |
| Build tool | Vite (no UI framework) |
| Tests | Vitest and fast-check (property-based testing) |
| Offline | Hand-written service worker (`public/sw.js`) and a web app manifest |
| Live data | [Open-Meteo](https://open-meteo.com) weather API, no key needed |
| Hosting | Render static site with a strict Content Security Policy |
| Runtime | Node.js 20.6 or newer (for building only) |

## 9. Project structure
```text
ghosttext-kiro-starter/
├── content/            # one JSON file per page (100, 200 ... 888)
├── src/
│   ├── core/           # logic with no DOM: layout, render, nav, signal decay, ledger, share card, demo
│   ├── sources/        # live weather (Open-Meteo) and demo weather
│   ├── ui/             # screen, keypad, keys, preferences, share button, styles
│   └── main.ts         # app entry point
├── scripts/            # page generator, ledger builder, design check, secret scan, presubmit
├── tests/              # Vitest + fast-check property tests (P1-P18)
├── tools/
│   ├── mcp/            # MCP server: lets Kiro render GhostText pages
│   └── ghost-ledger-mcp/ # MCP server: lets Kiro query the Ghost Ledger
├── public/             # service worker, manifest, icon, generated pages.json
├── docs/               # ledger, demo script, Kiro usage, test log, submission notes
├── .kiro/              # specs, steering, hooks, agents and MCP settings
├── render.yaml         # Render deployment blueprint
└── package.json
```

## 10. Run it locally
You need [Node.js](https://nodejs.org) 20.6 or newer.

```bash
git clone https://github.com/vikassharma270907-alt/my-kiroween-app.git
cd my-kiroween-app/ghosttext-kiro-starter
npm install
npm run dev      # opens http://localhost:5173 (builds the page pack first)
npm run check    # typecheck, design check, page validation, 18 properties, secret scan
```

The service worker only runs in a production build. To try offline mode locally:

```bash
npm run build && npm run preview
```

### All commands
| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Typecheck and build the production site into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run all tests (Vitest + fast-check, properties P1-P18) |
| `npm run test:report` | Run tests and save a JSON report; the ledger uses it for PASS/FAIL |
| `npm run validate:pages` | Check that every page fits 40x24 and 2,048 bytes |
| `npm run ledger` | Write `docs/GHOST_LEDGER.md` |
| `npm run scan:secrets` | Look for keys, tokens and personal paths in tracked files |
| `npm run presubmit` | Run the automated part of `docs/PRESUBMIT_CHECKLIST.md` |
| `npm run mcp:smoke` | Start both MCP servers and check their replies |

## 11. Testing
GhostText uses **property-based testing**. A normal test checks a few hand-picked examples. A property test
states a rule and lets [fast-check](https://fast-check.dev) try hundreds of random inputs to break it.

The project has **18 numbered properties (P1-P18)**, each linked to a requirement in the specs. Examples:
- Every generated page fits 40 columns by 24 rows and serializes to 2,048 bytes or less.
- `LIVE` is shown only for data between 0 and 10 minutes old.
- Ghost Ledger pages still fit the teletext limits for randomly generated specs.

Details are in [docs/PBT_LOG.md](./ghosttext-kiro-starter/docs/PBT_LOG.md). The test results also feed the Ghost Ledger, so page 810
on the live site shows the real PASS/FAIL status from the build that produced it.

## 12. How Kiro was used
GhostText was built with spec-driven development in Kiro.

| Kiro feature | How GhostText uses it |
| --- | --- |
| **Specs** (6) | `ghosttext` (core app), `signal-decay-ui`, `ghost-ledger`, `demo-mode`, `share-card`, `repo-guardrails`. Each has EARS-style requirements, a design and a task list in [`.kiro/specs`](./ghosttext-kiro-starter/.kiro/specs). |
| **Steering** (6) | `product`, `tech`, `structure`, `design-system`, `testing`, `pre-submit` in [`.kiro/steering`](./ghosttext-kiro-starter/.kiro/steering). They hold the rules Kiro follows, such as 40x24, honest tags and the colour system. |
| **Hooks** | Run tests and lint on save, validate pages, scan staged files for secrets before an agent commit, check new UI against the design system, regenerate the ledger when tasks change, and offer a pre-submit check. See [`.kiro/hooks`](./ghosttext-kiro-starter/.kiro/hooks). |
| **Custom agents** | Planner, builder and reviewer agents in [`.kiro/agents`](./ghosttext-kiro-starter/.kiro/agents), with Kiro Crew versions in [`crew/`](./ghosttext-kiro-starter/crew). |
| **MCP servers** (2) | One lets Kiro render GhostText pages, the other lets Kiro query the Ghost Ledger. Both are hand-written in [`tools/`](./ghosttext-kiro-starter/tools). |

The Ghost Ledger is where these pieces meet: the product reads its own specs and shows, on page 810, which
task built each requirement, which property test checks it and which commit changed it.

Disclosure: the first spec, the initial steering files and two legacy hooks began as a starter kit drafted
outside Kiro (see [START_HERE.md](./ghosttext-kiro-starter/START_HERE.md)). Kiro then ran that spec task by task.

More detail: [docs/KIRO_USAGE.md](./ghosttext-kiro-starter/docs/KIRO_USAGE.md) and [docs/GHOST_LEDGER.md](./ghosttext-kiro-starter/docs/GHOST_LEDGER.md).

## 13. Deployment on Render
The live site is a free **Render static site**, described in [render.yaml](./ghosttext-kiro-starter/render.yaml).

- **Build command:** `npm ci --include=dev && npm run test:report && npm run build`.
  Tests run first so the Ghost Ledger shows real results from that build.
- **Publish directory:** `dist`
- **Auto-deploy:** every push to `main` triggers a new deploy.
- **Security headers:** a strict Content Security Policy (only Open-Meteo and Google Fonts are allowed as
  outside sources), `nosniff`, `no-referrer`, and camera, microphone and geolocation turned off.

To deploy your own copy: in the Render dashboard choose **New > Static Site**, pick this repository, set
**Root Directory** to `ghosttext-kiro-starter`, and use the build command and publish directory above.

## 14. Data honesty and credits
- **Only weather is live.** It comes from [Open-Meteo](https://open-meteo.com) under CC BY 4.0.
- **Notices, market prices and transport are sample content** and are labelled `SAMPLE` on screen.
  The app never presents sample data as live, not even in Demo Mode.
- **Helpline numbers** (112, 1098, 1930) were checked against official sources in December 2026.
- Teletext history: BBC Ceefax ran from 1974 to 2012.

## 15. Challenges, lessons and next steps
**Challenges**
- Windows Smart App Control blocked Kiro's terminal and Rollup's native binary. We switched Rollup to its
  WebAssembly build and ran every check by hand.
- Fitting a traceability matrix into 2 KB teletext pages needed a property test that generates random specs.
- An audit against our own spec found a real honesty bug: a `LIVE` tag could stay on screen for hours.
  The fix is now a property: LIVE only for data 0 to 10 minutes old.

**What we learned**
- Writing properties before code finds bugs before they exist.
- Specs are more useful when the product reads them.

**What's next**
- Community-submitted pages, checked by the same generator.
- SMS and USSD delivery of the same 2 KB pages.
- More live sources with the same honesty tags.
- A QR "ghost relay" that passes a page from phone to phone with its original timestamp, so it arrives
  tagged `CACHED` and keeps ageing.

## License
[MIT](./ghosttext-kiro-starter/LICENSE)
