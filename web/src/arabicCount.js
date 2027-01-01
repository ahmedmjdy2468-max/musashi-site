/** صياغة العدد بالعربية للمثنى والجمع، بلا أرقام بديلة. */
/**
 * @param {number} count
 * @param {{ zero: string, one: string, two: string, few: string, many: string }} forms
 */
export function countedNoun(count, forms) {
  const n = Number(count);
  if (!Number.isFinite(n)) return forms.many;
  if (n === 0) return forms.zero;
  if (n === 1) return forms.one;
  if (n === 2) return forms.two;
  if (n >= 3 && n <= 10) return `${n} ${forms.few}`;
  return `${n} ${forms.many}`;
}

/** @param {number} total @param {number} categories */
export function commandsSummary(total, categories) {
  const commands = countedNoun(total, {
    zero: "لا أوامر",
    one: "أمر واحد",
    two: "أمران",
    few: "أوامر",
    many: "أمراً",
  });
  const groups = countedNoun(categories, {
    zero: "لا تصنيفات",
    one: "تصنيف واحد",
    two: "تصنيفين",
    few: "تصنيفات",
    many: "تصنيفاً",
  });
  return `${commands} في ${groups}.`;
}

/** @param {number} count */
export function attemptsLeftText(count) {
  const n = Number(count);
  if (!Number.isFinite(n) || n <= 0) return "لا محاولات متبقية";
  if (n === 1) return "متبقية محاولة واحدة";
  if (n === 2) return "متبقي محاولتان";
  if (n <= 10) return `متبقي ${n} محاولات`;
  return `متبقي ${n} محاولة`;
}
