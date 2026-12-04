# Design — Share card

## Modules
- `src/core/card.ts` (pure): `cardLayout(w, h)` puts the grid on the left inside a 6% margin with 1:2 cells,
  and leaves a caption panel on the right.
- `src/ui/share.ts`: draws each cell with `fillText` in its palette colour, read from the CSS tokens with
  `getComputedStyle`, so there are no hard-coded colours. Then `navigator.share({files})` when
  `navigator.canShare` allows it, else a download link for `ghosttext-p<page>.png`.
- `src/main.ts`: Share button → `share()`; caption shows "Drawing…", "Shared.", "Saved …", "Share cancelled."
  or "Could not make the share card on this device."

## Card layout (1200x630)
Grid 440x552 at the left margin; panel on the right: GHOSTTEXT (pumpkin), "Teletext, resurrected",
"Page 200  LIVE", three fact lines, and the address at the bottom in yellow.

## Correctness properties
- **P16 (Req 1.4):** For any canvas from 320x168 to 4000x4000, the 40x24 grid lies inside the safe margin, cells are at least 1 px wide and at least as tall as wide, and the caption panel stays on the canvas.
