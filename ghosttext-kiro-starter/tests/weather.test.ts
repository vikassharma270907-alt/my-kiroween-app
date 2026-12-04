import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { notFoundPage, renderPage } from '../src/core/render';
import { CACHE_KEY, CITIES, formatWeather, loadWeatherPage } from '../src/sources/weather';

const arbReading = fc.oneof(fc.double(), fc.integer(), fc.constant(null), fc.string(), fc.constant(undefined));
const arbCity = fc.record(
  {
    current: fc.oneof(
      fc.record(
        { temperature_2m: arbReading, relative_humidity_2m: arbReading, wind_speed_10m: arbReading, weather_code: arbReading },
        { requiredKeys: [] },
      ),
      fc.anything(),
    ),
  },
  { requiredKeys: [] },
);

function memoryStorage(seed: Record<string, string> = {}) {
  const data = { ...seed };
  return { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => { data[k] = v; }, data };
}

const base = { ...notFoundPage(200), number: 200, title: 'Weather' };

describe('weather', () => {
  it('P7: any payload formats to lines that fit the grid, never throwing', () => {
    fc.assert(
      fc.property(fc.oneof(fc.array(arbCity, { maxLength: 8 }), fc.anything()), (payload) => {
        const lines = formatWeather(payload);
        expect(lines.length).toBeLessThanOrEqual(21);
        lines.forEach((l) => expect(l.length).toBeLessThanOrEqual(40));
      }),
    );
  });

  it('formats a normal payload', () => {
    const payload = CITIES.map(() => ({ current: { temperature_2m: 31.4, relative_humidity_2m: 45, wind_speed_10m: 12.2, weather_code: 0 } }));
    const lines = formatWeather(payload);
    expect(lines[1]).toBe('DELHI     31C   45%  12kmh   CLEAR');
  });

  it('LIVE on success, and the result is cached', async () => {
    const storage = memoryStorage();
    const ok = (async () => new Response(JSON.stringify([]), { status: 200 })) as typeof fetch;
    const page = await loadWeatherPage(base, { fetch: ok, storage, now: () => new Date(0) });
    expect(page.tag).toBe('LIVE');
    expect(storage.data[CACHE_KEY]).toContain('fetchedAt');
  });

  it('CACHED with fetch time when offline and a cache exists', async () => {
    const storage = memoryStorage({ [CACHE_KEY]: JSON.stringify({ data: [], fetchedAt: '2026-12-01T10:00:00.000Z' }) });
    const fail = (async () => { throw new Error('offline'); }) as typeof fetch;
    const page = await loadWeatherPage(base, { fetch: fail, storage, now: () => new Date() });
    expect(page.tag).toBe('CACHED');
    expect(page.fetchedAt).toBe('2026-12-01T10:00:00.000Z');
    expect(renderPage(page).rows[0]).toContain('CACHED');
  });

  it('"no signal" page when offline with no cache', async () => {
    const fail = (async () => { throw new Error('offline'); }) as typeof fetch;
    const page = await loadWeatherPage(base, { fetch: fail, storage: memoryStorage(), now: () => new Date() });
    expect(page.title.toLowerCase()).toContain('no signal');
    expect(page.body.join(' ')).not.toMatch(/\d+C/);
  });

  it('times out slow fetches', async () => {
    const hang = ((_url: string, init?: RequestInit) =>
      new Promise((_, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('aborted'))))) as typeof fetch;
    const page = await loadWeatherPage(base, { fetch: hang, storage: null, now: () => new Date(), timeoutMs: 20 });
    expect(page.title.toLowerCase()).toContain('no signal');
  });
});
