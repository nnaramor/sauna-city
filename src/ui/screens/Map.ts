import type { Application } from 'pixi.js';
import { NAMES } from '../../config/names';
import { OPPONENTS, TEASERS } from '../../data/opponents';
import { WORLD, CIRCUITS } from '../../data/world';
import type { OpponentId } from '../../data/types';
import { ROSTER } from '../../save/schema';
import { save, commit } from '../../save/store';
import { ICONS } from '../icons';
import { haptic } from '../../platform/haptics';
import { audio } from '../../audio/AudioEngine';
import { settings, memGet, memSet } from '../settings';
import { Globe } from '../Globe';
import { showLocker } from './Locker';

const ui = () => document.getElementById('ui')!;
const fmt = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;

/** The towel flag on a beaten venue's pin: striped once you've won sitting up, plain white if you've only won lying down. */
const flag = (striped: boolean) =>
  `<svg class="pin-flag" viewBox="0 0 26 30" width="22" height="26" aria-hidden="true"><path d="M4 2 V29" stroke="#2b1a14" stroke-width="3" stroke-linecap="round"/><path d="M5 3 H23 L20 9 L23 15 H5 Z" fill="#fff" stroke="#2b1a14" stroke-width="2.5" stroke-linejoin="round"/>${striped ? '<path d="M8 7 H19 M8 11 H19" stroke="#3a8fd6" stroke-width="2"/>' : ''}</svg>`;

/** The crown on a pin once you've won a title defense there. */
const CROWN = `<svg class="pin-crown" viewBox="0 0 28 20" width="24" height="17" aria-hidden="true"><path d="M3 17 L2 5 L8.5 10 L14 2 L19.5 10 L26 5 L25 17 Z" fill="#ffd23f" stroke="#2b1a14" stroke-width="2.5" stroke-linejoin="round"/><circle cx="14" cy="12" r="2" fill="#e0405a"/></svg>`;

type PinId = OpponentId;

/** The world map: a globe you spin, with a pin per sauna and a card for the one you pick. */
export function showMap(app: Application) {
  const root = ui();
  root.innerHTML = '';
  document.getElementById('stage')!.classList.add('dim');
  const el = document.createElement('div');
  el.className = 'screen map world';
  root.append(el);

  const prog = save.progress;
  const worldOpen = prog.ivan.unlocked;
  // Rob's pin is always on the map, as a question mark until you have his passcode.
  const ids: PinId[] = [...ROSTER, 'rob'];
  const nextUp = ROSTER.find((id) => prog[id].unlocked && !prog[id].beaten);
  const lastBeaten = [...ROSTER].reverse().find((id) => prog[id].beaten);
  const usDone = CIRCUITS.us.ids.filter((id) => prog[id].beaten).length;
  const worldDone = CIRCUITS.world.ids.filter((id) => prog[id].beaten).length;

  el.innerHTML = `
    <header class="bar">
      <button class="btn small" id="back">‹ Title</button>
      <div class="bar-title">The World</div>
      <div class="se-pill">${ICONS.se}<b>${save.se}</b></div>
    </header>
    <div class="globe-box"></div>
    <div class="circuits">
      <button class="circ" data-c="us"><b>US Circuit</b><span>${usDone}/${CIRCUITS.us.ids.length}</span></button>
      <button class="circ ${worldOpen ? '' : 'locked'}" data-c="world"><b>World Circuit</b><span>${worldOpen ? `${worldDone}/${CIRCUITS.world.ids.length}` : '🔒 Beat ' + NAMES.opponents.estelle}</span></button>
    </div>
    <div class="venue-card card"></div>
    <div class="world-banner"></div>`;

  const globe = new Globe();
  const box = el.querySelector('.globe-box') as HTMLElement;
  box.append(globe.el);
  const pinsLayer = document.createElement('div');
  pinsLayer.className = 'pins';
  globe.el.append(pinsLayer);
  const fit = () => globe.resize(Math.min(box.clientWidth, Math.max(220, window.innerHeight * 0.52)));
  fit();
  window.addEventListener('resize', fit);

  // ---------------------------------------------------------------- pins
  const pins = new Map<PinId, HTMLButtonElement>();
  const stateOf = (id: PinId) => {
    if (id === 'rob') return save.secrets.robUnlocked ? (OPPONENTS.rob ? 'open' : 'soon') : 'mystery';
    const p = prog[id];
    return !p.unlocked ? 'locked' : p.beaten ? 'beaten' : 'open';
  };
  ids.forEach((id) => {
    const st = stateOf(id);
    const b = document.createElement('button');
    b.className = `pin ${st}${id === nextUp ? ' next' : ''}`;
    b.dataset.id = id;
    const n = ROSTER.indexOf(id) + 1;
    const label = id === 'rob' ? (save.secrets.robUnlocked ? 'R' : '?') : st === 'locked' ? '🔒' : String(n);
    b.setAttribute('aria-label', id === 'rob' && !save.secrets.robUnlocked ? 'Locked venue in North Carolina' : `${NAMES.opponents[id]}, ${WORLD[id].place}`);
    const crowned = st === 'beaten' && prog[id].defended;
    b.innerHTML = `<span class="pin-head"><span>${label}</span></span>${st === 'beaten' ? flag(prog[id].cleanWin) : ''}${crowned ? CROWN : ''}`;
    b.addEventListener('click', () => select(id, true));
    pinsLayer.append(b);
    pins.set(id, b);
  });
  globe.onFrame = () => {
    const pts = [...pins.keys()].map((id) => ({ id, ...globe.project(WORLD[id].at), dx: 0 }));
    // Pins that land on top of each other (Moscow and the Finnish lakes, zoomed out) lean apart.
    const MIN = 34;
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j];
        if (!a.visible || !b.visible) continue;
        const gap = Math.hypot(a.x - b.x, a.y - b.y);
        if (gap >= MIN) continue;
        const push = (MIN - gap) / 2 + 1;
        const left = a.x <= b.x ? a : b;
        const right = left === a ? b : a;
        left.dx -= push;
        right.dx += push;
      }
    for (const p of pts) {
      const b = pins.get(p.id)!;
      b.style.transform = `translate(${p.x + p.dx}px, ${p.y}px) scale(${0.75 + 0.25 * Math.max(0, p.facing)})`;
      b.classList.toggle('hidden', !p.visible);
      b.classList.toggle('leaned', p.dx !== 0);
    }
  };
  globe.onDragStart = () => {
    if (globe.zoomed) void globe.spinTo(centerNow(), 1, 350);
  };
  let current: [number, number] = [0, 0];
  const centerNow = () => current;

  // Flight arc: from where you last won to where you're headed.
  if (lastBeaten && nextUp) globe.arc = { from: WORLD[lastBeaten].at, to: WORLD[nextUp].at };

  // ---------------------------------------------------------------- card
  const card = el.querySelector('.venue-card') as HTMLElement;
  let selected: PinId | null = null;
  const select = (id: PinId, zoom: boolean) => {
    selected = id;
    for (const [k, b] of pins) b.classList.toggle('sel', k === id);
    current = WORLD[id].at;
    if (zoom) {
      haptic('tap');
      void globe.spinTo(WORLD[id].at, 1.55, settings.reducedMotion ? 1 : 700);
    }
    renderCard(id);
  };

  const renderCard = (id: PinId) => {
    const st = stateOf(id);
    const w = WORLD[id];
    if (id === 'rob' && st === 'mystery') {
      card.innerHTML = `
        <div class="vc-circ">???</div>
        <div class="vc-name">A screened porch</div>
        <div class="vc-place">${w.place}</div>
        <div class="vc-blurb">Somebody down here never wants to leave. He only texts the passcode to people who’ve beaten the champion.</div>
        <button class="btn" id="venue-code">🔒 Enter passcode</button>`;
      card.querySelector('#venue-code')!.addEventListener('click', async () => {
        haptic('tap');
        (await import('./Title')).showPasscode(() => {
          leave();
          showMap(app);
        });
      });
      return;
    }
    const t = TEASERS[id];
    const p = prog[id];
    const venue = NAMES.venues[t.venue as keyof typeof NAMES.venues];
    const rec = save.records[id];
    const circ = w.circuit === 'us' ? CIRCUITS.us.name : w.circuit === 'world' ? CIRCUITS.world.name : 'Secret';
    const prev = ROSTER[ROSTER.indexOf(id) - 1];
    const action =
      st === 'locked'
        ? `<button class="btn" disabled>🔒 Beat ${prev ? NAMES.opponents[prev] : 'the last one'} first</button>`
        : st === 'soon'
          ? `<button class="btn" disabled>Coming in the next update</button>`
          : `<button class="btn primary" id="venue-go">${st === 'beaten' ? (p.defended ? '★ Defend again' : 'Rematch') : 'Go'}</button>`;
    card.innerHTML = `
      <div class="vc-circ">${circ}${st === 'beaten' ? ` · <em>${p.defended ? '★ DEFENDED' : '✓ BEATEN'}</em>` : ''}</div>
      <div class="vc-name">${p.unlocked ? NAMES.opponents[id] : '???'}</div>
      <div class="vc-place">${p.unlocked ? `${venue} · ` : ''}${w.place}</div>
      <div class="vc-blurb">${p.unlocked ? t.blurb : 'Keep climbing.'}</div>
      ${rec.bestTimeGameS > 0 ? `<div class="vc-rec">Best ${fmt(rec.bestTimeGameS)} · ${rec.wins}W ${rec.passOuts + rec.walkOuts}L</div>` : ''}
      ${action}`;
    card.querySelector('#venue-go')?.addEventListener('click', () => {
      haptic('tap');
      leave();
      showLocker(app, id as keyof typeof OPPONENTS);
    });
  };

  // ---------------------------------------------------------------- circuits
  el.querySelectorAll<HTMLButtonElement>('.circ').forEach((b) =>
    b.addEventListener('click', () => {
      const c = CIRCUITS[b.dataset.c as 'us' | 'world'];
      haptic('tap');
      void globe.spinTo(c.view, 1, settings.reducedMotion ? 1 : 900);
      current = c.view;
      const pick = c.ids.find((id) => prog[id].unlocked && !prog[id].beaten) ?? [...c.ids].reverse().find((id) => prog[id].unlocked) ?? c.ids[0];
      select(pick, false);
    }),
  );

  const leave = () => {
    window.removeEventListener('resize', fit);
    globe.destroy();
  };
  el.querySelector('#back')!.addEventListener('click', async () => {
    leave();
    (await import('./Title')).showTitle(app);
  });

  // ---------------------------------------------------------------- opening shot
  const start = nextUp ?? (save.secrets.robUnlocked || prog.pekka.beaten ? 'rob' : 'pekka');
  if (worldOpen && !save.seen.world) {
    // The World Circuit just opened: start over the US, then spin across the Atlantic.
    globe.view(CIRCUITS.us.view);
    select('estelle', false);
    save.seen.world = true;
    void commit();
    const banner = el.querySelector('.world-banner') as HTMLElement;
    setTimeout(() => {
      banner.innerHTML = `<small>Estelle is impressed.</small>WORLD CIRCUIT<br>UNLOCKED`;
      banner.classList.add('on');
      audio.whoosh();
      haptic('success');
      void globe.spinTo(CIRCUITS.world.view, 1, settings.reducedMotion ? 1 : 2200).then(() => {
        select('ivan', false);
        setTimeout(() => banner.classList.remove('on'), 1400);
      });
    }, 700);
  } else {
    globe.view(WORLD[start].at);
    select(start, false);
    // First look at the map (it stays hidden until your first bout).
    if (!memGet('seen.map')) {
      memSet('seen.map', 1);
      const banner = el.querySelector('.world-banner') as HTMLElement;
      setTimeout(() => {
        banner.innerHTML = `<small>More saunas. Bigger sweaters.</small>THE CIRCUIT`;
        banner.classList.add('on');
        audio.whoosh();
        setTimeout(() => banner.classList.remove('on'), 2200);
      }, 500);
    }
  }
  void selected;
}
