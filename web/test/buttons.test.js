import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("أزرار الإجراءات لا تطبع روابط أو مسارات مكشوفة", () => {
  const files = ["src/Ecosystem.tsx", "src/ServicePages.tsx", "src/pages.tsx", "src/actions.tsx", "src/MusashiInstall.tsx"];
  const blob = files.map((file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8")).join("\n");
  assert.equal(blob.includes("<code dir=\"ltr\">github.com/themalik-g/al-jin-whatsapp-bot</code>"), false);
  assert.equal(/<a\b[^>]*className="mu-btn-primary"/.test(blob), false);
  assert.equal(/<a\b[^>]*className="mu-btn-secondary"/.test(blob), false);
  assert.match(blob, /<button/);
  assert.match(blob, /فتح المصدر الأصلي/);
  assert.match(blob, /Al-Jin WhatsApp Bot/);
  const pages = readFileSync(new URL("../src/ServicePages.tsx", import.meta.url), "utf8");
  assert.equal(pages.includes("المسار القصير"), false);
  assert.equal(pages.includes("المسار القصير /manga"), false);
  assert.match(pages, /صفحة المانجا الحية/);
  const assistant = readFileSync(new URL("../src/Assistant.tsx", import.meta.url), "utf8");
  const css = readFileSync(new URL("../src/musashi.css", import.meta.url), "utf8");
  assert.equal(assistant.includes("موشي"), false);
  assert.match(assistant, /مساعد موساشي/);
  assert.match(css, /\.mu-search:focus-within/);
  const kb = readFileSync(new URL("../server/assistant.js", import.meta.url), "utf8");
  assert.match(kb, /مساعد موساشي/);
  assert.equal(kb.includes("«تثبيت»"), false);
  assert.equal(kb.includes("على /bot"), false);
});
