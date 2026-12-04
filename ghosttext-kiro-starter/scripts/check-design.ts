/**
 * npm run check:design: enforces .kiro/steering/design-system.md on src/ui.
 *  1. Colours come from tokens: no raw hex outside the :root token block (CSS) and none in UI TypeScript.
 *  2. Motion is optional: CSS that animates must have prefers-reduced-motion and .calm guards.
 *  3. Focus stays visible: no "outline: none" / "outline: 0" without a :focus-visible rule.
 * Exits 1 with file:line for each violation.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './content';

const UI = join(ROOT, 'src', 'ui');
const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const problems: string[] = [];

function files(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : /\.(ts|css)$/.test(e.name) ? [join(dir, e.name)] : []);
}

for (const file of files(UI)) {
  const rel = file.slice(ROOT.length + 1).replace(/\\/g, '/');
  const text = readFileSync(file, 'utf8');
  const lines = text.split(/\r?\n/);

  if (file.endsWith('.css')) {
    let depth = 0;
    let inRoot = false;
    lines.forEach((line, i) => {
      if (depth === 0 && /^\s*:root\b/.test(line)) inRoot = true;
      if (!inRoot && !line.trim().startsWith('/*')) {
        for (const m of line.matchAll(HEX)) problems.push(`${rel}:${i + 1}  raw colour ${m[0]}; use a var(--token) from :root`);
      }
      depth += (line.match(/{/g) ?? []).length - (line.match(/}/g) ?? []).length;
      if (depth <= 0) {
        depth = 0;
        inRoot = false;
      }
    });
    const animates = /\banimation\s*:/.test(text) || /\btransition\s*:/.test(text);
    if (animates && !/prefers-reduced-motion:\s*reduce/.test(text)) problems.push(`${rel}  animates but has no @media (prefers-reduced-motion: reduce) guard`);
    if (animates && !/\.calm\b/.test(text)) problems.push(`${rel}  animates but has no .calm override`);
    if (/outline\s*:\s*(none|0)\b/.test(text) && !/:focus-visible/.test(text)) problems.push(`${rel}  removes outlines without a :focus-visible style`);
  } else {
    lines.forEach((line, i) => {
      if (line.trim().startsWith('//') || line.trim().startsWith('*')) return;
      for (const m of line.matchAll(HEX)) problems.push(`${rel}:${i + 1}  raw colour ${m[0]} in UI code; read the CSS token instead`);
    });
  }
}

if (problems.length) {
  console.error(`Design check: ${problems.length} problem(s):\n${problems.join('\n')}`);
  process.exit(1);
}
console.log('Design check: OK (tokens only, motion guarded, focus visible).');
