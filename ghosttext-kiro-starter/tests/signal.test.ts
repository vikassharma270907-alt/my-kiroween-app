import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { dataAgeMs, effectiveTag, ghostLevel, LIVE_MAX_AGE_MS } from '../src/core/signal';
import { TAGS } from '../src/core/types';

const T0 = 1_700_000_000_000;
const arbTime = fc.integer({ min: 0, max: 4_000_000_000_000 });
const iso = (t: number) => new Date(t).toISOString();
const arbFetchedAt = fc.option(fc.oneof(arbTime.map(iso), fc.string({ maxLength: 30 })), { nil: undefined });

describe('signal decay', () => {
  it('P12: a page is shown LIVE only while its data is at most 10 minutes old', () => {
    fc.assert(
      fc.property(fc.constantFrom(...TAGS), arbFetchedAt, arbTime, (tag, fetchedAt, now) => {
        const page = { tag, fetchedAt };
        const shown = effectiveTag(page, new Date(now));
        if (tag !== 'LIVE') expect(shown).toBe(tag);
        if (shown === 'LIVE') {
          const age = dataAgeMs(page, new Date(now));
          expect(age).not.toBeNull();
          expect(age as number).toBeGreaterThanOrEqual(0);
          expect(age as number).toBeLessThanOrEqual(LIVE_MAX_AGE_MS);
        }
      }),
    );
  });

  it('P13: ghost level is 0-3, 0 for fresh LIVE data, and never fades as data ages', () => {
    fc.assert(
      fc.property(fc.constantFrom(...TAGS), arbTime, fc.integer({ min: 0, max: 1e10 }), fc.integer({ min: 0, max: 1e10 }), (tag, t, a, b) => {
        const page = { tag, fetchedAt: iso(t) };
        const [early, late] = a <= b ? [a, b] : [b, a];
        const l1 = ghostLevel(page, new Date(t + early));
        const l2 = ghostLevel(page, new Date(t + late));
        expect([0, 1, 2, 3]).toContain(l1);
        expect(l1).toBeLessThanOrEqual(l2);
        if (tag === 'LIVE' && early <= LIVE_MAX_AGE_MS) expect(l1).toBe(0);
      }),
    );
  });

  it('examples', () => {
    const live = { tag: 'LIVE' as const, fetchedAt: iso(T0) };
    expect(effectiveTag(live, new Date(T0 + 60_000))).toBe('LIVE');
    expect(effectiveTag(live, new Date(T0 + LIVE_MAX_AGE_MS + 1))).toBe('CACHED');
    expect(effectiveTag({ tag: 'LIVE' }, new Date(T0))).toBe('CACHED');
    expect(ghostLevel({ tag: 'CACHED', fetchedAt: iso(T0) }, new Date(T0 + 2 * 3600_000))).toBe(2);
    expect(ghostLevel({ tag: 'CACHED' }, new Date(T0))).toBe(3);
    expect(ghostLevel({ tag: 'SAMPLE' }, new Date(T0))).toBe(1);
  });
});
