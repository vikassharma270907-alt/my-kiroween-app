/**
 * Minimal MCP (JSON-RPC 2.0 over stdio) message handling. Spec: .kiro/specs/ghost-ledger (Req 4.4).
 * Pure: one parsed message in, one reply object (or null for notifications) out. Never throws.
 */
export interface ToolResult {
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

export interface ToolDef {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  run(args: Record<string, unknown>): ToolResult;
}

export interface ServerInfo {
  name: string;
  version: string;
}

export type Reply = { jsonrpc: '2.0'; id: string | number | null } & ({ result: unknown } | { error: { code: number; message: string } });

export const DEFAULT_PROTOCOL = '2024-11-05';

export function text(t: string, isError = false): ToolResult {
  return isError ? { content: [{ type: 'text', text: t }], isError: true } : { content: [{ type: 'text', text: t }] };
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const ok = (id: Reply['id'], result: unknown): Reply => ({ jsonrpc: '2.0', id, result });
const err = (id: Reply['id'], code: number, message: string): Reply => ({ jsonrpc: '2.0', id, error: { code, message } });

/** Parses one stdio line; malformed JSON gets a -32700 reply. */
export function handleLine(line: string, tools: readonly ToolDef[], info: ServerInfo): Reply | null {
  let msg: unknown;
  try {
    msg = JSON.parse(line);
  } catch {
    return err(null, -32700, 'Parse error');
  }
  return handleMessage(msg, tools, info);
}

export function handleMessage(msg: unknown, tools: readonly ToolDef[], info: ServerInfo): Reply | null {
  try {
    if (!isObject(msg) || typeof msg.method !== 'string') {
      if (isObject(msg) && ('result' in msg || 'error' in msg)) return null; // a client response: ignore
      return err(null, -32600, 'Invalid Request');
    }
    if (!('id' in msg) || msg.id === undefined) return null; // notification: never answered
    const id: Reply['id'] = typeof msg.id === 'string' || typeof msg.id === 'number' ? msg.id : null;
    const params = isObject(msg.params) ? msg.params : {};

    switch (msg.method) {
      case 'initialize': {
        const v = params.protocolVersion;
        return ok(id, {
          protocolVersion: typeof v === 'string' && v ? v : DEFAULT_PROTOCOL,
          capabilities: { tools: {} },
          serverInfo: info,
        });
      }
      case 'ping':
        return ok(id, {});
      case 'tools/list':
        return ok(id, { tools: tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) });
      case 'tools/call': {
        const tool = tools.find((t) => t.name === params.name);
        if (!tool) return err(id, -32602, `Unknown tool: ${String(params.name)}`);
        try {
          return ok(id, tool.run(isObject(params.arguments) ? params.arguments : {}));
        } catch (e) {
          return ok(id, text(`tool failed: ${e instanceof Error ? e.message : String(e)}`, true));
        }
      }
      default:
        return err(id, -32601, `Method not found: ${msg.method}`);
    }
  } catch {
    return err(null, -32603, 'Internal error');
  }
}
