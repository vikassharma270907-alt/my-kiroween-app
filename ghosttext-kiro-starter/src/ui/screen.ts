import { COLS, ROWS, Screen } from '../core/types';

/** Replaces header chars 1..3 (the page number) with the digits typed so far, e.g. "P2--". */
function withBuffer(row: string, buffer: string): string {
  if (!buffer) return row;
  return row[0] + buffer.padEnd(3, '-') + row.slice(4);
}

function buildRow(text: string, colors: readonly number[], header: boolean): DocumentFragment {
  const frag = document.createDocumentFragment();
  let start = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || colors[i] !== colors[start]) {
      const span = document.createElement('span');
      span.className = `c${colors[start] ?? 7}${header ? ' hdr' : ''}`;
      span.textContent = text.slice(start, i);
      frag.appendChild(span);
      start = i;
    }
  }
  return frag;
}

let lastMirrorKey = '';

/** Draws the screen into the <pre> and refreshes the screen-reader mirror only when the page changes. */
export function paint(pre: HTMLElement, mirror: HTMLElement, screen: Screen, buffer: string): void {
  const frag = document.createDocumentFragment();
  screen.rows.slice(0, ROWS).forEach((text, r) => {
    const shown = r === 0 ? withBuffer(text, buffer) : text;
    frag.appendChild(buildRow(shown, screen.colors[r] ?? [], r === 0));
    if (r < ROWS - 1) frag.appendChild(document.createTextNode('\n'));
  });
  pre.replaceChildren(frag);

  // Row 0 holds the clock, so the key skips it: only page, subpage or content changes update the mirror.
  const page = screen.rows[0].slice(1, 4);
  const key = page + '|' + screen.rows.slice(1).join('|');
  if (key !== lastMirrorKey) {
    lastMirrorKey = key;
    mirror.textContent = `Page ${page}.\n` + screen.rows.map((r) => r.trimEnd()).join('\n');
  }
}

/** Scales font-size so COLS x ROWS fit the container with no horizontal scroll. */
export function fit(container: HTMLElement, pre: HTMLElement): void {
  const probeSize = 100;
  const probe = document.createElement('div');
  probe.textContent = 'M'.repeat(COLS);
  probe.style.cssText = `position:absolute;visibility:hidden;display:inline-block;white-space:pre;font-size:${probeSize}px;line-height:1`;
  pre.appendChild(probe);
  const width = probe.getBoundingClientRect().width / COLS;
  const height = probe.getBoundingClientRect().height;
  probe.remove();
  if (!(width > 0) || !(height > 0)) return;

  const availW = container.clientWidth;
  const availH = container.clientHeight;
  const byWidth = availW / (width / probeSize) / COLS;
  const byHeight = availH > 0 ? availH / (height / probeSize) / ROWS : byWidth;
  const size = Math.max(6, Math.floor(Math.min(byWidth, byHeight) * 100) / 100);
  pre.style.fontSize = `${size}px`;
}
