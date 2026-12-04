/**
 * ghost-ledger-mcp tools. Spec: .kiro/specs/ghost-ledger (Req 4.1-4.3).
 * Each tool takes a freshly built Ledger, so answers follow the specs as they are edited.
 */
import { rowStatus, type Ledger, type TraceRow } from '../../src/core/ledger';
import { text, type ToolDef, type ToolResult } from './protocol';

function describe(r: TraceRow): string {
  const tests = r.tests.length ? r.tests.map((t) => `    - ${t.name} [${t.status}] (${t.file})`).join('\n') : '    - none';
  return [
    `${r.criterion.id}  ${r.criterion.requirement}`,
    `  ${r.criterion.text}`,
    `  tasks: ${r.tasks.map((t) => `${t.id}${t.done ? ' (done)' : ''} ${t.title}`).join('; ') || 'none'}`,
    `  properties: ${r.properties.map((p) => p.id).join(', ') || 'none'}`,
    '  tests:',
    tests,
    `  commits: ${r.commits.map((c) => `${c.hash} ${c.subject}`).join('; ') || 'none'}`,
  ].join('\n');
}

export function listSpecs(ledger: Ledger): ToolResult {
  if (!ledger.specs.length) return text('No specs found under .kiro/specs.');
  const lines = ledger.specs.map((s) => `${s.name}: ${s.criteria} criteria, ${s.tested} with a property test, ${s.done}/${s.tasks} tasks done`);
  return text(lines.join('\n'));
}

/** query: a criterion id ("ghosttext:1.2" or "1.2") or words to search in criterion text, task titles and test names. */
export function traceFeature(ledger: Ledger, query: unknown): ToolResult {
  const q = typeof query === 'string' ? query.trim().toLowerCase() : '';
  if (!q) return text('query is required: a criterion id like "ghosttext:1.2" or a keyword like "offline"', true);
  const byId = ledger.rows.filter((r) => r.criterion.id.toLowerCase() === q || r.criterion.ref === q);
  const rows = byId.length ? byId : ledger.rows.filter((r) =>
    [r.criterion.text, r.criterion.requirement, ...r.tasks.map((t) => t.title), ...r.tests.map((t) => t.name)]
      .some((s) => s.toLowerCase().includes(q)));
  if (!rows.length) return text(`No criterion matches "${q}".`);
  return text(rows.slice(0, 12).map(describe).join('\n\n') + (rows.length > 12 ? `\n\n(${rows.length - 12} more not shown)` : ''));
}

export function coverageReport(ledger: Ledger): ToolResult {
  const untested = ledger.rows.filter((r) => r.tests.length === 0);
  const failing = ledger.rows.filter((r) => rowStatus(r) === 'FAIL');
  const noTask = ledger.rows.filter((r) => r.tasks.length === 0);
  const out = [
    `${ledger.rows.length} criteria, ${ledger.rows.length - untested.length} with a property test`
      + (ledger.reportPresent ? `, ${failing.length} failing.` : '. Test results: none (run npm run test:report).'),
    '',
    `Without a property test (${untested.length}; covered by manual checks or not yet):`,
    ...untested.map((r) => `- ${r.criterion.id} ${r.criterion.text.slice(0, 90)}`),
    '',
    `Without a task (${noTask.length}):`,
    ...noTask.map((r) => `- ${r.criterion.id}`),
  ];
  if (failing.length) out.push('', 'Failing:', ...failing.map((r) => `- ${r.criterion.id}`));
  if (ledger.problems.length) out.push('', 'Problems:', ...ledger.problems.map((p) => `- ${p}`));
  return text(out.join('\n'));
}

export function ledgerTools(load: () => Ledger): ToolDef[] {
  return [
    {
      name: 'list_specs',
      description: 'List the specs in .kiro/specs with criteria, property-test and task counts.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      run: () => listSpecs(load()),
    },
    {
      name: 'trace_feature',
      description: 'Trace a requirement to its tasks, correctness properties, tests (with PASS/FAIL when a report exists) and commits. Accepts a criterion id such as "ghosttext:3.2" or a keyword such as "offline".',
      inputSchema: {
        type: 'object',
        properties: { query: { type: 'string', description: 'Criterion id or keyword' } },
        required: ['query'],
        additionalProperties: false,
      },
      run: (args) => traceFeature(load(), args.query),
    },
    {
      name: 'coverage_report',
      description: 'Report criteria with no property test, criteria with no task, failing tests and spec problems.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      run: () => coverageReport(load()),
    },
  ];
}
