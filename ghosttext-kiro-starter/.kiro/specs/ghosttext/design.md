# Design — GhostText

## Architecture
```
 content/*.json ──┐
 Open-Meteo API ──┼─► scripts/generate.ts ─► public/pages.json ─┐
 sample packs ────┘        (validate 40x24, ≤2KB)               │
                                                               ▼
 browser:  service worker ◄─► pages.json + live weather fetch ─► src/core (pure) ─► src/ui (DOM <pre> grid)
```

## Core modules (pure, no DOM) — `src/core/`
- `wrap(text, width=40): string[]` — word-wrap; hard-split words longer than width.
- `pad(line, width=40): string` — pad/truncate to exactly width.
- `paginate(lines, bodyRows=22): string[][]` — split into subpages.
- `renderPage(page): Screen` — header row + body rows + fastext row, always 24×40.
- `nav.ts` — state machine: `{ current, buffer, history, held }` with events `digit`, `fastext`, `prev`, `next`, `hold`, `tick`.

## Data models
```ts
type Tag = 'LIVE' | 'CACHED' | 'SAMPLE';
interface Page {
  number: number;            // 100..899
  title: string;
  tag: Tag;
  fetchedAt?: string;        // ISO, for CACHED/LIVE
  body: string[];            // unwrapped paragraphs/lines; renderer wraps + paginates
  fastext: [Link, Link, Link, Link]; // R,G,Y,C -> {label, page}
}
interface Link { label: string; page: number }
interface Screen { rows: string[]; /* 24 strings of length 40 */ colors: number[][]; subpage: [number, number]; }
```

## Pages (v1)
100 Index · 200 Weather (6 metros, LIVE via Open-Meteo) · 300 Notices (SAMPLE) · 400 Market prices (SAMPLE)
· 500 Transport (SAMPLE) · 600 Helplines (STATIC: 112, 1098, 1930 — verify against official sources) ·
700 Learn (STATIC tips) · 800 About / how Kiro built this · 888 dead signal.

Weather cities and coordinates: Delhi 28.61,77.21 · Mumbai 19.08,72.88 · Bengaluru 12.97,77.59 ·
Kolkata 22.57,88.36 · Chennai 13.08,80.27 · Hyderabad 17.39,78.49.

## Rendering
`<pre>` grid; each row built from colored `<span>` runs. A hidden `<div class="sr-only">` mirrors plain text.
CSS handles scanlines/glow; transition is a CSS class toggled for ≤300 ms; wrapped in a
`prefers-reduced-motion` media query.

## Offline
Service worker: precache shell + `pages.json`; weather is network-first with a localStorage cache
(`{data, fetchedAt}`) used for CACHED display.

## Correctness properties (each gets a fast-check test)
- **P1 (Req 1.1):** For any string input, `renderPage` returns exactly 24 rows, each exactly 40 chars.
- **P2 (Req 1.2):** For any text, the non-whitespace characters of `wrap(text)` equal those of `text`, in order.
- **P3 (Req 1.2):** For any list of lines, joining all subpages from `paginate` gives back the original lines.
- **P4 (Req 1.3):** For any page produced by the generator, `JSON.stringify(page).length ≤ 2048`
  (generator must paginate/shorten, never ship an oversize page).
- **P5 (Req 2.1–2.2, 2.5):** For any sequence of nav events, the state machine never throws and `current`
  is always an existing page or the not-found page.
- **P6 (Req 3.1):** For any page, the rendered header contains exactly one of LIVE / CACHED / SAMPLE.
- **P7 (Req 3.2):** For any weather payload (missing fields, extreme numbers), the weather formatter
  returns lines that fit the grid and never throws.

## Error handling
Fetch timeout 4 s → CACHED or "no signal". Unknown page → not-found page. Malformed content JSON →
generator fails loudly with page number.

## Testing strategy
Vitest + fast-check for P1–P7; a few example tests for known pages; manual check of offline mode and
reduced motion before submission.
