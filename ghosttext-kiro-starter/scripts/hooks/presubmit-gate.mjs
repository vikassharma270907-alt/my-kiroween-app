// confirmCommand for .kiro/hooks/pre-submit.json.
// Prints {"skip":true} unless README.md or a submission doc changed in the last 10 minutes;
// exiting 1 makes Kiro show the hook's static question instead.
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const GENERATED = new Set(['GHOST_LEDGER.md', 'BUILD_PLAN.md']);
const recent = (p) => {
  try {
    return Date.now() - statSync(p).mtimeMs < 10 * 60 * 1000;
  } catch {
    return false;
  }
};
let docs = [];
try {
  docs = readdirSync('docs').filter((f) => f.endsWith('.md') && !GENERATED.has(f)).map((f) => join('docs', f));
} catch {
  /* no docs folder */
}
if (['README.md', ...docs].some(recent)) process.exit(1);
process.stdout.write(JSON.stringify({ skip: true }));
