/**
 * npm run scan:secrets [-- files...]   scan git-tracked files (or the given files)
 * npm run scan:secrets -- --staged     scan files staged for commit
 * tsx scripts/secret-scan.ts --hook    Kiro PreToolUse hook: reads the tool call from stdin and,
 *                                      when it is a `git commit`, scans staged files; exit 2 blocks it.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { ROOT } from './content';
import { looksBinary, scanText, type Finding } from './lib/secrets';

const MAX_BYTES = 1024 * 1024;
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'reports']);

function git(args: string[]): string[] | null {
  try {
    const out = execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 10000 });
    return out.split(/\r?\n/).filter(Boolean);
  } catch {
    return null;
  }
}

/** Minimal .gitignore support for the no-git fallback: plain names, dir/ entries and *.ext globs. */
function ignoredMatcher(): (path: string) => boolean {
  let rules: string[] = [];
  try {
    rules = readFileSync(join(ROOT, '.gitignore'), 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#') && !l.startsWith('!'));
  } catch {
    /* no .gitignore */
  }
  const res = rules.map((r) => {
    const body = r.replace(/^\//, '').replace(/\/$/, '');
    const glob = body.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*');
    return new RegExp(body.includes('/') ? `^${glob}(/|$)` : `(^|/)${glob}(/|$)`);
  });
  return (path) => res.some((re) => re.test(path));
}

function walk(dir: string, ignored: (p: string) => boolean, out: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, entry.name);
    const rel = relative(ROOT, abs).split(sep).join('/');
    if (SKIP_DIRS.has(entry.name) || ignored(rel)) continue;
    if (entry.isDirectory()) walk(abs, ignored, out);
    else if (entry.isFile()) out.push(rel);
  }
}

function trackedFiles(): string[] {
  const tracked = git(['ls-files']);
  if (tracked && tracked.length) return tracked;
  const out: string[] = [];
  walk(ROOT, ignoredMatcher(), out);
  return out;
}

export function scanFiles(files: readonly string[]): Finding[] {
  const findings: Finding[] = [];
  for (const rel of files) {
    const abs = join(ROOT, rel);
    try {
      if (!existsSync(abs) || statSync(abs).size > MAX_BYTES) continue;
      const buf = readFileSync(abs);
      if (looksBinary(buf)) continue;
      findings.push(...scanText(buf.toString('utf8'), rel));
    } catch {
      /* unreadable file: skip */
    }
  }
  return findings;
}

function report(findings: Finding[]): string {
  return findings.map((f) => `${f.file}:${f.line}  ${f.rule}  ${f.snippet}`).join('\n');
}

async function readStdin(): Promise<string> {
  if (process.stdin.isTTY) return '';
  const chunks: Buffer[] = [];
  for await (const c of process.stdin) chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(String(c)));
  return Buffer.concat(chunks).toString('utf8');
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.includes('--hook')) {
    let command = '';
    try {
      const event = JSON.parse((await readStdin()) || '{}') as { tool_input?: { command?: unknown } };
      command = typeof event.tool_input?.command === 'string' ? event.tool_input.command : '';
    } catch {
      /* not JSON: nothing to check */
    }
    if (!/\bgit\b[^\n]*\bcommit\b/.test(command)) process.exit(0);
    // The hook runs before the command, so `git add … && git commit`, `commit -a` and `commit <paths>` have not
    // staged anything yet. Scan everything that could be committed: staged, modified and untracked files.
    const candidates = new Set([
      ...(git(['diff', '--cached', '--name-only', '--diff-filter=ACMR']) ?? []),
      ...(git(['diff', '--name-only', '--diff-filter=ACMR']) ?? []),
      ...(git(['ls-files', '--others', '--exclude-standard']) ?? []),
    ]);
    const findings = scanFiles([...candidates]);
    if (findings.length) {
      process.stderr.write(`Commit blocked: possible secrets or personal paths in staged files.\n${report(findings)}\n`
        + 'Remove them (or mark a documented example with "secret-scan:allow") and commit again.\n');
      process.exit(2);
    }
    process.exit(0);
  }

  const staged = args.includes('--staged');
  const explicit = args.filter((a) => !a.startsWith('--'));
  const files = explicit.length ? explicit : staged ? git(['diff', '--cached', '--name-only', '--diff-filter=ACMR']) ?? [] : trackedFiles();
  const findings = scanFiles(files);
  if (findings.length) {
    console.error(`Secret scan: ${findings.length} finding(s) in ${files.length} files:\n${report(findings)}`);
    process.exit(1);
  }
  console.log(`Secret scan: no findings in ${files.length} files.`);
}

void main();
