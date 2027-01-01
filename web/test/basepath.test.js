import test from "node:test";
import assert from "node:assert/strict";
import {
  apiUrl,
  assetUrl,
  cleanBasePath,
  detectAssetBase,
  detectBasePath,
  detectMountedAssetBase,
  logicalAppPath,
  stripBasePath,
  withBasePath,
} from "../src/basepath.js";
import { loadConfig } from "../server/config.js";
import { createStore } from "../server/store.js";
import { createApp } from "../server/app.js";
import { createMockAdapter } from "../server/adapters/mock.js";
import { existsSync } from "node:fs";

test("كشف بادئة المسار لا يخلط /dashboard بجذر الاستضافة", () => {
  assert.equal(detectBasePath("/"), "");
  assert.equal(detectBasePath("/dashboard"), "");
  assert.equal(detectBasePath("/bot"), "");
  assert.equal(detectBasePath("/manga/download"), "");
  assert.equal(detectBasePath("/dashboard/"), "");
  assert.equal(detectBasePath("/dashboard/bot"), "/dashboard");
  assert.equal(detectBasePath("/dashboard/commands"), "/dashboard");
  assert.equal(stripBasePath("/dashboard/bot"), "/bot");
  assert.equal(stripBasePath("/dashboard/commands"), "/commands");
  assert.equal(detectBasePath("/panel"), "/panel");
  assert.equal(detectBasePath("/panel/"), "/panel");
  assert.equal(detectBasePath("/panel/dashboard"), "/panel");
  assert.equal(stripBasePath("/panel/dashboard"), "/dashboard");
  assert.equal(stripBasePath("/panel/manga/download"), "/manga/download");
  assert.equal(withBasePath("/bot", "/panel"), "/panel/bot");
  assert.equal(withBasePath("/", "/panel"), "/panel/");
  assert.equal(withBasePath("/commands", ""), "/commands");
  assert.equal(apiUrl("/api/me", "/panel"), "/panel/api/me");
  assert.equal(apiUrl("/api/me", ""), "/api/me");
  assert.equal(cleanBasePath("panel"), "/panel");
  assert.equal(cleanBasePath("/panel/"), "/panel");
  assert.equal(cleanBasePath("https://evil.example"), "");
  assert.equal(detectAssetBase("/dashboard"), "");
  assert.equal(detectAssetBase("/dashboard/bot"), "");
  assert.equal(detectAssetBase("/manga/download"), "");
  assert.equal(detectAssetBase("/panel/dashboard"), "/panel");
  assert.equal(detectMountedAssetBase("/no-such-page"), "");
  assert.equal(detectMountedAssetBase("/panel"), "");
  assert.equal(detectMountedAssetBase("/panel/bot"), "/panel");
  assert.equal(detectMountedAssetBase("/dashboard/bot"), "");
  assert.equal(detectBasePath("/assets/index.js"), "");
  assert.equal(detectBasePath("/api/health"), "");
  assert.equal(detectBasePath("/images/musashi/sunset-samurai.jpg"), "");
  assert.equal(assetUrl("/images/musashi/sunset-samurai.jpg", "/panel/bot"), "/panel/images/musashi/sunset-samurai.jpg");
  assert.equal(assetUrl("/images/musashi/sunset-samurai.jpg", "/manga/download"), "/images/musashi/sunset-samurai.jpg");
  assert.equal(logicalAppPath("/no-such-page", ""), "/no-such-page");
  assert.equal(logicalAppPath("/dashboard/bot", ""), "/bot");
  assert.equal(logicalAppPath("/dashboard/commands", ""), "/commands");
  assert.equal(logicalAppPath("/panel/dashboard/bot", "/panel"), "/bot");
  assert.equal(logicalAppPath("/panel/missing", "/panel"), "/missing");
  assert.equal(logicalAppPath("/panel", null), "/");
  assert.equal(logicalAppPath("/manga/download", ""), "/manga/download");
});

test("الخادم يقبل المسارات تحت BASE_PATH", async () => {
  const cfg = loadConfig({
    NODE_ENV: "test",
    SUB_PAIR_CODE: "MUSASH12",
    SESSION_SECRET: "x".repeat(40),
    DATA_FILE: "",
    DIST_DIR: "./nope",
    BASE_PATH: "/panel",
  });
  assert.equal(cfg.basePath, "/panel");
  const { app, dispose } = createApp({ cfg, store: createStore(null), adapter: createMockAdapter() });
  const server = await new Promise((resolve) => {
    const started = app.listen(0, "127.0.0.1", () => resolve(started));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const health = await fetch(`${base}/panel/api/health`);
    assert.equal(health.status, 200);
    assert.equal((await health.json()).ok, true);
    const eco = await fetch(`${base}/panel/api/ecosystem`);
    assert.equal(eco.status, 200);
    const rootHealth = await fetch(`${base}/api/health`);
    assert.equal(rootHealth.status, 200);
  } finally {
    dispose();
    server.closeAllConnections();
    server.close();
  }
});

test("صفحة اللوحة المتداخلة لا تطلب الأصول من /dashboard/assets", async (t) => {
  if (!existsSync("./dist/index.html")) {
    t.skip("dist غير مبني بعد");
    return;
  }
  const cfg = loadConfig({
    NODE_ENV: "test",
    SUB_PAIR_CODE: "MUSASH12",
    SESSION_SECRET: "x".repeat(40),
    DATA_FILE: "",
    DIST_DIR: "./dist",
  });
  const { app, dispose } = createApp({ cfg, store: createStore(null), adapter: createMockAdapter() });
  const server = await new Promise((resolve) => {
    const started = app.listen(0, "127.0.0.1", () => resolve(started));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const nested = await fetch(`${base}/dashboard/bot`);
    const html = await nested.text();
    assert.equal(nested.status, 200);
    assert.match(html, /\/assets\//);
    assert.equal(html.includes("/dashboard/assets/"), false);
    assert.match(html, /name="musashi-base" content="\/"/);
    const unknown = await fetch(`${base}/no-such-page`, { redirect: "manual" });
    const unknownHtml = await unknown.text();
    assert.equal(unknown.status, 200);
    assert.match(unknownHtml, /name="musashi-base" content="\/"/);
    assert.match(unknownHtml, /"\/assets\//);
    assert.equal(unknownHtml.includes("/no-such-page/assets/"), false);
    const panelCfg = loadConfig({
      NODE_ENV: "test",
      SUB_PAIR_CODE: "MUSASH12",
      SESSION_SECRET: "x".repeat(40),
      DATA_FILE: "",
      DIST_DIR: "./dist",
      BASE_PATH: "/panel",
    });
    const panelApp = createApp({ cfg: panelCfg, store: createStore(null), adapter: createMockAdapter() });
    const panelServer = await new Promise((resolve) => {
      const started = panelApp.app.listen(0, "127.0.0.1", () => resolve(started));
    });
    try {
      const panelRoot = await fetch(`http://127.0.0.1:${panelServer.address().port}/panel`, { redirect: "manual" });
      assert.equal(panelRoot.status, 200);
      const page = await fetch(`http://127.0.0.1:${panelServer.address().port}/panel/dashboard`);
      const panelHtml = await page.text();
      assert.equal(page.status, 200);
      assert.match(panelHtml, /\/panel\/assets\//);
      assert.match(panelHtml, /name="musashi-base" content="\/panel"/);
      const js = panelHtml.match(/\/panel\/assets\/[^"]+\.js/);
      assert.ok(js);
      const asset = await fetch(`http://127.0.0.1:${panelServer.address().port}${js[0]}`);
      assert.equal(asset.status, 200);
      assert.match(asset.headers.get("content-type") || "", /javascript/);
    } finally {
      panelApp.dispose();
      panelServer.closeAllConnections();
      panelServer.close();
    }
  } finally {
    dispose();
    server.closeAllConnections();
    server.close();
  }
});
