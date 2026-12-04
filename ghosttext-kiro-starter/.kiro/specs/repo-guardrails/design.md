# Design — Repo guardrails

## Modules
- `scripts/lib/secrets.ts` (pure): `RULES`, `scanText`, `mask`, `looksBinary`, allow marker `secret-scan:allow`.
- `scripts/secret-scan.ts`: file selection (`git ls-files`, `--staged`, explicit files, or a .gitignore-aware walk
  before the first commit) and the `--hook` mode that reads the PreToolUse event from stdin.
- `scripts/check-design.ts`, `scripts/presubmit.ts`, `scripts/mcp-smoke.ts`.
- `.github/workflows/node.yml`: scan, lint, validate, test:report, build, ledger.

## Hooks (v1 JSON, `.kiro/hooks/`)
| File | Trigger | Action |
| --- | --- | --- |
| `secret-scan-pre-commit.json` | PreToolUse on `shell` | `tsx scripts/secret-scan.ts --hook`; exit 2 blocks the `git commit` |
| `design-system-check.json` | PostFileCreate and PostFileSave on `src/ui/` | agent prompt: run `npm run check:design`, fix against design-system.md |
| `test-lint-on-save.json` | PostFileSave on `src/`, `tests/`, `scripts/`, `tools/` | agent prompt: run `npm run lint` and `npm test`, fix the code |
| `ghost-ledger-sync.json` | PostFileSave on `tasks.md`, PostTaskExec | `npm run ledger` |
| `pre-submit.json` | Stop | agent prompt: when the session touched submission files, run `npm run presubmit` |

## Correctness properties
- **P17 (Req 1.1):** For any surrounding text, a synthetic secret of every rule kind placed on a line is reported for that rule on that line.
- **P18 (Req 1.3):** For any synthetic secret, no finding's snippet contains the secret, and scanning any text never throws.

## Why a Kiro hook and not only a git hook
The agent commits through its shell tool, so a PreToolUse hook sees the command before it runs and can block it.
A git hook would need `core.hooksPath` set on each clone; CI covers everyone else.
