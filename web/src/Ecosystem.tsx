import { useEffect, useState } from "react";
import { get, type J } from "./api";
import { GoButton, OpenButton } from "./actions";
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
  { id: "anime", title: "أنمي موساشي", summary: "أخبار الأنمي، الموسم، جدول البث، والبحث. المحتوى التحريري من الإدارة فقط.", href: "/anime", status: "unavailable", statusLabel: "جارٍ التحقق…" },
  { id: "manga", title: "المانجا", summary: "قراءة المانجا من الموقع، مع تطبيق أندرويد يفتح الخدمة نفسها.", href: "/manga", status: "unavailable", statusLabel: "جارٍ التحقق…" },
  { id: "host", title: "منصة الاستضافة", summary: "لوحة خاصة لتشغيل المواقع والبوتات. التسجيل العام مغلق.", href: "/host", status: "private", statusLabel: "خاصة — بلا تسجيل عام" },
];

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
    return <GoButton className="mu-btn-primary" path="/bot">افتح بوت واتساب</GoButton>;
  }
  if (service.id === "host") {
    return <GoButton className="mu-btn-primary" path="/host">تفاصيل الاستضافة</GoButton>;
  }
  if (service.status === "available" && service.openHref) {
    return <OpenButton className="mu-btn-primary" href={service.openHref}>{`افتح ${service.title}`}</OpenButton>;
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
          <p>بوت واتساب، الألعاب، الأنمي، المانجا، ومنصة الاستضافة. كل خدمة لها صفحة قصيرة، والحالة المعروضة حقيقية.</p>
          <div className="mu-hero-actions">
            <GoButton className="mu-btn-primary" path="/bot">ابدأ ببوت واتساب</GoButton>
            <GoButton className="mu-btn-secondary" path="/license">الترخيص والنسبة</GoButton>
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
              <GoButton className="mu-btn-secondary" path={service.id === "bot" ? "/bot" : service.id === "host" ? "/host" : `/${service.id}`}>التفاصيل</GoButton>
              <ServiceActions service={service} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function HostPage() {
  return (
    <section className="mu-page">
      <div className="mu-hero mu-hero-service">
        <div className="mu-hero-copy">
          <div className="mu-eyebrow">MUSASHI HOST</div>
          <h1>منصة الاستضافة</h1>
          <p>لوحة عربية خاصة لتشغيل المواقع والبوتات والواجهات وقواعد البيانات. التسجيل العام مغلق.</p>
          <div className="mu-hero-actions">
            <span className="mu-btn-disabled" aria-disabled="true">لا يوجد دخول عام</span>
            <GoButton className="mu-btn-secondary" path="/">العودة للرئيسية</GoButton>
          </div>
        </div>
      </div>
      <div className="mu-service-meta">
        <span className="mu-status mu-status-private">خاصة — بلا تسجيل عام</span>
      </div>
      <div className="mu-feature-grid">
        <article className="mu-panel mu-feature-card">
          <h2>دخول مصرّح فقط</h2>
          <p>التسجيل والدعوات مغلقان. الدخول للحسابات المصرّح لها فقط، بلا نموذج عام على هذا الموقع.</p>
        </article>
        <article className="mu-panel mu-feature-card">
          <h2>خدمات التشغيل</h2>
          <p>موقع، بوت، واجهة، عامل، قاعدة بيانات، أو حاوية مخصصة. التفاصيل الداخلية لا تُعرض هنا.</p>
        </article>
        <article className="mu-panel mu-feature-card">
          <h2>بلا أسرار ظاهرة</h2>
          <p>لا فوترة ولا اشتراكات ولا عملاء خارجيون. كلمات السر والأسرار لا تظهر في هذا الموقع.</p>
        </article>
      </div>
      <div className="mu-panel mu-empty">
        <div className="mu-empty-symbol">▣</div>
        <h3>لا يوجد دخول عام</h3>
        <p>هذه الصفحة تعريفية فقط. لا نعرض رابط لوحة داخلي ولا بيانات دخول.</p>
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
          <p>المشروع مرخّص برخصة <bdi dir="ltr">MIT</bdi>، مع الإبقاء على نسبة <bdi dir="ltr">Al-Jin</bdi> حيث وُجدت.</p>
        </div>
      </div>
      <div className="mu-panel mu-panel-inner mu-license">
        <p><bdi dir="ltr">MUSASHI</bdi> مشتق جزئياً من <bdi dir="ltr">Al-Jin WhatsApp Bot.</bdi></p>
        <p className="mu-license-source">
          <span>المصدر الأصلي: <bdi dir="ltr">Al-Jin WhatsApp Bot</bdi></span>
          <OpenButton className="mu-btn-secondary" href="https://github.com/themalik-g/al-jin-whatsapp-bot" newTab>فتح المصدر الأصلي</OpenButton>
        </p>
        <p className="mu-license-copy"><span>حقوق النشر:</span> <bdi dir="ltr">MALIK</bdi> <span>و</span> <span className="mu-license-keep"><bdi dir="ltr">Ahmed (Musashi)</bdi> <bdi dir="ltr">2026.</bdi></span></p>
        <p>النص الكامل في ملف <bdi dir="ltr">LICENSE</bdi> داخل المستودع. رخصة <bdi dir="ltr">MIT</bdi> تسمح بالاستخدام مع الإبقاء على إشعار الحقوق.</p>
      </div>
    </section>
  );
}

export function MissingPage() {
  return (
    <section className="mu-page">
      <div className="mu-hero mu-hero-service">
        <div className="mu-hero-copy">
          <div className="mu-eyebrow">MUSASHI</div>
          <h1>الصفحة غير موجودة</h1>
          <p>هذا المسار ليس ضمن صفحات المنظومة. لن نعرض محتوى بديلاً أو بيانات غير موجودة.</p>
          <div className="mu-hero-actions">
            <GoButton className="mu-btn-primary" path="/">العودة للرئيسية</GoButton>
            <GoButton className="mu-btn-secondary" path="/bot">بوت واتساب</GoButton>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="mu-footer">
      <span className="mu-footer-copy"><span><b>MUSASHI</b> · رخصة MIT</span><span className="mu-footer-keep">نسبة Al-Jin محفوظة</span></span>
      <button className="mu-footer-link" type="button" onClick={() => go("/license")}>الترخيص</button>
    </footer>
  );
}
