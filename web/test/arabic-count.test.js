import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { attemptsLeftText, commandsSummary } from "../src/arabicCount.js";

test("دليل الأوامر يصوغ العدد بالعربية", () => {
  assert.equal(commandsSummary(0, 0), "لا أوامر في لا تصنيفات.");
  assert.equal(commandsSummary(1, 1), "أمر واحد في تصنيف واحد.");
  assert.equal(commandsSummary(2, 2), "أمران في تصنيفين.");
  assert.equal(commandsSummary(3, 3), "3 أوامر في 3 تصنيفات.");
  assert.equal(commandsSummary(11, 11), "11 أمراً في 11 تصنيفاً.");
  const pages = readFileSync(new URL("../src/pages.tsx", import.meta.url), "utf8");
  assert.match(pages, /commandsSummary\(data\.total, data\.categories\.length\)/);
  assert.equal(pages.includes("${data.total} أمراً في ${data.categories.length} تصنيفات."), false);
});

test("رسالة المحاولات المتبقية توافق العدد", () => {
  assert.equal(attemptsLeftText(1), "متبقية محاولة واحدة");
  assert.equal(attemptsLeftText(2), "متبقي محاولتان");
  assert.equal(attemptsLeftText(4), "متبقي 4 محاولات");
  assert.equal(attemptsLeftText(11), "متبقي 11 محاولة");
  const pages = readFileSync(new URL("../src/pages.tsx", import.meta.url), "utf8");
  assert.match(pages, /attemptsLeftText\(err\.data\.attemptsLeft\)/);
  assert.equal(pages.includes("متبقي ${err.data.attemptsLeft} محاولات"), false);
});
