import type { Kind } from '../data/types.ts';
import { EVENTS, TERMS } from '../data/meteors.ts';
import { AGENCIES, MISSIONS } from '../data/missions.ts';
import { PEOPLE } from '../data/people.ts';
import { PLANETS } from '../data/planets.ts';
import { SATELLITES } from '../data/satellites.ts';
import { esc, rich } from '../render/text.ts';
import { closeDialog, onClose, openDialog } from './dialogs.ts';
import { closeEntity, openEntity } from './entity.ts';
import { $, $$, reduced } from './env.ts';

interface Item {
  ref: string;
  kind: Kind;
  name: string;
  hint: string;
  img?: string;
  keys: string[];
}

const GROUP: Record<Kind, string> = {
  planet: 'الكواكب',
  mission: 'المهام',
  agency: 'وكالات الفضاء',
  satellite: 'الأقمار والتلسكوبات',
  event: 'الاصطدامات والعبور',
  term: 'المصطلحات',
  person: 'الشخصيات',
};

const fold = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

const ALIASES: Record<string, string> = {
  'planet:mars': 'الكوكب الأحمر red planet',
  'planet:venus': 'فينوس نجمة الصباح',
  'planet:jupiter': 'جوبيتر',
  'planet:saturn': 'ساتورن حلقات',
  'satellite:iss': 'المحطة الفضائية international space station محطه',
  'satellite:jwst': 'ويب webb james telescope',
  'satellite:hubble': 'telescope تلسكوب',
  'satellite:starlink': 'سبيس اكس spacex انترنت',
  'satellite:gps': 'ملاحة جي بي اس navigation',
  'satellite:weather': 'طقس ارصاد weather',
  'mission:artemis': 'القمر moon اوريون orion',
  'mission:apollo-11': 'القمر moon ناسا nasa',
  'mission:perseverance': 'المريخ mars rover برسفيرنس المثابرة جوالة',
  'mission:voyager-1': 'فوياجير ناسا nasa',
  'mission:voyager-2': 'فوياجير ناسا nasa',
  'agency:esa': 'ايسا اوروبا europe',
  'agency:jaxa': 'جاكسا اليابان japan',
  'agency:mbrsc': 'الامارات دبي مسبار الامل hope uae',
  'event:chicxulub': 'ديناصورات dinosaur chicxulub المكسيك',
  'event:tunguska': 'tunguska سيبيريا روسيا',
  'event:halley': "halley's comet هالي",
  'event:chelyabinsk': 'chelyabinsk روسيا',
  'person:johnson': 'ناسا nasa رياضيات',
  'person:alneyadi': 'الامارات uae neyadi',
  'person:almansoori': 'الامارات uae hazza mansouri',
  'person:sultan-bin-salman': 'السعودية saudi سلمان',
  'person:ibn-al-haytham': 'alhazen الحسن بصريات',
  'person:einstein': 'اينشتاين انشتاين النسبية',
  'person:hawking': 'هوكينج هوكنغ',
  'person:armstrong': 'ارمسترونج القمر',
  'person:gagarin': 'جاجارين قاقارين',
};

const item = (kind: Kind, id: string, name: string, hint: string, latin: string, extra: string, img?: string): Item => {
  const ref = `${kind}:${id}`;
  return { ref, kind, name, hint, img, keys: [fold(name), fold(latin), fold(ALIASES[ref] ?? ''), fold(hint), fold(extra)] };
};

const INDEX: Item[] = [
  ...PLANETS.map((p) => item('planet', p.id, p.name, p.epithet, p.latin, 'كوكب planet', `img/planets/thumb-${p.id}.webp`)),
  ...MISSIONS.map((m) => item('mission', m.id, m.name, m.tagline, m.latin, 'مهمة mission', `img/${m.image.src}.webp`)),
  ...AGENCIES.map((a) => item('agency', a.id, a.name, a.place, a.latin, 'وكالة agency')),
  ...SATELLITES.map((s) => item('satellite', s.id, s.name, s.tagline, s.latin, 'قمر صناعي satellite', `img/${s.image.src}.webp`)),
  ...EVENTS.map((e) => item('event', e.id, e.name, `${e.kindLabel}، ${e.when}`, e.id, 'نيزك حدث impact')),
  ...TERMS.map((t) => item('term', t.id, t.name, t.place, t.latin, 'تعريف نيازك')),
  ...PEOPLE.map((p) => item('person', p.id, p.name, p.summary, p.latin, p.role, `img/people/${p.id}.webp`)),
];

const WEIGHT = [100, 90, 60, 20, 10];

const score = (it: Item, words: string[]): number => {
  let total = 0;
  for (const w of words) {
    const bare = w.startsWith('ال') && w.length > 4 ? w.slice(2) : w;
    let best = 0;
    it.keys.forEach((key, i) => {
      const weight = WEIGHT[i] ?? 0;
      const starts = key === w ? 1.5 : key.split(' ').some((p) => p.startsWith(w) || p.replace(/^ال/, '').startsWith(bare)) ? 1 : 0;
      best = Math.max(best, starts ? weight * starts : bare.length > 2 && key.includes(bare) ? weight * 0.5 : 0);
    });
    if (!best) return 0;
    total += best;
  }
  return total;
};

/** Marks the matched letters although matching runs on folded text: folding never changes length per letter. */
const highlight = (name: string, words: string[]): string => {
  const letters = [...name];
  const folded = letters.map((c) => fold(c) || ' ').join('');
  if (folded.length !== letters.length) return rich(name);
  const on = new Array<boolean>(letters.length).fill(false);
  for (const w of words) {
    const at = folded.indexOf(w);
    if (at >= 0) on.fill(true, at, at + w.length);
  }
  const first = on.indexOf(true);
  if (first < 0) return rich(name);
  const last = on.lastIndexOf(true) + 1;
  return `${esc(letters.slice(0, first).join(''))}<mark>${esc(letters.slice(first, last).join(''))}</mark>${esc(letters.slice(last).join(''))}`;
};

const SUGGESTED = ['planet:saturn', 'mission:artemis', 'satellite:jwst', 'event:halley', 'person:ibn-al-haytham', 'person:alneyadi'];

const resultsText = (n: number): string => (n === 1 ? 'نتيجة واحدة' : n === 2 ? 'نتيجتان' : n <= 10 ? `${n} نتائج` : `${n} نتيجة`);

export const setupSearch = (selectEvent: (id: string) => void): void => {
  const dialog = $<HTMLDialogElement>('#search');
  const input = $<HTMLInputElement>('#search-input');
  const list = $('#search-list');
  const status = $('#search-status');
  let active = -1;

  const options = (): HTMLElement[] => $$('[role="option"]', list);

  const activate = (i: number): void => {
    const all = options();
    active = all.length ? (i + all.length) % all.length : -1;
    all.forEach((o, n) => o.setAttribute('aria-selected', String(n === active)));
    const at = all[active];
    if (at) {
      input.setAttribute('aria-activedescendant', at.id);
      at.scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  };

  const row = (it: Item, i: number, words: string[]): string => `
    <div role="option" id="hit-${i}" class="hit" data-ref="${it.ref}" aria-selected="false">
      <span class="hit__pic hit__pic--${it.kind}">${it.img ? `<img src="${it.img}" alt="" width="44" height="44">` : ''}</span>
      <span class="hit__text"><b>${highlight(it.name, words)}</b><span>${rich(it.hint)}</span></span>
    </div>`;

  const render = (): void => {
    const words = fold(input.value).split(' ').filter(Boolean);
    const found = words.length
      ? INDEX.map((it) => ({ it, s: score(it, words) })).filter((x) => x.s > 0)
      : SUGGESTED.map((ref) => ({ it: INDEX.find((x) => x.ref === ref) as Item, s: 1 }));
    input.setAttribute('aria-expanded', String(found.length > 0));
    if (!found.length) {
      status.textContent = '';
      list.innerHTML = `<p class="search__none">لا نتيجة لعبارة «${esc(input.value.trim())}». جرّب اسم كوكب أو مهمة، بالعربية أو الإنجليزية.</p>`;
      activate(-1);
      return;
    }
    let i = 0;
    if (!words.length) {
      status.textContent = 'اقتراحات للبداية';
      list.innerHTML = found.map((x) => row(x.it, i++, words)).join('');
    } else {
      status.innerHTML = rich(resultsText(found.length));
      const groups = new Map<Kind, typeof found>();
      for (const f of found.sort((a, b) => b.s - a.s)) groups.set(f.it.kind, [...(groups.get(f.it.kind) ?? []), f]);
      list.innerHTML = [...groups]
        .map(([kind, hits]) => `<div role="group" aria-label="${GROUP[kind]}"><p class="search__group" aria-hidden="true">${GROUP[kind]}</p>${hits.map((x) => row(x.it, i++, words)).join('')}</div>`)
        .join('');
    }
    list.scrollTop = 0;
    activate(0);
  };

  const go = (ref: string): void => {
    const [kind, id = ''] = ref.split(':');
    if (kind !== 'event' && kind !== 'term') {
      closeDialog(dialog);
      openEntity(ref);
      return;
    }
    closeDialog(dialog, false);
    closeEntity();
    const target = kind === 'event' ? $('#timeline') : $(`#term-${id}`);
    if (kind === 'event') selectEvent(id);
    target.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: kind === 'event' ? 'start' : 'center' });
    if (kind === 'event') $(`#event-tab-${id}`).focus({ preventScroll: true });
    target.classList.remove('is-flash');
    void target.offsetWidth;
    target.classList.add('is-flash');
  };

  const open = (): void => {
    if (dialog.open) return;
    const menu = $<HTMLDialogElement>('#menu');
    if (menu.open) closeDialog(menu);
    input.value = '';
    openDialog(dialog, input);
    render();
  };

  onClose(dialog, () => list.replaceChildren());
  input.addEventListener('input', render);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      activate(active + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      const ref = options()[active]?.dataset.ref;
      if (ref) go(ref);
    }
  });
  list.addEventListener('pointermove', (e) => {
    const at = options().indexOf((e.target as Element).closest('[role="option"]') as HTMLElement);
    if (at >= 0 && at !== active) activate(at);
  });
  list.addEventListener('click', (e) => {
    const ref = (e.target as Element).closest<HTMLElement>('[data-ref]')?.dataset.ref;
    if (ref) go(ref);
  });
  for (const b of $$('[data-open-search]')) b.addEventListener('click', open);
  document.addEventListener('keydown', (e) => {
    const typing = (e.target as Element).matches?.('input,textarea,select');
    const slash = (e.key === '/' || e.code === 'Slash') && !typing && !e.ctrlKey && !e.metaKey && !e.altKey;
    const combo = e.code === 'KeyK' && (e.ctrlKey || e.metaKey);
    if (!slash && !combo) return;
    e.preventDefault();
    open();
  });
};
