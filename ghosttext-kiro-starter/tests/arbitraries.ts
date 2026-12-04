import fc from 'fast-check';
import type { Link, Page } from '../src/core/types';
import { TAGS } from '../src/core/types';

export const arbLink: fc.Arbitrary<Link> = fc.record({
  label: fc.fullUnicodeString({ maxLength: 20 }),
  page: fc.integer({ min: 0, max: 999 }),
});

/** Any page, including hostile text (unicode, tabs, newlines, markup fragments). */
export const arbPage: fc.Arbitrary<Page> = fc.record({
  number: fc.oneof(fc.integer({ min: -2000, max: 2000 }), fc.double()),
  title: fc.fullUnicodeString({ maxLength: 80 }),
  tag: fc.constantFrom(...TAGS),
  body: fc.array(
    fc.oneof(
      fc.fullUnicodeString({ maxLength: 200 }),
      fc.string({ maxLength: 100 }).map((s) => '^C=' + s),
      fc.string({ maxLength: 100 }).map((s) => '^O' + s),
    ),
    { maxLength: 80 },
  ),
  fastext: fc.tuple(arbLink, arbLink, arbLink, arbLink),
});
