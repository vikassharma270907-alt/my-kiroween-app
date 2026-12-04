/** Pure navigation state machine. Invariant: `current` is an existing page or NOT_FOUND. */

export const NOT_FOUND = -1;
const HISTORY_LIMIT = 20;

export interface NavState {
  current: number; // existing page number, or NOT_FOUND
  missing: number | null; // requested number when current === NOT_FOUND
  sub: number; // 0-based subpage index
  buffer: string; // digits typed so far (0..2 chars)
  history: number[];
  held: boolean;
}

export type NavEvent =
  | { type: 'digit'; digit: number }
  | { type: 'fastext'; index: number }
  | { type: 'goto'; page: number }
  | { type: 'prev' }
  | { type: 'next' }
  | { type: 'subprev' }
  | { type: 'subnext' }
  | { type: 'hold' }
  | { type: 'tick' }
  | { type: 'back' };

export interface NavContext {
  /** Existing page numbers. */
  pages: readonly number[];
  /** Number of subpages for a page (NOT_FOUND included). */
  subpages(page: number): number;
  /** Fastext targets (R, G, Y, C) for a page (NOT_FOUND included). */
  links(page: number): readonly number[];
}

export function initialState(start: number, ctx: NavContext): NavState {
  const base: NavState = { current: NOT_FOUND, missing: null, sub: 0, buffer: '', history: [], held: false };
  return go(base, start, ctx, false);
}

function exists(n: number, ctx: NavContext): boolean {
  return ctx.pages.includes(n);
}

function go(s: NavState, target: number, ctx: NavContext, remember = true): NavState {
  const history = remember && s.current !== NOT_FOUND
    ? [...s.history, s.current].slice(-HISTORY_LIMIT)
    : s.history;
  const ok = Number.isInteger(target) && exists(target, ctx);
  return {
    ...s,
    current: ok ? target : NOT_FOUND,
    missing: ok ? null : (Number.isFinite(target) ? Math.trunc(target) : 0),
    sub: 0,
    buffer: '',
    held: false,
    history,
  };
}

function sortedPages(ctx: NavContext): number[] {
  return [...new Set(ctx.pages)].filter(Number.isFinite).sort((a, b) => a - b);
}

function step(s: NavState, ctx: NavContext, dir: 1 | -1): NavState {
  const list = sortedPages(ctx);
  if (list.length === 0) return s;
  const ref = s.current === NOT_FOUND ? (s.missing ?? 0) : s.current;
  const target = dir === 1
    ? list.find((p) => p > ref) ?? list[0]
    : [...list].reverse().find((p) => p < ref) ?? list[list.length - 1];
  return go(s, target, ctx);
}

function safeCount(ctx: NavContext, page: number): number {
  const n = Math.trunc(Number(ctx.subpages(page)));
  return n >= 1 ? n : 1;
}

export function reduce(s: NavState, e: NavEvent, ctx: NavContext): NavState {
  if (!e || typeof e !== 'object') return s;
  switch (e.type) {
    case 'digit': {
      const d = Math.trunc(Number(e.digit));
      if (!(d >= 0 && d <= 9)) return s;
      const buffer = s.buffer + String(d);
      return buffer.length === 3 ? go(s, Number(buffer), ctx) : { ...s, buffer };
    }
    case 'fastext': {
      const target = ctx.links(s.current)[e.index];
      return typeof target === 'number' ? go(s, target, ctx) : s;
    }
    case 'goto':
      return go(s, e.page, ctx);
    case 'next':
      return step(s, ctx, 1);
    case 'prev':
      return step(s, ctx, -1);
    case 'subnext':
    case 'subprev': {
      const n = safeCount(ctx, s.current);
      const delta = e.type === 'subnext' ? 1 : -1;
      return { ...s, sub: (s.sub + delta + n) % n, buffer: '' };
    }
    case 'hold':
      return { ...s, held: !s.held };
    case 'tick': {
      if (s.held) return s;
      const n = safeCount(ctx, s.current);
      return n > 1 ? { ...s, sub: (s.sub + 1) % n } : s;
    }
    case 'back': {
      if (s.buffer) return { ...s, buffer: s.buffer.slice(0, -1) };
      const prev = s.history[s.history.length - 1];
      if (prev === undefined) return s;
      return { ...go(s, prev, ctx, false), history: s.history.slice(0, -1) };
    }
    default:
      return s;
  }
}
