/**
 * Builds public/pages.json from content/*.json plus the Ghost Ledger pages (810+).
 *   npm run generate         validate + write the pack
 *   npm run validate:pages   validate only (exit 1 with "P<page>: <reason>" lines)
 * Output is deterministic for a given commit: files are read in sorted order, pages sorted by number,
 * and the ledger is stamped with the commit date, not the wall clock.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildLedger, ledgerPages } from '../src/core/ledger';
import { buildPack, formatErrors } from '../src/core/pack';
import { loadContent, ROOT } from './content';
import { loadLedgerInput } from './ledger-sources';

const outFile = join(ROOT, 'public', 'pages.json');
const check = process.argv.includes('--check');

const loaded = loadContent();
const ledger = ledgerPages(buildLedger(loadLedgerInput()));
const { pack, errors } = buildPack([...loaded.raws, ...ledger], [...loaded.names, ...ledger.map((p) => `ledger-${p.number}`)]);
const all = [...loaded.errors, ...errors];

if (all.length) {
  console.error(`Page pack invalid (${all.length} problem${all.length === 1 ? '' : 's'}):\n${formatErrors(all)}`);
  process.exit(1);
}

if (check) {
  console.log(`OK: ${pack.pages.length} pages (${ledger.length} ledger) fit 40x24 and 2048 bytes.`);
} else {
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(pack) + '\n');
  console.log(`Wrote ${pack.pages.length} pages (${ledger.length} ledger) to public/pages.json`);
}
