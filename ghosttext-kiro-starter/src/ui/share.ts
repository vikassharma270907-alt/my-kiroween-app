/**
 * Shareable PNG card of the current screen. Spec: .kiro/specs/share-card (Req 1.1-1.3).
 * Colours are read from the CSS tokens, so the card always matches the screen.
 */
import { cardLayout } from '../core/card';
import { COLS, ROWS, type Screen } from '../core/types';

/** Same order as the Color palette indices in src/core/types.ts. */
const TOKENS = ['--tt-black', '--tt-red', '--tt-green', '--tt-yellow', '--tt-blue', '--tt-magenta', '--tt-cyan', '--tt-white', '--tt-pumpkin'];
const FONT = '"VT323", "Courier New", monospace';

export interface CardInfo {
  page: string; // "200"
  tag: string; // the tag shown on screen
  url: string; // shown in the corner, e.g. ghosttext.onrender.com/#p200
}

/** Read from <body> so Calm/High-contrast overrides on body.contrast are included. */
function tokens(): { colors: string[]; bg: string } {
  const css = getComputedStyle(document.body);
  const colors = TOKENS.map((t) => css.getPropertyValue(t).trim() || 'white');
  return { colors, bg: css.getPropertyValue('--bg').trim() || colors[0] };
}

export function drawCard(screen: Screen, info: CardInfo): HTMLCanvasElement {
  const l = cardLayout();
  const canvas = document.createElement('canvas');
  canvas.width = l.width;
  canvas.height = l.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');
  const { colors, bg } = tokens();

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, l.width, l.height);

  ctx.font = `${l.fontPx}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let r = 0; r < ROWS; r++) {
    const row = screen.rows[r] ?? '';
    for (let c = 0; c < COLS; c++) {
      const ch = row[c] ?? ' ';
      if (ch === ' ') continue;
      ctx.fillStyle = colors[screen.colors[r]?.[c] ?? 7] ?? colors[7];
      ctx.fillText(ch, l.gridX + c * l.cellW + l.cellW / 2, l.gridY + r * l.cellH + Math.max(0, (l.cellH - l.fontPx) / 2));
    }
  }

  if (l.panelW > 0) {
    let y = l.gridY;
    const line = (text: string, px: number, color: string, gapAfter = 0.35) => {
      ctx.font = `${px}px ${FONT}`;
      ctx.fillStyle = color;
      ctx.textAlign = 'left';
      ctx.fillText(text, l.panelX, y, l.panelW);
      y += Math.round(px * (1 + gapAfter));
    };
    line('GHOSTTEXT', 76, colors[8], 0.1);
    line('Teletext, resurrected', 40, colors[7], 1);
    line(`Page ${info.page}  ${info.tag}`, 48, colors[6]);
    line('40x24 text, 2 KB a page', 34, colors[7]);
    line('Works offline', 34, colors[7]);
    line('Honest LIVE / CACHED / SAMPLE tags', 34, colors[7]);
    y = l.gridY + ROWS * l.cellH - 34;
    line(info.url, 34, colors[3]);
  }
  return canvas;
}

/** Opens the share sheet when files can be shared, otherwise downloads the PNG. Returns a status line. */
export async function shareScreen(screen: Screen, info: CardInfo): Promise<string> {
  try {
    await document.fonts.load(`34px ${FONT}`);
  } catch {
    /* draw with the fallback font */
  }
  const canvas = drawCard(screen, info);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not encode the image');
  const name = `ghosttext-p${info.page}.png`;
  const file = new File([blob], name, { type: 'image/png' });
  if (typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: `GhostText page ${info.page}`, text: `Teletext, resurrected: page ${info.page} on GhostText.` });
      return 'Shared.';
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') throw e; // the user cancelled
      // any other share failure: keep the finished PNG and download it instead
    }
  }
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), 10_000);
  return `Saved ${name}.`;
}
