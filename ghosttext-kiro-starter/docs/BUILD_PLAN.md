# Build plan (Kiroween 2026 final session)

Written Fri 4 Dec 2026, 23:50 IST (10:20 PT). Deadline 14:00 PT, so about 3.5 hours remain,
and the submitter still needs time for GitHub, Netlify, the video and the Devpost form.

## Inferred brief (the prompt's placeholders were empty)
- Project: GhostText, Teletext resurrected as a 40x24 text service for weak connections.
- Category: Resurrection.
- Stack: Vite + TypeScript (strict), no framework, Vitest + fast-check, service worker, Netlify.
- Audience: people on slow or unreliable mobile connections (India first: metros, helplines).
- Problem: the median mobile home page is 2,559 KB (HTTP Archive Web Almanac 2025,
  page-weight chapter). A GhostText page is capped at 2 KB.

## Phase 0 inventory
- Skills: ui-ux-pro-max, design, design-system, ui-styling, unslop, brand, banner-design, slides,
  agent-reach. Loaded and applied: ui-ux-pro-max, design-system, unslop, brand, banner-design.
- Power: postman. GhostText has no server API of its own (static pages.json + Open-Meteo), so no
  Postman collection was built.
- Sub-agents available in this session: semantic_reviewer only. The prompt's general-task-execution
  and validation agents do not exist here, so the "parallel sub-agents" work ran as parallel tool calls.
- MCP tools in this session: none. Project MCP config: `.kiro/settings/mcp.json`.
- Terminal: every command returns exit -1 with no output. docs/KIRO_USAGE.md records the cause:
  Windows Smart App Control blocks Kiro's `conpty.node`. Builds and tests must be run by hand.
- Kiro opened `d:\kiroween hackathon`, not the project folder, so the project's steering, hooks
  and MCP config are not active. Open `ghosttext-kiro-starter` itself as the workspace.

## Phase 1 findings
### A. Repo audit
1. `.github/workflows/ci.yml` is a Python "Antigravity" pipeline (pytest on a Node repo). On GitHub
   it would fail 4 matrix jobs with "no tests ran". Fix: keep it out of the repo.
2. `scripts/setup-project.ps1`, `scripts/antigravity-sync.*`, `scripts/ralph/` are personal tooling
   with `C:\Users\<name>` paths. Fix: gitignore with the other personal configs.
3. LIVE stays on screen forever if the user sits on page 200 (no refresh, tag never downgraded).
   Breaks "LIVE = fetched now". Fix: effectiveTag + periodic refresh.
4. First paint waits on a render-blocking Google Fonts stylesheet, and the screen is blank until
   pages.json arrives. Bad for the target audience. Fix: non-blocking font, "tuning in" state.
5. No-signal pack buttons say "Retry" but only navigate to the same page. Fix: reload.
6. Hooks use the legacy `.kiro.hook` format; IDE 1.x reads `.kiro/hooks/*.json` (v1 schema).
7. No security headers, no Node version pin for Netlify.
8. MCP server never smoke-tested.

### B. Competitors (Kiroween 2026 gallery and dev.to)
Teletext is crowded: Teletext Studio, Teletexto Geek, Page 888 Teletext Weather Alerts, CRYPTEXT,
"a news update now costs 1.9 KB", and in 2025 Resurrecting Teletext and Teletext Universe.
Most pitch nostalgia or "small pages". GhostText's opening: provenance. Data tags plus a ghost
effect that grows with data age, and a Ghost Ledger that traces every requirement to its task,
test and commit, shown as teletext pages and queryable over MCP.

### C. UX/design
Palette contrast passes (all body colours over 5:1 on #050507). Gaps: no tokens, no explicit calm
or high-contrast mode, no loading state, no visible h1, help text only. Direction: "signal decay".
The haunting is information: the older the data, the stronger the ghost. Effects are never the
only cue (tag and timestamp stay in text), and Calm and High-contrast modes switch them off.

### D. Kiro usage map
Specs per feature, v1 JSON hooks (test+lint on save, secret scan before git commit, design check on
new UI files, ledger sync on tasks.md save, pre-submit), steering (product, tech, design-system,
testing, structure, manual pre-submit), custom agents (planner, builder, reviewer, plus Crew JSON),
custom MCP server ghost-ledger-mcp, fast-check properties numbered globally P1..P18.

## Plan, in priority order
1. Hygiene: .gitignore, netlify.toml (headers, Node 22), CI, package scripts.
2. Specs first: ghost-ledger, signal-decay-ui, demo-mode, share-card, repo-guardrails.
3. Pure core + property tests: signal, settings, demo, card, ledger, secrets, MCP protocol.
4. Scripts: ledger, generate (ledger pages 810+), secret scan, design check, presubmit, MCP smoke.
5. UI: tokens, ghost levels, calm/contrast, loading state, tools row, share card, demo tour.
6. .kiro: steering, hooks, agents, MCP registration.
7. Docs: README, KIRO_USAGE, demo script, Devpost, blog, social, checklist, PBT log.
8. semantic_reviewer on all changes, one round of fixes, then hand over the commands to run.

## Status log
- 23:50 IST: inventory and audit done; plan written.
- Hygiene done: .gitignore (personal scripts + Python CI kept out), netlify.toml (CSP, headers,
  Node 22, tests before build), node.yml CI, package scripts.
- Core done: src/core/signal.ts, settings.ts, demo.ts, card.ts, ledger.ts.
- Scripts done: ledger-sources, ledger, generate (pages 810+), lib/secrets + secret-scan,
  check-design, presubmit, mcp-smoke. MCP: tools/ghost-ledger-mcp (protocol, tools, server),
  registered in .kiro/settings/mcp.json.
- Next: property tests, then UI, then .kiro specs/steering/hooks/agents, then docs.
- Tests written: ledger (P8-P10), mcp (P11), signal (P12-P13), settings (P14), demo (P15),
  card (P16), secrets (P17-P18).
- UI done: style.css tokens + ghost levels + calm/contrast, keypad tools row, prefs, share card,
  demo weather, main.ts wiring, index.html loading state.
- Next: content tweaks (100, 800), .kiro specs/steering/hooks/agents, docs, review.
- Specs written: ghost-ledger, signal-decay-ui, demo-mode, share-card, repo-guardrails (P8-P18 declared).
- Hooks (v1 JSON): test-lint-on-save, validate-content, secret-scan-pre-commit, design-system-check,
  ghost-ledger-sync, pre-submit (+ scripts/hooks/presubmit-gate.mjs). Legacy .kiro.hook files disabled.
- Next: steering, custom agents, Crew JSON, docs, review.
- Steering, agents (planner, builder, reviewer), Crew JSON, README, KIRO_USAGE, DEMO_SCRIPT, DEVPOST,
  BLOG_DRAFT, SOCIAL_POST, PRESUBMIT_CHECKLIST, PBT_LOG, SUBMISSION_KIT done.
- Next: semantic_reviewer on the whole change, one round of fixes, hand over commands.
- semantic_reviewer verdict NEEDS_CHANGES, no build or test breakers found by reading. Fixed once:
  reduced-motion rotation, demo stops on any key or button, commit hook scans staged + modified +
  untracked files, "Fetched" wording, newest-weather-request-wins, caption refit, share fallback to
  download, share card uses body tokens (High contrast), doc wording, 4 new example tests.
- Still unverified: nothing has been compiled or run (terminal blocked). The submitter runs the
  commands in docs/SUBMISSION_KIT.md step 1.
- 13:20 PT: submitter's local run passed 47/47 tests; production build includes every review fix;
  page 810 showed "21 passing, 0 failing". Deploy target switched to Render (render.yaml, .node-version).
  One local commit, no GitHub remote yet; push and Render setup need the submitter's accounts.
