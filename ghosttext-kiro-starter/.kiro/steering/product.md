---
inclusion: always
---
# Product: GhostText

GhostText resurrects Teletext (1970s–2010s broadcast text pages) as a tiny, fast information service for
people on weak or unreliable connections. Kiroween 2026, Resurrection category.

## Why
The median mobile home page weighs 2,559 KB (HTTP Archive Web Almanac 2025). A GhostText page is capped at
2 KB, and the whole service, every page included, loads once and then works offline.

## Principles
- Every page is a fixed **40 columns × 24 rows** text screen and serializes to **≤ 2048 bytes**.
- Be honest about data: each page shows `LIVE`, `CACHED` or `SAMPLE`. LIVE means fetched in the last 10 minutes.
  Never present sample data as live, not even in the demo.
- The theme carries meaning: the older the data, the stronger the ghost image (see design-system.md).
- Provenance all the way down: the Ghost Ledger (page 810+) traces every acceptance criterion to its task,
  property test and commit.
- Page numbers are the interface: 100 index, 200 weather, 300 notices, 400 market prices, 500 transport,
  600 helplines, 700 learn, 800 about, 810+ Ghost Ledger, 888 hidden "dead signal" page.
- Spooky but useful: the Halloween skin never reduces readability; Calm and High contrast switch it off.
- No login, no account, no API key. Demo Mode (`#demo`) works offline with sample data.
- Scope discipline: a smaller feature set that works end to end beats more pages that half-work.
