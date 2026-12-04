---
inclusion: manual
---
# /pre-submit

Run the Kiroween 2026 pre-submit check and report each item as PASS, WARN or FAIL.

1. Run `npm run check` (lint, page validation, tests, secret scan). Stop and fix anything red.
2. Run `npm run test:report`, `npm run build`, `npm run ledger`, then `npm run presubmit`.
3. Read `docs/PRESUBMIT_CHECKLIST.md` and confirm the manual items with the user: public GitHub repo, MIT
   license visible in the About box, `.kiro/` committed, live URL works in a private window, video public and
   under 3:00 with no copyrighted music, Devpost category Resurrection, blog and social links public.
4. Use the ghost-ledger-mcp tool `coverage_report` and list any criterion with no task or no test, with the
   manual check that covers it.
5. Summarise what still blocks submission, most urgent first. Do not push, deploy or submit without asking.
