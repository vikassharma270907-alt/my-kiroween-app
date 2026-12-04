import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { buildPack, pageBytes } from '../src/core/pack';
import { renderPage } from '../src/core/render';
import { loadContent } from '../scripts/content';
import { arbPage } from './arbitraries';

describe('page pack', () => {
  it('P4: every page the generator ships is <= 2048 bytes and renders to 40x24', () => {
    fc.assert(
      fc.property(fc.array(fc.oneof(arbPage, fc.anything()), { maxLength: 12 }), (raws) => {
        const { pack } = buildPack(raws);
        for (const page of pack.pages) {
          expect(pageBytes(page)).toBeLessThanOrEqual(2048);
          const s = renderPage(page, 0, new Date(0));
          s.rows.forEach((r) => expect(r).toHaveLength(40));
        }
      }),
    );
  });

  it('is deterministic', () => {
    const { raws } = loadContent();
    expect(JSON.stringify(buildPack(raws).pack)).toBe(JSON.stringify(buildPack(raws).pack));
  });

  it('the real content in /content is valid', () => {
    const loaded = loadContent();
    const { pack, errors } = buildPack(loaded.raws, loaded.names);
    expect([...loaded.errors, ...errors]).toEqual([]);
    const numbers = pack.pages.map((p) => p.number);
    for (const n of [100, 200, 300, 400, 500, 600, 700, 800, 888]) expect(numbers).toContain(n);
  });

  it('reports the page number and reason for an oversize page', () => {
    const big = {
      number: 123, title: 'Big', tag: 'SAMPLE', body: ['x '.repeat(1500)],
      fastext: [1, 2, 3, 4].map(() => ({ label: 'Self', page: 123 })),
    };
    const { pack, errors } = buildPack([big]);
    expect(pack.pages).toEqual([]);
    expect(errors.some((e) => e.page === '123' && /bytes/.test(e.reason))).toBe(true);
  });
});
