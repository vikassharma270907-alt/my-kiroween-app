import { renderPage, subpageCount } from './render';
import { COLS, Link, MAX_PAGE_BYTES, Page, PagePack, ROWS, TAGS } from './types';

export interface PageError {
  page: string; // page number (or file name if the number is unreadable)
  reason: string;
}

const MAX_SUBPAGES = 9;
const MAX_TITLE = 34; // leaves room for a " n/m" subpage indicator
const MAX_LABEL = 9;

export function byteLength(s: string): number {
  return new TextEncoder().encode(s).length;
}

export function pageBytes(page: Page): number {
  return byteLength(JSON.stringify(page));
}

/** Copies only the known fields, in a fixed order, so output is deterministic. */
function normalize(raw: Record<string, unknown>): Page {
  const fastext = (raw.fastext as Link[]).map((l) => ({ label: l.label, page: l.page }));
  const page: Page = {
    number: raw.number as number,
    title: raw.title as string,
    tag: raw.tag as Page['tag'],
    body: [...(raw.body as string[])],
    fastext: fastext as Page['fastext'],
  };
  if (typeof raw.fetchedAt === 'string') page.fetchedAt = raw.fetchedAt;
  return page;
}

/** Structural checks for one raw page object. Returns reasons (empty = valid). */
export function checkPageShape(raw: unknown): string[] {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return ['not a JSON object'];
  const r = raw as Record<string, unknown>;
  const errs: string[] = [];
  if (!Number.isInteger(r.number) || (r.number as number) < 100 || (r.number as number) > 899) {
    errs.push('number must be an integer 100..899');
  }
  if (typeof r.title !== 'string' || r.title.length === 0) errs.push('title must be a non-empty string');
  else if (r.title.length > MAX_TITLE) errs.push(`title longer than ${MAX_TITLE} chars`);
  if (!(TAGS as readonly unknown[]).includes(r.tag)) errs.push(`tag must be one of ${TAGS.join('/')}`);
  if (!Array.isArray(r.body) || !r.body.every((b) => typeof b === 'string')) {
    errs.push('body must be an array of strings');
  }
  if (!Array.isArray(r.fastext) || r.fastext.length !== 4) errs.push('fastext must have exactly 4 links');
  else {
    r.fastext.forEach((l: unknown, i) => {
      const link = l as Partial<Link> | null;
      if (!link || typeof link.label !== 'string' || !Number.isInteger(link.page)) {
        errs.push(`fastext[${i}] must be {label: string, page: integer}`);
      } else if (link.label.length > MAX_LABEL) errs.push(`fastext[${i}] label longer than ${MAX_LABEL} chars`);
    });
  }
  if (r.fetchedAt !== undefined && typeof r.fetchedAt !== 'string') errs.push('fetchedAt must be an ISO string');
  return errs;
}

/** Grid and size checks for a well-formed page (Requirement 1). */
export function checkPageLimits(page: Page): string[] {
  const errs: string[] = [];
  const n = subpageCount(page);
  if (n > MAX_SUBPAGES) errs.push(`${n} subpages (max ${MAX_SUBPAGES})`);
  for (let i = 0; i < Math.min(n, MAX_SUBPAGES); i++) {
    const s = renderPage(page, i, new Date(0));
    if (s.rows.length !== ROWS || s.rows.some((r) => r.length !== COLS)) {
      errs.push(`subpage ${i + 1} does not render to ${COLS}x${ROWS}`);
    }
  }
  const bytes = pageBytes(page);
  if (bytes > MAX_PAGE_BYTES) errs.push(`${bytes} bytes (max ${MAX_PAGE_BYTES}); shorten or split the page`);
  return errs;
}

/**
 * Builds the page pack from raw content objects. Only fully valid pages are ever placed in `pack.pages`;
 * every problem is reported in `errors` with the page number and reason.
 */
export function buildPack(raws: readonly unknown[], names: readonly string[] = []): { pack: PagePack; errors: PageError[] } {
  const errors: PageError[] = [];
  const valid: Page[] = [];
  raws.forEach((raw, i) => {
    const id = (raw as { number?: unknown } | null)?.number;
    const label = Number.isInteger(id) ? String(id) : (names[i] ?? `#${i}`);
    const shape = checkPageShape(raw);
    if (shape.length) {
      shape.forEach((reason) => errors.push({ page: label, reason }));
      return;
    }
    const page = normalize(raw as Record<string, unknown>);
    const limits = checkPageLimits(page);
    if (limits.length) {
      limits.forEach((reason) => errors.push({ page: label, reason }));
      return;
    }
    valid.push(page);
  });

  const seen = new Set<number>();
  const unique: Page[] = [];
  for (const p of valid) {
    if (seen.has(p.number)) errors.push({ page: String(p.number), reason: 'duplicate page number' });
    else {
      seen.add(p.number);
      unique.push(p);
    }
  }

  for (const p of unique) {
    p.fastext.forEach((l, i) => {
      if (!seen.has(l.page)) errors.push({ page: String(p.number), reason: `fastext[${i}] links to missing page ${l.page}` });
    });
  }

  unique.sort((a, b) => a.number - b.number);
  return { pack: { version: 1, pages: unique }, errors };
}

export function formatErrors(errors: readonly PageError[]): string {
  return errors.map((e) => `P${e.page}: ${e.reason}`).join('\n');
}
