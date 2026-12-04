/**
 * npm run mcp:smoke: starts each MCP server over stdio, runs initialize, tools/list and one tool call,
 * and checks the replies. Exit 1 if any server misbehaves.
 */
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { ROOT } from './content';

interface Probe {
  name: string;
  script: string;
  call: { name: string; arguments: Record<string, unknown> };
  expect: RegExp;
}

const probes: Probe[] = [
  { name: 'ghosttext', script: 'tools/mcp/server.ts', call: { name: 'render_page', arguments: { number: 100 } }, expect: /GHOSTTEXT/ },
  { name: 'ghost-ledger-mcp', script: 'tools/ghost-ledger-mcp/server.ts', call: { name: 'coverage_report', arguments: {} }, expect: /criteria/i },
];

function run(p: Probe): Promise<string | null> {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['--import', 'tsx', join(ROOT, p.script)], { cwd: ROOT, stdio: ['pipe', 'pipe', 'inherit'] });
    const replies = new Map<number, unknown>();
    const timer = setTimeout(() => finish('timed out after 20 s'), 20000);
    const finish = (err: string | null) => {
      clearTimeout(timer);
      child.kill();
      resolve(err);
    };
    child.on('error', (e) => finish(`could not start: ${e.message}`));
    createInterface({ input: child.stdout }).on('line', (line) => {
      try {
        const msg = JSON.parse(line) as { id?: number; result?: unknown; error?: { message?: string } };
        if (typeof msg.id !== 'number') return;
        if (msg.error) return finish(`request ${msg.id} failed: ${msg.error.message ?? 'error'}`);
        replies.set(msg.id, msg.result);
        if (replies.size === 3) {
          const text = JSON.stringify(replies.get(3));
          finish(p.expect.test(text) ? null : `unexpected tool output: ${text.slice(0, 200)}`);
        }
      } catch {
        finish(`stdout carried a non-JSON line: ${line.slice(0, 120)}`);
      }
    });
    const send = (m: Record<string, unknown>) => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n');
    send({ id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'smoke', version: '1' } } });
    send({ method: 'notifications/initialized' });
    send({ id: 2, method: 'tools/list' });
    send({ id: 3, method: 'tools/call', params: p.call });
  });
}

let failed = false;
for (const p of probes) {
  const err = await run(p);
  console.log(`${err ? 'FAIL' : 'PASS'}  ${p.name}${err ? `: ${err}` : ''}`);
  failed ||= err !== null;
}
process.exit(failed ? 1 : 0);
