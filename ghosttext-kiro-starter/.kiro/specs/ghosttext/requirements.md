# Requirements — GhostText

## Introduction
GhostText resurrects Teletext as a fast, low-bandwidth information service. Users navigate numbered
40×24 text pages with a keyboard, touch keypad or colored fastext keys. It works offline and is honest
about where each page's data comes from.

## Requirement 1: Fixed-grid pages
**User story:** As a user on a slow connection, I want every page to be a small fixed-size text screen,
so that it loads instantly and reads the same everywhere.

#### Acceptance Criteria
1. WHEN any page is rendered THEN the system SHALL produce exactly 24 rows of exactly 40 characters.
2. WHEN content needs more than the available body rows THEN the system SHALL split it into numbered subpages
   ("1/3") without losing any text.
3. WHEN a page is serialized THEN its payload SHALL be at most 2048 bytes.

## Requirement 2: Page-number navigation
**User story:** As a user, I want to type a page number or press a colored key, so that I can reach
information without menus or scrolling.

#### Acceptance Criteria
1. WHEN the user enters three digits THEN the system SHALL show that page.
2. IF the page does not exist THEN the system SHALL show a "Page not found" page that links back to 100, without error.
3. WHEN the user presses a fastext key (R/G/Y/C or the on-screen equivalent) THEN the system SHALL go to its linked page.
4. WHEN a page has subpages THEN the system SHALL rotate them every 8 seconds UNLESS the user pressed Hold.
5. WHEN the user presses the left/right arrows THEN the system SHALL go to the previous/next existing page.

## Requirement 3: Honest data
**User story:** As a user, I want to know whether what I'm reading is live, so that I can trust it appropriately.

#### Acceptance Criteria
1. WHEN a page is shown THEN its header SHALL display exactly one tag: LIVE, CACHED or SAMPLE.
2. WHEN a live fetch (weather) fails or the device is offline THEN the system SHALL show the last cached
   data tagged CACHED with the fetch time.
3. IF no cached data exists THEN the system SHALL show a clear "no signal" page rather than empty content.

## Requirement 4: Offline use
**User story:** As a user with an unreliable connection, I want the app to work offline.

#### Acceptance Criteria
1. WHEN the app has loaded once THEN the system SHALL serve the shell and the page pack with no network.
2. WHEN the device goes offline THEN the system SHALL remain fully navigable.

## Requirement 5: Page pack generation
**User story:** As the developer, I want pages generated and validated at build time, so that broken pages never ship.

#### Acceptance Criteria
1. WHEN `npm run generate` runs THEN the system SHALL produce `public/pages.json` deterministically from `/content`.
2. WHEN any generated page violates Requirement 1 THEN the generator SHALL fail with the page number and reason.

## Requirement 6: Spooky presentation
**User story:** As a judge or user, I want a memorable haunted-CRT look that never hurts readability.

#### Acceptance Criteria
1. WHEN a page changes THEN the system SHALL play a static-noise transition of at most 300 ms.
2. WHERE the user prefers reduced motion THEN the system SHALL disable all transitions and animation.
3. WHEN page 888 is opened THEN the system SHALL show the hidden "dead signal" easter egg.

## Requirement 7: Accessibility
**User story:** As a user with assistive technology, I want to use GhostText too.

#### Acceptance Criteria
1. WHEN a page is displayed THEN a visually hidden plain-text mirror SHALL expose the same content to screen readers.
2. WHEN using only a keyboard THEN every function SHALL be operable.

## Requirement 8: Reviewable build
**User story:** As a judge, I want to clone, run and test the project easily.

#### Acceptance Criteria
1. WHEN a reviewer runs `npm install && npm test` THEN all tests SHALL pass.
2. WHEN a reviewer runs `npm run dev` THEN the app SHALL start with no extra configuration or API keys.
