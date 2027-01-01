import test from "node:test";
import assert from "node:assert/strict";
import { loadConfig } from "../server/config.js";
import { createStore } from "../server/store.js";
import { createApp } from "../server/app.js";
import { createMockAdapter } from "../server/adapters/mock.js";
import { answerOffline, askAssistant } from "../server/assistant.js";

async function boot(extra = {}) {
  const cfg = loadConfig({ NODE_ENV: "test", SUB_PAIR_CODE: "MUSASH12", SESSION_SECRET: "x".repeat(40), DATA_FILE: "", DIST_DIR: "./nope", ...extra });
  const adapter = createMockAdapter();
  const store = createStore(null);
  const { app, dispose } = createApp({ cfg, store, adapter });
  const server = await new Promise((r) => { const s = app.listen(0, "127.0.0.1", () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const c = {
    post: async (url, body) => {
      const r = await fetch(base + url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
      let json = null; try { json = await r.json(); } catch { /* empty */ }
      return { status: r.status, json };
    },
  };
  return { close: () => { dispose(); server.closeAllConnections(); server.close(); }, c };
}

test("مساعد: قاعدة المعرفة المحلية تجيب بالعربية بلا مفاتيح", () => {
  const a = answerOffline("كيف أنصّب البوت؟");
  assert.ok(a.includes("كود"), "إجابة التنصيب تذكر الكود");
  assert.ok(a.includes("واتساب"), "إجابة التنصيب تذكر واتساب");
  const b = answerOffline("البوت انفصل ما الحل");
  assert.ok(b.includes("أعد") || b.includes("إعادة") || b.includes("تثبيت"), "إجابة الانفصال تقترح إعادة التنصيب");
  const c = answerOffline("سؤال غريب تماماً عن الطقس في المريخ");
  assert.ok(c.includes("جرّب") || c.includes("كيف أنصّب"), "السؤال الخارج عن التغطية يوجّه لمواضيع معروفة");
  const missing = answerOffline("فتحت صفحة غير موجودة");
  assert.ok(missing.includes("الصفحة غير موجودة"), "سؤال المسار الناقص يذكر صفحة عدم الوجود");
  const identity = answerOffline("من أنت");
  assert.ok(identity.includes("مساعد موساشي"), "تعريف المساعد يذكر اسم موساشي");
  assert.equal(identity.includes("موشي"), false);
  const codeHelp = answerOffline("الكود ما يظهر");
  assert.ok(codeHelp.includes("تجهيز الإقران"), "إجابة الكود تذكر زر التجهيز الظاهر");
  assert.equal(codeHelp.includes("«تثبيت»"), false);
  const reconnect = answerOffline("البوت انفصل ما الحل");
  assert.ok(reconnect.includes("تجهيز الإقران"), "إجابة الانفصال تذكر زر التجهيز الظاهر");
  assert.equal(reconnect.includes("«تثبيت»"), false);
  const eco = answerOffline("ما هي المنظومة");
  assert.equal(eco.includes("/bot"), false, "إجابة المنظومة لا تطبع مساراً مكشوفاً");
  assert.ok(eco.includes("بوت واتساب"), "إجابة المنظومة تذكر خدمة البوت");
  const capacity = answerOffline("كم عدد البوتات؟");
  assert.ok(capacity.includes("50 بوتاً"), "إجابة السعة تذكر الحد الظاهر");
  assert.equal(capacity.includes("MAX_BOTS"), false, "إجابة السعة لا تطبع اسم إعداد الخادم");
  assert.ok(answerOffline("كم عدد البوتات؟", 3).includes("3 بوتات"), "إجابة السعة تتبع حد الخادم الحقيقي");
});

test("مساعد: الواجهة تعمل بلا مفتاح — مصدر kb — وتنظّف السؤال", async () => {
  const cfg = loadConfig({ NODE_ENV: "test", SUB_PAIR_CODE: "MUSASH12", SESSION_SECRET: "x".repeat(40), DATA_FILE: "" });
  const out = await askAssistant({ question: "  كيف أدخل لوحتي؟  ", history: [] }, cfg);
  assert.equal(out.source, "kb");
  assert.ok(out.reply.includes("6 أرقام"), "إجابة الدخول تذكر الكود السداسي");
});

test("مساعد: فشل النموذج (قاعدة غير متاحة) يرجّع الإجابة المحلية فوراً", async () => {
  const cfg = loadConfig({
    NODE_ENV: "test", SUB_PAIR_CODE: "MUSASH12", SESSION_SECRET: "x".repeat(40), DATA_FILE: "",
    AI_KEY: "test-key-not-real", AI_BASE: "http://127.0.0.1:9/v1", AI_MODEL: "test-model",
  });
  const out = await askAssistant({ question: "كيف أنصّب البوت؟", history: [] }, cfg);
  assert.equal(out.source, "kb");
  assert.ok(out.reply.includes("كود"));
});

test("مساعد: نقطة النهاية — إجابة 200، سؤال فارغ 400، سؤال طويل يُقتطع", async () => {
  const s = await boot();
  const c = s.c;
  try {
    const ok = await c.post("/api/assistant", { question: "كم بوت يدعم الموقع؟" });
    assert.equal(ok.status, 200);
    assert.equal(ok.json.ok, true);
    assert.equal(ok.json.source, "kb");
    assert.ok(ok.json.reply.includes("50"), "الإجابة تذكر الحد الأقصى 50");
    assert.equal(String(ok.json.reply).includes("MAX_BOTS"), false, "الإجابة لا تطبع اسم إعداد الخادم");

    const empty = await c.post("/api/assistant", { question: "   " });
    assert.equal(empty.status, 400);
    assert.equal(empty.json.error, "EMPTY");

    const long = await c.post("/api/assistant", { question: "كود".repeat(500) });
    assert.equal(long.status, 200, "السؤال الطويل يُقتطع ولا يُرفض");

    const clean = await c.post("/api/assistant", { question: "كيف أنصّب؟", history: [{ role: "assistant", content: "خطوات التنصيب" }, { role: "weird", content: "يُحوَّل لمستخدم" }] });
    assert.equal(clean.status, 200);
  } finally {
    s.close();
  }
});
