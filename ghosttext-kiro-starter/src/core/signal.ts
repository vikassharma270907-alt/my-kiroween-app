/**
 * Signal decay: how fresh a page's data is, and how "haunted" it should look.
 * Spec: .kiro/specs/signal-decay-ui (Req 1.1, 2.1). Pure: no DOM, no clock reads.
 */
import type { Page, Tag } from './types';

/** Data older than this is no longer "fetched now", so it must not be shown as LIVE. */
export const LIVE_MAX_AGE_MS = 10 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export type GhostLevel = 0 | 1 | 2 | 3;

type Stamped = Pick<Page, 'tag' | 'fetchedAt'>;

/** Age of the page's data in ms, or null when there is no readable timestamp. */
export function dataAgeMs(page: Partial<Stamped> | null | undefined, now: Date): number | null {
  const at = typeof page?.fetchedAt === 'string' ? Date.parse(page.fetchedAt) : NaN;
  const t = now instanceof Date ? now.getTime() : NaN;
  if (!Number.isFinite(at) || !Number.isFinite(t)) return null;
  return t - at;
}

/** The tag to display. LIVE only while the data is at most LIVE_MAX_AGE_MS old; otherwise CACHED. */
export function effectiveTag(page: Stamped, now: Date): Tag {
  if (page.tag !== 'LIVE') return page.tag;
  const age = dataAgeMs(page, now);
  return age !== null && age >= 0 && age <= LIVE_MAX_AGE_MS ? 'LIVE' : 'CACHED';
}

/**
 * The theme carries meaning: the older the data, the stronger the ghost.
 * LIVE 0 · SAMPLE 1 · CACHED under 1 h 1, under 24 h 2, older or unknown 3.
 */
export function ghostLevel(page: Stamped, now: Date): GhostLevel {
  const tag = effectiveTag(page, now);
  if (tag === 'LIVE') return 0;
  if (tag === 'SAMPLE') return 1;
  const age = dataAgeMs(page, now);
  if (age === null || age < 0) return 3;
  if (age < HOUR_MS) return 1;
  if (age < DAY_MS) return 2;
  return 3;
}

/** Short human age for captions: "4 min", "3 h", "2 days". */
export function formatAge(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms) || ms < 0) return 'unknown age';
  const min = Math.floor(ms / 60000);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 48) return `${h} h`;
  return `${Math.floor(h / 24)} days`;
}
