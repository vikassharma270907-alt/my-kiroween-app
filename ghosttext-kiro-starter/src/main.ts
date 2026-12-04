import './ui/style.css';
import { TOUR_STEP_MS, tourSteps, type TourStep } from './core/demo';
import { NOT_FOUND, NavContext, NavEvent, NavState, initialState, reduce } from './core/nav';
import { notFoundPage, renderPage, subpageCount } from './core/render';
import type { Settings } from './core/settings';
import { effectiveTag, ghostLevel, LIVE_MAX_AGE_MS } from './core/signal';
import type { Page, PagePack } from './core/types';
import { demoWeatherPage } from './sources/demo-weather';
import { cachedPage, loadWeatherPage, readCache } from './sources/weather';
import { createKeypad } from './ui/keypad';
import { installKeys } from './ui/keys';
import { applySettings, loadSettings, saveSettings } from './ui/prefs';
import { fit, paint } from './ui/screen';
import { shareScreen } from './ui/share';

const ROTATE_MS = 8000;
const STATIC_MS = 250;
const WEATHER_PAGE = 200;
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=VT323&display=swap';

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing #${id}`);
  return node as T;
}

/** Built in code so the app still shows something when pages.json cannot be loaded. */
function noSignalPack(): Page[] {
  const reload = { label: 'Reload', page: 100 };
  return [{
    number: 100,
    title: 'No signal',
    tag: 'SAMPLE',
    body: ['', '^R=      . . . N O   S I G N A L . . .', '', 'The page pack could not be loaded. Check your connection, then press any coloured key to reload.'],
    fastext: [reload, reload, reload, reload],
  }];
}

async function loadPages(): Promise<{ pages: Page[]; ok: boolean }> {
  try {
    const res = await fetch('/pages.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const pack = (await res.json()) as PagePack;
    if (!Array.isArray(pack.pages) || pack.pages.length === 0) throw new Error('Empty pack');
    return { pages: pack.pages, ok: true };
  } catch {
    return { pages: noSignalPack(), ok: false };
  }
}

/** The web font is optional: text renders at once in the fallback font, then refits when VT323 arrives. */
function loadFont(onReady: () => void): void {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = FONT_CSS;
  link.addEventListener('load', () => void document.fonts.load('16px "VT323"').then(onReady, onReady));
  document.head.appendChild(link);
}

function startPage(pages: Map<number, Page>): number {
  const m = /^#p?(\d{3})$/.exec(location.hash);
  const n = m ? Number(m[1]) : NaN;
  return pages.has(n) ? n : 100;
}

function safeStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

async function main(): Promise<void> {
  const pre = el<HTMLPreElement>('screen');
  const mirror = el<HTMLDivElement>('mirror');
  const stage = el<HTMLDivElement>('stage');
  const caption = el<HTMLParagraphElement>('caption');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const storage = safeStorage();
  const refit = () => fit(stage, pre);

  let settings: Settings = loadSettings(storage);
  applySettings(settings);
  loadFont(refit);

  const loaded = await loadPages();
  const pages = new Map<number, Page>(loaded.pages.map((p) => [p.number, p]));
  const base200 = loaded.ok ? pages.get(WEATHER_PAGE) ?? null : null;
  const wantsDemo = location.hash === '#demo';
  let lastWeatherAttempt = 0;
  let weatherRequest = 0;
  let demo: { steps: TourStep[]; index: number; timer: number } | null = null;
  let parkedWeather: Page | null = null; // the real page 200 while the demo shows sample weather

  let state: NavState;
  const pageFor = (n: number): Page | undefined =>
    n === NOT_FOUND ? notFoundPage(state.missing ?? 0) : pages.get(n);

  const ctx: NavContext = {
    get pages() { return [...pages.keys()]; },
    subpages: (n) => { const p = pageFor(n); return p ? subpageCount(p) : 1; },
    links: (n) => pageFor(n)?.fastext.map((l) => l.page) ?? [],
  };

  state = initialState(startPage(pages), ctx);

  let rotateTimer: number | undefined;
  let staticTimer: number | undefined;

  const keypad = createKeypad(el('keypad'), (e) => dispatch(e), {
    demo: () => (demo ? stopDemo('Demo stopped.') : startDemo()),
    share: () => {
      stopDemo('Demo stopped.');
      void share();
    },
    calm: () => {
      stopDemo('Demo stopped.');
      toggle('calm');
    },
    contrast: () => {
      stopDemo('Demo stopped.');
      toggle('contrast');
    },
  });

  function say(message: string): void {
    caption.textContent = message;
    refit(); // a two-line caption shrinks the stage on phones
  }

  /** The page as displayed: LIVE becomes CACHED once its data is older than 10 minutes. */
  function shownPage(now: Date): Page {
    const raw = pageFor(state.current) ?? notFoundPage(0);
    const tag = effectiveTag(raw, now);
    return tag === raw.tag ? raw : { ...raw, tag };
  }

  function render(): void {
    const now = new Date();
    const page = shownPage(now);
    paint(pre, mirror, renderPage(page, state.sub, now), state.buffer);
    keypad.update(page, state, { settings, demoRunning: demo !== null });
    document.body.dataset.ghost = String(ghostLevel(page, now));
    document.body.classList.toggle('dead-signal', state.current === 888);
    if (state.current !== NOT_FOUND) history.replaceState(null, '', `#p${state.current}`);

    window.clearTimeout(rotateTimer);
    if (!state.held && !settings.calm && !reduced.matches && ctx.subpages(state.current) > 1) {
      rotateTimer = window.setTimeout(() => navigate({ type: 'tick' }), ROTATE_MS);
    }
  }

  function flashStatic(): void {
    if (reduced.matches || settings.calm) return;
    document.body.classList.add('static');
    window.clearTimeout(staticTimer);
    staticTimer = window.setTimeout(() => document.body.classList.remove('static'), STATIC_MS);
  }

  function setWeather(page: Page): void {
    if (demo) parkedWeather = page;
    else pages.set(WEATHER_PAGE, page);
    if (state.current === WEATHER_PAGE) render();
  }

  async function refreshWeather(): Promise<void> {
    if (!base200) return;
    lastWeatherAttempt = Date.now();
    const id = ++weatherRequest;
    const page = await loadWeatherPage(base200, { fetch: window.fetch.bind(window), storage, now: () => new Date() });
    if (id === weatherRequest) setWeather(page); // a slow older request never overwrites a newer result
  }

  /** Refetch when the shown weather is older than the LIVE window, so LIVE never goes stale on screen. */
  function maybeRefreshWeather(): void {
    if (base200 && !demo && Date.now() - lastWeatherAttempt > LIVE_MAX_AGE_MS) void refreshWeather();
  }

  /** Internal navigation (also used by the demo tour). */
  function navigate(e: NavEvent): void {
    const prev = state;
    state = reduce(state, e, ctx);
    if (state.current !== prev.current || state.missing !== prev.missing) {
      flashStatic();
      if (state.current === WEATHER_PAGE) maybeRefreshWeather();
    }
    render();
  }

  /** User input: any key or button hands control back from the demo first. */
  function dispatch(e: NavEvent): void {
    if (!loaded.ok && e.type === 'fastext') {
      location.reload();
      return;
    }
    if (demo) stopDemo('Demo stopped. You have the controls.');
    navigate(e);
  }

  function startDemo(): void {
    const steps = tourSteps([...pages.keys()]);
    if (!loaded.ok || steps.length === 0) {
      say('The demo needs the page pack, which did not load.');
      return;
    }
    if (base200) {
      parkedWeather = pages.get(WEATHER_PAGE) ?? null;
      pages.set(WEATHER_PAGE, demoWeatherPage(base200));
    }
    demo = { steps, index: -1, timer: 0 };
    advanceDemo();
  }

  function advanceDemo(): void {
    if (!demo) return;
    demo.index++;
    const step = demo.steps[demo.index];
    if (!step) {
      stopDemo('Demo finished. You have the controls.');
      return;
    }
    say(step.caption);
    navigate({ type: 'goto', page: step.page });
    demo.timer = window.setTimeout(advanceDemo, TOUR_STEP_MS);
  }

  function stopDemo(message: string): void {
    if (!demo) return;
    window.clearTimeout(demo.timer);
    demo = null;
    if (parkedWeather) pages.set(WEATHER_PAGE, parkedWeather);
    parkedWeather = null;
    say(message);
    render();
  }

  function toggle(key: keyof Settings): void {
    settings = { ...settings, [key]: !settings[key] };
    saveSettings(storage, settings);
    applySettings(settings);
    say(`${key === 'calm' ? 'Calm mode' : 'High contrast'} ${settings[key] ? 'on' : 'off'}.`);
    render();
  }

  async function share(): Promise<void> {
    const now = new Date();
    const page = shownPage(now);
    const number = state.current === NOT_FOUND ? String(state.missing ?? 0).padStart(3, '0') : String(state.current);
    say('Drawing the share card...');
    try {
      say(await shareScreen(renderPage(page, state.sub, now), { page: number, tag: page.tag, url: `${location.host}/#p${number}` }));
    } catch (e) {
      say(e instanceof DOMException && e.name === 'AbortError' ? 'Share cancelled.' : 'Could not make the share card on this device.');
    }
  }

  if (base200) {
    const cached = readCache(storage);
    if (cached) pages.set(WEATHER_PAGE, cachedPage(base200, cached));
    void refreshWeather();
    window.addEventListener('online', () => void refreshWeather());
  }

  installKeys(dispatch);
  // Mapped keys already stop the tour through dispatch(); this catches every other key (Esc, Space, letters).
  window.addEventListener('keydown', (e) => {
    if (!demo || e.ctrlKey || e.metaKey || e.altKey) return;
    if (['Shift', 'Control', 'Alt', 'Meta', 'Tab', 'CapsLock'].includes(e.key)) return;
    const onButton = e.target instanceof HTMLElement && e.target.tagName === 'BUTTON';
    if (onButton && (e.key === 'Enter' || e.key === ' ')) return; // the button's own click handles it
    stopDemo('Demo stopped. You have the controls.');
  });
  reduced.addEventListener('change', render);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (state.current === WEATHER_PAGE) maybeRefreshWeather();
    render();
  });
  window.setInterval(() => {
    if (state.current === WEATHER_PAGE) maybeRefreshWeather();
    render();
  }, 60_000);
  window.addEventListener('resize', refit);
  render();
  refit();
  if (!loaded.ok) say('No signal: the page pack did not load.');
  if (wantsDemo) startDemo();

  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    void navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  }
}

void main();
