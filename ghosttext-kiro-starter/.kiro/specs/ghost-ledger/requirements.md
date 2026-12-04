# Requirements — Ghost Ledger

## Introduction
GhostText tells users where its data comes from (LIVE, CACHED, SAMPLE). The Ghost Ledger applies the same
honesty to the code: every acceptance criterion in `.kiro/specs` is traced to the tasks that built it, the
correctness properties that state it, the tests that check it and the commits that changed it. Judges and
contributors can read it on teletext page 810, in `docs/GHOST_LEDGER.md`, or ask Kiro through MCP.

## Requirement 1: Read the specs
**User story:** As a reviewer, I want every acceptance criterion collected automatically, so that the ledger
never drifts from the specs.

#### Acceptance Criteria
1. WHEN the ledger is built THEN the system SHALL read every `.kiro/specs/<name>/requirements.md` and list each acceptance criterion with the id `<name>:<requirement>.<criterion>`.
2. WHEN a tasks.md entry carries a `_Requirements: …_` line THEN the system SHALL link the task to each listed criterion, expanding ranges such as `2.1–2.5` and wildcards such as `2.x`.
3. IF a spec file is missing or malformed THEN the system SHALL skip what it cannot read, report the problem, and never throw.

## Requirement 2: Link the evidence
**User story:** As a reviewer, I want to see what proves each criterion, so that I can trust the claims.

#### Acceptance Criteria
1. WHEN a design.md declares a property as `P<n> (Req …)` THEN the system SHALL link that property to those criteria.
2. WHEN a test name starts with `P<n>` THEN the system SHALL link the test to property P<n>, and SHALL report a declared property that has no test.
3. WHERE a Vitest JSON report exists THEN the system SHALL show each linked test as PASS or FAIL; otherwise it SHALL show it as not run.
4. WHEN a commit subject contains `<spec>#<task>` THEN the system SHALL link the commit to that task.

## Requirement 3: Show the ledger
**User story:** As a judge, I want the ledger inside the product, so that the build story is part of the demo.

#### Acceptance Criteria
1. WHEN the page pack is generated THEN the system SHALL add page 810 (summary) and one page per spec from 811, each passing the 40x24 and 2048-byte checks.
2. IF a ledger page would exceed 2048 bytes THEN the system SHALL drop rows and point to `docs/GHOST_LEDGER.md` instead of failing the build.
3. WHEN `npm run ledger` runs THEN the system SHALL write `docs/GHOST_LEDGER.md` with the full matrix and the list of problems.
4. WHEN a ledger page is shown THEN its tag SHALL be CACHED with the date of the commit it was built from, because it is a snapshot.

## Requirement 4: Ask Kiro about it
**User story:** As a developer using Kiro, I want to query the ledger from chat, so that the agent can check
coverage before and after a change.

#### Acceptance Criteria
1. WHEN Kiro calls `list_specs` THEN the ghost-ledger-mcp server SHALL return each spec with its criteria, property-test and task counts.
2. WHEN Kiro calls `trace_feature` with a criterion id or a keyword THEN the server SHALL return the matching criteria with their tasks, properties, tests and commits.
3. WHEN Kiro calls `coverage_report` THEN the server SHALL list criteria with no property test, criteria with no task, failing tests and spec problems.
4. IF a request is malformed THEN the server SHALL answer with a JSON-RPC error (or stay silent for notifications) and keep running.
