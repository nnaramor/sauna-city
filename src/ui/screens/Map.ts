import type { Application } from 'pixi.js';
import { NAMES } from '../../config/names';
import { OPPONENTS, TEASERS } from '../../data/opponents';
import { ROSTER } from '../../save/schema';
import { save } from '../../save/store';
import { ICONS } from '../icons';
import { haptic } from '../../platform/haptics';
import { showLocker } from './Locker';

const ui = () => document.getElementById('ui')!;
const fmt = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;

/** The circuit: every sauna on the way to the champion. */
export function showMap(app: Application) {
  const root = ui();
  root.innerHTML = '';
  document.getElementById('stage')!.classList.add('dim');
  const el = document.createElement('div');
  el.className = 'screen map';
  const ids = save.secrets.robUnlocked ? [...ROSTER, 'rob' as const] : ROSTER;
  el.innerHTML = `
    <header class="bar">
      <button class="btn small" id="back">‹ Title</button>
      <div class="bar-title">The Circuit</div>
      <div class="se-pill">${ICONS.se}<b>${save.se}</b></div>
    </header>
    <div class="map-list scroll">
      ${ids
        .map((id, i) => {
          const p = save.progress[id];
          const t = TEASERS[id];
          const built = !!OPPONENTS[id];
          const venue = NAMES.venues[t.venue as keyof typeof NAMES.venues];
          const state = !p.unlocked ? 'locked' : !built ? 'soon' : p.beaten ? 'beaten' : 'open';
          const rec = save.records[id];
          return `<button class="stop ${state}" data-id="${id}" ${state === 'open' || state === 'beaten' ? '' : 'disabled'}>
            <div class="stop-n">${i + 1}</div>
            <div class="stop-body">
              <div class="stop-venue">${p.unlocked ? venue : '???'}</div>
              <div class="stop-name">${p.unlocked ? NAMES.opponents[id] : 'Locked'}</div>
              <div class="stop-blurb">${
                state === 'locked' ? (save.progress[ids[i - 1]]?.unlocked ? `Beat ${NAMES.opponents[ids[i - 1]]} to unlock.` : 'Keep climbing.') : state === 'soon' ? 'Coming in the next update.' : t.blurb
              }</div>
              ${rec.bestTimeGameS > 0 ? `<div class="stop-rec">Best ${fmt(rec.bestTimeGameS)} · ${rec.wins}W ${rec.passOuts + rec.walkOuts}L</div>` : ''}
            </div>
            <div class="stop-tag">${state === 'beaten' ? (p.defended ? '★ DEFENDED' : '✓ BEATEN') : state === 'open' ? 'GO' : state === 'soon' ? 'SOON' : '🔒'}</div>
          </button>`;
        })
        .join('')}
    </div>`;
  root.append(el);
  el.querySelector('#back')!.addEventListener('click', async () => (await import('./Title')).showTitle(app));
  el.querySelectorAll<HTMLButtonElement>('.stop').forEach((b) =>
    b.addEventListener('click', () => {
      haptic('tap');
      showLocker(app, b.dataset.id as keyof typeof OPPONENTS);
    }),
  );
}
