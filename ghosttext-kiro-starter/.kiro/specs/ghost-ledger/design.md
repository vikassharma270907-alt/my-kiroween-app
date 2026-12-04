# Design — Ghost Ledger

## Architecture
```
.kiro/specs/*/requirements.md ─┐
.kiro/specs/*/design.md ───────┤
.kiro/specs/*/tasks.md ────────┼─► scripts/ledger-sources.ts (disk + git, never throws)
tests/*.test.ts ───────────────┤        │
reports/vitest.json (optional) ┤        ▼
git log ───────────────────────┘   src/core/ledger.ts (pure) ─┬─► scripts/generate.ts  → pages 810+ in pages.json
                                                              ├─► scripts/ledger.ts    → docs/GHOST_LEDGER.md
                                                              └─► tools/ghost-ledger-mcp → list_specs, trace_feature, coverage_report
```
One pure module feeds all three outputs, so the page, the document and the MCP answers always agree.

## Conventions it relies on
- Criteria: `## Requirement N: Title`, then `#### Acceptance Criteria`, then a numbered list.
- Tasks: `- [x] 3. Title` with an indented `_Requirements: 1.1, 2.x, 3.1–3.3_` line.
- Properties: `P<n> (Req …)` in design.md. Numbers are global across specs (P1–P7 core, P8 onward new).
- Tests: the `it()` name starts with `P<n>:`.
- Commits: the subject names the task as `<spec>#<task>`, e.g. `ghost-ledger#3: ledger pages`.

## Data model (src/core/ledger.ts)
`Criterion {id, spec, ref, requirement, text}` · `Task {spec, id, title, done, refs}` ·
`Property {spec, id, refs}` · `TestCase {file, name, property}` · `TraceRow {criterion, tasks, properties, tests+status, commits}` ·
`Ledger {rows, specs (summaries), problems, builtFrom, reportPresent}`.

## Pages
- 810: one summary row per spec (criteria, with a test, tasks done), totals, build commit.
- 811+: one row per criterion: `CRIT TASKS PROPS TEST COMMIT`, green when tested and passing, yellow when not
  run or untested, red when failing or without a task. Rows that do not fit 2048 bytes are dropped with a
  pointer to the markdown file.
- Tag CACHED, `fetchedAt` = commit date, so signal decay makes an old build look old.

## MCP server
Hand-rolled JSON-RPC over stdio like `tools/mcp/server.ts`, no SDK (tech.md: no dependency without a reason).
`protocol.ts` is pure (`handleMessage`), `tools.ts` formats answers, `server.ts` wires stdin/stdout.
The ledger is rebuilt on every call so answers follow edits to the specs.

## Correctness properties
- **P8 (Req 1.2):** For any requirement number and range, `expandRefs("r.a–r.b")` returns exactly r.a … r.b; for any text it never throws and returns unique, well-formed refs.
- **P9 (Req 1.1, 1.3):** For any text or value, the parsers and `buildLedger` never throw, and criterion, task and property ids are unique.
- **P10 (Req 3.1, 3.2):** For any set of specs, every page from `ledgerPages` passes `checkPageShape` and `checkPageLimits` and is numbered 810–819.
- **P11 (Req 4.4):** For any JSON value or text line, the protocol handler never throws and returns either nothing or one reply with `jsonrpc: "2.0"` and exactly one of `result` or `error`.

## Error handling
Unreadable files count as empty and are reported in `problems`. No git or no report degrade to "no commits" and
"not run". A tool that throws returns an MCP error result instead of crashing the server.
