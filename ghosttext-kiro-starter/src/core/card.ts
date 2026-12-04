/**
 * Layout for the shareable PNG card. Spec: .kiro/specs/share-card (Req 1.4).
 * Pure geometry; src/ui/share.ts does the drawing.
 */
import { COLS, ROWS } from './types';

export const CARD_W = 1200;
export const CARD_H = 630;
/** Teletext cells are drawn twice as tall as they are wide. */
const CELL_ASPECT = 2;
const MARGIN_RATIO = 0.06;

export interface CardLayout {
  width: number;
  height: number;
  margin: number;
  cellW: number;
  cellH: number;
  fontPx: number;
  gridX: number;
  gridY: number;
  /** Left edge and width of the caption panel to the right of the grid (width may be 0). */
  panelX: number;
  panelW: number;
}

function size(v: number, fallback: number): number {
  return Number.isFinite(v) && v >= 1 ? Math.floor(v) : fallback;
}

/** Fits the 40x24 grid on the left of the card inside a safe margin, leaving the rest for captions. */
export function cardLayout(width: number = CARD_W, height: number = CARD_H): CardLayout {
  const w = size(width, CARD_W);
  const h = size(height, CARD_H);
  const margin = Math.round(Math.min(w, h) * MARGIN_RATIO);
  const availW = Math.max(1, w - 2 * margin);
  const availH = Math.max(1, h - 2 * margin);
  const cellH = Math.max(2, Math.floor(Math.min(availH / ROWS, (availW / COLS) * CELL_ASPECT)));
  const cellW = Math.max(1, Math.floor(cellH / CELL_ASPECT));
  const gridX = margin;
  const gridY = margin + Math.max(0, Math.floor((availH - ROWS * cellH) / 2));
  const panelX = gridX + COLS * cellW + margin;
  return {
    width: w,
    height: h,
    margin,
    cellW,
    cellH,
    fontPx: Math.max(1, Math.floor(Math.min(cellH, cellW / 0.55))),
    gridX,
    gridY,
    panelX,
    panelW: Math.max(0, w - panelX - margin),
  };
}
