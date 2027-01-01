import { CRAFTS, DESTINATIONS, WORLDS } from '../data/lab.ts';
import { icon } from './icons.ts';
import { head, thumb } from './parts.ts';
import { rich } from './text.ts';

const field = (id: string, label: string, unit: string, min: number, max: number, value: number): string => `
  <div class="field">
    <label for="${id}">${label}</label>
    <div class="field__num"><input id="${id}" type="number" inputmode="decimal" min="${min}" max="${max}" step="any" value="${value}" dir="ltr" aria-describedby="${id}-err"><span>${unit}</span></div>
    <input type="range" min="${min}" max="${max}" step="1" value="${value}" aria-label="${label}" data-for="${id}">
    <p class="field__err" id="${id}-err" role="alert"></p>
  </div>`;

export const lab = (): string => `
  <section class="section" id="lab" aria-labelledby="lab-title">
    ${head('lab', 'المختبر الكوني', 'جاذبية كل عالم تغيّر وزنك، ومداره يغيّر عمرك. أدخل رقمين وشاهد نفسك في ثمانية عوالم.')}
    <div class="lab glass reveal">
      <form class="lab__form" id="lab-form" novalidate>
        ${field('lab-weight', 'وزنك على الأرض', 'كغ', 1, 500, 70)}
        ${field('lab-age', 'عمرك بسنوات الأرض', 'سنة', 0, 120, 30)}
        <p class="lab__hint">الميزان يقيس ثقلك، أما كتلتك فتبقى كما هي في كل مكان. في العمالقة الأربعة تُحسب الجاذبية عند مستوى ضغط 1 بار، إذ لا سطح صلبًا تقف عليه.</p>
      </form>
      <ul class="lab__rows" id="lab-rows">
        ${WORLDS.map(
          (w) => `
          <li data-world="${w.id}">
            ${thumb(w.id, 44)}
            <span class="lab__name">${w.name}</span>
            <span class="lab__bar" aria-hidden="true"><i></i></span>
            <span class="lab__kg" data-kg></span>
            <span class="lab__age" data-age></span>
          </li>`,
        ).join('')}
      </ul>
    </div>

    <div class="travel glass reveal">
      <div class="travel__intro">
        <h3>كم يبعد الكون حقًا؟</h3>
        <p>أطلق شعاع ضوء ومركبة في اللحظة نفسها نحو الوجهة ذاتها.</p>
      </div>
      <fieldset class="travel__pick">
        <legend>الوجهة</legend>
        <div class="chips">${DESTINATIONS.map((d, i) => `<label class="chip chip--radio"><input type="radio" name="dest" value="${d.id}"${i === 1 ? ' checked' : ''}><span>${d.name}</span></label>`).join('')}</div>
      </fieldset>
      <fieldset class="travel__pick">
        <legend>المركبة</legend>
        <div class="chips">${CRAFTS.map((c, i) => `<label class="chip chip--radio"><input type="radio" name="craft" value="${c.id}"${i === 2 ? ' checked' : ''}><span>${rich(c.name)}</span></label>`).join('')}</div>
      </fieldset>
      <div class="race" id="race">
        <div class="race__lane race__lane--light"><span class="race__who">الضوء</span><span class="race__track" aria-hidden="true"><i></i></span><output data-light-time></output></div>
        <div class="race__lane race__lane--craft"><span class="race__who" data-craft-name></span><span class="race__track" aria-hidden="true"><i></i></span><output data-craft-time></output></div>
      </div>
      <div class="travel__foot">
        <p id="race-note" aria-live="polite"></p>
        <button type="button" class="btn btn--line" id="race-go">${icon('replay')}أعد السباق</button>
      </div>
      <p class="note" id="race-assume"></p>
    </div>
  </section>`;
