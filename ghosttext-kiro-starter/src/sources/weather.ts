import { pad } from '../core/layout';
import { BODY_ROWS, COLS, Page } from '../core/types';

export interface City {
  name: string;
  lat: number;
  lon: number;
}

export const CITIES: readonly City[] = [
  { name: 'Delhi', lat: 28.61, lon: 77.21 },
  { name: 'Mumbai', lat: 19.08, lon: 72.88 },
  { name: 'Bengaluru', lat: 12.97, lon: 77.59 },
  { name: 'Kolkata', lat: 22.57, lon: 88.36 },
  { name: 'Chennai', lat: 13.08, lon: 80.27 },
  { name: 'Hyderabad', lat: 17.39, lon: 78.49 },
];

export const FETCH_TIMEOUT_MS = 4000;
export const CACHE_KEY = 'ghosttext.weather.v1';

export function weatherUrl(cities: readonly City[] = CITIES): string {
  const lat = cities.map((c) => c.lat).join(',');
  const lon = cities.map((c) => c.lon).join(',');
  return 'https://api.open-meteo.com/v1/forecast'
    + `?latitude=${lat}&longitude=${lon}`
    + '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto';
}

/** WMO weather interpretation codes -> short teletext words (max 9 chars). */
export function describeCode(code: unknown): string {
  const c = typeof code === 'number' && Number.isFinite(code) ? Math.trunc(code) : NaN;
  if (c === 0) return 'CLEAR';
  if (c === 1 || c === 2) return 'PT CLOUDY';
  if (c === 3) return 'OVERCAST';
  if (c === 45 || c === 48) return 'FOG';
  if (c >= 51 && c <= 57) return 'DRIZZLE';
  if (c >= 61 && c <= 67) return 'RAIN';
  if (c >= 71 && c <= 77) return 'SNOW';
  if (c >= 80 && c <= 82) return 'SHOWERS';
  if (c >= 85 && c <= 86) return 'SNOW SHWR';
  if (c >= 95 && c <= 99) return 'THUNDER';
  return '?';
}

function get(obj: unknown, key: string): unknown {
  try {
    return obj !== null && typeof obj === 'object' ? (obj as Record<string, unknown>)[key] : undefined;
  } catch {
    return undefined;
  }
}

/** Rounds a reading into at most `width` characters, or dashes when missing/absurd. */
function num(v: unknown, width: number): string {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '--';
  const s = String(Math.round(v));
  return s.length <= width ? s : '--';
}

/**
 * Pure: any Open-Meteo-like payload -> fixed-width lines (each <= 40 chars, <= BODY_ROWS lines).
 * Never throws; missing or extreme values render as "--".
 */
export function formatWeather(payload: unknown, cities: readonly City[] = CITIES): string[] {
  let items: unknown[];
  try {
    items = Array.isArray(payload) ? payload : [payload];
  } catch {
    items = [];
  }
  //                 CITY(10)  TEMP(6) HUM(5) WIND(8)  SKY(9)
  const lines = [pad('CITY      TEMP  HUM  WIND    SKY', COLS).trimEnd()];
  cities.slice(0, BODY_ROWS - 1).forEach((city, i) => {
    const cur = get(items[i], 'current');
    const temp = `${num(get(cur, 'temperature_2m'), 3)}C`;
    const hum = `${num(get(cur, 'relative_humidity_2m'), 3)}%`;
    const wind = `${num(get(cur, 'wind_speed_10m'), 3)}kmh`;
    const sky = describeCode(get(cur, 'weather_code'));
    const line = pad(city.name.toUpperCase(), 10) + pad(temp, 6) + pad(hum, 5) + pad(wind, 8) + sky;
    lines.push(pad(line, COLS).trimEnd());
  });
  return lines;
}

export interface CachedWeather {
  data: unknown;
  fetchedAt: string; // ISO
}

export interface WeatherDeps {
  fetch: typeof fetch;
  storage: Pick<Storage, 'getItem' | 'setItem'> | null;
  now: () => Date;
  timeoutMs?: number;
}

export function readCache(storage: WeatherDeps['storage']): CachedWeather | null {
  try {
    const raw = storage?.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedWeather;
    return typeof parsed?.fetchedAt === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

function writeCache(storage: WeatherDeps['storage'], value: CachedWeather): void {
  try {
    storage?.setItem(CACHE_KEY, JSON.stringify(value));
  } catch {
    /* storage full or disabled: live data still shows */
  }
}

async function fetchWithTimeout(deps: WeatherDeps): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), deps.timeoutMs ?? FETCH_TIMEOUT_MS);
  try {
    const res = await deps.fetch(weatherUrl(), { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function stamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'unknown time';
  const t = (n: number) => String(n).padStart(2, '0');
  return `${t(d.getDate())}/${t(d.getMonth() + 1)} ${t(d.getHours())}:${t(d.getMinutes())}`;
}

function weatherBody(data: unknown, note: string): string[] {
  const [head, ...rows] = formatWeather(data);
  return ['^Y=' + head, ...rows.map((r) => '^W=' + r), '', '^C' + note, '', 'Source: Open-Meteo.com (CC BY 4.0)'];
}

export function livePage(base: Page, cached: CachedWeather): Page {
  // "Fetched" stays true after the header downgrades LIVE to CACHED (signal-decay-ui 1.1).
  return { ...base, tag: 'LIVE', fetchedAt: cached.fetchedAt, body: weatherBody(cached.data, `Fetched ${stamp(cached.fetchedAt)}.`) };
}

export function cachedPage(base: Page, cached: CachedWeather): Page {
  return {
    ...base,
    tag: 'CACHED',
    fetchedAt: cached.fetchedAt,
    body: weatherBody(cached.data, `No live signal. Last good fetch ${stamp(cached.fetchedAt)}.`),
  };
}

export function noSignalPage(base: Page): Page {
  return {
    ...base,
    title: 'Weather - no signal',
    tag: 'SAMPLE',
    fetchedAt: undefined,
    body: [
      '',
      '^R=      . . . N O   S I G N A L . . .',
      '',
      'Live weather could not be fetched and there is no saved copy on this device yet.',
      '',
      'No numbers are shown, because we will not guess them.',
      '',
      '^CConnect once and revisit page 200. The last good reading is then kept for offline use.',
    ],
  };
}

/** Fetch live weather; fall back to CACHED, then to "no signal". Never rejects. */
export async function loadWeatherPage(base: Page, deps: WeatherDeps): Promise<Page> {
  try {
    const data = await fetchWithTimeout(deps);
    const fresh: CachedWeather = { data, fetchedAt: deps.now().toISOString() };
    writeCache(deps.storage, fresh);
    return livePage(base, fresh);
  } catch {
    const cached = readCache(deps.storage);
    return cached ? cachedPage(base, cached) : noSignalPage(base);
  }
}
