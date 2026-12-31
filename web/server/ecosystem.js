import { cleanChannelUrl, cleanPublicOrigin, cleanShortPath, publicHref } from "./links.js";

const SERVICES = [
  {
    id: "bot",
    path: "/bot",
    title: "بوت واتساب",
    summary: "تنصيب البوت الفرعي برقم واتساب، ثم لوحة التحكم والأوامر.",
  },
  {
    id: "games",
    pathKey: "gamesPath",
    fallback: "/clanwars",
    title: "الألعاب",
    summary: "قتالات العشائر والغاتشا والأسلحة وعملة المون على صفحة واحدة.",
  },
  {
    id: "anime",
    pathKey: "animePath",
    fallback: "/anime",
    title: "MUSASHI ANIME",
    summary: "أخبار الأنمي، الموسم، جدول البث، والبحث. المحتوى التحريري من الإدارة فقط.",
  },
  {
    id: "manga",
    pathKey: "mangaPath",
    fallback: "/manga",
    title: "المانجا",
    summary: "قراءة المانجا من الموقع، مع تطبيق أندرويد يفتح الخدمة نفسها.",
  },
  {
    id: "host",
    path: "/host",
    title: "منصة الاستضافة",
    summary: "لوحة خاصة لتشغيل المواقع والبوتات. التسجيل العام مغلق.",
  },
];

async function probe(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 1800);
  try {
    const res = await fetch(url, { method: "GET", redirect: "manual", signal: ctrl.signal });
    if (!(res.status > 0 && res.status < 400)) return false;
    const text = await res.text();
    // صفحة هذا الموقع نفسها ليست الخدمة الحية.
    if (text.includes('id="root"') && text.includes("MUSASHI")) return false;
    return text.length > 0;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function ecosystemStatus(cfg) {
  const origin = cleanPublicOrigin(cfg.ecosystemOrigin);
  const paths = {
    games: cleanShortPath(cfg.gamesPath, "/clanwars"),
    anime: cleanShortPath(cfg.animePath, "/anime"),
    manga: cleanShortPath(cfg.mangaPath, "/manga"),
  };

  const services = [];
  for (const item of SERVICES) {
    if (item.id === "bot") {
      services.push({
        id: item.id,
        title: item.title,
        summary: item.summary,
        href: "/bot",
        status: "available",
        statusLabel: "متاح على هذا الموقع",
      });
      continue;
    }
    if (item.id === "host") {
      services.push({
        id: item.id,
        title: item.title,
        summary: item.summary,
        href: "/host",
        status: "private",
        statusLabel: "خاصة — بلا تسجيل عام",
      });
      continue;
    }
    const path = paths[item.id];
    let status = "unavailable";
    let statusLabel = "غير متاح على هذا الخادم حالياً";
    if (origin) {
      const ok = await probe(`${origin}${path}`);
      status = ok ? "available" : "unavailable";
      statusLabel = ok ? "متاح" : "غير متاح حالياً";
    }
    services.push({
      id: item.id,
      title: item.title,
      summary: item.summary,
      href: publicHref(origin, path) || path,
      openHref: status === "available" ? (publicHref(origin, path) || path) : "",
      status,
      statusLabel,
    });
  }

  return {
    services,
    channelUrl: cleanChannelUrl(cfg.channelUrl) || null,
    note: origin
      ? "حالة الألعاب والأنمي والمانجا تُفحص من المسارات القصيرة على الأصل العام المضبوط."
      : "لم يُضبط أصل عام للمنظومة. صفحات الألعاب والأنمي والمانجا تعرض حالة غير متاح إلى أن تعمل خدماتها.",
  };
}
