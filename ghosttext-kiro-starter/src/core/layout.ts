import { BODY_ROWS, COLS } from './types';

/**
 * Word-wrap `text` into lines of at most `width` characters.
 * Whitespace runs collapse to single spaces; words longer than `width` are hard-split.
 * Always returns at least one line ('' for blank input).
 */
export function wrap(text: string, width: number = COLS): string[] {
  const w = Math.max(1, Math.floor(width) || 1);
  const words = String(text).split(/\s+/).filter((s) => s.length > 0);
  const lines: string[] = [];
  let cur = '';
  for (let word of words) {
    while (word.length > w) {
      if (cur) {
        lines.push(cur);
        cur = '';
      }
      lines.push(word.slice(0, w));
      word = word.slice(w);
    }
    if (!cur) cur = word;
    else if (cur.length + 1 + word.length <= w) cur += ' ' + word;
    else {
      lines.push(cur);
      cur = word;
    }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}

/** Hard-split a line into chunks of exactly `width` (last chunk may be shorter). No text is lost. */
export function chunk(line: string, width: number = COLS): string[] {
  const w = Math.max(1, Math.floor(width) || 1);
  if (line.length <= w) return [line];
  const out: string[] = [];
  for (let i = 0; i < line.length; i += w) out.push(line.slice(i, i + w));
  return out;
}

/** Pad with spaces or truncate so the result is exactly `width` characters. */
export function pad(line: string, width: number = COLS): string {
  const w = Math.max(0, Math.floor(width) || 0);
  const s = String(line);
  return s.length >= w ? s.slice(0, w) : s + ' '.repeat(w - s.length);
}

/** Split lines into subpages of at most `bodyRows` lines. Always returns at least one subpage. */
export function paginate<T>(lines: T[], bodyRows: number = BODY_ROWS): T[][] {
  const n = Math.max(1, Math.floor(bodyRows) || 1);
  if (lines.length === 0) return [[]];
  const pages: T[][] = [];
  for (let i = 0; i < lines.length; i += n) pages.push(lines.slice(i, i + n));
  return pages;
}

/** Replace anything outside printable ASCII so every character occupies exactly one grid cell. */
export function sanitize(text: string): string {
  return String(text)
    .replace(/[\t\r\n]/g, ' ')
    .replace(/[^\x20-\x7E]/gu, '?');
}
