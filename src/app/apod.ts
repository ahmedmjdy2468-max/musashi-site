import { FALLBACK_PICTURES } from '../data/apod-fallback.ts';
import { icon } from '../render/icons.ts';
import { esc, rich } from '../render/text.ts';
import { $, store } from './env.ts';

/**
 * NASA retired api.nasa.gov/planetary/apod on 1 December 2026. This is its official replacement,
 * documented on https://api.nasa.gov/. It returns a newest-first list.
 */
const ENDPOINT = 'https://science.nasa.gov/wp-json/wp/v2/apod-basic/?per_page=1';
const TIMEOUT_MS = 12_000;
const CACHE_KEY = 'cosmos-gate:apod';
const FRESH_MS = 60 * 60 * 1000;

type Failure = 'limit' | 'timeout' | 'offline' | 'server';

interface Picture {
  date: string;
  title: string;
  text: string;
  credit: string;
  alt: string;
  page: string;
  image: string | null;
  video: { kind: 'embed' | 'file'; src: string } | null;
}

interface Cached {
  at: number;
  picture: Picture;
}

const REASON: Record<Failure, string> = {
  limit: 'بلغت خدمة ناسا حد الطلبات المجانية لهذه الساعة.',
  timeout: 'تأخرت خدمة ناسا في الرد أكثر من 12 ثانية.',
  offline: 'لا يوجد اتصال بالإنترنت الآن.',
  server: 'خدمة ناسا لا تستجيب الآن.',
};

class ApodError extends Error {
  readonly reason: Failure;
  constructor(reason: Failure) {
    super(reason);
    this.reason = reason;
  }
}

const parse = (html: string): Document => new DOMParser().parseFromString(html, 'text/html');
const plain = (v: unknown): string => (typeof v === 'string' ? (parse(v).body.textContent ?? '').replace(/\s+/g, ' ').trim() : '');

const https = (v: unknown, hosts?: RegExp): string | null => {
  if (typeof v !== 'string' || !v) return null;
  try {
    const url = new URL(v, 'https://science.nasa.gov/');
    return url.protocol === 'https:' && (!hosts || hosts.test(url.hostname)) ? url.href : null;
  } catch {
    return null;
  }
};

/** Originals can exceed 5 MB, so ask NASA's image service for a screen-sized rendition. */
const resized = (src: string): string =>
  src.startsWith('https://assets.science.nasa.gov/content/dam/')
    ? `${src.replace('/content/dam/', '/dynamicimage/assets/')}?w=1400&fit=clip`
    : src;

const NASA = /(^|\.)nasa\.gov$/;
const PLAYER = /^(www\.)?(youtube\.com|youtube-nocookie\.com)$|^player\.vimeo\.com$/;

const videoFrom = (html: unknown): Picture['video'] => {
  if (typeof html !== 'string') return null;
  const doc = parse(html);
  const embed = https(doc.querySelector('iframe')?.getAttribute('src'), PLAYER);
  if (embed) return { kind: 'embed', src: embed.replace('www.youtube.com', 'www.youtube-nocookie.com') };
  const file = https(doc.querySelector('video source, video[src]')?.getAttribute('src'), NASA);
  return file ? { kind: 'file', src: file } : null;
};

const normalise = (raw: unknown): Picture => {
  const d = (Array.isArray(raw) ? raw[0] : raw) as Record<string, unknown> | undefined;
  const title = plain(d?.title);
  const text = plain(d?.explanation).replace(/^Explanation:\s*/, '');
  if (!d || !title || !text) throw new ApodError('server');
  const isVideo = d.media_type !== 'image';
  const alt = plain(d.alt);
  const image = https(d.hdurl, NASA);
  return {
    date: typeof d.date === 'string' ? d.date : '',
    title,
    text,
    credit: plain(d.copyright) || plain(d.credit),
    alt: alt && alt !== 'TBD' ? alt : title,
    page: https(d.permalink, NASA) ?? 'https://science.nasa.gov/apod/',
    image: image && resized(image),
    video: isVideo ? videoFrom(d.basic_html) : null,
  };
};

const request = async (): Promise<Picture> => {
  if (!navigator.onLine) throw new ApodError('offline');
  let res: Response;
  try {
    res = await fetch(ENDPOINT, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (e) {
    throw new ApodError(e instanceof DOMException && e.name === 'TimeoutError' ? 'timeout' : navigator.onLine ? 'server' : 'offline');
  }
  if (res.status === 429) throw new ApodError('limit');
  if (!res.ok) throw new ApodError('server');
  try {
    return normalise(await res.json());
  } catch (e) {
    throw new ApodError(e instanceof DOMException && e.name === 'TimeoutError' ? 'timeout' : 'server');
  }
};

const cached = (): Cached | null => {
  try {
    const c = JSON.parse(store.get(CACHE_KEY) ?? 'null') as Cached | null;
    return c && typeof c.at === 'number' && typeof c.picture?.title === 'string' ? c : null;
  } catch {
    return null;
  }
};

/** NASA publishes on US Eastern time. */
const easternToday = (): string => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());

const dateText = (iso: string): string => {
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime())
    ? ''
    : new Intl.DateTimeFormat('ar-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
};

const card = $('#apod');
const media = $('#apod-media');
const badge = $('#apod-badge');
const body = $('#apod-body');
const actions = $('#apod-actions');
let local = 0;
let run = 0;

const state = (name: string, text: string): void => {
  card.dataset.state = name;
  card.setAttribute('aria-busy', String(name === 'loading'));
  badge.innerHTML = rich(text);
};

const retryButton = (): string => `<button type="button" class="btn btn--line" data-apod="retry">${icon('replay')}أعد المحاولة</button>`;

const showFallback = (reason: Failure): void => {
  const p = FALLBACK_PICTURES[local % FALLBACK_PICTURES.length];
  if (!p) return;
  state('fallback', 'من مجموعتنا المحفوظة');
  media.innerHTML = `<img src="img/apod/${p.id}.webp" alt="${esc(p.title)}" width="${p.w}" height="${p.h}">`;
  body.innerHTML = `
    <p class="apod__why">${rich(`${REASON[reason]} هذه صورة مختارة من أرشيف ناسا إلى أن يعود الاتصال.`)}</p>
    <h4>${rich(p.title)}</h4>
    <p>${rich(p.text)}</p>
    <p class="apod__credit">الصورة: <bdi lang="en" dir="ltr">${esc(p.credit)}</bdi></p>`;
  actions.innerHTML = `${retryButton()}<button type="button" class="btn btn--text" data-apod="another">صورة أخرى</button><a class="btn btn--text" href="${esc(p.page)}" target="_blank" rel="noopener noreferrer">صفحة الصورة${icon('external')}</a>`;
};

const poster = (p: Picture): string =>
  p.image ? `<img src="${esc(p.image)}" alt="${esc(p.alt)}" width="1400" height="875" data-remote>` : '<div class="apod__blank"></div>';

const showPicture = (p: Picture, mode: 'live' | 'cached'): void => {
  state(mode, mode === 'live' ? 'مباشر من ناسا' : `محفوظة من ${dateText(p.date)}`);
  media.innerHTML = p.video
    ? `${poster(p)}<button type="button" class="apod__play" data-apod="play" data-kind="${p.video.kind}" data-src="${esc(p.video.src)}">${icon('play')}<span>شغّل الفيديو</span></button>`
    : poster(p);
  const unsupported = !p.video && !p.image;
  body.innerHTML = `
    <p class="apod__date">${rich(dateText(p.date))}</p>
    <div lang="en" dir="ltr" class="apod__en"><h4>${esc(p.title)}</h4><div class="apod__scroll" tabindex="0" role="group" aria-label="Explanation"><p>${esc(p.text)}</p></div></div>
    ${unsupported ? '<p class="apod__why">عمل اليوم تفاعلي ولا يُعرض هنا. افتحه في موقع ناسا.</p>' : ''}
    <p class="apod__credit">الحقوق: <bdi lang="en" dir="ltr">${esc(p.credit || 'NASA')}</bdi>. النص الأصلي بالإنجليزية كما نشرته ناسا.</p>`;
  actions.innerHTML = `<a class="btn btn--line" href="${esc(p.page)}" target="_blank" rel="noopener noreferrer">الصورة في موقع ناسا${icon('external')}</a>${mode === 'cached' ? retryButton() : ''}`;
  media.querySelector('[data-remote]')?.addEventListener('error', () => {
    if (!p.video) showFallback(navigator.onLine ? 'server' : 'offline');
  });
};

const load = async (force = false): Promise<void> => {
  const id = ++run;
  const saved = cached();
  if (!force && saved && Date.now() - saved.at < FRESH_MS && saved.picture.date >= easternToday()) {
    showPicture(saved.picture, 'live');
    return;
  }
  state('loading', 'جارٍ الاتصال بناسا');
  media.innerHTML = '<div class="apod__wait"></div>';
  body.innerHTML = '<div class="apod__lines" aria-hidden="true"><i></i><i></i><i></i><i></i></div>';
  actions.innerHTML = '';
  try {
    const picture = await request();
    if (id !== run) return;
    store.set(CACHE_KEY, JSON.stringify({ at: Date.now(), picture } satisfies Cached));
    showPicture(picture, 'live');
  } catch (e) {
    if (id !== run) return;
    const reason = e instanceof ApodError ? e.reason : 'server';
    if (saved && reason !== 'offline') showPicture(saved.picture, 'cached');
    else showFallback(reason);
  }
};

const play = (b: HTMLElement): void => {
  const src = b.dataset.src ?? '';
  if (b.dataset.kind === 'file') {
    const v = document.createElement('video');
    Object.assign(v, { src, controls: true, autoplay: true, playsInline: true });
    v.addEventListener('error', () => showFallback('server'));
    media.replaceChildren(v);
    v.focus();
    return;
  }
  const f = document.createElement('iframe');
  const url = new URL(src);
  url.searchParams.set('autoplay', '1');
  Object.assign(f, { src: url.href, title: 'فيديو اليوم من ناسا', allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', referrerPolicy: 'strict-origin-when-cross-origin' });
  media.replaceChildren(f);
  f.focus();
};

export const setupApod = (): void => {
  card.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-apod]');
    if (!b) return;
    if (b.dataset.apod === 'play') play(b);
    if (b.dataset.apod === 'another') {
      local += 1;
      const why = body.querySelector('.apod__why')?.innerHTML;
      showFallback('server');
      const line = body.querySelector('.apod__why');
      if (line && why) line.innerHTML = why;
      actions.querySelector<HTMLElement>('[data-apod="another"]')?.focus();
    }
    if (b.dataset.apod === 'retry') void load(true).then(() => actions.querySelector<HTMLElement>('a,button')?.focus({ preventScroll: true }));
  });
  window.addEventListener('online', () => {
    if (card.dataset.state === 'fallback') void load(true);
  });
  const near = new IntersectionObserver(
    (entries) => {
      if (!entries.some((x) => x.isIntersecting)) return;
      near.disconnect();
      void load();
    },
    { rootMargin: '1400px' },
  );
  near.observe(card);
};
