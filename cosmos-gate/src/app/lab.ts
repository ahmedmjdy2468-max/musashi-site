import { CRAFTS, DESTINATIONS, EARTH_YEAR, LIGHT_KMH, LUNAR_DAY, WORLDS, type Craft, type Destination } from '../data/lab.ts';
import { count, DAYS, fmt, HOURS, MINUTES, rich, SECONDS, trim, YEARS, type Noun } from '../render/text.ts';
import { $, $$, reduced } from './env.ts';

interface Field {
  input: HTMLInputElement;
  range: HTMLInputElement;
  error: HTMLElement;
  min: number;
  max: number;
  value: number;
  message: string;
}

const read = (f: Field): boolean => {
  const n = f.input.valueAsNumber;
  const ok = Number.isFinite(n) && n >= f.min && n <= f.max;
  f.input.setAttribute('aria-invalid', String(!ok));
  f.error.innerHTML = ok ? '' : rich(f.message);
  if (ok) f.value = n;
  return ok;
};

const field = (id: string, message: string): Field => {
  const input = $<HTMLInputElement>(`#${id}`);
  return {
    input,
    range: $<HTMLInputElement>(`[data-for="${id}"]`),
    error: $(`#${id}-err`),
    min: Number(input.min),
    max: Number(input.max),
    value: input.valueAsNumber,
    message,
  };
};

const fill = (r: HTMLInputElement): void =>
  r.style.setProperty('--p', `${((Number(r.value) - Number(r.min)) / (Number(r.max) - Number(r.min))) * 100}%`);

const setupCalculator = (): void => {
  const weight = field('lab-weight', 'أدخل وزنًا بين 1 و500 كغ.');
  const age = field('lab-age', 'أدخل عمرًا بين 0 و120 سنة.');
  const top = Math.max(...WORLDS.map((w) => w.gravity));

  const show = (): void => {
    for (const w of WORLDS) {
      const row = $(`[data-world="${w.id}"]`);
      const kg = weight.value * w.gravity;
      const days = age.value * EARTH_YEAR;
      $('[data-kg]', row).innerHTML = rich(`${trim(kg, 1)} كغ`);
      $('i', row).style.transform = `scaleX(${(w.gravity / top).toFixed(3)})`;
      $('[data-age]', row).innerHTML =
        w.id === 'moon'
          ? rich(`${trim(age.value, 1)} سنة، أي ${fmt(days / LUNAR_DAY)} يومًا قمريًا`)
          : rich(`${trim(days / w.yearDays, days / w.yearDays < 10 ? 2 : 1)} سنة من سنواته`);
    }
  };

  for (const f of [weight, age]) {
    fill(f.range);
    f.input.addEventListener('input', () => {
      if (!read(f)) return;
      f.range.value = String(f.value);
      fill(f.range);
      show();
    });
    f.range.addEventListener('input', () => {
      f.input.value = f.range.value;
      fill(f.range);
      read(f);
      show();
    });
  }
  $('#lab-form').addEventListener('submit', (e) => e.preventDefault());
  show();
};

const rounded = (n: number): number => (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10);

const SCALES: Array<[number, number, Noun]> = [
  [60, 1, SECONDS],
  [3600, 60, MINUTES],
  [172_800, 3600, HOURS],
  [63_115_200, 86_400, DAYS],
  [Infinity, 31_557_600, YEARS],
];

export const duration = (seconds: number): string => {
  const [, unit, noun] = SCALES.find(([limit]) => seconds < limit) ?? (SCALES[4] as [number, number, Noun]);
  const n = seconds / unit;
  if (noun === YEARS && n >= 1e9) return `${trim(n / 1e9, 1)} مليار سنة`;
  if (noun === YEARS && n >= 1e6) return `${trim(n / 1e6, 1)} مليون سنة`;
  if (noun === YEARS && n >= 1e4) return `${trim(Math.round(n / 100) / 10, 1)} ألف سنة`;
  return count(rounded(n), noun);
};

const length = (km: number): string => {
  if (km >= 1e9) return `${trim(km / 1e9, 2)} مليار كم`;
  if (km >= 1e6) return `${trim(km / 1e6, 2)} مليون كم`;
  return `${fmt(km)} كم`;
};

const RACE_MS = 2600;

const setupRace = (): void => {
  const race = $('#race');
  const light = $('.race__lane--light i', race);
  const craft = $('.race__lane--craft i', race);
  let runs: Animation[] = [];

  const picked = <T extends { id: string }>(name: string, list: T[]): T => {
    const id = $<HTMLInputElement>(`input[name="${name}"]:checked`).value;
    return list.find((x) => x.id === id) ?? (list[0] as T);
  };

  const go = (dest: Destination, ship: Craft): void => {
    for (const a of runs) a.cancel();
    const share = ship.kmh / LIGHT_KMH;
    const at = (n: number): Keyframe => ({ insetInlineStart: `${(n * 100).toFixed(4)}%` });
    light.style.insetInlineStart = '100%';
    craft.style.insetInlineStart = `${(share * 100).toFixed(4)}%`;
    if (!reduced())
      runs = [
        light.animate([at(0), at(1)], { duration: RACE_MS, easing: 'linear' }),
        craft.animate([at(0), at(share)], { duration: RACE_MS, easing: 'linear' }),
      ];
    $('[data-light-time]', race).innerHTML = rich(duration((dest.km / LIGHT_KMH) * 3600));
    $('[data-craft-time]', race).innerHTML = rich(duration((dest.km / ship.kmh) * 3600));
    $('[data-craft-name]', race).innerHTML = rich(ship.name);
    $('#race-note').innerHTML = rich(
      `حين يصل الضوء إلى وجهته لا تكون المركبة قد قطعت سوى ${length(dest.km * share)} من ${dest.distanceText}. الضوء أسرع منها ${fmt(LIGHT_KMH / ship.kmh)} مرة.`,
    );
    $('#race-assume').innerHTML = rich(
      `${dest.name}: ${dest.note} ${ship.name}: ${ship.note}، ${fmt(ship.kmh)} كم/س. الحساب مبسط، يفترض خطًا مستقيمًا وسرعة ثابتة بلا تسارع ولا جاذبية.`,
    );
  };

  const update = (): void => go(picked('dest', DESTINATIONS), picked('craft', CRAFTS));
  for (const r of $$('.travel input')) r.addEventListener('change', update);
  $('#race-go').addEventListener('click', update);
  update();
};

export const setupLab = (): void => {
  setupCalculator();
  setupRace();
};
