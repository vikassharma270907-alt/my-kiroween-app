import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PageError } from '../src/core/pack';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const CONTENT_DIR = join(ROOT, 'content');

/** Reads content/*.json in sorted file order. Unparseable files are reported, not thrown. */
export function loadContent(dir: string = CONTENT_DIR): { raws: unknown[]; names: string[]; errors: PageError[] } {
  const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  const raws: unknown[] = [];
  const names: string[] = [];
  const errors: PageError[] = [];
  for (const name of files) {
    try {
      raws.push(JSON.parse(readFileSync(join(dir, name), 'utf8')));
      names.push(name);
    } catch (e) {
      errors.push({ page: name, reason: `invalid JSON: ${(e as Error).message}` });
    }
  }
  return { raws, names, errors };
}
