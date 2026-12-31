import test from "node:test";
import assert from "node:assert/strict";
import { loadConfig } from "../server/config.js";
import { createStore } from "../server/store.js";
import { createApp } from "../server/app.js";
import { createMockAdapter } from "../server/adapters/mock.js";
import { cleanChannelUrl, cleanPublicOrigin, cleanShortPath } from "../server/links.js";

async function boot(extra = {}) {
  const cfg = loadConfig({ NODE_ENV: "test", SUB_PAIR_CODE: "MUSASH12", SESSION_SECRET: "x".repeat(40), DATA_FILE: "", DIST_DIR: "./nope", ...extra });
  const adapter = createMockAdapter();
  const store = createStore(null);
  const { app, dispose } = createApp({ cfg, store, adapter });
  const server = await new Promise((r) => { const s = app.listen(0, "127.0.0.1", () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    base,
    close: () => { dispose(); server.closeAllConnections(); server.close(); },
  };
}

test("الروابط القصيرة ترفض التوكن والتوقيع والمسار الطويل", () => {
  assert.equal(cleanShortPath("/anime", "/anime"), "/anime");
  assert.equal(cleanShortPath("/anime?token=abc", "/anime"), "/anime");
  assert.equal(cleanPublicOrigin("https://example.com/path"), "");
  assert.equal(cleanPublicOrigin("https://example.com?token=1"), "");
  assert.equal(cleanChannelUrl("https://whatsapp.com/channel/ABC123"), "https://whatsapp.com/channel/ABC123");
  assert.equal(cleanChannelUrl("https://whatsapp.com/channel/ABC123?token=secret"), "");
});

test("واجهة المنظومة تعرض حالة صادقة بلا أسرار أو أرقام", async () => {
  const s = await boot({ CHANNEL_URL: "https://whatsapp.com/channel/ABC123?token=secret" });
  const res = await fetch(`${s.base}/api/ecosystem`);
  const json = await res.json();
  assert.equal(res.status, 200);
  assert.equal(json.channelUrl, null);
  const ids = json.services.map((x) => x.id);
  assert.deepEqual(ids, ["bot", "games", "anime", "manga", "host"]);
  const blob = JSON.stringify(json);
  assert.equal(/token|signature|phone|\+\d{6,}/i.test(blob), false);
  assert.equal(json.services.find((x) => x.id === "games").status, "unavailable");
  assert.equal(json.services.find((x) => x.id === "bot").href, "/bot");
  const again = await fetch(`${s.base}/api/ecosystem`);
  assert.equal(again.headers.get("cache-control"), "public, max-age=15");
  s.close();
});

test("الواجهة العامة لا تُرجع أرقام هواتف حتى بعد التنصيب", async () => {
  const s = await boot();
  const install = await fetch(`${s.base}/api/install`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ phone: "96891234567" }),
  });
  assert.equal(install.status, 200);
  const stats = await (await fetch(`${s.base}/api/stats`)).json();
  const eco = await (await fetch(`${s.base}/api/ecosystem`)).json();
  const blob = JSON.stringify({ stats, eco });
  assert.equal(blob.includes("96891234567"), false);
  assert.equal(/\+\d{6,}/.test(blob), false);
  s.close();
});
