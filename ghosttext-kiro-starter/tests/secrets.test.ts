import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { ALLOW_MARKER, RULES, scanText } from '../scripts/lib/secrets';

// Synthetic secrets are assembled at runtime so this file never contains one literally.
const alnum = (n: number) => fc.stringMatching(new RegExp(`^[A-Za-z0-9]{${n}}$`));
const upper = (n: number) => fc.stringMatching(new RegExp(`^[A-Z0-9]{${n}}$`));
const kinds: Array<[string, fc.Arbitrary<string>]> = [
  ['AWS access key id', upper(16).map((s) => 'AK' + 'IA' + s)],
  ['Private key block', fc.constantFrom('RSA ', 'EC ', '').map((k) => '-----BEGIN ' + k + 'PRIVATE ' + 'KEY-----')],
  ['GitHub token', alnum(36).map((s) => 'gh' + 'p_' + s)],
  ['OpenAI-style key', alnum(30).map((s) => 's' + 'k-' + s)],
  ['Slack token', alnum(12).map((s) => 'xo' + 'xb-' + s)],
  ['Google API key', alnum(35).map((s) => 'AI' + 'za' + s)],
  ['Stripe live key', alnum(24).map((s) => 's' + 'k_li' + 've_' + s)],
  ['Hard-coded secret', alnum(16).map((s) => 'api' + '_key = "' + s + '"')],
  ['Personal home path', fc.stringMatching(/^[a-z]{3,10}$/).map((u) => 'C:' + '\\Users\\' + u + '\\project')],
];
const filler = fc.string({ maxLength: 30 }).filter((s) => !s.includes(ALLOW_MARKER));

describe('secret scan', () => {
  it('rule list matches the kinds under test', () => {
    expect(kinds.map(([k]) => k).sort()).toEqual(RULES.map((r) => r.name).sort());
  });

  it('P17: an embedded secret of every kind is found on its own line', () => {
    for (const [rule, secret] of kinds) {
      fc.assert(
        fc.property(fc.array(filler, { maxLength: 5 }), filler, filler, secret, (before, left, right, s) => {
          const text = [...before, `${left} ${s} ${right}`, 'tail'].join('\n');
          const hits = scanText(text, 'f.txt');
          expect(hits.some((h) => h.rule === rule && h.line === before.length + 1)).toBe(true);
        }),
        { numRuns: 40 },
      );
    }
  });

  it('P18: reports never repeat a secret, and scanning never throws', () => {
    for (const [, secret] of kinds) {
      fc.assert(
        fc.property(secret, (s) => {
          for (const h of scanText(` ${s} `)) expect(h.snippet.includes(s)).toBe(false);
        }),
        { numRuns: 30 },
      );
    }
    fc.assert(fc.property(fc.fullUnicodeString({ maxLength: 500 }), (t) => { scanText(t); }));
  });

  it('skips lines marked as documented examples', () => {
    const line = 'AK' + 'IA' + 'ABCDEFGHIJKLMNOP';
    expect(scanText(line).length).toBe(1);
    expect(scanText(`${line} // ${ALLOW_MARKER}`).length).toBe(0);
  });
});
