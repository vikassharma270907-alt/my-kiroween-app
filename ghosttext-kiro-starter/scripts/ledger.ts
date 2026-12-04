/**
 * npm run ledger: writes docs/GHOST_LEDGER.md and prints a one-screen summary.
 * Run `npm run test:report` first to include PASS/FAIL results.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildLedger, ledgerMarkdown, rowStatus } from '../src/core/ledger';
import { ROOT } from './content';
import { loadLedgerInput } from './ledger-sources';

const ledger = buildLedger(loadLedgerInput());
const out = join(ROOT, 'docs', 'GHOST_LEDGER.md');
mkdirSync(join(ROOT, 'docs'), { recursive: true });
writeFileSync(out, ledgerMarkdown(ledger));

const statuses = ledger.rows.map(rowStatus);
const tested = ledger.rows.filter((r) => r.tests.length > 0).length;
console.log(`Ghost Ledger: ${ledger.specs.length} specs, ${ledger.rows.length} criteria, ${tested} with a property test.`);
console.log(`Tests: ${statuses.filter((s) => s === 'PASS').length} pass, ${statuses.filter((s) => s === 'FAIL').length} fail`
  + (ledger.reportPresent ? '' : ' (no reports/vitest.json: run npm run test:report)'));
if (ledger.problems.length) console.log(`Problems:\n- ${ledger.problems.join('\n- ')}`);
console.log('Wrote docs/GHOST_LEDGER.md');
