/**
 * Secret and privacy scanner rules. Spec: .kiro/specs/repo-guardrails (Req 1.1, 1.3).
 * Pure: text in, findings out. Values are masked so a report never repeats a secret.
 */
export interface Finding {
  file: string;
  line: number; // 1-based
  rule: string;
  snippet: string; // masked
}

interface Rule {
  name: string;
  re: RegExp; // must carry the g flag (used with matchAll)
}

export const RULES: readonly Rule[] = [
  { name: 'AWS access key id', re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { name: 'Private key block', re: /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/g },
  { name: 'GitHub token', re: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{22,})\b/g },
  { name: 'OpenAI-style key', re: /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{24,}/g },
  { name: 'Slack token', re: /\bxox[abposr]-[A-Za-z0-9-]{10,}/g },
  { name: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { name: 'Stripe live key', re: /\b(?:sk|rk)_live_[0-9A-Za-z]{20,}\b/g },
  { name: 'Hard-coded secret', re: /\b(?:api[_-]?key|secret|token|passw(?:or)?d)\b["']?\s*[:=]\s*["'][^"'\s$<{]{12,}["']/gi },
  { name: 'Personal home path', re: /\b[A-Za-z]:\\{1,2}Users\\{1,2}[^\\/\s"'`<>]+|\/(?:home|Users)\/[a-z][a-z0-9_.-]*\//g },
];

/** Shows the first 4 characters and the length, never the whole value. */
export function mask(value: string): string {
  const v = String(value);
  return `${v.slice(0, Math.min(4, Math.floor(v.length / 3)))}…(${v.length} chars)`;
}

/** Lines that carry this marker are skipped, for documented examples. */
export const ALLOW_MARKER = 'secret-scan:allow';

export function scanText(text: string, file = '<text>'): Finding[] {
  const findings: Finding[] = [];
  String(text ?? '').split(/\r?\n/).forEach((line, i) => {
    if (line.includes(ALLOW_MARKER)) return;
    for (const rule of RULES) {
      for (const m of line.matchAll(rule.re)) {
        findings.push({ file, line: i + 1, rule: rule.name, snippet: mask(m[0]) });
      }
    }
  });
  return findings;
}

/** True when the buffer looks binary (a NUL byte in the first 8 KB). */
export function looksBinary(buf: Uint8Array): boolean {
  const n = Math.min(buf.length, 8192);
  for (let i = 0; i < n; i++) if (buf[i] === 0) return true;
  return false;
}
