# Requirements — Demo Mode

## Introduction
Judges have minutes, not hours. Demo Mode plays a short guided tour of GhostText with one click, using seeded
sample data so it works offline and never depends on a live API. There is no login anywhere in GhostText.

## Requirement 1: One-click tour
**User story:** As a judge, I want a guided tour with no setup, so that I see the key ideas in under a minute.

#### Acceptance Criteria
1. WHEN the user presses Demo or opens the app at `#demo` THEN the system SHALL visit pages 100, 200, 600, 888, 810 and 100, one step every 5 seconds, with a caption for each step.
2. WHEN the tour shows page 200 THEN the system SHALL use built-in sample readings tagged SAMPLE, and SHALL restore the real weather page when the tour ends.
3. WHEN the user presses any key or keypad button, Stop or Escape during the tour THEN the system SHALL stop the tour and apply that input.
4. IF a tour page does not exist in the page pack THEN the system SHALL skip it.
5. WHEN a judge opens the app THEN the demo SHALL need no login, account or API key.
6. WHEN a caption changes THEN the system SHALL announce it through a polite live region.
