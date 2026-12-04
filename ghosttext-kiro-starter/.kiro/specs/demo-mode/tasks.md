# Implementation Plan — Demo Mode

- [x] 1. Tour data and step selection
  - `src/core/demo.ts`; property test P15.
  - _Requirements: 1.1, 1.4_

- [x] 2. Seeded sample weather
  - `src/sources/demo-weather.ts`, tagged SAMPLE; park and restore the real page 200.
  - _Requirements: 1.2, 1.5_

- [x] 3. Controls and captions
  - Demo/Stop button, `#demo` deep link, Escape, any input stops the tour; caption live region.
  - _Requirements: 1.1, 1.3, 1.6_

- [ ] 4. Record the demo video from `#demo`
  - _Requirements: 1.1_
