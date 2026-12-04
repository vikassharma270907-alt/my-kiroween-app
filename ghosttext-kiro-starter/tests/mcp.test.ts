import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { buildLedger } from '../src/core/ledger';
import { handleLine, handleMessage, type ToolDef } from '../tools/ghost-ledger-mcp/protocol';
import { ledgerTools } from '../tools/ghost-ledger-mcp/tools';

const ledger = buildLedger({
  specs: [{
    name: 'core',
    requirements: '## Requirement 1: Grid\n#### Acceptance Criteria\n1. WHEN a page renders THEN it SHALL be 40x24',
    tasks: '- [x] 1. Renderer\n  - _Requirements: 1.1_',
    design: '**P1 (Req 1.1):** always 24 rows',
  }],
  tests: [{ file: 'tests/r.test.ts', text: `${'it'}('P1: 24 rows', () => {});` }],
  commits: [],
  results: null,
});
const boom: ToolDef = { name: 'boom', description: 'always throws', inputSchema: { type: 'object' }, run: () => { throw new Error('kaput'); } };
const tools = [...ledgerTools(() => ledger), boom];
const info = { name: 'ghost-ledger-mcp', version: 'test' };

function wellFormed(reply: ReturnType<typeof handleMessage>): void {
  if (reply === null) return;
  expect(reply.jsonrpc).toBe('2.0');
  expect(('result' in reply ? 1 : 0) + ('error' in reply ? 1 : 0)).toBe(1);
}

describe('ghost-ledger-mcp protocol', () => {
  it('P11: any message gets null or exactly one well-formed reply, never an exception', () => {
    const arbRequest = fc.record({
      jsonrpc: fc.constant('2.0'),
      id: fc.oneof(fc.integer(), fc.string(), fc.constant(null)),
      method: fc.constantFrom('initialize', 'ping', 'tools/list', 'tools/call', 'nope'),
      params: fc.oneof(
        fc.anything(),
        fc.record({ name: fc.constantFrom('list_specs', 'trace_feature', 'coverage_report', 'boom', 'missing'), arguments: fc.anything() }),
      ),
    });
    fc.assert(fc.property(fc.oneof(fc.anything(), arbRequest), (msg) => wellFormed(handleMessage(msg, tools, info))));
    fc.assert(fc.property(fc.fullUnicodeString({ maxLength: 200 }), (line) => wellFormed(handleLine(line, tools, info))));
  });

  it('lists three ledger tools and traces a criterion', () => {
    const list = handleMessage({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, tools, info);
    expect(JSON.stringify(list)).toContain('trace_feature');
    const trace = handleMessage({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'trace_feature', arguments: { query: 'core:1.1' } } }, tools, info);
    const out = JSON.stringify(trace);
    expect(out).toContain('P1: 24 rows');
    expect(out).toContain('NOT RUN');
    expect(handleMessage({ jsonrpc: '2.0', method: 'notifications/initialized' }, tools, info)).toBeNull();
    const failed = handleMessage({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'boom' } }, tools, info);
    expect(JSON.stringify(failed)).toContain('kaput');
  });

  it('list_specs and coverage_report summarise the ledger', () => {
    const call = (name: string) => JSON.stringify(handleMessage({ jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name } }, tools, info));
    expect(call('list_specs')).toContain('core: 1 criteria, 1 with a property test, 1/1 tasks done');
    expect(call('coverage_report')).toContain('1 criteria, 1 with a property test');
  });
});
