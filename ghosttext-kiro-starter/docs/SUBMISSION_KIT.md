# Submission kit

Deadline: Fri 4 Dec 2026, 2:00 PM PT (Sat 5 Dec, 3:30 AM IST). Budget about 90 minutes for steps 1-5.

## 1. Verify (PowerShell, in this folder)
```powershell
npm install
npm run check            # lint + design check, page validation, tests, secret scan
npm run test:report      # writes reports/vitest.json for the ledger
npm run build
npm run ledger           # writes docs/GHOST_LEDGER.md
npm run mcp:smoke        # optional: both MCP servers answer
npm run preview          # open http://localhost:4173/#demo and click around
```
If a property test fails, fast-check prints the counterexample: paste it into Kiro chat and log it in
`docs/PBT_LOG.md`.

## 2. Commit in small, traceable steps
Commit subjects name spec tasks as `<spec>#<task>`, so page 810 can link commits. Paste this whole block:
```powershell
git init -b main
git add LICENSE START_HERE.md tsconfig.json vite.config.ts package-lock.json public content/200-weather.json content/300-notices.json content/400-market.json content/500-transport.json content/600-helplines.json content/700-learn.json content/888-dead-signal.json src/core/types.ts src/core/layout.ts src/core/render.ts src/core/nav.ts src/core/pack.ts src/sources/weather.ts src/ui/screen.ts src/ui/keys.ts scripts/content.ts tools/mcp tests/arbitraries.ts tests/layout.test.ts tests/nav.test.ts tests/pack.test.ts tests/render.test.ts tests/weather.test.ts .kiro/specs/ghosttext .kiro/hooks/core-tests.kiro.hook .kiro/hooks/validate-content.kiro.hook
git commit -m "ghosttext#1 ghosttext#2 ghosttext#3 ghosttext#4 ghosttext#5 ghosttext#6 ghosttext#8 ghosttext#9: core teletext service"
git add .gitignore package.json netlify.toml .github/workflows/node.yml
git commit -m "repo-guardrails#1 repo-guardrails#5: keep personal tooling out, CI, Netlify headers"
git add scripts/lib/secrets.ts scripts/secret-scan.ts tests/secrets.test.ts .kiro/hooks/secret-scan-pre-commit.json
git commit -m "repo-guardrails#2: secret scanner and pre-commit hook"
git add scripts/check-design.ts scripts/presubmit.ts scripts/hooks .kiro/hooks/design-system-check.json .kiro/hooks/pre-submit.json .kiro/hooks/test-lint-on-save.json .kiro/hooks/validate-content.json docs/PRESUBMIT_CHECKLIST.md .kiro/specs/repo-guardrails
git commit -m "repo-guardrails#3 repo-guardrails#4: design check, pre-submit check, v1 hooks"
git add src/core/ledger.ts scripts/ledger-sources.ts scripts/ledger.ts scripts/generate.ts tests/ledger.test.ts .kiro/specs/ghost-ledger
git commit -m "ghost-ledger#1 ghost-ledger#2 ghost-ledger#3 ghost-ledger#4: Ghost Ledger and pages 810+"
git add tools/ghost-ledger-mcp tests/mcp.test.ts scripts/mcp-smoke.ts .kiro/settings/mcp.json .kiro/hooks/ghost-ledger-sync.json
git commit -m "ghost-ledger#5 ghost-ledger#6: ghost-ledger-mcp server and ledger sync hook"
git add src/core/signal.ts src/core/settings.ts src/ui/prefs.ts src/ui/style.css index.html content/100-index.json content/800-about.json tests/signal.test.ts tests/settings.test.ts .kiro/specs/signal-decay-ui
git commit -m "signal-decay-ui#1 signal-decay-ui#3 signal-decay-ui#4 signal-decay-ui#5 signal-decay-ui#6: signal decay and comfort modes"
git add src/core/demo.ts src/sources/demo-weather.ts tests/demo.test.ts .kiro/specs/demo-mode src/core/card.ts src/ui/share.ts tests/card.test.ts .kiro/specs/share-card
git commit -m "demo-mode#1 demo-mode#2 share-card#1 share-card#2: demo tour data and share card"
git add src/main.ts src/ui/keypad.ts
git commit -m "signal-decay-ui#2 demo-mode#3 share-card#3: wire freshness, demo and share into the UI"
git add .kiro/steering .kiro/agents crew README.md docs
git commit -m "docs: steering, custom agents, Kiro usage and submission kit"
git status               # must be clean; .mcp.json, .agents/, .vscode/ and ci.yml must NOT be listed
npm run test:report; npm run ledger
git add docs/GHOST_LEDGER.md
git commit -m "ghost-ledger#4: regenerate the ledger with commits and test results"
```
Short on time? `git init -b main; git add .; git status; git commit -m "GhostText for Kiroween 2026"` also works;
the ledger then shows no commit links.

## 3. Publish
```powershell
gh repo create ghosttext --public --source . --push --description "Teletext, resurrected. Kiroween 2026."
```
Render (primary host): dashboard.render.com → New → Blueprint → connect GitHub → pick this repo, branch `main`
→ Apply. `render.yaml` creates a free static site: `npm ci --include=dev && npm run test:report && npm run build`,
publish `dist`, Node 22 from `.node-version`, security headers, auto-deploy on every push. If the build fails on
a test and time is short, change `buildCommand` to `npm ci --include=dev && npm run build` and push.
`netlify.toml` is kept as an alternative host with the same build and headers.

## 4. Check
`npm run presubmit`, then the manual items in `docs/PRESUBMIT_CHECKLIST.md`. Put the live URL and the video link
in README ("Live demo: https://…") and push.

## 5. Video, posts, Devpost
- Script and shot list: `docs/DEMO_SCRIPT.md` (under 3:00, public on YouTube, no copyrighted music).
- Description: `docs/DEVPOST.md`. Kiro write-up: `docs/KIRO_USAGE.md`.
- Blog and social drafts: `docs/BLOG_DRAFT.md`, `docs/SOCIAL_POST.md`. Rewrite them in your own words; the bonus
  judges look for original insight.
- Devpost: category Resurrection, repo URL, live URL, video URL. Save a draft early, then submit.
