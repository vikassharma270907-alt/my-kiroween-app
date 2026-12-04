---
inclusion: always
---
# Repo structure

```
.kiro/                 specs, steering, hooks, agents, MCP settings (committed, never gitignored)
  specs/<feature>/     requirements.md (EARS), design.md (properties), tasks.md (_Requirements_ links)
  agents/              planner, builder, reviewer custom agents
crew/agents/           the same three agents as Kiro Crew JSON configs
content/               curated page content as JSON (sample/static pages)
public/pages.json      generated page pack (output of `npm run generate`, gitignored)
scripts/generate.ts    page pack generator (content + Ghost Ledger pages)
scripts/ledger*.ts     Ghost Ledger loader and `npm run ledger`
scripts/lib/secrets.ts secret scan rules; scripts/secret-scan.ts is the CLI and hook
scripts/check-design.ts, presubmit.ts, mcp-smoke.ts, hooks/presubmit-gate.mjs
src/core/              pure logic: layout, render, nav, pack, signal, settings, demo, card, ledger
src/sources/           data adapters (weather, demo weather)
src/ui/                DOM renderer, keypad, keys, prefs, share card, CRT skin (style.css tokens)
public/sw.js           service worker
tests/                 unit + property-based tests (P1–P18)
tools/mcp/             MCP server: render_page, validate_page
tools/ghost-ledger-mcp MCP server: list_specs, trace_feature, coverage_report
docs/                  KIRO_USAGE, GHOST_LEDGER (generated), PBT_LOG, submission kit
```
