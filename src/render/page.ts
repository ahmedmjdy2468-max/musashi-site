import { footer } from './footer.ts';
import { hero, menu, nav, telemetry } from './hero.ts';
import { icon } from './icons.ts';
import { lab } from './lab.ts';
import { meteors } from './meteors.ts';
import { missions } from './missions.ts';
import { people } from './people.ts';
import { planets } from './planets.ts';
import { satellites } from './satellites.ts';
import { trivia } from './trivia.ts';

const dialogs = (): string => `
  <dialog class="modal" id="entity" aria-labelledby="entity-title">
    <div class="modal__tools"><button type="button" class="iconbtn" data-close aria-label="أغلق النافذة">${icon('close')}</button></div>
    <div class="modal__scroll" id="entity-body"></div>
  </dialog>
  <dialog class="search" id="search" aria-label="البحث في الموسوعة">
    <div class="search__bar">
      ${icon('search')}
      <input id="search-input" type="search" placeholder="ابحث عن كوكب أو مهمة أو شخصية" autocomplete="off" spellcheck="false" enterkeyhint="go" role="combobox" aria-expanded="false" aria-controls="search-list" aria-autocomplete="list" aria-label="ابحث في الموسوعة">
      <button type="button" class="iconbtn" data-close aria-label="أغلق البحث">${icon('close')}</button>
    </div>
    <p class="search__status" id="search-status" role="status"></p>
    <div class="search__list" id="search-list" role="listbox" aria-label="نتائج البحث"></div>
  </dialog>`;

export const renderPage = (): string => `
  <div class="nebula" aria-hidden="true"></div>
  <canvas class="stars" id="stars" aria-hidden="true"></canvas>
  ${nav()}
  <main id="main" tabindex="-1">
    ${hero()}
    ${telemetry()}
    ${planets()}
    ${lab()}
    ${meteors()}
    ${satellites()}
    ${missions()}
    ${people()}
    ${trivia()}
  </main>
  ${footer()}
  ${menu()}
  ${dialogs()}`;
