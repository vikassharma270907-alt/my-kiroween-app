/**
 * One-click guided tour. Spec: .kiro/specs/demo-mode (Req 1.1, 1.4).
 * Pure data and step selection; main.ts owns the timer.
 */
export interface TourStep {
  page: number;
  caption: string;
}

export const TOUR_STEP_MS = 5000;

export const TOUR: readonly TourStep[] = [
  { page: 100, caption: 'Page 100, the index. Every page is a 40x24 text screen capped at 2 KB.' },
  { page: 200, caption: 'Page 200, weather. In the demo it is sample data, and the header says SAMPLE.' },
  { page: 600, caption: 'Page 600, helplines. Useful first, spooky second.' },
  { page: 888, caption: 'Page 888, the dead signal. Every teletext service hid a page like this.' },
  { page: 810, caption: 'Page 810, the Ghost Ledger: each requirement traced to its task, test and commit.' },
  { page: 100, caption: 'Back to the index. Type any page number to take over.' },
];

/** Steps whose page exists, in tour order, never the same page twice in a row. */
export function tourSteps(available: readonly number[], tour: readonly TourStep[] = TOUR): TourStep[] {
  const pages = new Set(available);
  const out: TourStep[] = [];
  for (const step of tour) {
    if (!pages.has(step.page)) continue;
    const last = out[out.length - 1];
    if (last && last.page === step.page) continue;
    out.push(step);
  }
  return out;
}
