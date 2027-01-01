import { fmt, rich } from '../render/text.ts';
import { ORRERY_RADII } from '../render/planets.ts';
import { PLANETS } from '../data/planets.ts';
import { $, $$, reduced } from './env.ts';
import { AU_KM, placeOf } from './orbit-math.ts';

type Key = 'speed' | 'sun' | 'exo' | 'alt' | 'vel';

const DIGITS: Record<Key, number> = { speed: 0, sun: 3, exo: 0, alt: 1, vel: 0 };
const shown: Partial<Record<Key, number>> = {};
const running: Partial<Record<Key, number>> = {};
let seen = false;

const slot = (k: Key): HTMLElement => $(`[data-tele="${k}"] [data-v]`);

const roll = (k: Key, to: number, ms: number): void => {
  cancelAnimationFrame(running[k] ?? 0);
  const from = shown[k] ?? 0;
  const el = slot(k);
  if (reduced() || !seen || ms === 0) {
    if (seen || reduced()) shown[k] = to;
    el.textContent = fmt(to, DIGITS[k]);
    return;
  }
  const start = performance.now();
  const step = (now: number): void => {
    const t = Math.min(1, (now - start) / ms);
    const v = from + (to - from) * (1 - (1 - t) ** 4);
    shown[k] = v;
    el.textContent = fmt(v, DIGITS[k]);
    if (t < 1) running[k] = requestAnimationFrame(step);
  };
  running[k] = requestAnimationFrame(step);
};

const EXOPLANETS = 6488;

interface IssState {
  altitude: number;
  velocity: number;
  lat?: number;
  lon?: number;
  live: boolean;
}

/** Plausible values for a near-circular orbit, used only when the live feed is unreachable. */
const simulated = (): IssState => {
  const phase = ((Date.now() / 60_000 / 92.9) % 1) * 2 * Math.PI;
  return { altitude: 420 + 4.5 * Math.sin(phase), velocity: 27_580 - 9 * Math.sin(phase), live: false };
};

let iss: IssState = simulated();

const tag = (): void => {
  for (const el of $$('[data-iss-tag]')) {
    el.classList.toggle('is-live', iss.live);
    el.textContent = iss.live ? 'مباشر' : 'محاكاة، تعذر البث المباشر';
  }
  if (iss.live && iss.lat !== undefined && iss.lon !== undefined) {
    const where = `مباشر، فوق ${fmt(Math.abs(iss.lat))}° ${iss.lat >= 0 ? 'شمالًا' : 'جنوبًا'} و${fmt(Math.abs(iss.lon))}° ${iss.lon >= 0 ? 'شرقًا' : 'غربًا'}`;
    $('[data-tele="alt"] [data-iss-tag]').innerHTML = rich(where);
  }
};

const readIss = async (): Promise<void> => {
  try {
    const res = await fetch('https://api.wheretheiss.at/v1/satellites/25544', { signal: AbortSignal.timeout(7000) });
    if (!res.ok) throw new Error(String(res.status));
    const d = (await res.json()) as Record<string, unknown>;
    const { altitude, velocity, latitude, longitude } = d;
    if (typeof altitude !== 'number' || typeof velocity !== 'number') throw new Error('Unexpected payload');
    iss = { altitude, velocity, live: true };
    if (typeof latitude === 'number' && typeof longitude === 'number') Object.assign(iss, { lat: latitude, lon: longitude });
  } catch {
    iss = simulated();
  }
  tag();
  roll('alt', iss.altitude, 1200);
  roll('vel', iss.velocity, 1200);
};

const sunNow = (): void => {
  const earth = placeOf('earth', new Date());
  roll('speed', earth.speedKmS * 3600, 1800);
  roll('sun', (earth.distanceAu * AU_KM) / 1e6, 1800);
};

const placePlanets = (): void => {
  PLANETS.forEach((p, i) => {
    const { longitude } = placeOf(p.id, new Date());
    const r = ORRERY_RADII[i] ?? 0;
    $<SVGGElement>(`[data-orbit="${p.id}"]`).setAttribute(
      'transform',
      `translate(${(r * Math.cos(longitude)).toFixed(1)} ${(-r * Math.sin(longitude)).toFixed(1)})`,
    );
  });
};

export const startTelemetry = (): void => {
  placePlanets();
  const strip = $('.tele');
  let inView = false;
  let lastRead = 0;
  const refresh = (): void => {
    if (!inView || document.hidden) return;
    if (Date.now() - lastRead > 9000) {
      lastRead = Date.now();
      void readIss();
    }
  };
  new IntersectionObserver(
    (e) => {
      inView = e[0]?.isIntersecting ?? false;
      if (!inView) return;
      if (!seen) {
        seen = true;
        roll('exo', EXOPLANETS, 1800);
        sunNow();
      }
      refresh();
    },
    { threshold: 0.2 },
  ).observe(strip);
  setInterval(refresh, 10_000);
  document.addEventListener('visibilitychange', refresh);
};
