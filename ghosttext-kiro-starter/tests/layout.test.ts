import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { chunk, pad, paginate, wrap } from '../src/core/layout';

const nonWs = (s: string) => s.replace(/\s+/g, '');

describe('layout', () => {
  it('P2: wrap keeps every non-whitespace character, in order, and respects width', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 400 }), fc.integer({ min: 1, max: 60 }), (text, width) => {
        const lines = wrap(text, width);
        expect(nonWs(lines.join(''))).toBe(nonWs(text));
        for (const line of lines) expect(line.length).toBeLessThanOrEqual(width);
      }),
    );
  });

  it('P2 (unicode + long words): wrap at 40 columns', () => {
    fc.assert(
      fc.property(fc.array(fc.oneof(fc.fullUnicodeString({ maxLength: 90 }), fc.constant(' ')), { maxLength: 30 }), (parts) => {
        const text = parts.join(' ');
        const lines = wrap(text);
        expect(nonWs(lines.join(''))).toBe(nonWs(text));
        lines.forEach((l) => expect(l.length).toBeLessThanOrEqual(40));
      }),
    );
  });

  it('P3: joining all subpages from paginate gives back the original lines', () => {
    fc.assert(
      fc.property(fc.array(fc.string(), { maxLength: 200 }), fc.integer({ min: 1, max: 30 }), (lines, rows) => {
        const pages = paginate(lines, rows);
        expect(pages.length).toBeGreaterThanOrEqual(1);
        expect(pages.flat()).toEqual(lines);
        pages.forEach((p) => expect(p.length).toBeLessThanOrEqual(rows));
      }),
    );
  });

  it('pad always returns exactly width characters', () => {
    fc.assert(
      fc.property(fc.string(), fc.integer({ min: 0, max: 80 }), (s, w) => {
        expect(pad(s, w)).toHaveLength(w);
      }),
    );
  });

  it('chunk loses no text', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 300 }), (s) => {
        const parts = chunk(s, 40);
        expect(parts.join('')).toBe(s);
        parts.forEach((p) => expect(p.length).toBeLessThanOrEqual(40));
      }),
    );
  });

  it('examples', () => {
    expect(wrap('')).toEqual(['']);
    expect(wrap('hello world', 5)).toEqual(['hello', 'world']);
    expect(wrap('abcdefgh', 3)).toEqual(['abc', 'def', 'gh']);
    expect(paginate([])).toEqual([[]]);
  });
});
