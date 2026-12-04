import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  buildLedger, expandRefs, ledgerMarkdown, ledgerPages, parseGitLog, parseProperties, parseRequirements,
  parseTasks, parseTests, parseVitestReport, type LedgerInput,
} from '../src/core/ledger';
import { checkPageLimits, checkPageShape } from '../src/core/pack';
import { loadSpecs, loadTests } from '../scripts/ledger-sources';

const arbText = fc.string({ maxLength: 120 });
/** Builds fake test source without a literal call, so the repo's own ledger does not count fixtures as tests. */
const fakeTest = (name: string) => `${'it'}('${name}', () => {});`;

/** Random but well-formed spec folders, so the ledger has real rows to lay out. */
const arbSpec = fc.record({
  name: fc.stringMatching(/^[a-z][a-z0-9-]{0,24}$/),
  reqs: fc.array(fc.tuple(fc.string({ maxLength: 40 }), fc.array(arbText, { minLength: 1, maxLength: 8 })), { maxLength: 10 }),
  tasks: fc.array(fc.tuple(fc.boolean(), fc.string({ maxLength: 60 }), fc.string({ maxLength: 30 })), { maxLength: 12 }),
  props: fc.array(fc.tuple(fc.integer({ min: 1, max: 99 }), fc.string({ maxLength: 20 })), { maxLength: 6 }),
}).map(({ name, reqs, tasks, props }) => ({
  name,
  requirements: reqs.map(([title, crits], i) =>
    `## Requirement ${i + 1}: ${title}\n#### Acceptance Criteria\n${crits.map((c, j) => `${j + 1}. ${c}`).join('\n')}`).join('\n\n'),
  tasks: tasks.map(([done, title, refs], i) => `- [${done ? 'x' : ' '}] ${i + 1}. ${title}\n  - _Requirements: ${refs}_`).join('\n'),
  design: props.map(([n, refs]) => `- **P${n} (Req ${refs}):** something holds`).join('\n'),
}));

const arbInput: fc.Arbitrary<LedgerInput> = fc.record({
  specs: fc.uniqueArray(arbSpec, { selector: (s) => s.name, maxLength: 11 }),
  tests: fc.array(fc.record({ file: fc.string({ maxLength: 20 }), text: fc.array(fc.string({ maxLength: 40 }), { maxLength: 6 }).map((names) => names.map((n) => fakeTest(`P${n.length}: ${n.replace(/['\\]/g, '')}`)).join('\n')) }), { maxLength: 4 }),
  commits: fc.array(fc.record({ hash: fc.stringMatching(/^[0-9a-f]{7}$/), date: fc.constantFrom('2026-12-04T10:00:00+05:30', 'not a date'), subject: fc.string({ maxLength: 60 }) }), { maxLength: 6 }),
  results: fc.option(fc.array(fc.record({ title: fc.string({ maxLength: 40 }), status: fc.constantFrom<'passed' | 'failed'>('passed', 'failed') }), { maxLength: 8 }), { nil: null }),
});

describe('ghost ledger', () => {
  it('P8: expandRefs expands a range to exactly its criteria and never throws', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 99 }), fc.integer({ min: 1, max: 60 }), fc.integer({ min: 0, max: 49 }), fc.constantFrom('-', '–', '—'), (req, from, span, dash) => {
        const expected = Array.from({ length: span + 1 }, (_, i) => `${req}.${from + i}`);
        expect(expandRefs(`${req}.${from}${dash}${req}.${from + span}`)).toEqual(expected);
        expect(expandRefs(`Req ${req}.${from}${dash}${from + span}`)).toEqual(expected);
      }),
    );
    fc.assert(
      fc.property(fc.fullUnicodeString({ maxLength: 200 }), (s) => {
        const refs = expandRefs(s);
        expect(new Set(refs).size).toBe(refs.length);
        refs.forEach((r) => expect(r).toMatch(/^\d+\.(\d+|\*)$/));
      }),
    );
  });

  it('P9: parsers never throw on any text and ids are unique', () => {
    fc.assert(
      fc.property(fc.fullUnicodeString({ maxLength: 600 }), fc.anything(), (md, junk) => {
        const crits = parseRequirements('s', md);
        expect(new Set(crits.map((c) => c.id)).size).toBe(crits.length);
        const tasks = parseTasks('s', md);
        expect(new Set(tasks.map((t) => t.id)).size).toBe(tasks.length);
        const props = parseProperties('s', md);
        expect(new Set(props.map((p) => p.id)).size).toBe(props.length);
        parseTests([{ file: 'x', text: md }]);
        parseGitLog(md);
        parseVitestReport(junk);
        parseRequirements('s', junk);
        buildLedger(junk as LedgerInput);
      }),
    );
  });

  it('P10: every ledger page fits 40x24 and 2048 bytes, for any specs', () => {
    fc.assert(
      fc.property(arbInput, (input) => {
        const pages = ledgerPages(buildLedger(input));
        expect(pages.length).toBeGreaterThanOrEqual(1);
        for (const p of pages) {
          expect(checkPageShape(p)).toEqual([]);
          expect(checkPageLimits(p)).toEqual([]);
          expect(p.number).toBeGreaterThanOrEqual(810);
          expect(p.number).toBeLessThanOrEqual(819);
        }
      }),
      { numRuns: 60 },
    );
  });

  it('expands wildcards and links tasks, properties, tests, results and commits', () => {
    const ledger = buildLedger({
      specs: [{
        name: 'demo',
        requirements: '## Requirement 1: Tour\n#### Acceptance Criteria\n1. WHEN a THEN b\n2. WHEN c\n   THEN d',
        tasks: '- [x] 1. Build it\n  - _Requirements: 1.x_\n- [ ] 2. Polish\n  - _Requirements: 1.2_',
        design: '- **P42 (Req 1.2):** holds',
      }],
      tests: [{ file: 'tests/t.test.ts', text: fakeTest('P42: holds') }],
      commits: [{ hash: 'abc1234', date: '2026-12-04T10:00:00Z', subject: 'demo#2: polish' }],
      results: [{ title: 'P42: holds', status: 'passed' }],
    });
    expect(ledger.problems).toEqual([]);
    const row = ledger.rows.find((r) => r.criterion.ref === '1.2');
    expect(row?.criterion.text).toBe('WHEN c THEN d');
    expect(row?.tasks.map((t) => t.id)).toEqual(['1', '2']);
    expect(row?.tests.map((t) => t.status)).toEqual(['PASS']);
    expect(row?.commits.map((c) => c.hash)).toEqual(['abc1234']);
    expect(ledgerMarkdown(ledger)).toContain('| 1.2 | WHEN c THEN d | 1, 2 | P42 |');
  });

  it('reports failures, missing tests, and tags ledger pages CACHED with the commit date', () => {
    const many = Array.from({ length: 80 }, (_, i) => `${i + 1}. WHEN case ${i} THEN the system SHALL hold`).join('\n');
    const ledger = buildLedger({
      specs: [{
        name: 'big',
        requirements: `## Requirement 1: Many\n#### Acceptance Criteria\n${many}`,
        tasks: '- [ ] 1. All\n  - _Requirements: 1.x_',
        design: '**P90 (Req 1.1):** a · **P91 (Req 1.2):** b',
      }],
      tests: [{ file: 'tests/b.test.ts', text: fakeTest('P90: a') }],
      commits: [{ hash: 'def5678', date: '2026-12-04T12:00:00Z', subject: 'big#1: all' }],
      results: [{ title: 'P90: a', status: 'failed' }],
    });
    expect(ledger.problems.some((p) => p.includes('P91 has no test'))).toBe(true);
    expect(ledger.rows.find((r) => r.criterion.ref === '1.1')?.tests[0]?.status).toBe('FAIL');
    const pages = ledgerPages(ledger);
    expect(pages.map((p) => p.number)).toEqual([810, 811]);
    pages.forEach((p) => {
      expect(p.tag).toBe('CACHED');
      expect(p.fetchedAt).toBe('2026-12-04T12:00:00Z');
    });
    expect(pages[1].body.some((line) => /more rows in docs\/GHOST_LEDGER\.md/.test(line))).toBe(true);
  });

  it("the repo's own specs trace cleanly: every property has a test and every reference resolves", () => {
    const ledger = buildLedger({ specs: loadSpecs(), tests: loadTests(), commits: [], results: null });
    expect(ledger.problems).toEqual([]);
    expect(ledger.specs.map((s) => s.name)).toEqual(expect.arrayContaining(['ghosttext', 'ghost-ledger', 'signal-decay-ui', 'demo-mode', 'share-card', 'repo-guardrails']));
    const p1 = ledger.rows.find((r) => r.criterion.id === 'ghosttext:1.1');
    expect(p1?.properties.map((p) => p.id)).toContain('P1');
  });
});
