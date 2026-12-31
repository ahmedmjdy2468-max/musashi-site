import { useEffect, useState } from "react";
import { get, type J } from "./api";
import { go } from "./routes";

type Service = {
  id: string;
  title: string;
  summary: string;
  href: string;
  openHref?: string;
  status: "available" | "unavailable" | "private";
  statusLabel: string;
};

const FALLBACK: Service[] = [
  { id: "bot", title: "بوت واتساب", summary: "تنصيب البوت الفرعي برقم واتساب، ثم لوحة التحكم والأوامر.", href: "/bot", status: "available", statusLabel: "متاح على هذا الموقع" },
  { id: "games", title: "الألعاب", summary: "قتالات العشائر والغاتشا والأسلحة وعملة المون على صفحة واحدة.", href: "/games", status: "unavailable", statusLabel: "جارٍ التحقق…" },
  { id: "anime", title: "MUSASHI ANIME", summary: "أخبار الأنمي، الموسم، جدول البث، والبحث. المحتوى التحريري من الإدارة فقط.", href: "/anime", status: "unavailable", statusLabel: "جارٍ التحقق…" },
  { id: "manga", title: "المانجا", summary: "قراءة المانجا من الموقع، مع تطبيق أندرويد يفتح الخدمة نفسها.", href: "/manga", status: "unavailable", statusLabel: "جارٍ التحقق…" },
  { id: "host", title: "منصة الاستضافة", summary: "لوحة خاصة لتشغيل المواقع والبوتات. التسجيل العام مغلق.", href: "/host", status: "private", statusLabel: "خاصة — بلا تسجيل عام" },
];

const DETAILS: Record<string, { eyebrow: string; points: string[]; empty: string }> = {
  games: {
    eyebrow: "MUSASHI GAMES",
    points: [
      "الصفحة الموحّدة للألعاب على المسار القصير.",
      "تشمل قتالات العشائر والغاتشا والأسلحة، والعملة الرسمية هي المون.",
      "أوامر واتساب المرتبطة: .عشيرة و.ترسانة، وتحتاج رابط HTTPS عام عند التشغيل.",
    ],
    empty: "خدمة الألعاب غير متاحة على هذا الخادم الآن. لن نعرض نتائج أو أرصدة غير حقيقية.",
  },
  anime: {
    eyebrow: "MUSASHI ANIME",
    points: [
      "موقع أخبار الأنمي على المسار القصير.",
      "أخبار ومقالات، الموسم الحالي والقادم، جدول البث، والترتيب والبحث.",
      "لا أخبار وهمية: القائمة تبقى فارغة حتى تنشر الإدارة محتوى حقيقياً.",
    ],
    empty: "MUSASHI ANIME غير متاح على هذا الخادم الآن. عند تشغيل الخدمة سيظهر زر الفتح الأخضر.",
  },
  manga: {
    eyebrow: "MUSASHI MANGA",
    points: [
      "موقع المانجا على المسار القصير.",
      "القراءة من المتصفح، وتطبيق أندرويد يفتح الخدمة الحية نفسها.",
      "أوامر واتساب: .مانجا_ويب و.ويب_مانجا.",
    ],
    empty: "موقع المانجا غير متاح على هذا الخادم الآن. لن نعرض مكتبة أو أعداد فصول غير موجودة.",
  },
};

export function useEcosystem() {
  const [data, setData] = useState<J | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    get("/api/ecosystem").then(setData).catch(() => setError("تعذّر قراءة حالة المنظومة."));
  }, []);
  const services: Service[] = data?.services?.length ? data.services : FALLBACK;
  return { data, error, services, note: data?.note || "" };
}

function Status({ service }: { service: Service }) {
  return <span className={`mu-status mu-status-${service.status}`}>{service.statusLabel}</span>;
}

function ServiceActions({ service }: { service: Service }) {
  if (service.id === "bot") {
    return <a className="mu-btn-primary" href="/bot" onClick={(e) => { e.preventDefault(); go("/bot"); }}>افتح بوت واتساب</a>;
  }
  if (service.id === "host") {
    return <a className="mu-btn-primary" href="/host" onClick={(e) => { e.preventDefault(); go("/host"); }}>تفاصيل الاستضافة</a>;
  }
  if (service.status === "available" && service.openHref) {
    return <a className="mu-btn-primary" href={service.openHref}>افتح {service.title}</a>;
  }
  return <span className="mu-btn-disabled" aria-disabled="true">غير متاح حالياً</span>;
}

export function HomePage() {
  const { services, error, note } = useEcosystem();
  return (
    <section className="mu-page">
      <div className="mu-hero mu-hero-home mu-hero-scene">
        <div className="mu-hero-copy">
          <div className="mu-eyebrow">MUSASHI</div>
          <h1>منظومة واحدة، بخمس خدمات واضحة.</h1>
          <p>بوت واتساب، الألعاب، MUSASHI ANIME، المانجا، ومنصة الاستضافة. كل خدمة لها صفحة قصيرة، والحالة المعروضة حقيقية.</p>
          <div className="mu-hero-actions">
            <a className="mu-btn-primary" href="/bot" onClick={(e) => { e.preventDefault(); go("/bot"); }}>ابدأ ببوت واتساب</a>
            <a className="mu-btn-secondary" href="/license" onClick={(e) => { e.preventDefault(); go("/license"); }}>الترخيص والنسبة</a>
          </div>
        </div>
      </div>

      {error && <div className="mu-form-error" role="alert">{error}</div>}
      {note && <p className="mu-small-print">{note}</p>}

      <div className="mu-eco-grid">
        {services.map((service) => (
          <article className="mu-panel mu-eco-card" key={service.id}>
            <div className="mu-eco-top">
              <h2>{service.title}</h2>
              <Status service={service} />
            </div>
            <p>{service.summary}</p>
            <div className="mu-hero-actions">
              <a className="mu-btn-secondary" href={service.id === "games" ? "/games" : service.id === "anime" ? "/anime" : service.id === "manga" ? "/manga" : service.href}
                onClick={(e) => {
                  const local = service.id === "bot" ? "/bot" : service.id === "host" ? "/host" : `/${service.id}`;
                  e.preventDefault();
                  go(local);
                }}>التفاصيل</a>
              <ServiceActions service={service} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ServicePage({ id }: { id: "games" | "anime" | "manga" }) {
  const { services } = useEcosystem();
  const service = services.find((s) => s.id === id) || FALLBACK.find((s) => s.id === id)!;
  const detail = DETAILS[id];
  return (
    <section className="mu-page">
      <div className="mu-page-head">
        <div>
          <div className="mu-eyebrow">{detail.eyebrow}</div>
          <h1>{service.title}</h1>
          <p>{service.summary}</p>
        </div>
        <Status service={service} />
      </div>
      <div className="mu-panel mu-panel-inner">
        <ul className="mu-plain-list">
          {detail.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
        <p className="mu-small-print">المسار القصير للخدمة الحية: <code dir="ltr">{id === "games" ? "/clanwars" : id === "anime" ? "/anime" : "/manga"}</code></p>
        {service.status !== "available" && (
          <div className="mu-empty">
            <div className="mu-empty-symbol">◌</div>
            <h3>غير متاح حالياً</h3>
            <p>{detail.empty}</p>
          </div>
        )}
        <div className="mu-hero-actions">
          <ServiceActions service={service} />
          <a className="mu-btn-secondary" href="/" onClick={(e) => { e.preventDefault(); go("/"); }}>العودة للرئيسية</a>
        </div>
      </div>
    </section>
  );
}

export function HostPage() {
  return (
    <section className="mu-page">
      <div className="mu-page-head">
        <div>
          <div className="mu-eyebrow">MUSASHI HOST</div>
          <h1>منصة الاستضافة</h1>
          <p>لوحة عربية خاصة لتشغيل المواقع والبوتات والواجهات وقواعد البيانات.</p>
        </div>
        <span className="mu-status mu-status-private">خاصة — بلا تسجيل عام</span>
      </div>
      <div className="mu-panel mu-panel-inner">
        <ul className="mu-plain-list">
          <li>التسجيل والدعوات مغلقان. الدخول للحسابات المصرّح لها فقط.</li>
          <li>الخدمات: موقع، بوت، واجهة، عامل، قاعدة بيانات، أو حاوية مخصصة.</li>
          <li>لا فوترة ولا اشتراكات ولا عملاء خارجيون.</li>
          <li>كلمات السر والأسرار لا تظهر في هذا الموقع.</li>
        </ul>
        <div className="mu-empty">
          <div className="mu-empty-symbol">▣</div>
          <h3>لا يوجد دخول عام</h3>
          <p>هذه الصفحة تعريفية فقط. لا نعرض رابط لوحة داخلي ولا بيانات دخول.</p>
        </div>
      </div>
    </section>
  );
}

export function LicensePage() {
  return (
    <section className="mu-page">
      <div className="mu-page-head">
        <div>
          <div className="mu-eyebrow">LICENSE</div>
          <h1>الترخيص والنسبة</h1>
          <p>المشروع مرخّص برخصة MIT، مع الإبقاء على نسبة Al-Jin حيث وُجدت.</p>
        </div>
      </div>
      <div className="mu-panel mu-panel-inner mu-license">
        <p>MUSASHI مشتق جزئياً من Al-Jin WhatsApp Bot.</p>
        <p>
          المصدر الأصلي:
          {" "}
          <a href="https://github.com/themalik-g/al-jin-whatsapp-bot" rel="noopener noreferrer">github.com/themalik-g/al-jin-whatsapp-bot</a>
        </p>
        <p>حقوق النشر: MALIK وAhmed (Musashi)، 2026.</p>
        <p>النص الكامل في ملف LICENSE داخل المستودع.</p>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="mu-footer">
      <span><b>MUSASHI</b> · رخصة MIT · نسبة Al-Jin محفوظة</span>
      <a href="/license" onClick={(e) => { e.preventDefault(); go("/license"); }}>الترخيص</a>
    </footer>
  );
}
