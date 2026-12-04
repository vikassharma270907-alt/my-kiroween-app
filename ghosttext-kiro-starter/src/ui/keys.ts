import type { NavEvent } from '../core/nav';

const FASTEXT_KEYS: Record<string, number> = {
  r: 0, g: 1, y: 2, c: 3,
  F1: 0, F2: 1, F3: 2, F4: 3,
};

/** Maps a keyboard event to a NavEvent, or null when the key is not ours. */
export function keyToEvent(e: KeyboardEvent): NavEvent | null {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  const key = e.key;
  if (/^[0-9]$/.test(key)) return { type: 'digit', digit: Number(key) };
  const lower = key.length === 1 ? key.toLowerCase() : key;
  if (lower in FASTEXT_KEYS) return { type: 'fastext', index: FASTEXT_KEYS[lower] };
  switch (key) {
    case 'ArrowLeft': return { type: 'prev' };
    case 'ArrowRight': return { type: 'next' };
    case 'ArrowUp': return { type: 'subnext' };
    case 'ArrowDown': return { type: 'subprev' };
    case 'Backspace': return { type: 'back' };
    default: return lower === 'h' ? { type: 'hold' } : null;
  }
}

/** Installs the global key handler. Buttons keep Enter/Space for themselves. */
export function installKeys(dispatch: (e: NavEvent) => void): void {
  window.addEventListener('keydown', (e) => {
    const onButton = e.target instanceof HTMLElement && e.target.tagName === 'BUTTON';
    if (onButton && (e.key === 'Enter' || e.key === ' ')) return;
    const ev = keyToEvent(e);
    if (!ev) return;
    e.preventDefault();
    dispatch(ev);
  });
}
