/**
 * ghost-ledger-mcp: stdio MCP server over the Ghost Ledger. Tools: list_specs, trace_feature, coverage_report.
 * stdout carries protocol messages only; logs go to stderr. Registered in .kiro/settings/mcp.json.
 */
import { createInterface } from 'node:readline';
import { buildLedger } from '../../src/core/ledger';
import { loadLedgerInput } from '../../scripts/ledger-sources';
import { handleLine } from './protocol';
import { ledgerTools } from './tools';

const info = { name: 'ghost-ledger-mcp', version: '1.0.0' };
const tools = ledgerTools(() => buildLedger(loadLedgerInput()));
const log = (m: string) => process.stderr.write(`[ghost-ledger-mcp] ${m}\n`);

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  if (!line.trim()) return;
  const reply = handleLine(line, tools, info);
  if (reply) process.stdout.write(JSON.stringify(reply) + '\n');
});
rl.on('close', () => process.exit(0));
process.on('uncaughtException', (e) => log(`uncaughtException: ${e.stack ?? String(e)}`));
log('ready');
