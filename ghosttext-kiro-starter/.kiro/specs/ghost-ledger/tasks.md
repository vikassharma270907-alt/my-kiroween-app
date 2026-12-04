# Implementation Plan — Ghost Ledger

Status: implemented on 4 Dec 2026. The agent terminal was blocked by Windows Smart App Control in that session,
so `npm test` results are recorded by the submitter, not by the agent (see docs/PBT_LOG.md).

- [x] 1. Parsers for specs, tests, git log and the Vitest report
  - `parseRequirements`, `parseTasks`, `parseProperties`, `parseTests`, `parseGitLog`, `parseVitestReport`, `expandRefs`.
  - Property tests P8 and P9.
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2_

- [x] 2. Trace builder
  - `buildLedger`: link criteria to tasks, properties, tests (with status) and commits; collect problems.
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 3. Teletext pages 810+
  - `ledgerPages` with a 2048-byte budget; generator adds them before validation. Property test P10.
  - _Requirements: 3.1, 3.2, 3.4_

- [x] 4. Markdown ledger
  - `npm run ledger` writes `docs/GHOST_LEDGER.md`; CI runs it after the tests.
  - _Requirements: 3.3_

- [x] 5. ghost-ledger-mcp server
  - `tools/ghost-ledger-mcp/` (protocol, tools, server), registered in `.kiro/settings/mcp.json`. Property test P11.
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 6. Keep it fresh
  - Hook `ghost-ledger-sync`: regenerate on tasks.md save and after each spec task.
  - _Requirements: 3.3_

- [ ] 7. Verify on the deployed site
  - Open page 810 on the live URL; it should show PASS counts from the Render build's test report.
  - Notes: a local run on 4 Dec 2026 (13:05 PT) passed 47/47 tests and page 810 showed "21 passing, 0 failing".
  - _Requirements: 2.3, 3.1_
