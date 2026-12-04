import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, parseSettings, serializeSettings } from '../src/core/settings';

describe('settings', () => {
  it('P14: any stored value parses to valid settings, and settings survive a round trip', () => {
    fc.assert(
      fc.property(fc.oneof(fc.anything(), fc.string(), fc.json()), (raw) => {
        const s = parseSettings(raw);
        expect(Object.keys(s).sort()).toEqual(['calm', 'contrast']);
        expect(typeof s.calm).toBe('boolean');
        expect(typeof s.contrast).toBe('boolean');
      }),
    );
    fc.assert(
      fc.property(fc.record({ calm: fc.boolean(), contrast: fc.boolean() }), (s) => {
        expect(parseSettings(serializeSettings(s))).toEqual(s);
      }),
    );
  });

  it('falls back to defaults', () => {
    expect(parseSettings('{not json')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('[true]')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('{"calm":"yes"}')).toEqual(DEFAULT_SETTINGS);
  });
});
