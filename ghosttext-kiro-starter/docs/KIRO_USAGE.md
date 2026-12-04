# How Kiro was used

GhostText was built in two stretches. The first built the core service from one spec (ghosttext: layout,
renderer, navigation, weather, generator, UI, offline, MCP). The final session on 4 December 2026 added five
more specs (Ghost Ledger, signal decay UI, demo mode, share card, repo guardrails), the v1 hooks, custom
agents and a second MCP server. Sections marked **(you)** need facts only the submitter has.

## Surfaces: IDE, CLI, Web, Crew
| Surface | What it offers | What this project used |
| --- | --- | --- |
| Kiro IDE | specs view with task runner, steering, hooks panel, MCP panel, sub-agents | Everything below. All code and specs were written here. |
| Kiro CLI | the same `.kiro/hooks/*.json` and `.kiro/agents/*.md` files in a terminal session | The hook and agent files use the shared v1 schema so they work unchanged; not exercised in the CLI. |
| Kiro Web | prompt, stop, session-start and tool-use hooks in the browser | Not used. File-save and task hooks (most of ours) are IDE and CLI only. |
| Kiro Crew | several agents with their own models, prompts and tools working in parallel | `crew/agents/*.json` defines planner, builder and reviewer for Crew. Written, not run. |

## Specs (spec-driven, not vibe coding)
Six specs live in `.kiro/specs/`, each with EARS requirements, a design with numbered correctness properties
and a task list whose items link back to criteria (`_Requirements: 2.1–2.5_`).

| Spec | Criteria | Properties |
| --- | --- | --- |
| ghosttext (core) | 22 | P1–P7 |
| ghost-ledger | 15 | P8–P11 |
| signal-decay-ui | 12 | P12–P14 |
| demo-mode | 6 | P15 |
| share-card | 4 | P16 |
| repo-guardrails | 7 | P17–P18 |

What specs bought us that vibe coding would not have:
- **The spec found a bug in itself.** The core design said 22 body rows. Writing the renderer showed that the
  header row is exactly 40 characters, leaving no room for the "1/3" indicator Requirement 1.2 needs. The fix
  (21 body rows, title row with the indicator) is recorded in tasks.md.
- **An audit against the spec found an honesty bug.** Requirement 3 says LIVE means "fetched now". Reading
  `main.ts` against it showed that page 200 could sit on screen showing LIVE for hours. That became
  signal-decay-ui Requirement 1: LIVE turns into CACHED after 10 minutes and the page refetches.
- **Specs became part of the product.** The Ghost Ledger parses the specs, tests and git history and shows
  the trace on teletext page 810. If a design declares a property with no test, a test fails.

## Steering
- `product.md` (always): 40x24, 2048 bytes, honest tags, the "theme carries meaning" rule, no login.
- `tech.md` (always): no dependency without a reason (both MCP servers hand-roll JSON-RPC instead of pulling in
  an SDK), commit subjects as `<spec>#<task>`, CSP rule for new origins.
- `testing.md` (always): global property numbers, counterexamples go into `docs/PBT_LOG.md`.
- `structure.md` (always): where each kind of file lives.
- `design-system.md` (fileMatch `src/ui/**`): tokens, ghost levels, motion and accessibility rules. It loads
  only when UI files are in play, so it does not crowd the context for core work.
- `pre-submit.md` (manual): the `/pre-submit` slash command.

## Hooks (v1 JSON in `.kiro/hooks/`)
| Hook | Trigger | What it does |
| --- | --- | --- |
| test-lint-on-save | PostFileSave on `.ts` in src, tests, scripts, tools | asks the agent to run lint and tests and fix failures |
| validate-content | PostFileSave on `content/*.json` | asks the agent to run `validate:pages` and fix pages |
| secret-scan-pre-commit | PreToolUse on shell | runs the scanner on staged files when the command is `git commit`; exit 2 blocks it |
| design-system-check | PostFileCreate / PostFileSave in `src/ui` | asks the agent to run `check:design` and review against the design system |
| ghost-ledger-sync | PostFileSave on `tasks.md`, PostTaskExec | runs `npm run ledger` |
| pre-submit | Stop, with a confirm prompt gated by `scripts/hooks/presubmit-gate.mjs` | offers `npm run presubmit` after submission docs change |

The two IDE 0.x hooks (`*.kiro.hook`) are kept but disabled; the v1 files replace them.
**(you)** Note what the hooks caught when they fired (the hooks panel keeps a history).

## MCP
- `tools/mcp/server.ts` (ghosttext): `render_page` draws any page as the real 24x40 screen in chat, and
  `validate_page` checks a draft page before it is saved.
- `tools/ghost-ledger-mcp/` (ghost-ledger-mcp): `list_specs`, `trace_feature` and `coverage_report` over the same
  ledger that page 810 shows. The planner agent calls `trace_feature` to confirm every new criterion has a task.
Both are registered in `.kiro/settings/mcp.json`. Run `npm run mcp:smoke` to check them outside the IDE.
**(you)** Describe one time a tool answered something you would otherwise have looked up by hand.

## Custom agents
`.kiro/agents/planner.md` (writes only `.kiro/specs/**`), `builder.md` (one task at a time, test first, commit as
`<spec>#<task>`, asks before push or deploy) and `reviewer.md` (read-only; write access denied). Permissions are
capability rules, so the reviewer cannot edit files even by accident. Crew versions are in `crew/agents/`.

## Property-based testing
18 fast-check properties, P1–P18. Highlights:
- P1 (any page renders to exactly 24x40) is why `sanitize()` exists: an emoji counts as two UTF-16 units but
  fills one cell, so arbitrary Unicode would break the grid.
- P10 generates random specs and checks that every Ghost Ledger page still fits 40x24 and 2048 bytes. That is
  what forced the ledger to drop rows with a pointer to `docs/GHOST_LEDGER.md` instead of failing the build.
- P12 states the honesty rule directly: LIVE is shown only for data between 0 and 10 minutes old.
- P17 and P18 check that the secret scanner finds every kind of secret on the right line and never repeats one.
Bugs found by properties and by review are logged in `docs/PBT_LOG.md`.

## Powers
The Postman power was checked and not used: GhostText has no server API of its own (a static `pages.json`
plus Open-Meteo), so a collection would only test a third party.

## Sub-agents and parallel work
In the first stretch, three sub-agents built content, UI plus offline, and the MCP server in parallel, each with
a list of files it must not touch. In the final session only the `semantic_reviewer` sub-agent was available;
the investigation ran as parallel tool calls and the reviewer read the whole change at the end.

## Code review by Kiro
- First stretch: Kiro reviewed the sub-agents' output and fixed the "ghost" header effect, which used
  `#screen span:first-child` and so matched only the first coloured run on the whole screen.
- Final session: the `semantic_reviewer` sub-agent read every changed file against the specs and found four
  spec violations, all fixed before submission:
  1. Subpages still rotated under the OS reduced-motion setting (signal-decay-ui 3.1).
  2. The demo tour kept running on Space, Enter, letters and the Share/Calm/Contrast buttons (demo-mode 1.3).
  3. The commit hook scanned the staging area before `git add … && git commit` had staged anything (repo-guardrails 1.2).
  4. The weather body said "Live as of" under a header already downgraded to CACHED (signal-decay-ui 1.1).
  It also caught overlapping weather requests, a share failure that threw away the PNG, and a share card that
  ignored High contrast.

## What went badly
The agent's terminal tool returned no output in both stretches. Windows Smart App Control blocks unsigned
native `.node` files: it broke Kiro's terminal (`conpty.node`) and Vite's build (`rollup.win32-x64-msvc.node`).
Kiro switched Rollup to its WebAssembly build through an npm `overrides` entry. Because the agent could not run
commands, every build and test result in this repo was produced by the submitter running them by hand.
**(you)** Paste the first `npm run check` result here.
