import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { notFoundPage, renderPage } from '../src/core/render';
import { TAGS } from '../src/core/types';
import type { Page } from '../src/core/types';
import { arbPage } from './arbitraries';

const arbDate = fc.date({ min: new Date(-1e13), max: new Date(1e13) });

describe('renderPage', () => {
  it('P1: always 24 rows of exactly 40 characters, with matching colour grid', () => {
    fc.assert(
      fc.property(arbPage, fc.integer({ min: -50, max: 50 }), arbDate, (page, sub, now) => {
        const s = renderPage(page, sub, now);
        expect(s.rows).toHaveLength(24);
        s.rows.forEach((r) => expect(r).toHaveLength(40));
        expect(s.colors).toHaveLength(24);
        s.colors.forEach((c) => expect(c).toHaveLength(40));
        expect(s.subpage[0]).toBeGreaterThanOrEqual(1);
        expect(s.subpage[0]).toBeLessThanOrEqual(s.subpage[1]);
      }),
    );
  });

  it('P1: survives malformed pages (missing fields)', () => {
    fc.assert(
      fc.property(fc.anything(), (junk) => {
        const s = renderPage(junk as Page);
        expect(s.rows).toHaveLength(24);
        s.rows.forEach((r) => expect(r).toHaveLength(40));
      }),
    );
  });

  it('P6: header shows exactly one of LIVE / CACHED / SAMPLE', () => {
    fc.assert(
      fc.property(arbPage, arbDate, (page, now) => {
        const header = renderPage(page, 0, now).rows[0];
        const found = TAGS.filter((t) => header.includes(t));
        expect(found).toEqual([page.tag]);
      }),
    );
  });

  it('header example', () => {
    const page: Page = { ...notFoundPage(123), number: 100, tag: 'LIVE' };
    const header = renderPage(page, 0, new Date(2026, 11, 4, 14, 5)).rows[0];
    expect(header).toBe('P100 GHOSTTEXT  LIVE    Fri 04 Dec 14:05');
  });

  it('long body is split into numbered subpages without losing text', () => {
    const body = Array.from({ length: 30 }, (_, i) => `line ${i}`);
    const page: Page = { ...notFoundPage(1), body };
    const a = renderPage(page, 0, new Date(0));
    const b = renderPage(page, 1, new Date(0));
    expect(a.subpage).toEqual([1, 2]);
    expect(a.rows[1].endsWith(' 1/2')).toBe(true);
    const text = [...a.rows.slice(2, 23), ...b.rows.slice(2, 23)].map((r) => r.trim()).filter(Boolean);
    expect(text).toEqual(body);
  });
});
