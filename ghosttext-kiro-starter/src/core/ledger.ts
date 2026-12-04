/**
 * Ghost Ledger: traces every acceptance criterion in .kiro/specs to the tasks, correctness properties,
 * tests and commits that cover it. Spec: .kiro/specs/ghost-ledger.
 * Pure: callers pass file contents in; nothing here reads the disk or runs git.
 */
import { checkPageLimits, checkPageShape, pageBytes } from './pack';
import { MAX_PAGE_BYTES, Page } from './types';

export interface SpecFiles {
  name: string; // folder name under .kiro/specs
  requirements?: string;
  design?: string;
  tasks?: string;
}
export interface TestFile { file: string; text: string }
export interface Commit { hash: string; date: string; subject: string }
export interface TestResult { title: string; status: 'passed' | 'failed' }

export interface LedgerInput {
  specs: SpecFiles[];
  tests: TestFile[];
  commits: Commit[];
  /** null when no vitest JSON report exists, so tests show as NOT RUN. */
  results: TestResult[] | null;
}

export interface Criterion { id: string; spec: string; ref: string; requirement: string; text: string }
export interface Task { spec: string; id: string; title: string; done: boolean; refs: string[] }
export interface Property { spec: string; id: string; refs: string[] }
export interface TestCase { file: string; name: string; property: string | null }
export type Status = 'PASS' | 'FAIL' | 'NOT RUN';

export interface TraceRow {
  criterion: Criterion;
  tasks: Task[];
  properties: Property[];
  tests: Array<TestCase & { status: Status }>;
  commits: Commit[];
}
export interface SpecSummary { name: string; criteria: number; tested: number; tasks: number; done: number }
export interface Ledger {
  rows: TraceRow[];
  specs: SpecSummary[];
  problems: string[];
  builtFrom: Commit | null;
  reportPresent: boolean;
}

// ---------- parsing ----------

/** Only real strings are parsed; anything else counts as empty (String() can throw on odd objects). */
const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const lines = (md: unknown): string[] => str(md).split(/\r?\n/);

/** "1.1, 2.1–2.3, 4.x, Req 5" -> ["1.1","2.1","2.2","2.3","4.*","5.*"]. Unknown tokens are ignored. Never throws. */
export function expandRefs(text: unknown): string[] {
  const out: string[] = [];
  for (const token of str(text).split(/[,;]|\band\b/)) {
    const t = token.trim().replace(/^req(?:uirements?)?\.?\s*/i, '');
    let m = /^(\d{1,4})\.(\d{1,4})\s*[-–—]\s*(?:(\d{1,4})\.)?(\d{1,4})$/.exec(t);
    if (m) {
      const req = Number(m[1]);
      const from = Number(m[2]);
      const to = Number(m[4]);
      if ((m[3] === undefined || Number(m[3]) === req) && to >= from && to - from < 50) {
        for (let i = from; i <= to; i++) out.push(`${req}.${i}`);
      }
      continue;
    }
    if ((m = /^(\d{1,4})\.(?:x|\*)$/i.exec(t))) out.push(`${Number(m[1])}.*`);
    else if ((m = /^(\d{1,4})\.(\d{1,4})$/.exec(t))) out.push(`${Number(m[1])}.${Number(m[2])}`);
    else if ((m = /^(\d{1,4})$/.exec(t))) out.push(`${Number(m[1])}.*`);
  }
  return [...new Set(out)];
}

const REQ_HEADING = /^##\s+Requirement\s+(\d{1,4})\b\s*[:.-]?\s*(.*)$/i;

/** Acceptance criteria from requirements.md ("## Requirement N: ..." then a numbered list). Ids are unique. */
export function parseRequirements(spec: string, md: unknown): Criterion[] {
  const out: Criterion[] = [];
  const seen = new Set<string>();
  let req: { n: number; title: string } | null = null;
  let inCriteria = false;
  let current: Criterion | null = null;
  for (const raw of lines(md)) {
    const line = raw.replace(/\t/g, '    ');
    const h = REQ_HEADING.exec(line);
    if (h) {
      req = { n: Number(h[1]), title: h[2].trim() };
      inCriteria = false;
      current = null;
      continue;
    }
    if (/^##\s/.test(line)) {
      req = null;
      inCriteria = false;
      current = null;
      continue;
    }
    if (/acceptance criteria/i.test(line)) {
      inCriteria = req !== null;
      current = null;
      continue;
    }
    if (!req || !inCriteria) continue;
    const c = /^\s{0,3}(\d{1,4})\.\s+(\S.*)$/.exec(line);
    if (c) {
      const ref = `${req.n}.${Number(c[1])}`;
      if (seen.has(ref)) {
        current = null;
        continue;
      }
      seen.add(ref);
      current = { id: `${spec}:${ref}`, spec, ref, requirement: req.title, text: c[2].trim() };
      out.push(current);
    } else if (current && /^\s+\S/.test(line)) {
      current.text += ' ' + line.trim();
    } else {
      current = null;
    }
  }
  return out;
}

/** Tasks from tasks.md ("- [x] 3. Title" plus "_Requirements: 1.1, 2.x_" lines). Ids are unique. */
export function parseTasks(spec: string, md: unknown): Task[] {
  const out: Task[] = [];
  const seen = new Set<string>();
  let current: Task | null = null;
  for (const line of lines(md)) {
    const t = /^\s*[-*]\s*\[([ xX~-])\]\s*(\d{1,4}(?:\.\d{1,4})*)\.?\s+(.*)$/.exec(line);
    if (t) {
      if (seen.has(t[2])) {
        current = null;
        continue;
      }
      seen.add(t[2]);
      current = { spec, id: t[2], title: t[3].trim(), done: t[1] === 'x' || t[1] === 'X', refs: [] };
      out.push(current);
      continue;
    }
    const r = /requirements?:\s*([^_\n]+)/i.exec(line);
    if (current && r) current.refs = [...new Set([...current.refs, ...expandRefs(r[1])])];
  }
  return out;
}

/** Correctness properties declared in design.md as "P<n> (Req ...)". */
export function parseProperties(spec: string, md: unknown): Property[] {
  const out: Property[] = [];
  const seen = new Set<string>();
  for (const m of str(md).matchAll(/\bP(\d{1,4})\s*\(\s*(Req[^)]*)\)/gi)) {
    const id = `P${Number(m[1])}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ spec, id, refs: expandRefs(m[2]) });
  }
  return out;
}

/** Test names from it()/test() calls. A name starting with "P<n>" covers property P<n>. */
export function parseTests(files: readonly TestFile[]): TestCase[] {
  const out: TestCase[] = [];
  for (const f of Array.isArray(files) ? files : []) {
    const text = str(get(f, 'text'));
    for (const m of text.matchAll(/\b(?:it|test)(?:\.(?:only|skip|concurrent))?\(\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
      const name = m[2];
      const p = /^P(\d{1,4})\b/.exec(name);
      out.push({ file: str(get(f, 'file')), name, property: p ? `P${Number(p[1])}` : null });
    }
  }
  return out;
}

/** `git log --pretty=format:%h%x09%aI%x09%s` output -> commits (newest first, as git prints them). */
export function parseGitLog(text: unknown): Commit[] {
  return lines(text)
    .map((l) => l.split('\t'))
    .filter((p) => p.length >= 3 && /^[0-9a-f]{4,40}$/i.test(p[0]))
    .map(([hash, date, ...rest]) => ({ hash: hash.slice(0, 7), date, subject: rest.join('\t') }));
}

function get(obj: unknown, key: string): unknown {
  try {
    return obj !== null && typeof obj === 'object' ? (obj as Record<string, unknown>)[key] : undefined;
  } catch {
    return undefined;
  }
}

/** Vitest JSON reporter output -> pass/fail per test title. Never throws. */
export function parseVitestReport(json: unknown): TestResult[] {
  const out: TestResult[] = [];
  const files = get(json, 'testResults');
  if (!Array.isArray(files)) return out;
  for (const f of files) {
    const cases = get(f, 'assertionResults');
    if (!Array.isArray(cases)) continue;
    for (const c of cases) {
      const title = get(c, 'title');
      const status = get(c, 'status');
      if (typeof title === 'string' && (status === 'passed' || status === 'failed')) out.push({ title, status });
    }
  }
  return out;
}

/** "ghost-ledger#2" style references in a commit subject. */
export function commitTaskRefs(subject: unknown): Array<{ spec: string; task: string }> {
  return [...str(subject).matchAll(/\b([a-z0-9][a-z0-9-]*)#(\d{1,4}(?:\.\d{1,4})*)\b/gi)].map((m) => ({
    spec: m[1].toLowerCase(),
    task: m[2],
  }));
}

// ---------- building ----------

function covers(refs: readonly string[], ref: string): boolean {
  const req = ref.split('.')[0];
  return refs.includes(ref) || refs.includes(`${req}.*`);
}

export function buildLedger(input: LedgerInput): Ledger {
  const problems: string[] = [];
  const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
  const specs = arr(get(input, 'specs')).filter((s): s is SpecFiles => typeof get(s, 'name') === 'string');
  const tests = parseTests(arr(get(input, 'tests')) as TestFile[]);
  const commits = arr(get(input, 'commits')).filter((c): c is Commit =>
    typeof get(c, 'hash') === 'string' && typeof get(c, 'date') === 'string' && typeof get(c, 'subject') === 'string');
  const rawResults = get(input, 'results');
  const results = Array.isArray(rawResults)
    ? rawResults.filter((r): r is TestResult => typeof get(r, 'title') === 'string' && (get(r, 'status') === 'passed' || get(r, 'status') === 'failed'))
    : null;

  const statusOf = (name: string): Status => {
    if (!results) return 'NOT RUN';
    const hits = results.filter((r) => r.title === name);
    if (hits.length === 0) return 'NOT RUN';
    return hits.some((r) => r.status === 'failed') ? 'FAIL' : 'PASS';
  };

  const rows: TraceRow[] = [];
  const summaries: SpecSummary[] = [];
  const declared = new Map<string, string>(); // property id -> spec

  for (const spec of specs) {
    if (spec.requirements === undefined) problems.push(`${spec.name}: requirements.md is missing`);
    const criteria = parseRequirements(spec.name, spec.requirements);
    const tasks = parseTasks(spec.name, spec.tasks);
    const props = parseProperties(spec.name, spec.design);
    if (spec.requirements !== undefined && criteria.length === 0) problems.push(`${spec.name}: no acceptance criteria found`);

    for (const p of props) {
      const other = declared.get(p.id);
      if (other) problems.push(`${p.id} is declared in both ${other} and ${spec.name}; property numbers must be global`);
      else declared.set(p.id, spec.name);
      if (!tests.some((t) => t.property === p.id)) problems.push(`${spec.name}: ${p.id} has no test named "${p.id}: ..."`);
    }
    const known = new Set(criteria.map((c) => c.ref));
    const reqs = new Set(criteria.map((c) => c.ref.split('.')[0]));
    for (const owner of [...tasks.map((t) => ({ what: `task ${t.id}`, refs: t.refs })), ...props.map((p) => ({ what: p.id, refs: p.refs }))]) {
      for (const r of owner.refs) {
        const ok = r.endsWith('.*') ? reqs.has(r.split('.')[0]) : known.has(r);
        if (!ok) problems.push(`${spec.name}: ${owner.what} refers to ${r}, which is not in requirements.md`);
      }
    }

    let tested = 0;
    for (const criterion of criteria) {
      const rowTasks = tasks.filter((t) => covers(t.refs, criterion.ref));
      const rowProps = props.filter((p) => covers(p.refs, criterion.ref));
      const ids = new Set(rowProps.map((p) => p.id));
      const rowTests = tests.filter((t) => t.property !== null && ids.has(t.property)).map((t) => ({ ...t, status: statusOf(t.name) }));
      const taskIds = new Set(rowTasks.map((t) => t.id));
      const rowCommits = commits.filter((c) =>
        commitTaskRefs(c.subject).some((r) => r.spec === spec.name.toLowerCase() && taskIds.has(r.task)));
      if (rowTests.length > 0) tested++;
      rows.push({ criterion, tasks: rowTasks, properties: rowProps, tests: rowTests, commits: rowCommits });
    }
    summaries.push({ name: spec.name, criteria: criteria.length, tested, tasks: tasks.length, done: tasks.filter((t) => t.done).length });
  }

  for (const t of tests) {
    if (t.property && !declared.has(t.property)) problems.push(`${t.file}: test "${t.name}" names ${t.property}, which no design.md declares`);
  }

  return { rows, specs: summaries, problems: [...new Set(problems)], builtFrom: commits[0] ?? null, reportPresent: results !== null };
}

/** Rolls a row's test statuses into one. */
export function rowStatus(row: TraceRow): Status {
  if (row.tests.some((t) => t.status === 'FAIL')) return 'FAIL';
  if (row.tests.some((t) => t.status === 'PASS')) return 'PASS';
  return 'NOT RUN';
}

// ---------- teletext pages (810+) ----------

export const LEDGER_INDEX_PAGE = 810;
const MAX_SPEC_PAGES = 9;

const cut = (s: string, n: number) => (s.length <= n ? s.padEnd(n) : s.slice(0, Math.max(0, n - 1)) + '+');
const list = (items: readonly string[], n: number) => cut(items.length ? items.join(',') : '-', n);

function fitBudget(page: Page, rows: string[], tail: string[]): Page {
  const keep = [...rows];
  let dropped = 0;
  const make = (): Page => ({
    ...page,
    body: [...keep, ...(dropped ? [`^M+${dropped} more rows in docs/GHOST_LEDGER.md`] : []), ...tail],
  });
  let p = make();
  while (keep.length > 0 && (pageBytes(p) > MAX_PAGE_BYTES || checkPageLimits(p).length > 0)) {
    keep.pop();
    dropped++;
    p = make();
  }
  return p;
}

/** Page 810 (summary) and one page per spec from 811. Every page passes the 40x24 and 2048-byte checks. */
export function ledgerPages(ledger: Ledger): Page[] {
  const specs = ledger.specs.slice(0, MAX_SPEC_PAGES);
  const fetchedAt = ledger.builtFrom && !Number.isNaN(Date.parse(ledger.builtFrom.date)) ? ledger.builtFrom.date : undefined;
  const stamp = fetchedAt ? { fetchedAt } : {};
  const total = ledger.rows.length;
  const tested = ledger.rows.filter((r) => r.tests.length > 0).length;
  const statuses = ledger.rows.map(rowStatus);
  const failing = statuses.filter((s) => s === 'FAIL').length;
  const passing = statuses.filter((s) => s === 'PASS').length;
  const first = specs.length ? LEDGER_INDEX_PAGE + 1 : LEDGER_INDEX_PAGE;

  const index: Page = {
    number: LEDGER_INDEX_PAGE,
    title: 'Ghost Ledger',
    tag: 'CACHED',
    ...stamp,
    body: [],
    fastext: [
      { label: 'Index', page: 100 },
      { label: 'About', page: 800 },
      { label: 'Specs', page: first },
      { label: 'Help', page: 600 },
    ],
  };
  const summary = [
    '^CEvery acceptance criterion in .kiro/specs, traced to its task, property test and commit.',
    '',
    '^Y=SPEC             CRIT TESTED  DONE',
    ...specs.map((s) => `^W=${cut(s.name, 16)} ${String(s.criteria).padStart(4)} ${String(s.tested).padStart(6)} ${`${s.done}/${s.tasks}`.padStart(5)}`),
  ];
  const tail = [
    '',
    `${tested === total ? '^G' : '^Y'}=${tested}/${total} criteria have a property test`,
    ledger.reportPresent ? `^${failing ? 'R' : 'G'}=${passing} passing, ${failing} failing` : '^Y=Tests not run at build time',
    ledger.builtFrom ? `^M=Built from ${ledger.builtFrom.hash} ${ledger.builtFrom.date.slice(0, 10)}` : '^M=No git history at build time',
    '',
    `^WPages ${first}-${first + Math.max(0, specs.length - 1)}: one page per spec.`,
  ];
  const pages: Page[] = [fitBudget(index, summary, tail)];

  specs.forEach((s, i) => {
    const number = LEDGER_INDEX_PAGE + 1 + i;
    const rows = ledger.rows.filter((r) => r.criterion.spec === s.name).map((r) => {
      const status = rowStatus(r);
      const color = status === 'FAIL' || r.tasks.length === 0 ? 'R' : status === 'PASS' ? 'G' : 'Y';
      const shown = status === 'NOT RUN' ? (r.tests.length ? 'NORUN' : '-') : status;
      return `^${color}=${cut(r.criterion.ref, 6)}${list(r.tasks.map((t) => t.id), 8)}${list(r.properties.map((p) => p.id), 10)}${cut(shown, 7)}${r.commits[0]?.hash ?? '-'}`;
    });
    const page: Page = {
      number,
      title: cut(`Ledger: ${s.name}`, 34).trimEnd(),
      tag: 'CACHED',
      ...stamp,
      body: [],
      fastext: [
        { label: 'Index', page: 100 },
        { label: 'Ledger', page: LEDGER_INDEX_PAGE },
        { label: 'Prev', page: i === 0 ? LEDGER_INDEX_PAGE : number - 1 },
        { label: 'Next', page: i === specs.length - 1 ? LEDGER_INDEX_PAGE : number + 1 },
      ],
    };
    pages.push(fitBudget(page, ['^Y=CRIT  TASKS   PROPS     TEST   COMMIT', ...rows], [
      '',
      '^G=Green: tested and passing',
      '^Y=Yellow: no test yet, or not run',
      '^R=Red: failing, or no task',
    ]));
  });

  return pages.filter((p) => checkPageShape(p).length === 0);
}

// ---------- markdown (docs/GHOST_LEDGER.md) ----------

const esc = (s: string) => s.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');

export function ledgerMarkdown(ledger: Ledger): string {
  const out: string[] = [
    '# Ghost Ledger',
    '',
    'Generated by `npm run ledger` from `.kiro/specs`, `tests/` and git history. Do not edit by hand.',
    'The same data is on teletext page 810 and in the `ghost-ledger-mcp` server.',
    '',
    `- Built from: ${ledger.builtFrom ? `\`${ledger.builtFrom.hash}\` (${ledger.builtFrom.date})` : 'no git history'}`,
    `- Test results: ${ledger.reportPresent ? '`reports/vitest.json`' : 'not run (run `npm run test:report` first)'}`,
    '',
    '| Spec | Criteria | With a property test | Tasks done |',
    '| --- | --- | --- | --- |',
    ...ledger.specs.map((s) => `| ${s.name} | ${s.criteria} | ${s.tested} | ${s.done}/${s.tasks} |`),
  ];
  for (const s of ledger.specs) {
    out.push('', `## ${s.name}`, '', '| Criterion | Text | Tasks | Properties | Tests | Status | Commits |', '| --- | --- | --- | --- | --- | --- | --- |');
    for (const r of ledger.rows.filter((x) => x.criterion.spec === s.name)) {
      out.push(`| ${r.criterion.ref} | ${esc(r.criterion.text)} | ${r.tasks.map((t) => t.id).join(', ') || '-'} | ${r.properties.map((p) => p.id).join(', ') || '-'} | ${esc(r.tests.map((t) => t.name).join('; ')) || '-'} | ${r.tests.length ? rowStatus(r) : '-'} | ${r.commits.map((c) => c.hash).join(', ') || '-'} |`);
    }
  }
  out.push('', '## Problems', '', ...(ledger.problems.length ? ledger.problems.map((p) => `- ${esc(p)}`) : ['None found.']), '');
  return out.join('\n');
}
