import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { initialState, NavContext, NavEvent, NOT_FOUND, reduce } from '../src/core/nav';

const arbEvent: fc.Arbitrary<NavEvent> = fc.oneof(
  fc.integer({ min: -3, max: 12 }).map((digit) => ({ type: 'digit', digit }) as NavEvent),
  fc.integer({ min: -1, max: 5 }).map((index) => ({ type: 'fastext', index }) as NavEvent),
  fc.integer({ min: -100, max: 1100 }).map((page) => ({ type: 'goto', page }) as NavEvent),
  fc.constantFrom<NavEvent>(
    { type: 'prev' }, { type: 'next' }, { type: 'subprev' }, { type: 'subnext' },
    { type: 'hold' }, { type: 'tick' }, { type: 'back' },
  ),
);

const arbCtx: fc.Arbitrary<NavContext> = fc
  .tuple(
    fc.uniqueArray(fc.integer({ min: 100, max: 899 }), { maxLength: 12 }),
    fc.array(fc.integer({ min: 0, max: 999 }), { minLength: 4, maxLength: 4 }),
    fc.integer({ min: 0, max: 5 }),
  )
  .map(([pages, links, subs]) => ({
    pages,
    subpages: () => subs,
    links: () => links,
  }));

describe('navigation', () => {
  it('P5: never throws; current is always an existing page or NOT_FOUND', () => {
    fc.assert(
      fc.property(arbCtx, fc.integer({ min: 0, max: 999 }), fc.array(arbEvent, { maxLength: 60 }), (ctx, start, events) => {
        let s = initialState(start, ctx);
        for (const e of events) {
          s = reduce(s, e, ctx);
          expect(s.current === NOT_FOUND || ctx.pages.includes(s.current)).toBe(true);
          expect(s.buffer.length).toBeLessThan(3);
          if (s.current === NOT_FOUND) expect(typeof s.missing).toBe('number');
        }
      }),
    );
  });

  const ctx: NavContext = { pages: [100, 200, 300], subpages: (n) => (n === 200 ? 3 : 1), links: () => [100, 200, 300, 999] };

  it('three digits open a page; unknown pages show not-found', () => {
    let s = initialState(100, ctx);
    for (const d of [2, 0, 0]) s = reduce(s, { type: 'digit', digit: d }, ctx);
    expect(s.current).toBe(200);
    for (const d of [4, 5, 6]) s = reduce(s, { type: 'digit', digit: d }, ctx);
    expect(s.current).toBe(NOT_FOUND);
    expect(s.missing).toBe(456);
    s = reduce(s, { type: 'next' }, ctx);
    expect(s.current).toBe(100); // wraps past the last page
  });

  it('fastext, prev/next, hold and tick', () => {
    let s = initialState(100, ctx);
    s = reduce(s, { type: 'fastext', index: 1 }, ctx);
    expect(s.current).toBe(200);
    s = reduce(s, { type: 'tick' }, ctx);
    expect(s.sub).toBe(1);
    s = reduce(s, { type: 'hold' }, ctx);
    s = reduce(s, { type: 'tick' }, ctx);
    expect(s.sub).toBe(1);
    s = reduce(s, { type: 'prev' }, ctx);
    expect(s.current).toBe(100);
    s = reduce(s, { type: 'back' }, ctx);
    expect(s.current).toBe(200);
  });
});
