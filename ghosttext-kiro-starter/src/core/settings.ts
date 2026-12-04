/**
 * Comfort modes remembered on this device. Spec: .kiro/specs/signal-decay-ui (Req 3.3).
 * Pure: parsing and serialising only; the UI owns storage.
 */
export interface Settings {
  calm: boolean; // no animation, static noise or flicker
  contrast: boolean; // no glow, scanlines or ghost images; plain white body text
}

export const SETTINGS_KEY = 'ghosttext.settings.v1';
export const DEFAULT_SETTINGS: Readonly<Settings> = Object.freeze({ calm: false, contrast: false });

function flag(obj: unknown, key: keyof Settings): boolean {
  try {
    return obj !== null && typeof obj === 'object' && (obj as Record<string, unknown>)[key] === true;
  } catch {
    return false;
  }
}

/** Reads stored settings (a JSON string or an object). Anything unreadable gives the defaults. Never throws. */
export function parseSettings(raw: unknown): Settings {
  let value: unknown = raw;
  if (typeof raw === 'string') {
    try {
      value = JSON.parse(raw);
    } catch {
      value = null;
    }
  }
  if (Array.isArray(value)) value = null;
  return { calm: flag(value, 'calm'), contrast: flag(value, 'contrast') };
}

export function serializeSettings(s: Settings): string {
  return JSON.stringify({ calm: s.calm === true, contrast: s.contrast === true });
}
