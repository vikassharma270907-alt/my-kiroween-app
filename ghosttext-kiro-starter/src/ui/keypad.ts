import type { NavEvent, NavState } from '../core/nav';
import type { Settings } from '../core/settings';
import type { Page } from '../core/types';

export interface KeypadTools {
  demo(): void;
  share(): void;
  calm(): void;
  contrast(): void;
}

export interface KeypadStatus {
  settings: Settings;
  demoRunning: boolean;
}

export interface Keypad {
  update(page: Page, state: NavState, status: KeypadStatus): void;
}

const FASTEXT = [
  { cls: 'red', name: 'Red' },
  { cls: 'green', name: 'Green' },
  { cls: 'yellow', name: 'Yellow' },
  { cls: 'cyan', name: 'Cyan' },
];

function button(parent: HTMLElement, text: string, label: string, cls: string, onClick: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.className = cls;
  b.setAttribute('aria-label', label);
  b.addEventListener('click', onClick);
  parent.appendChild(b);
  return b;
}

/** Builds the on-screen keypad inside `root` and returns an updater for labels and toggle states. */
export function createKeypad(root: HTMLElement, dispatch: (e: NavEvent) => void, tools: KeypadTools): Keypad {
  const fast = document.createElement('div');
  fast.className = 'pad-fast';
  const fastButtons = FASTEXT.map((f, index) =>
    button(fast, f.name, `${f.name} link`, `fx ${f.cls}`, () => dispatch({ type: 'fastext', index })));

  const digits = document.createElement('div');
  digits.className = 'pad-digits';
  for (let d = 0; d <= 9; d++) {
    button(digits, String(d), `Digit ${d}`, 'key', () => dispatch({ type: 'digit', digit: d }));
  }

  const nav = document.createElement('div');
  nav.className = 'pad-nav';
  button(nav, 'Prev', 'Previous page', 'key', () => dispatch({ type: 'prev' }));
  button(nav, 'Next', 'Next page', 'key', () => dispatch({ type: 'next' }));
  button(nav, 'Sub-', 'Previous subpage', 'key', () => dispatch({ type: 'subprev' }));
  button(nav, 'Sub+', 'Next subpage', 'key', () => dispatch({ type: 'subnext' }));
  const hold = button(nav, 'Hold', 'Hold subpage rotation', 'key', () => dispatch({ type: 'hold' }));
  hold.setAttribute('aria-pressed', 'false');
  button(nav, 'Back', 'Go back', 'key', () => dispatch({ type: 'back' }));

  const extra = document.createElement('div');
  extra.className = 'pad-tools';
  const demo = button(extra, 'Demo', 'Play the guided demo tour', 'key', tools.demo);
  demo.setAttribute('aria-pressed', 'false');
  button(extra, 'Share', 'Share this page as an image', 'key', tools.share);
  const calm = button(extra, 'Calm', 'Calm mode: stop all motion', 'key', tools.calm);
  const contrast = button(extra, 'Contrast', 'High contrast mode', 'key', tools.contrast);

  root.append(fast, digits, nav, extra);

  return {
    update(page, state, status) {
      fastButtons.forEach((b, i) => {
        const link = page.fastext?.[i];
        const name = FASTEXT[i].name;
        b.textContent = link?.label || name;
        b.setAttribute('aria-label', link ? `${name}: ${link.label}, page ${link.page}` : `${name} link`);
      });
      hold.setAttribute('aria-pressed', String(state.held));
      demo.setAttribute('aria-pressed', String(status.demoRunning));
      demo.textContent = status.demoRunning ? 'Stop' : 'Demo';
      calm.setAttribute('aria-pressed', String(status.settings.calm));
      contrast.setAttribute('aria-pressed', String(status.settings.contrast));
    },
  };
}
