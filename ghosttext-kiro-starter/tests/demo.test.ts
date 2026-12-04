import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { TOUR, tourSteps, type TourStep } from '../src/core/demo';
import { notFoundPage, renderPage } from '../src/core/render';
import { demoWeatherPage } from '../src/sources/demo-weather';

const arbStep: fc.Arbitrary<TourStep> = fc.record({ page: fc.integer({ min: 100, max: 899 }), caption: fc.string({ maxLength: 40 }) });

describe('demo tour', () => {
  it('P15: only available pages, in tour order, never the same page twice in a row', () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 100, max: 899 }), { maxLength: 20 }), fc.array(arbStep, { maxLength: 20 }), (available, tour) => {
        const steps = tourSteps(available, tour);
        steps.forEach((s) => expect(available).toContain(s.page));
        steps.forEach((s, i) => { if (i > 0) expect(s.page).not.toBe(steps[i - 1].page); });
        let cursor = 0;
        for (const s of steps) {
          const at = tour.indexOf(s, cursor);
          expect(at).toBeGreaterThanOrEqual(cursor);
          cursor = at + 1;
        }
      }),
    );
  });

  it('demo weather is honest sample data that fits the grid', () => {
    const page = demoWeatherPage({ ...notFoundPage(200), number: 200, title: 'Weather', fetchedAt: '2026-12-04T10:00:00Z', tag: 'LIVE' });
    expect(page.tag).toBe('SAMPLE');
    expect(page.fetchedAt).toBeUndefined();
    const header = renderPage(page, 0, new Date(0)).rows[0];
    expect(header).toContain('SAMPLE');
    expect(page.body.join(' ')).toMatch(/Demo data/);
  });

  it('skips missing pages in the default tour', () => {
    expect(tourSteps([100, 200, 600, 888, 810]).map((s) => s.page)).toEqual([100, 200, 600, 888, 810, 100]);
    expect(tourSteps([100, 200, 600, 888]).map((s) => s.page)).toEqual([100, 200, 600, 888, 100]);
    expect(tourSteps([]).length).toBe(0);
    expect(TOUR.every((s) => s.caption.length > 0)).toBe(true);
  });
});
