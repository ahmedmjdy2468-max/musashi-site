import { AGENCIES, MISSIONS } from '../data/missions.ts';
import { PEOPLE } from '../data/people.ts';
import { PLANETS } from '../data/planets.ts';
import { SATELLITES } from '../data/satellites.ts';
import { agencyDetail, missionDetail } from '../render/missions.ts';
import { personDetail } from '../render/people.ts';
import { planetDetail } from '../render/planets.ts';
import { satelliteDetail } from '../render/satellites.ts';
import { closeDialog, onClose, openDialog } from './dialogs.ts';
import { $ } from './env.ts';
import { attachPlanet } from './planets-stage.ts';

const find = <T extends { id: string }>(list: T[], id: string, render: (item: T) => string): string => {
  const item = list.find((x) => x.id === id);
  return item ? render(item) : '';
};

const detail = (ref: string): string => {
  const [kind, id = ''] = ref.split(':');
  switch (kind) {
    case 'planet':
      return find(PLANETS, id, planetDetail);
    case 'satellite':
      return find(SATELLITES, id, satelliteDetail);
    case 'mission':
      return find(MISSIONS, id, missionDetail);
    case 'agency':
      return find(AGENCIES, id, agencyDetail);
    case 'person':
      return find(PEOPLE, id, personDetail);
    default:
      return '';
  }
};

let detach = (): void => undefined;

export const openEntity = (ref: string): void => {
  const html = detail(ref);
  if (!html) return;
  const dialog = $<HTMLDialogElement>('#entity');
  const body = $('#entity-body');
  detach();
  detach = () => undefined;
  body.innerHTML = html;
  body.scrollTop = 0;
  openDialog(dialog, $<HTMLElement>('[data-close]', dialog));
  const stage = body.querySelector<HTMLCanvasElement>('[data-planet-stage]');
  if (stage) detach = attachPlanet(stage, stage.dataset.planetStage ?? '');
};

export const setupEntities = (): void => {
  const dialog = $<HTMLDialogElement>('#entity');
  onClose(dialog, () => {
    detach();
    detach = () => undefined;
    $('#entity-body').replaceChildren();
  });
  document.addEventListener('click', (e) => {
    const hit = (e.target as Element).closest('[data-open]');
    const ref = hit?.getAttribute('data-open');
    if (ref) openEntity(ref);
  });
  document.addEventListener('keydown', (e) => {
    const hit = e.target as Element;
    if ((e.key === 'Enter' || e.key === ' ') && hit.matches('g[data-open]')) {
      e.preventDefault();
      openEntity(hit.getAttribute('data-open') ?? '');
    }
  });
};

export const closeEntity = (): void => {
  const dialog = $<HTMLDialogElement>('#entity');
  if (dialog.open) closeDialog(dialog, false);
};
