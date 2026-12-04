---
inclusion: always
---
# Testing conventions

- Every correctness property in a spec's `design.md` is written `P<n> (Req …)` and gets one fast-check test
  whose name starts with `P<n>:`. Property numbers are global across specs (P1–P7 ghosttext, P8–P11 ghost-ledger,
  P12–P14 signal-decay-ui, P15 demo-mode, P16 share-card, P17–P18 repo-guardrails). The next one is P19.
- The Ghost Ledger test fails if a declared property has no test, or a test names an undeclared property.
- Prefer properties over hand-picked examples for anything that handles arbitrary text, numbers or input.
- Pure modules take `unknown` input where data crosses a trust boundary (storage, network, files) and never throw.
- When a property fails: fix the code, then add the shrunk counterexample as a regression example test, and
  log it in `docs/PBT_LOG.md` (date, property, counterexample, root cause, fix).
- `npm run test:report` writes `reports/vitest.json`; the ledger reads it for PASS/FAIL.
- Manual checks (offline mode, reduced motion, contrast, 360 px phone, share sheet) are listed in
  `docs/PRESUBMIT_CHECKLIST.md` and done before submission.
