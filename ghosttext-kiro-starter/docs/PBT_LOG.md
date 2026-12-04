# Property-based testing log

Every bug a property test (or a review against a property) found, with the counterexample and the fix.
Rule from `.kiro/steering/testing.md`: fix the code, keep the counterexample as an example test, log it here.

| Date | Property | How it was found | Counterexample | Root cause | Fix |
| --- | --- | --- | --- | --- | --- |
| first stretch | P1 (24x40 for any page) | reasoning while writing the property | a title with an emoji | an emoji is 2 UTF-16 units but 1 cell | `sanitize()` maps non-ASCII to `?`; P1/P2 use `fullUnicodeString` |
| 4 Dec 2026 | P12 (LIVE only while fresh) | audit of main.ts against ghosttext Req 3 | page 200 opened, then left on screen for 3 hours | the tag was set once at fetch time and never re-checked | `effectiveTag()` at render time plus a refetch on the 60 s tick |
| 4 Dec 2026 | P9 (parsers never throw) | writing the property with `fc.anything()` | `{ toString: 0 }` as file content | `String(x)` throws when `toString` is not callable | parse only real strings (`str()` helper); filter commits and results by shape |
| 4 Dec 2026 | P10 (ledger pages fit) | writing the property with random specs | a spec with 80 criteria | one row per criterion overflows 2048 bytes | `fitBudget()` drops rows and points to `docs/GHOST_LEDGER.md` |
| 4 Dec 2026 | P12 (LIVE only while fresh) | semantic_reviewer sub-agent | LIVE page left open past 10 minutes | header downgraded to CACHED but the body still said "Live as of" | body now says "Fetched HH:MM" |
| 4 Dec 2026 | (no property) signal-decay-ui 3.1 | semantic_reviewer sub-agent | OS reduced motion on, page with 2 subpages | rotation checked only the Calm button | rotation also stops when `prefers-reduced-motion` matches |

The rows dated 4 Dec were caught while writing the properties or in review, before the first test run. The agent could not
run the suite in that session (see KIRO_USAGE.md), so failures from real runs are added below.

## Runs
**(you)** After `npm run test:report`, add any failing property here with the shrunk counterexample that
fast-check prints (`Counterexample: [...]`, plus the seed and path), then the fix.
