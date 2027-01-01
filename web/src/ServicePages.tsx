import type { ReactNode } from "react";
import { go, hrefFor } from "./routes";
import { useEcosystem } from "./Ecosystem";

function withPaths(text: string): ReactNode[] {
  return text.split(/(\/[a-z0-9/_-]+)/g).map((part, index) => (
    part.startsWith("/") ? <bdi dir="ltr" key={`${part}-${index}`}><code dir="ltr">{part}</code></bdi> : part
  ));
}

function downloadHref(openHref: string) {
  return openHref.replace(/\/manga\/?$/, "/manga/download");
}

type ServiceId = "games" | "anime" | "manga";

const PAGES: Record<ServiceId, {
  eyebrow: string;
  title: string;
  lead: string;
  livePath: string;
  commands: string[];
  features: { title: string; text: string }[];
  empties: { title: string; text: string }[];
  note: string;
}> = {
  games: {
    eyebrow: "MUSASHI GAMES",
    title: "الألعاب",
    lead: "صفحة واحدة لقتالات العشائر والغاتشا والأسلحة، والعملة الرسمية هي المون.",
    livePath: "/clanwars",
    commands: [".عشيرة", ".ترسانة"],
    features: [
      { title: "قتالات العشائر", text: "المواجهات الجماعية تظهر هنا فقط عندما تكون خدمة الألعاب الحية شغّالة." },
      { title: "الغاتشا والأسلحة", text: "السحب والترسانة جزء من الصفحة الموحّدة، بلا أرصدة أو نتائج تجريبية." },
      { title: "عملة المون", text: "المون هي العملة الرسمية داخل منظومة الألعاب. لن نعرض رصيداً غير صادر من الخدمة." },
    ],
    empties: [
      { title: "لا نتائج قتال", text: "سجل العشائر فارغ هنا لأن الخدمة غير متصلة بهذا الموقع." },
      { title: "لا سحوبات غاتشا", text: "لن تظهر عناصر أو أسلحة إلى أن تعمل الصفحة الحية." },
      { title: "لا رصيد مون", text: "الرصيد يُقرأ من الخدمة الحية فقط، ولا نضع رقماً بديلاً." },
    ],
    note: "فتح الألعاب يحتاج رابط HTTPS عام عند تشغيل البوت. هذا الموقع يعرض الحالة فقط إن لم تكن الخدمة متاحة.",
  },
  anime: {
    eyebrow: "MUSASHI ANIME",
    title: "أنمي موساشي",
    lead: "أخبار الأنمي، الموسم الحالي والقادم، جدول البث، الترتيب، والبحث. المحتوى التحريري من الإدارة فقط.",
    livePath: "/anime",
    commands: [".انمي", ".أنمي", ".اخبار_انمي"],
    features: [
      { title: "الأخبار والمقالات", text: "لا تُنشر أخبار وهمية. القائمة تبقى فارغة حتى تعتمد الإدارة محتوى حقيقياً." },
      { title: "الموسم وجدول البث", text: "الموسم الحالي والقادم وجدول الحلقات يأتيان من الخدمة الحية عند تشغيلها." },
      { title: "البحث والترتيب", text: "البحث يشمل الأنمي والشخصيات والاستوديوهات والأخبار داخل الخدمة نفسها." },
    ],
    empties: [
      { title: "لا أخبار حالياً", text: "لا توجد مقالات معروضة على هذا الخادم." },
      { title: "لا جدول بث", text: "جدول الحلقات غير متاح لأن أنمي موساشي غير مشغّل هنا." },
      { title: "لا نتائج بحث", text: "البحث يعمل داخل الخدمة الحية فقط." },
    ],
    note: "بيانات الأنمي في الخدمة الحية تعتمد AniList، مع Jikan احتياطاً. هذا الموقع لا يستورد كتالوجاً بديلاً.",
  },
  manga: {
    eyebrow: "MUSASHI MANGA",
    title: "المانجا",
    lead: "قراءة المانجا من المتصفح، وتطبيق أندرويد يفتح الخدمة الحية نفسها بنفس الحساب والمكتبة.",
    livePath: "/manga",
    commands: [".مانجا_ويب", ".ويب_مانجا"],
    features: [
      { title: "القراءة من الموقع", text: "القارئ يعمل على المسار القصير /manga عندما تكون الخدمة الحية متاحة." },
      { title: "تطبيق أندرويد", text: "التطبيق يفتح خدمة الموقع نفسها. صفحة التحميل هي /manga/download عند تشغيل الخدمة." },
      { title: "مكتبة واحدة", text: "الحساب والمكتبة مشتركان بين الموقع والتطبيق. لن نعرض عناوين أو فصولاً غير موجودة." },
    ],
    empties: [
      { title: "المكتبة فارغة هنا", text: "لا توجد عناوين مانجا على هذا الخادم." },
      { title: "لا فصول للقراءة", text: "القارئ غير متاح حتى تعمل خدمة المانجا." },
      { title: "التحميل غير متاح", text: "لن نعرض رابط تطبيق أو ملفاً غير صادر من الخدمة الحية." },
    ],
    note: "أوامر واتساب ترسل زر فتح الموقع، وزر تحميل التطبيق عندما تكون الخدمة منشورة.",
  },
};

export function ServiceDetailPage({ id, download = false }: { id: ServiceId; download?: boolean }) {
  const { services } = useEcosystem();
  const service = services.find((item) => item.id === id);
  const page = PAGES[id];
  const available = service?.status === "available" && Boolean(service.openHref);
  const title = download ? "تحميل تطبيق المانجا" : page.title;
  const lead = download
    ? "صفحة تحميل تطبيق أندرويد. التطبيق يفتح خدمة المانجا الحية نفسها، ولن نعرض ملفاً بديلاً."
    : page.lead;
  const livePath = download ? "/manga/download" : page.livePath;
  const openHref = download && service?.openHref ? downloadHref(service.openHref) : service?.openHref;

  return (
    <section className="mu-page">
      <div className="mu-hero mu-hero-service">
        <div className="mu-hero-copy">
          <div className="mu-eyebrow">{page.eyebrow}</div>
          <h1>{title}</h1>
          <p>{lead}</p>
          <div className="mu-hero-actions">
            {available ? (
              <a className="mu-btn-primary" href={openHref}>{download ? "افتح صفحة التحميل" : `افتح ${page.title}`}</a>
            ) : (
              <span className="mu-btn-disabled" aria-disabled="true">{download ? "التحميل غير متاح حالياً" : "غير متاح حالياً"}</span>
            )}
            {id === "manga" && !download && (
              <a className="mu-btn-secondary" href={hrefFor("/manga/download")} onClick={(e) => { e.preventDefault(); go("/manga/download"); }}>تحميل التطبيق</a>
            )}
            <a className="mu-btn-secondary" href={hrefFor("/")} onClick={(e) => { e.preventDefault(); go("/"); }}>العودة للرئيسية</a>
          </div>
        </div>
      </div>

      <div className="mu-service-meta">
        <span className={`mu-status mu-status-${service?.status || "unavailable"}`}>{service?.statusLabel || "جارٍ التحقق…"}</span>
        <span>المسار القصير للخدمة الحية: <code dir="ltr">{livePath}</code></span>
      </div>

      <div className="mu-feature-grid">
        {page.features.map((feature) => (
          <article className="mu-panel mu-feature-card" key={feature.title}>
            <h2>{feature.title}</h2>
            <p>{withPaths(feature.text)}</p>
          </article>
        ))}
      </div>

      <div className="mu-panel mu-panel-inner">
        <div className="mu-panel-title">
          <h2>أوامر واتساب</h2>
          <small>تُكتب داخل المحادثة</small>
        </div>
        <div className="mu-cmd-chips">
          {page.commands.map((command) => <bdi key={command}><code dir="rtl">{command}</code></bdi>)}
        </div>
        <p className="mu-small-print">{page.note}</p>
      </div>

      <div className="mu-empty-grid">
        {(download && id === "manga"
          ? [{ title: "تحميل التطبيق غير متاح", text: "صفحة /manga/download تعمل فقط مع خدمة المانجا الحية. لن نضع رابط APK بديلاً." }, ...page.empties.slice(0, 2)]
          : page.empties
        ).map((item) => (
          <div className="mu-panel mu-empty" key={item.title}>
            <div className="mu-empty-symbol">◌</div>
            <h3>{item.title}</h3>
            <p>{withPaths(item.text)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
