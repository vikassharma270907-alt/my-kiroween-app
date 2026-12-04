# Design — Demo Mode

## Modules
- `src/core/demo.ts` (pure): `TOUR` (page + caption), `TOUR_STEP_MS = 5000`, `tourSteps(available)`.
- `src/sources/demo-weather.ts`: `demoWeatherPage(base)` formats fixed readings for the six metros with the
  real formatter and tags the page SAMPLE, with a line that says it is demo data.
- `src/main.ts`: `startDemo`, `advanceDemo`, `stopDemo`. While the tour runs, the real page 200 is parked and
  live refreshes write to the parked copy, so ending the tour shows the freshest real data.
- `index.html`: `<p id="caption" role="status" aria-live="polite">` with reserved height (no layout shift).

## Flow
```
Demo button / #demo ─► tourSteps(pages) ─► park page 200, show sample ─► goto step, caption, wait 5 s ─► … ─► restore
any user key or button ───────────────────────────────────────────────► stop, restore, apply the key
```

## Correctness properties
- **P15 (Req 1.4):** For any available pages and any tour, `tourSteps` keeps only available pages, keeps tour order, and never lists the same page twice in a row.

## Honesty
The demo never fakes LIVE or CACHED. Sample weather says SAMPLE in the header and "Demo data" in the body.
