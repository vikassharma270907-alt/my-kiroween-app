# Requirements — Share card

## Introduction
A teletext page is a small, striking image. The share card turns the current screen into a PNG for social
posts, so people can show a page instead of describing it.

## Requirement 1: Share the current page
**User story:** As a user, I want to share the page I am looking at, so that others can see it and find it.

#### Acceptance Criteria
1. WHEN the user presses Share THEN the system SHALL draw the current 40x24 screen into a 1200x630 PNG with the page number, the displayed data tag and the page's address.
2. WHERE the device can share files THEN the system SHALL open the share sheet; otherwise it SHALL download the PNG.
3. IF drawing or sharing fails or is cancelled THEN the system SHALL say so in the caption line and leave the app usable.
4. WHEN the card is drawn THEN it SHALL use the screen's colour tokens and keep the grid inside a safe margin.
