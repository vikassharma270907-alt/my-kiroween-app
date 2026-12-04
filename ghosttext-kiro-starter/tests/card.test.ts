import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { cardLayout, CARD_H, CARD_W } from '../src/core/card';
import { COLS, ROWS } from '../src/core/types';

describe('share card layout', () => {
  it('P16: the 40x24 grid always sits inside the safe margin', () => {
    fc.assert(
      fc.property(fc.integer({ min: 320, max: 4000 }), fc.integer({ min: 168, max: 4000 }), (w, h) => {
        const l = cardLayout(w, h);
        expect(l.cellW).toBeGreaterThanOrEqual(1);
        expect(l.cellH).toBeGreaterThanOrEqual(l.cellW);
        expect(l.fontPx).toBeGreaterThanOrEqual(1);
        expect(l.gridX).toBeGreaterThanOrEqual(l.margin);
        expect(l.gridY).toBeGreaterThanOrEqual(l.margin);
        expect(l.gridX + COLS * l.cellW).toBeLessThanOrEqual(w - l.margin);
        expect(l.gridY + ROWS * l.cellH).toBeLessThanOrEqual(h - l.margin);
        expect(l.panelX + l.panelW).toBeLessThanOrEqual(w);
      }),
    );
  });

  it('default card is 1200x630 with room for a caption panel', () => {
    const l = cardLayout();
    expect([l.width, l.height]).toEqual([CARD_W, CARD_H]);
    expect(l.panelW).toBeGreaterThan(400);
  });
});
