import { lazy, Suspense, useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import "./musashi.css";
import { useOwner } from "./useOwner";
import { HomePage, HostPage, LicensePage, MissingPage, SiteFooter } from "./Ecosystem";
import { ServiceDetailPage } from "./ServicePages";
import { assetUrl } from "./basepath.js";
import { go, pathFor, routeFromLocation, ROUTES, type RouteId } from "./routes";

const Assistant = lazy(() => import("./Assistant").then((mod) => ({ default: mod.Assistant })));
const ConnectPanel = lazy(() => import("./pages").then((mod) => ({ default: mod.ConnectPanel })));
const SiteStats = lazy(() => import("./pages").then((mod) => ({ default: mod.SiteStats })));
const DashboardPage = lazy(() => import("./pages").then((mod) => ({ default: mod.DashboardPage })));
const CommandsPage = lazy(() => import("./pages").then((mod) => ({ default: mod.CommandsPage })));
const GroupChatPage = lazy(() => import("./pages").then((mod) => ({ default: mod.GroupChatPage })));
const ComplaintsPage = lazy(() => import("./pages").then((mod) => ({ default: mod.ComplaintsPage })));
const DevChatPage = lazy(() => import("./pages").then((mod) => ({ default: mod.DevChatPage })));
const ChannelPage = lazy(() => import("./pages").then((mod) => ({ default: mod.ChannelPage })));
const DevConsolePage = lazy(() => import("./pages").then((mod) => ({ default: mod.DevConsolePage })));

function PageFallback() {
  return <p className="mu-small-print" role="status">جارٍ التحميل…</p>;
}

const installSteps = (
  <div className="mu-step-list">
    <div className="mu-step"><span className="mu-step-index">1</span><span>افتح واتساب على الهاتف الذي أدخلت رقمه.</span></div>
    <div className="mu-step"><span className="mu-step-index">2</span><span>اذهب إلى <b>الأجهزة المرتبطة</b> من الإعدادات أو قائمة ⋮.</span></div>
    <div className="mu-step"><span className="mu-step-index">3</span><span>اضغط <b>ربط جهاز</b> ثم <b>الربط برقم الهاتف بدلاً من ذلك</b>.</span></div>
    <div className="mu-step"><span className="mu-step-index">4</span><span>أدخل <b>رمز الإقران</b> الظاهر في الموقع (8 حروف/أرقام).</span></div>
  </div>
);

const palettes = [
  { id: "jade", label: "يشم", color: "#3dbe74", wash: "#1f9d55" },
  { id: "wisteria", label: "ويستيريا", color: "#c5a0ff", wash: "#553c75" },
  { id: "saffron", label: "زعفران", color: "#e2bd75", wash: "#765b2c" },
  { id: "indigo", label: "نيلي", color: "#9cafe0", wash: "#3f4a70" },
];

const scenes = [
  { id: "sunset", label: "غروب الساموراي", src: assetUrl("/images/musashi/sunset-samurai.jpg"), thumb: assetUrl("/images/musashi/thumbs/sunset-samurai.jpg") },
  { id: "autumn", label: "ورق الخريف", src: assetUrl("/images/musashi/autumn-samurai.jpg"), thumb: assetUrl("/images/musashi/thumbs/autumn-samurai.jpg") },
  { id: "sky", label: "سماء مفتوحة", src: assetUrl("/images/musashi/sky-samurai.jpg"), thumb: assetUrl("/images/musashi/thumbs/sky-samurai.jpg") },
  { id: "forest", label: "غابة هادئة", src: assetUrl("/images/musashi/forest-samurai.jpg"), thumb: assetUrl("/images/musashi/thumbs/forest-samurai.jpg") },
  { id: "crow", label: "غراب المساء", src: assetUrl("/images/musashi/samurai-crow.jpg"), thumb: assetUrl("/images/musashi/thumbs/samurai-crow.jpg") },
];

const BOTTOM = [
  { path: "/", label: "الرئيسية" },
  { path: "/bot", label: "البوت" },
  { path: "/games", label: "الألعاب" },
  { path: "/anime", label: "أنمي" },
  { path: "/manga", label: "مانجا" },
];

function Toggle({ checked, onClick, label }: { checked: boolean; onClick: () => void; label: string }) {
  return (
    <button className="mu-toggle" type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onClick}>
      <span />
    </button>
  );
}

export function MusashiInstall() {
  const [route, setRoute] = useState<RouteId>(() => routeFromLocation());
  const owner = useOwner();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [palette, setPalette] = useState("jade");
  const [mode, setMode] = useState<"night" | "day">("night");
  const [brightness, setBrightness] = useState(82);
  const [sceneId, setSceneId] = useState("sunset");
  const [uploadScene, setUploadScene] = useState("");
  const [toast, setToast] = useState("");
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const uploadUrlRef = useRef<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const sidebarRef = useRef<HTMLElement | null>(null);
  const drawerWasOpen = useRef(false);
  const [phoneNav, setPhoneNav] = useState(false);

  useEffect(() => {
    const sync = () => setRoute(routeFromLocation());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  useEffect(() => {
    const label = route === "mangaDownload" ? "تحميل تطبيق المانجا" : route === "missing" ? "الصفحة غير موجودة" : ROUTES.find((item) => item.id === route)?.label;
    document.title = label && route !== "home" ? `${label} · MUSASHI` : "MUSASHI";
  }, [route]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 860px)");
    const sync = () => setPhoneNav(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setDrawerOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  useEffect(() => {
    if (!phoneNav) return;
    if (drawerOpen) {
      drawerWasOpen.current = true;
      sidebarRef.current?.querySelector<HTMLButtonElement>(".mu-nav-item")?.focus();
      return;
    }
    if (drawerWasOpen.current) menuBtnRef.current?.focus();
  }, [drawerOpen, phoneNav]);

  useEffect(() => {
    if (!drawerOpen || !phoneNav) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !sidebarRef.current) return;
      const items = [...sidebarRef.current.querySelectorAll<HTMLElement>("button")];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, phoneNav]);

  useEffect(() => {
    try {
      const bg = localStorage.getItem("musashi-custom-bg");
      if (bg && bg.startsWith("data:image/")) setUploadScene(bg);
      const saved = localStorage.getItem("musashi-visual-preferences");
      if (saved) {
        const prefs = JSON.parse(saved) as { palette?: string; mode?: "night" | "day"; brightness?: number; sceneId?: string };
        if (palettes.some((item) => item.id === prefs.palette)) setPalette(prefs.palette!);
        if (prefs.mode === "night" || prefs.mode === "day") setMode(prefs.mode);
        if (typeof prefs.brightness === "number") setBrightness(Math.max(35, Math.min(100, prefs.brightness)));
        if (scenes.some((item) => item.id === prefs.sceneId)) setSceneId(prefs.sceneId!);
      }
    } catch {
      localStorage.removeItem("musashi-visual-preferences");
    } finally {
      setPreferencesLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!preferencesLoaded) return;
    localStorage.setItem("musashi-visual-preferences", JSON.stringify({ palette, mode, brightness, sceneId }));
  }, [palette, mode, brightness, sceneId, preferencesLoaded]);

  useEffect(() => {
    const day = mode === "day";
    document.documentElement.style.colorScheme = day ? "light" : "dark";
    document.documentElement.style.background = day ? "#f4f7f5" : "#0d1411";
    document.body.style.background = day ? "#f4f7f5" : "#0d1411";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", day ? "#f4f7f5" : "#0d1411");
  }, [mode]);

  useEffect(() => () => {
    if (uploadUrlRef.current) URL.revokeObjectURL(uploadUrlRef.current);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
  }, []);

  const activeScene = scenes.find((scene) => scene.id === sceneId)?.src ?? scenes[0].src;
  const sceneStyle = {
    "--scene": `url("${uploadScene || activeScene}")`,
    "--scene-brightness": String(brightness / 100),
  } as CSSProperties;

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 3400);
  };

  const nav = (id: string) => go(pathFor(id === "install" ? "bot" : id));
  const pageTitle = route === "mangaDownload" ? "تحميل تطبيق المانجا" : route === "missing" ? "الصفحة غير موجودة" : (ROUTES.find((item) => item.id === route)?.label ?? "الرئيسية");

  const uploadBackground = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    try {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
      const url = c.toDataURL("image/jpeg", 0.72);
      setUploadScene(url);
      try { localStorage.setItem("musashi-custom-bg", url); } catch { showToast("الصورة كبيرة للحفظ؛ ستبقى حتى إغلاق الصفحة."); return; }
      showToast("تم تطبيق الخلفية وحفظها على هذا الجهاز.");
    } catch {
      showToast("تعذّر قراءة الصورة.");
    }
  };

  return (
    <div className={`mu${drawerOpen ? " drawer-open" : ""}`} data-palette={palette} data-mode={mode === "night" ? "dark" : "light"} style={sceneStyle}>
      <a className="mu-skip" href="#mu-main">تخطي إلى المحتوى</a>
      <div className="mu-shell">
        <button className={`mu-drawer-backdrop ${drawerOpen ? "open" : ""}`} type="button" tabIndex={-1} aria-hidden="true" onClick={() => setDrawerOpen(false)} />
        <aside ref={sidebarRef} id="mu-sidebar" className={`mu-sidebar ${drawerOpen ? "open" : ""}`} aria-label="التنقل الرئيسي" inert={phoneNav && !drawerOpen ? true : undefined}>
          <div className="mu-brand">
            <div className="mu-brand-mark">⚔</div>
            <div>
              <div className="mu-brand-title">MUSASHI</div>
              <div className="mu-brand-tag">المنظومة الرسمية</div>
            </div>
            <button className="mu-drawer-close" type="button" aria-label="إغلاق القائمة" onClick={() => setDrawerOpen(false)}>✕</button>
          </div>
          <div className="mu-nav-label">المنظومة</div>
          <nav className="mu-nav">
            {ROUTES.filter((item) => item.group === "eco").map((item) => (
              <button key={item.id} className="mu-nav-item" type="button" aria-current={route === item.id || (route === "mangaDownload" && item.id === "manga") ? "page" : undefined} onClick={() => { go(item.path); setDrawerOpen(false); }}>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="mu-nav-label">البوت</div>
          <nav className="mu-nav">
            {ROUTES.filter((item) => item.group === "bot" || item.group === "more").map((item) => (
              <button key={item.id} className="mu-nav-item" type="button" aria-current={route === item.id ? "page" : undefined} onClick={() => { go(item.path); setDrawerOpen(false); }}>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="mu-sidebar-foot">
            <strong>{owner.me ? "مسجّل الدخول" : "زائر"}</strong>
            <span>{owner.me ? "لوحة البوت مفتوحة" : "لم تسجّل دخول اللوحة"}</span>
          </div>
        </aside>

        <main className="mu-main">
          <header className="mu-topbar">
            <button ref={menuBtnRef} className="mu-menu-button" type="button" aria-label="فتح القائمة" aria-expanded={drawerOpen} aria-controls="mu-sidebar" onClick={() => setDrawerOpen(true)}>☰</button>
            <div className="mu-crumb"><b>{pageTitle}</b><span> / MUSASHI</span></div>
            <div className="mu-top-actions">
              <div className="mu-live-pill">{owner.me ? (owner.me.state === "stopped" ? "البوت متوقف" : "البوت متصل") : "غير مسجّل"}</div>
              <button className="mu-theme-btn" type="button" aria-label="تبديل الوضع النهاري/الليلي" aria-pressed={mode === "day"} onClick={() => setMode((m) => (m === "night" ? "day" : "night"))}>{mode === "night" ? "☀️" : "🌙"}</button>
            </div>
          </header>

          <div className="mu-content" id="mu-main" tabIndex={-1}>
          <Suspense fallback={<PageFallback />}>
          {route === "home" && <HomePage />}
          {route === "games" && <ServiceDetailPage id="games" />}
          {route === "anime" && <ServiceDetailPage id="anime" />}
          {route === "manga" && <ServiceDetailPage id="manga" />}
          {route === "mangaDownload" && <ServiceDetailPage id="manga" download />}
          {route === "host" && <HostPage />}
          {route === "license" && <LicensePage />}
          {route === "missing" && <MissingPage />}

          {route === "bot" && (
            <section className="mu-page">
              <div className="mu-page-head">
                <div>
                  <div className="mu-eyebrow">MUSASHI BOT</div>
                  <h1>بوت واتساب</h1>
                  <p>اربط رقمك، أكّد الربط من واتساب، ثم تابع بوتك من لوحة التحكم.</p>
                </div>
              </div>
              <div className="mu-install-grid">
                <ConnectPanel owner={owner} goTo={nav} toast={showToast} onPhase={() => {}} />
                <div className="mu-panel mu-panel-inner">
                  <div className="mu-panel-title">
                    <h2>خطوات واتساب</h2>
                    <small>كيف تُدخل الرمز</small>
                  </div>
                  {installSteps}
                  <p className="mu-small-print">قد تختلف أسماء القوائم قليلاً بين إصدارات واتساب.</p>
                </div>
              </div>
              <div className="mu-hero mu-hero-scene mu-hero-compact">
                <div className="mu-hero-copy">
                  <div className="mu-eyebrow">تنصيب البوت الفرعي</div>
                  <h2 className="mu-hero-title">جهّز اتصالك.<br /><em>ثم دع البوت يتكلم.</em></h2>
                  <p>الإقران والحالة تأتي من الخادم مباشرة. لا نعرض أرقاماً أو روابط طويلة.</p>
                  <div className="mu-hero-actions">
                    <button className="mu-btn-primary" type="button" onClick={() => document.getElementById("mu-connect-card")?.scrollIntoView({ behavior: "smooth", block: "center" })}>ابدأ تجهيز الربط</button>
                    <button className="mu-btn-secondary" type="button" onClick={() => go("/dashboard")}>لوحة التحكم</button>
                  </div>
                </div>
              </div>
              <SiteStats />
            </section>
          )}

          {route === "dashboard" && <DashboardPage owner={owner} goTo={nav} toast={showToast} />}
          {route === "commands" && <CommandsPage />}
          {route === "group" && <GroupChatPage />}
          {route === "complaints" && <ComplaintsPage owner={owner} goTo={nav} toast={showToast} />}
          {route === "developer" && <DevChatPage owner={owner} goTo={nav} toast={showToast} />}
          {route === "channel" && <ChannelPage />}

          {route === "customize" && (
            <section className="mu-page">
              <div className="mu-page-head"><div><div className="mu-eyebrow">المظهر</div><h1>تخصيص الموقع</h1><p>تُحفظ التفضيلات محلياً على هذا الجهاز.</p></div></div>
              <div className="mu-settings-layout">
                <div>
                  <section className="mu-panel mu-setting-section">
                    <h2>ألوان الواجهة</h2>
                    <div className="mu-palette-grid">
                      {palettes.map((item) => (
                        <button className="mu-palette" type="button" key={item.id} aria-pressed={palette === item.id} onClick={() => setPalette(item.id)}>
                          <span className="mu-swatch" style={{ background: `linear-gradient(130deg,${item.color},${item.wash})` }} />
                          <small>{item.label}</small>
                        </button>
                      ))}
                    </div>
                  </section>
                  <section className="mu-panel mu-setting-section">
                    <h2>مشهد الخلفية</h2>
                    <div className="mu-scene-grid">
                      {scenes.map((scene) => (
                        <button key={scene.id} className="mu-scene" type="button" aria-pressed={!uploadScene && sceneId === scene.id}
                          style={{ backgroundImage: `linear-gradient(0deg,rgba(13,9,17,.22),transparent),url("${scene.thumb}")` }}
                          onClick={() => { setUploadScene(""); try { localStorage.removeItem("musashi-custom-bg"); } catch { /* تجاهل */ } setSceneId(scene.id); }}>
                          <span>{scene.label}</span>
                        </button>
                      ))}
                      <label className="mu-scene-upload">رفع صورة<input type="file" accept="image/*" onChange={(e) => void uploadBackground(e)} /></label>
                    </div>
                    <label className="mu-range-row"><span>سطوع المشهد</span><input type="range" min="35" max="100" value={brightness} onChange={(event) => setBrightness(Number(event.currentTarget.value))} /><span>{brightness}%</span></label>
                  </section>
                </div>
                <div>
                  <section className="mu-panel mu-setting-section">
                    <h2>تفضيلات العرض</h2>
                    <div className="mu-toggle-row"><div><strong>وضع النهار</strong></div><Toggle checked={mode === "day"} onClick={() => setMode((value) => value === "night" ? "day" : "night")} label="تبديل الوضع النهاري" /></div>
                    <p className="mu-small-print">الموسيقى الخلفية غير مضمّنة لأن الملف السابق عليه حقوق نشر. لن نشغّل مقطعاً غير مرخّص.</p>
                  </section>
                </div>
              </div>
            </section>
          )}

          {route === "devConsole" && <DevConsolePage owner={owner} goTo={nav} toast={showToast} />}
          </Suspense>
          <SiteFooter />
          </div>
        </main>
      </div>

      <nav className="mu-bottom-nav" aria-label="تنقل الهاتف">
        {BOTTOM.map((item) => (
          <button key={item.path} type="button" aria-current={pathFor(route) === item.path || (route === "mangaDownload" && item.path === "/manga") ? "page" : undefined}
            onClick={() => go(item.path)}>
            {item.label}
          </button>
        ))}
      </nav>

      {toast && <div className="mu-toast" role="status">{toast}</div>}
      <Suspense fallback={null}><Assistant /></Suspense>
    </div>
  );
}
