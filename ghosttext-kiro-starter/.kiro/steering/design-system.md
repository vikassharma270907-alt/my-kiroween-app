---
inclusion: fileMatch
fileMatchPattern: "src/ui/**"
---
# Design system: "signal from the dead"

The spooky skin must carry meaning. In GhostText the haunting is information: the older the data, the
stronger the ghost. Chrome stays quiet; the screen is the one rich element.

## Tokens (src/ui/style.css, three layers)
- Primitive: `--tt-black #050507`, `--tt-red`, `--tt-green`, `--tt-yellow`, `--tt-blue`, `--tt-magenta`, `--tt-cyan`,
  `--tt-white`, `--tt-pumpkin` (logo and easter egg only), neutrals `--ink-*`. Raw hex values live only in `:root`.
- Semantic: `--bg`, `--text`, `--text-muted`, `--surface`, `--surface-active`, `--border`, `--accent`, `--focus`.
- Component: `--key-min-h: 44px`, `--key-radius`, `--gap`, `--font-tt`.
- UI TypeScript never contains colours; the share card reads the tokens with `getComputedStyle`.
- `npm run check:design` enforces this.

## Type and grid
- Font `"VT323", "Courier New", monospace`; fixed cells; text never reflows. VT323 loads after first paint.
- Header row: `P### GHOSTTEXT  <TAG>  Day DD Mon HH:MM`. Row 1: title and `n/m`. Rows 2-22: body. Row 23: fastext.

## Signal decay (the meaning of the effects)
| Ghost level | Data | Effect |
| --- | --- | --- |
| 0 | LIVE, at most 10 min old | glow only |
| 1 | SAMPLE, or CACHED under 1 h | faint double image |
| 2 | CACHED under 24 h | stronger double image |
| 3 | CACHED older or undated | strongest ghost plus a slow roll bar |
The header tag and body text always state freshness in words. Effects are never the only cue.

## Motion
- Static-noise page change ≤ 300 ms; flicker only on page 888; roll bar only at ghost level 3.
- Every animation stops under `prefers-reduced-motion: reduce` and under `body.calm` (Calm also stops subpage rotation).
- Hover and press change colour only; no scale, no bounce.

## Accessibility
- Body text contrast ≥ 4.5:1 on `--tt-black` (all palette colours are 5.6:1 or more).
- `body.contrast` and `prefers-contrast: more`: no glow, ghosts or scanlines; pure black and white.
- Visually hidden plain-text mirror (`#mirror`, polite live region) and a visually hidden `h1`.
- Captions in `#caption` (role status, reserved height so nothing shifts).
- Full keyboard control; Escape stops the demo; visible focus ring `3px solid var(--focus)`.
- Buttons ≥ 44 px tall with text labels and `aria-label`; toggles use `aria-pressed`.

## Layout
- Mobile first: the grid scales by font size to fit the width; no horizontal scroll at 360 px.
- Keypad rows: fastext (4), digits (5 per row, 10 on wide screens), navigation (3 / 6), tools (Demo, Share, Calm, Contrast).
