# Implementation Plan — Repo guardrails

- [x] 1. Keep personal tooling and the Python CI out of the repo
  - .gitignore entries for setup scripts, ralph scaffolding and `.github/workflows/ci.yml`.
  - _Requirements: 1.1, 4.1_

- [x] 2. Secret scanner and its PreToolUse hook
  - `scripts/lib/secrets.ts`, `scripts/secret-scan.ts`, hook `secret-scan-pre-commit`. Property tests P17 and P18.
  - _Requirements: 1.1, 1.2, 1.3_

- [x] 3. Design-system check and hook
  - _Requirements: 2.1_

- [x] 4. Pre-submit script and checklist
  - _Requirements: 3.1_

- [x] 5. CI and the test-and-lint hook
  - _Requirements: 4.1, 4.2_

- [ ] 6. First green CI run on GitHub
  - _Requirements: 4.1_
