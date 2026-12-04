/** Shared data model. See .kiro/specs/ghosttext/design.md. */

export const COLS = 40;
export const ROWS = 24;
/** Rows between the header row + title row and the fastext row. */
export const BODY_ROWS = 21;
export const MAX_PAGE_BYTES = 2048;
export const TAGS = ['LIVE', 'CACHED', 'SAMPLE'] as const;

export type Tag = (typeof TAGS)[number];

export interface Link {
  label: string;
  page: number;
}

export interface Page {
  number: number; // 100..899
  title: string;
  tag: Tag;
  fetchedAt?: string; // ISO, for CACHED/LIVE
  body: string[]; // unwrapped paragraphs; renderer wraps + paginates
  fastext: [Link, Link, Link, Link]; // R, G, Y, C
}

export interface Screen {
  rows: string[]; // 24 strings, each exactly 40 chars
  colors: number[][]; // 24 x 40 palette indices
  subpage: [number, number]; // [current (1-based), total]
}

/** Palette indices: the 8 teletext colours plus the pumpkin accent. */
export const Color = {
  Black: 0,
  Red: 1,
  Green: 2,
  Yellow: 3,
  Blue: 4,
  Magenta: 5,
  Cyan: 6,
  White: 7,
  Orange: 8,
} as const;

export interface PagePack {
  version: 1;
  pages: Page[];
}
