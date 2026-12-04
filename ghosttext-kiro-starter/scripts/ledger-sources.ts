/**
 * Collects Ghost Ledger inputs from disk and git. Shared by the generator, `npm run ledger`
 * and the ghost-ledger-mcp server. Every reader degrades to "empty" instead of throwing.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseGitLog, parseVitestReport } from '../src/core/ledger';
import type { Commit, LedgerInput, SpecFiles, TestFile, TestResult } from '../src/core/ledger';
import { ROOT } from './content';

export const REPORT_FILE = join(ROOT, 'reports', 'vitest.json');

function read(path: string): string | undefined {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return undefined;
  }
}

export function loadSpecs(root: string = ROOT): SpecFiles[] {
  const dir = join(root, '.kiro', 'specs');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()
    .map((name) => ({
      name,
      requirements: read(join(dir, name, 'requirements.md')),
      design: read(join(dir, name, 'design.md')),
      tasks: read(join(dir, name, 'tasks.md')),
    }));
}

export function loadTests(root: string = ROOT): TestFile[] {
  const dir = join(root, 'tests');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.test.ts'))
    .sort()
    .map((f) => ({ file: `tests/${f}`, text: read(join(dir, f)) ?? '' }));
}

export function loadCommits(root: string = ROOT, limit = 300): Commit[] {
  try {
    const out = execFileSync('git', ['log', '--no-merges', `-n${limit}`, '--pretty=format:%h%x09%aI%x09%s'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 5000,
    });
    return parseGitLog(out);
  } catch {
    return []; // no git, no repo yet, or no commits
  }
}

export function loadResults(file: string = REPORT_FILE): TestResult[] | null {
  const raw = read(file);
  if (raw === undefined) return null;
  try {
    return parseVitestReport(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function loadLedgerInput(root: string = ROOT): LedgerInput {
  return {
    specs: loadSpecs(root),
    tests: loadTests(root),
    commits: loadCommits(root),
    results: loadResults(join(root, 'reports', 'vitest.json')),
  };
}
