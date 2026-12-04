import { chunk, pad, paginate, sanitize, wrap } from './layout';
import { BODY_ROWS, COLS, Color, Page, Screen, Tag, TAGS } from './types';

/**
 * Body line markup (all optional, in this order):
 *   ^R ^G ^Y ^B ^M ^C ^W ^O  colour for the whole paragraph (default white)
 *   =                        preformatted: keep spacing, hard-split instead of word-wrap
 * Example: "^C=DELHI      31C  45%"
 */
const COLOR_CODES: Record<string, number> = {
  R: Color.Red, G: Color.Green, Y: Color.Yellow, B: Color.Blue,
  M: Color.Magenta, C: Color.Cyan, W: Color.White, O: Color.Orange,
};

export interface BodyLine {
  text: string;
  color: number;
}

export function parseParagraph(raw: string): BodyLine[] {
  let s = String(raw);
  let color: number = Color.White;
  if (s.length >= 2 && s[0] === '^' && s[1] in COLOR_CODES) {
    color = COLOR_CODES[s[1]];
    s = s.slice(2);
  }
  const pre = s.startsWith('=');
  if (pre) s = s.slice(1);
  const clean = sanitize(s);
  const lines = pre ? chunk(clean.trimEnd(), COLS) : wrap(clean, COLS);
  return lines.map((text) => ({ text, color }));
}

export function layoutBody(body: readonly string[]): BodyLine[][] {
  const lines = (Array.isArray(body) ? body : []).flatMap((p) => parseParagraph(p));
  return paginate(lines, BODY_ROWS);
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const two = (n: number) => String(n).padStart(2, '0');

/** "Fri 04 Dec 14:05" (16 chars), local time. Falls back to dashes for an invalid date. */
export function formatClock(d: Date): string {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return '--- -- --- --:--';
  return `${DAYS[d.getDay()]} ${two(d.getDate())} ${MONTHS[d.getMonth()]} ${two(d.getHours())}:${two(d.getMinutes())}`;
}

export function safeTag(tag: unknown): Tag {
  return (TAGS as readonly unknown[]).includes(tag) ? (tag as Tag) : 'SAMPLE';
}

export function pageLabel(n: unknown): string {
  const v = typeof n === 'number' && Number.isFinite(n) ? Math.abs(Math.trunc(n)) % 1000 : 0;
  return String(v).padStart(3, '0');
}

const TAG_COLORS: Record<Tag, number> = { LIVE: Color.Green, CACHED: Color.Yellow, SAMPLE: Color.Magenta };
const FASTEXT_COLORS = [Color.Red, Color.Green, Color.Yellow, Color.Cyan];

/** Builds a row from coloured segments, then pads/truncates to exactly COLS. */
function row(segments: Array<[string, number]>): { text: string; colors: number[] } {
  let text = '';
  const colors: number[] = [];
  for (const [s, c] of segments) {
    text += s;
    for (let i = 0; i < s.length; i++) colors.push(c);
  }
  text = pad(text, COLS);
  while (colors.length < COLS) colors.push(Color.White);
  return { text, colors: colors.slice(0, COLS) };
}

/** Pure: page + subpage index + clock -> exactly 24 rows of exactly 40 characters. */
export function renderPage(page: Page, subIndex = 0, now: Date = new Date()): Screen {
  const p = (page ?? {}) as Partial<Page>;
  const tag = safeTag(p.tag);
  const subpages = layoutBody(p.body ?? []);
  const total = subpages.length;
  const idx = ((Math.trunc(Number(subIndex)) || 0) % total + total) % total;

  const rows: Array<{ text: string; colors: number[] }> = [];

  // Row 0: "P100 GHOSTTEXT  SAMPLE  Fri 04 Dec 14:05"
  rows.push(row([
    [`P${pageLabel(p.number)} `, Color.White],
    ['GHOSTTEXT', Color.Orange],
    ['  ', Color.White],
    [tag.padEnd(6), TAG_COLORS[tag]],
    ['  ', Color.White],
    [formatClock(now), Color.Cyan],
  ]));

  // Row 1: title + subpage indicator
  const indicator = total > 1 ? `${idx + 1}/${total}` : '';
  const titleWidth = COLS - indicator.length - (indicator ? 1 : 0);
  const title = pad(sanitize(String(p.title ?? '')).toUpperCase(), titleWidth);
  rows.push(row([[title, Color.Yellow], [indicator ? ' ' + indicator : '', Color.White]]));

  // Rows 2..22: body
  const lines = subpages[idx];
  for (let i = 0; i < BODY_ROWS; i++) {
    const line = lines[i];
    rows.push(row(line ? [[line.text, line.color]] : []));
  }

  // Row 23: four fastext labels, 10 cells each
  const links = Array.isArray(p.fastext) ? p.fastext : [];
  rows.push(row(FASTEXT_COLORS.map((c, i) => {
    const label = sanitize(String(links[i]?.label ?? '')).slice(0, 9);
    return [pad(label, 10), c] as [string, number];
  })));

  return {
    rows: rows.map((r) => r.text),
    colors: rows.map((r) => r.colors),
    subpage: [idx + 1, total],
  };
}

export function subpageCount(page: Page): number {
  return layoutBody(page?.body ?? []).length;
}

/** Shown for any page number that is not in the pack. Fastext red always returns to the index. */
export function notFoundPage(requested: number): Page {
  return {
    number: requested,
    title: 'Page not found',
    tag: 'SAMPLE',
    body: [
      '',
      `^RPAGE ${pageLabel(requested)} IS NOT ON AIR.`,
      '',
      'Nothing is broadcasting on this page. Perhaps it never existed. Perhaps it died.',
      '',
      '^CPress RED or type 100 for the index.',
    ],
    fastext: [
      { label: 'Index', page: 100 },
      { label: 'Weather', page: 200 },
      { label: 'Help', page: 600 },
      { label: 'About', page: 800 },
    ],
  };
}
