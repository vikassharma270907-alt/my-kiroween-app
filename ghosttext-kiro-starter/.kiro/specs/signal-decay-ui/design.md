# Design — Signal decay UI

## Direction (unslop pass)
- Product: a teletext service that stays readable and honest on a weak connection.
- Character: patient, exact, a little eerie.
- World: a late-night CRT picking up a distant broadcast.
- Moment: the screen itself. Chrome (keypad, captions) stays quiet in tinted neutrals.
- Signature: the ghost image. Its strength is the age of the data, nothing else.

## Modules
- `src/core/signal.ts` (pure): `LIVE_MAX_AGE_MS = 10 min`, `dataAgeMs`, `effectiveTag`, `ghostLevel`, `formatAge`.
- `src/core/settings.ts` (pure): `parseSettings`, `serializeSettings`, key `ghosttext.settings.v1`.
- `src/ui/prefs.ts`: load/save settings, toggle `body.calm` and `body.contrast`.
- `src/main.ts`: renders `shownPage()` (effective tag), sets `body[data-ghost]`, refreshes weather on the 60 s
  tick and on `visibilitychange`, skips subpage rotation in Calm.
- `src/ui/style.css`: three-layer tokens (primitive `--tt-*`, semantic `--bg/--text/--focus`, component `--key-*`).

## Ghost levels
| Level | When | Effect |
| --- | --- | --- |
| 0 | LIVE, at most 10 min old | glow only |
| 1 | SAMPLE, or CACHED under 1 h | faint double image (alpha 0.16) |
| 2 | CACHED under 24 h | stronger double image (0.30, wider offset) |
| 3 | CACHED older or undated | 0.42 ghost plus a slow roll bar |

The header tag (`LIVE/CACHED/SAMPLE`) and the body line ("Fetched 04/12 10:00", "Last good fetch …") state the
freshness in words, so colour and effects are never the only cue (WCAG 1.4.1). The body says "Fetched", not
"Live", so it stays true after the header downgrades LIVE to CACHED.

## Comfort modes
Calm mirrors `prefers-reduced-motion`; High contrast mirrors `prefers-contrast: more`. Both are buttons with
`aria-pressed`, both persist in localStorage, and both degrade to defaults on unreadable storage.

## States
- Loading: static "TUNING IN" text inside `<pre id="screen">` in index.html, replaced on first render.
- Pack failure: built-in no-signal page; any fastext key calls `location.reload()`.
- Font: index.html only preconnects; main.ts adds the VT323 stylesheet and refits on load.

## Correctness properties
- **P12 (Req 1.1):** For any tag, timestamp (valid or not) and time, `effectiveTag` returns LIVE only when the data is between 0 and 10 minutes old, and returns non-LIVE tags unchanged.
- **P13 (Req 2.1):** For any tag and fetch time, the ghost level is 0–3, is 0 for LIVE data at most 10 minutes old, and never decreases as time passes.
- **P14 (Req 3.3):** For any stored value, `parseSettings` returns exactly `{calm, contrast}` booleans, and `parseSettings(serializeSettings(s))` equals `s`.

## Manual checks (not property-testable)
Req 1.2, 2.2, 2.3, 3.1, 3.2, 4.1–4.3 and 5.1 are checked by hand before submission; see docs/PRESUBMIT_CHECKLIST.md.
