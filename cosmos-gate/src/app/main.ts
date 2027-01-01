import { EVENTS } from '../data/meteors.ts';
import { ORBITS } from '../data/satellites.ts';
import { eventPanel } from '../render/meteors.ts';
import { orbitPanel } from '../render/satellites.ts';
import { setupApod } from './apod.ts';
import { setupAudio } from './audio.ts';
import { setupDialogs } from './dialogs.ts';
import { setupEntities } from './entity.ts';
import { $, $$ } from './env.ts';
import { setupFilters } from './filters.ts';
import { setupLab } from './lab.ts';
import { setupPage } from './page.ts';
import { startPlanets } from './planets-stage.ts';
import { setupSearch } from './search.ts';
import { startStarfield } from './starfield.ts';
import { setupTabs } from './tabs.ts';
import { startTelemetry } from './telemetry.ts';
import { setupTrivia } from './trivia.ts';

const selectEvent = setupTabs('event', (id) => {
  const event = EVENTS.find((e) => e.id === id);
  if (event) $('#event-panel').innerHTML = eventPanel(event);
  for (const g of $$<SVGGElement>('[data-sky]')) g.classList.toggle('is-on', g.dataset.sky === id);
});
selectEvent('chicxulub');

const selectOrbit = setupTabs('orbit', (id) => {
  const orbit = ORBITS.find((o) => o.id === id);
  if (orbit) $('#orbit-panel').innerHTML = orbitPanel(orbit);
  for (const r of $$('[data-ring]')) r.classList.toggle('is-on', r.dataset.ring === id);
});
selectOrbit('leo');

setupPage();
setupDialogs();
setupEntities();
setupFilters();
setupLab();
setupSearch(selectEvent);
setupTrivia();
setupAudio();
setupApod();
startTelemetry();

/** Graphics are an enhancement: a driver failure must not take the rest of the site down. */
for (const start of [startStarfield, startPlanets]) {
  try {
    start();
  } catch (e) {
    document.documentElement.dataset.webgl = 'off';
    console.warn('Canvas effects are unavailable', e);
  }
}
