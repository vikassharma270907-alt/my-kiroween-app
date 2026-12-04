# Pre-submit checklist (deadline Fri 4 Dec 2026, 2:00 PM PT = Sat 5 Dec, 3:30 AM IST)

Run `npm run presubmit` first; it checks the starred items. Then tick the rest by hand.

## Repository
- [ ] * Public GitHub repo (not GitLab or Bitbucket), pushed, with `origin` set
- [ ] * MIT `LICENSE` at the root, and GitHub shows it in the About box
- [ ] * `.kiro/` committed (specs, steering, hooks, agents, settings) and not in `.gitignore`
- [ ] * Secret scan clean; `.mcp.json`, `.agents/`, `.vscode/`, setup scripts and `ci.yml` are not committed
- [ ] * `npm run check` green; `docs/GHOST_LEDGER.md` regenerated after `npm run test:report`
- [ ] GitHub Actions "GhostText checks" shows a green tick

## App
- [ ] * README has `Live demo: https://…` and the YouTube link; no TODO left
- [ ] Live URL opens in a private window; page 200 shows LIVE weather, 810 shows the ledger with PASS counts
- [ ] Offline: DevTools → Network → Offline, reload the live site; pages navigate, weather shows CACHED
- [ ] `#demo` plays the tour; any key stops it; page 200 says SAMPLE during the demo
- [ ] Calm stops all motion; DevTools "Emulate prefers-reduced-motion" does the same
- [ ] Contrast removes glow and ghosts; "Emulate prefers-contrast: more" does the same
- [ ] 360 px wide (DevTools device toolbar): no horizontal scroll, buttons at least 44 px tall
- [ ] Share opens the share sheet where the browser supports sharing files, and saves a PNG elsewhere
- [ ] Screen reader spot check: the mirror reads the page after each change

## Video and posts
- [ ] Video under 3:00, public on YouTube, shows the app running and how Kiro was used
- [ ] No copyrighted music (use silence, your own audio or a royalty-free track you are licensed to use)
- [ ] Blog post public on a third-party platform, says it was written for Kiroween 2026 (bonus)
- [ ] Social post starts with `#KiroweenHackathon26`, in your own words (bonus)

## Devpost form
- [ ] Category: Resurrection
- [ ] Description, Kiro write-up (link KIRO_USAGE.md), repo URL, live URL, video URL
- [ ] Student bonus fields only if every teammate is a student
- [ ] Save a draft early, then submit before 2:00 PM PT; there are no extensions
