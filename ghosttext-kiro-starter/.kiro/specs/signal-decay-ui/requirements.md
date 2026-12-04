# Requirements — Signal decay UI

## Introduction
The Halloween skin has to carry meaning, not decoration. In GhostText the haunting is information: the
older a page's data, the stronger its ghost image. The same feature closes an honesty gap found in the audit
(a LIVE tag could stay on screen for hours) and adds comfort modes, loading and error states and a mobile check.

## Requirement 1: Freshness stays honest
**User story:** As a user, I want LIVE to mean "fetched just now", so that I never act on stale numbers.

#### Acceptance Criteria
1. WHEN a LIVE page's data is older than 10 minutes THEN the system SHALL display it as CACHED.
2. WHILE page 200 is on screen THEN the system SHALL refetch the weather once its data is older than 10 minutes, and again when the tab becomes visible.

## Requirement 2: Decay that means something
**User story:** As a user, I want to see at a glance how old the data is, so that the spooky look helps me.

#### Acceptance Criteria
1. WHEN a page is shown THEN the system SHALL set a ghost level from its tag and data age: LIVE 0; SAMPLE 1; CACHED under 1 hour 1, under 24 hours 2, older or unknown 3.
2. WHEN a page is shown THEN the header tag and the body text SHALL state the freshness in words, so the effect is never the only cue.
3. WHEN pages 100 and 800 are shown THEN they SHALL explain the rule in one line: the more a page haunts, the older its data.

## Requirement 3: Comfort modes
**User story:** As a user who is sensitive to motion or needs strong contrast, I want to switch the effects off.

#### Acceptance Criteria
1. WHEN the user turns on Calm, or WHERE the system prefers reduced motion, THEN the system SHALL stop all animation, static noise, flicker and automatic subpage rotation.
2. WHEN the user turns on High contrast, or WHERE the system prefers more contrast, THEN the system SHALL remove glow, scanlines and ghost images and use pure black and white for the background and plain text.
3. WHEN the user changes a mode THEN the system SHALL remember it on this device, and SHALL fall back to the defaults if the stored value is unreadable.

## Requirement 4: Loading and error states
**User story:** As a user on a slow connection, I want to see that something is happening.

#### Acceptance Criteria
1. WHEN the app starts THEN the system SHALL show a "tuning in" screen before any script or data arrives.
2. IF the page pack cannot be loaded THEN the system SHALL show the no-signal page, and its coloured keys SHALL reload the app.
3. WHEN the app starts THEN first paint SHALL NOT wait for the web font; text appears in the fallback font and refits when VT323 loads.

## Requirement 5: Mobile
**User story:** As a phone user, I want the whole screen and keypad to fit.

#### Acceptance Criteria
1. WHEN the viewport is 360 px wide THEN the grid and controls SHALL fit without horizontal scrolling, and every button SHALL be at least 44 px tall.
