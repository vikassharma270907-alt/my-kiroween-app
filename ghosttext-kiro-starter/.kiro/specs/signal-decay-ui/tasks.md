# Implementation Plan — Signal decay UI

- [x] 1. Effective tag and ghost level (pure)
  - `src/core/signal.ts`; property tests P12 and P13.
  - _Requirements: 1.1, 2.1_

- [x] 2. Keep weather fresh while it is on screen
  - Refetch on the 60 s tick and on `visibilitychange` when older than 10 minutes.
  - _Requirements: 1.2_

- [x] 3. Ghost levels in CSS and the explanation on pages 100 and 800
  - `body[data-ghost]` tokens; content lines on 100 and 800.
  - _Requirements: 2.1, 2.2, 2.3_

- [x] 4. Calm and High contrast
  - `src/core/settings.ts` (P14), `src/ui/prefs.ts`, keypad buttons with `aria-pressed`, CSS media-query mirrors.
  - _Requirements: 3.1, 3.2, 3.3_

- [x] 5. Loading, no-signal and font states
  - "TUNING IN" first paint, reload from the no-signal page, non-blocking VT323.
  - _Requirements: 4.1, 4.2, 4.3_

- [x] 6. Design tokens and the design check
  - Three-layer tokens in style.css; `npm run check:design` enforces them.
  - _Requirements: 2.2, 3.1, 3.2_

- [ ] 7. Manual pass on a 360 px phone and with reduced motion and more contrast emulated in DevTools
  - _Requirements: 3.1, 3.2, 5.1_
