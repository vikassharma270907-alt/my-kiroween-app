import { parseSettings, serializeSettings, SETTINGS_KEY, type Settings } from '../core/settings';

type Store = Pick<Storage, 'getItem' | 'setItem'> | null;

export function loadSettings(storage: Store): Settings {
  try {
    return parseSettings(storage?.getItem(SETTINGS_KEY) ?? null);
  } catch {
    return parseSettings(null);
  }
}

export function saveSettings(storage: Store, s: Settings): void {
  try {
    storage?.setItem(SETTINGS_KEY, serializeSettings(s));
  } catch {
    /* storage full or blocked: the mode still applies for this visit */
  }
}

/** The OS reduced-motion setting is handled separately: CSS stops animation, main.ts stops rotation and static. */
export function applySettings(s: Settings): void {
  document.body.classList.toggle('calm', s.calm);
  document.body.classList.toggle('contrast', s.contrast);
}
