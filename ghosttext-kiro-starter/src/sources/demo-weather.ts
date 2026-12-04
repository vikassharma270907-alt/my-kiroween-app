/**
 * Seeded weather for Demo Mode. Spec: .kiro/specs/demo-mode (Req 1.2).
 * Always tagged SAMPLE: the demo must work offline and must never pass sample numbers off as live.
 */
import type { Page } from '../core/types';
import { CITIES, formatWeather } from './weather';

/** Plausible early-December readings, fixed so every demo run looks the same. */
const READINGS = [
  { temperature_2m: 19, relative_humidity_2m: 62, wind_speed_10m: 6, weather_code: 45 }, // Delhi, fog
  { temperature_2m: 29, relative_humidity_2m: 58, wind_speed_10m: 11, weather_code: 1 }, // Mumbai
  { temperature_2m: 22, relative_humidity_2m: 71, wind_speed_10m: 9, weather_code: 3 }, // Bengaluru
  { temperature_2m: 24, relative_humidity_2m: 66, wind_speed_10m: 5, weather_code: 0 }, // Kolkata
  { temperature_2m: 27, relative_humidity_2m: 79, wind_speed_10m: 14, weather_code: 61 }, // Chennai
  { temperature_2m: 23, relative_humidity_2m: 55, wind_speed_10m: 8, weather_code: 2 }, // Hyderabad
];

export function demoWeatherPage(base: Page): Page {
  const [head, ...rows] = formatWeather(CITIES.map((_, i) => ({ current: READINGS[i] ?? {} })));
  return {
    ...base,
    title: 'Weather - demo sample',
    tag: 'SAMPLE',
    fetchedAt: undefined,
    body: [
      '^Y=' + head,
      ...rows.map((r) => '^W=' + r),
      '',
      '^MDemo data: fixed sample readings, not a forecast. Leave the demo for live weather.',
    ],
  };
}
