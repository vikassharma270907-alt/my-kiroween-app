# Requirements — Repo guardrails

## Introduction
The repository is public and judged. The audit found a personal home path in tool configs and a Python CI
pipeline that would fail on this Node project. These guardrails keep secrets, personal data and drift out of
the repo, using Kiro hooks for the agent and CI for everyone else.

## Requirement 1: No secrets or personal paths
**User story:** As the maintainer, I want commits checked for credentials and home-directory paths, so that
nothing private reaches a public repo.

#### Acceptance Criteria
1. WHEN `npm run scan:secrets` runs THEN the system SHALL scan git-tracked files (or, before the first commit, the files .gitignore keeps) for cloud keys, private keys, tokens, hard-coded secrets and personal home paths, and exit 1 listing file:line for each finding.
2. WHEN the Kiro agent runs `git commit` THEN a PreToolUse hook SHALL scan the staged files and block the commit (exit 2) if anything is found.
3. WHEN a finding is reported THEN the report SHALL mask the value and never print it in full.

## Requirement 2: Design-system check
**User story:** As a designer, I want new UI code checked against the design system, so that the look stays consistent.

#### Acceptance Criteria
1. WHEN a file is created or saved under `src/ui` THEN a hook SHALL run `npm run check:design`, which flags raw colours outside the token block, animation without reduced-motion and Calm guards, and removed focus outlines.

## Requirement 3: Pre-submit check
**User story:** As the submitter, I want one command that checks the Devpost requirements I can automate.

#### Acceptance Criteria
1. WHEN `npm run presubmit` runs THEN the system SHALL check the MIT license, that `.kiro` is present, committed and not ignored, the README live URL and video link, the secret scan, the page pack, and SHALL print the gzipped size of the build.

## Requirement 4: Continuous checks
**User story:** As a reviewer, I want every push checked the same way.

#### Acceptance Criteria
1. WHEN code is pushed THEN CI SHALL run the secret scan, typecheck and design check, page validation, tests with a JSON report, the build and the ledger.
2. WHEN a file is saved in the IDE THEN a hook SHALL run the typecheck, design check and tests and report failures to the agent.
