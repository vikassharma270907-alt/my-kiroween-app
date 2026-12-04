/**
 * npm run presubmit: automated part of docs/PRESUBMIT_CHECKLIST.md. Exit 1 on any FAIL.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { buildLedger, ledgerPages } from '../src/core/ledger';
import { buildPack } from '../src/core/pack';
import { loadContent, ROOT } from './content';
import { loadLedgerInput } from './ledger-sources';

type Level = 'PASS' | 'WARN' | 'FAIL';
const results: Array<[Level, string]> = [];
const add = (level: Level, msg: string) => results.push([level, msg]);
const read = (p: string) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), 'utf8') : '');

function git(args: string[]): string | null {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 10000 }).trim();
  } catch {
    return null;
  }
}

// License
add(/MIT License/.test(read('LICENSE')) ? 'PASS' : 'FAIL', 'LICENSE is MIT and sits at the repo root');

// .kiro present and not ignored
const ignoresKiro = read('.gitignore').split(/\r?\n/).some((l) => /^\/?\.kiro(\/|\/\*)?\s*$/.test(l.trim()));
add(ignoresKiro ? 'FAIL' : 'PASS', '.kiro/ is not in .gitignore');
const specsDir = join(ROOT, '.kiro', 'specs');
const specs = existsSync(specsDir) ? readdirSync(specsDir).filter((d) => ['requirements.md', 'design.md', 'tasks.md'].every((f) => existsSync(join(specsDir, d, f)))) : [];
add(specs.length ? 'PASS' : 'FAIL', `.kiro/specs has ${specs.length} complete spec(s) (requirements, design, tasks)`);
const hooks = existsSync(join(ROOT, '.kiro', 'hooks')) ? readdirSync(join(ROOT, '.kiro', 'hooks')).filter((f) => f.endsWith('.json')) : [];
add(hooks.length ? 'PASS' : 'FAIL', `.kiro/hooks has ${hooks.length} v1 hook file(s)`);
add(existsSync(join(ROOT, '.kiro', 'steering')) ? 'PASS' : 'FAIL', '.kiro/steering exists');

// Git state
const tracked = git(['ls-files', '.kiro']);
if (tracked === null) add('WARN', 'Not a git repo yet: run git init, commit, and push to a public GitHub repo');
else add(tracked ? 'PASS' : 'FAIL', '.kiro/ is committed');
const remote = git(['remote', 'get-url', 'origin']);
if (tracked !== null) add(remote && /github\.com/.test(remote) ? 'PASS' : 'WARN', `origin is a GitHub repo${remote ? ` (${remote})` : ' (no origin set)'}`);
const dirty = git(['status', '--porcelain']);
if (dirty) add('WARN', 'Working tree has uncommitted changes');

// README facts only the submitter can fill in
const readme = read('README.md');
add(/live demo[^\n]*https:\/\/(?!localhost)[^\s)]+/i.test(readme) ? 'PASS' : 'WARN', 'README has a "Live demo: https://..." line');
add(/youtu\.?be/.test(readme) ? 'PASS' : 'WARN', 'README links the demo video (YouTube, public, under 3 minutes)');
add(/TODO/.test(readme) ? 'WARN' : 'PASS', 'README has no TODO markers left');

// Secrets: delegate to the scanner so the rules live in one place
try {
  execFileSync(process.execPath, ['--import', 'tsx', join(ROOT, 'scripts', 'secret-scan.ts')], { cwd: ROOT, stdio: 'pipe', timeout: 60000 });
  add('PASS', 'Secret scan found nothing');
} catch (e) {
  const out = String((e as { stderr?: unknown }).stderr ?? '').trim();
  add('FAIL', `Secret scan found problems:\n${out}`);
}

// Page pack
const loaded = loadContent();
const ledger = ledgerPages(buildLedger(loadLedgerInput()));
const { pack, errors } = buildPack([...loaded.raws, ...ledger]);
add(errors.length || loaded.errors.length ? 'FAIL' : 'PASS', `Page pack: ${pack.pages.length} valid pages, ${errors.length + loaded.errors.length} problem(s)`);

// Build size
const dist = join(ROOT, 'dist');
if (existsSync(dist)) {
  let raw = 0;
  let gz = 0;
  const walk = (d: string): void => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else {
        const buf = readFileSync(p);
        raw += statSync(p).size;
        gz += gzipSync(buf).length;
      }
    }
  };
  walk(dist);
  add('PASS', `dist/: ${(raw / 1024).toFixed(1)} KB raw, ${(gz / 1024).toFixed(1)} KB gzipped (whole app incl. every page)`);
} else add('WARN', 'No dist/ yet: run npm run build to measure the shipped size');

for (const [level, msg] of results) console.log(`${level.padEnd(4)}  ${msg}`);
console.log('\nManual: live URL opens in a private window, video is public and under 3:00 with no copyrighted music,');
console.log('Devpost category is Resurrection, blog and social URLs are public. See docs/PRESUBMIT_CHECKLIST.md.');
if (results.some(([l]) => l === 'FAIL')) process.exit(1);
