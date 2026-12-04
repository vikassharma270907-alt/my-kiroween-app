/**
 * GhostText MCP server (stdio, newline-delimited JSON-RPC 2.0), hand-rolled, no SDK.
 * Tools: render_page, validate_page. stdout carries protocol messages only; logs go to stderr.
 */
import { createInterface } from 'node:readline';
import { loadContent } from '../../scripts/content';
import { buildPack, checkPageShape, formatErrors, pageBytes } from '../../src/core/pack';
import { notFoundPage, renderPage } from '../../src/core/render';
import type { Page } from '../../src/core/types';

type Id = string | number | null;

interface ToolResult {
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

const DEFAULT_PROTOCOL = '2024-11-05';

function log(...args: unknown[]): void {
  process.stderr.write(`[ghosttext-mcp] ${args.map(String).join(' ')}\n`);
}

function send(msg: Record<string, unknown>): void {
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...msg }) + '\n');
}

function reply(id: Id, result: unknown): void {
  send({ id, result });
}

function fail(id: Id, code: number, message: string): void {
  send({ id, error: { code, message } });
}

function text(t: string, isError = false): ToolResult {
  return isError ? { content: [{ type: 'text', text: t }], isError: true } : { content: [{ type: 'text', text: t }] };
}

const TOOLS = [
  {
    name: 'render_page',
    description:
      'Render a GhostText page from content/*.json as the 24x40 Teletext screen (text only). Unknown page numbers show the "not on air" page.',
    inputSchema: {
      type: 'object',
      properties: {
        number: { type: 'integer', description: 'Page number, e.g. 100' },
        subpage: { type: 'integer', minimum: 1, default: 1, description: '1-based subpage index' },
      },
      required: ['number'],
      additionalProperties: false,
    },
  },
  {
    name: 'validate_page',
    description:
      'Validate a single page given as a JSON string: shape, 40x24 grid fit, subpage count and byte size. Links to other pages are not checked.',
    inputSchema: {
      type: 'object',
      properties: {
        json: { type: 'string', description: 'The page JSON as a string' },
      },
      required: ['json'],
      additionalProperties: false,
    },
  },
];

function renderTool(args: Record<string, unknown>): ToolResult {
  const number = args.number;
  if (typeof number !== 'number' || !Number.isInteger(number)) return text('number must be an integer', true);
  const subRaw = args.subpage === undefined ? 1 : args.subpage;
  if (typeof subRaw !== 'number' || !Number.isInteger(subRaw) || subRaw < 1) {
    return text('subpage must be an integer >= 1', true);
  }

  let page: Page;
  try {
    const { raws, names, errors: loadErrors } = loadContent();
    const { pack, errors } = buildPack(raws, names);
    for (const e of [...loadErrors, ...errors]) log(`content: P${e.page}: ${e.reason}`);
    page = pack.pages.find((p) => p.number === number) ?? notFoundPage(number);
  } catch (e) {
    return text(`could not load content: ${(e as Error).message}`, true);
  }

  const screen = renderPage(page, subRaw - 1, new Date());
  const [cur, total] = screen.subpage;
  if (subRaw > total) {
    return text(`page ${number} has ${total} subpage(s); requested ${subRaw}`, true);
  }
  const border = '+' + '-'.repeat(40) + '+';
  const lines = [border, ...screen.rows.map((r) => `|${r}|`), border];
  lines.push(`subpage ${cur}/${total}, ${pageBytes(page)} bytes, tag ${page.tag}`);
  return text(lines.join('\n'));
}

function validateTool(args: Record<string, unknown>): ToolResult {
  if (typeof args.json !== 'string') return text('json must be a string containing the page JSON', true);
  let parsed: unknown;
  try {
    parsed = JSON.parse(args.json);
  } catch (e) {
    return text(`invalid JSON: ${(e as Error).message}`, true);
  }

  const shape = checkPageShape(parsed);
  if (shape.length) return text('INVALID:\n' + shape.map((s) => `- ${s}`).join('\n'), true);

  // buildPack normalizes the page and runs checkPageLimits. A lone page cannot resolve
  // fastext links, so "links to missing page" errors are expected and dropped here.
  const { pack, errors } = buildPack([parsed]);
  const real = errors.filter((e) => !/links to missing page/.test(e.reason));
  if (real.length || pack.pages.length === 0) {
    return text('INVALID:\n' + (real.length ? formatErrors(real) : 'page rejected'), true);
  }
  const bytes = pageBytes(pack.pages[0]);
  return text(
    `OK: fits 40x24, ${bytes} bytes\n(note: fastext link targets were not checked; a single page cannot resolve links to other pages)`,
  );
}

function callTool(name: string, args: Record<string, unknown>): ToolResult | undefined {
  if (name === 'render_page') return renderTool(args);
  if (name === 'validate_page') return validateTool(args);
  return undefined;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function handle(line: string): void {
  let msg: unknown;
  try {
    msg = JSON.parse(line);
  } catch {
    fail(null, -32700, 'Parse error');
    return;
  }
  if (!isObject(msg) || typeof msg.method !== 'string') {
    // Responses from the client (no method) are ignored; anything else is an invalid request.
    if (isObject(msg) && ('result' in msg || 'error' in msg)) return;
    fail(null, -32600, 'Invalid Request');
    return;
  }

  const isNotification = !('id' in msg) || msg.id === undefined;
  const id: Id = typeof msg.id === 'string' || typeof msg.id === 'number' ? msg.id : null;
  const params = isObject(msg.params) ? msg.params : {};

  if (isNotification) return; // notifications (incl. notifications/initialized) never get replies

  switch (msg.method) {
    case 'initialize': {
      const v = params.protocolVersion;
      reply(id, {
        protocolVersion: typeof v === 'string' && v ? v : DEFAULT_PROTOCOL,
        capabilities: { tools: {} },
        serverInfo: { name: 'ghosttext', version: '1.0.0' },
      });
      return;
    }
    case 'ping':
      reply(id, {});
      return;
    case 'tools/list':
      reply(id, { tools: TOOLS });
      return;
    case 'tools/call': {
      const name = params.name;
      if (typeof name !== 'string') {
        fail(id, -32602, 'Invalid params: name is required');
        return;
      }
      const args = isObject(params.arguments) ? params.arguments : {};
      const result = callTool(name, args);
      if (!result) {
        fail(id, -32602, `Unknown tool: ${name}`);
        return;
      }
      reply(id, result);
      return;
    }
    default:
      fail(id, -32601, `Method not found: ${msg.method}`);
  }
}

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  if (!line.trim()) return;
  try {
    handle(line);
  } catch (e) {
    log('internal error:', (e as Error).stack ?? String(e));
    try {
      fail(null, -32603, 'Internal error');
    } catch {
      /* ignore */
    }
  }
});
rl.on('close', () => process.exit(0));
process.on('uncaughtException', (e) => log('uncaughtException:', e.stack ?? String(e)));
process.on('unhandledRejection', (e) => log('unhandledRejection:', String(e)));
log('ready');
