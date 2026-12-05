import type { Application } from 'pixi.js';
import { NAMES } from '../../config/names';
import { OPPONENTS } from '../../data/opponents';
import { VENUES } from '../../data/venues';
import { ITEMS, ITEM_ORDER } from '../../data/items';
import type { ItemId, OpponentId } from '../../data/types';
import { save, owns, tierOf, nextTierCost, nextSlotCost, buyItem, buySlot, setLoadout } from '../../save/store';
import { ICONS } from '../icons';
import { portrait } from '../portrait';
import { haptic } from '../../platform/haptics';
import { audio } from '../../audio/AudioEngine';
import { showSettings } from './Settings';
import { startBout } from './Bout';
import { showResult, type AfterBout } from './Result';
import { showCreator, playerPic } from './Creator';
import { ASSET_BASE } from '../../render/AssetLoader';

const ui = () => document.getElementById('ui')!;
const fmt = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
const tierName = (id: ItemId) => ITEMS[id].tiers[tierOf(id) ?? 0].name;

/** What the starting gear does, shown on the slots before your first bout. */
const FIRST_RUN_TIP: Partial<Record<ItemId, string>> = { towel: 'Wipes sweat from your eyes', ladle: 'Steam that cooks him' };

let lastMode: Partial<Record<OpponentId, boolean>> = {};

/** The home locker room for one opponent: intro card, loadout, shop, enter. */
export function showLocker(app: Application, oppId: OpponentId, after?: AfterBout) {
  const opp = OPPONENTS[oppId];
  if (!opp) return;
  const root = ui();
  root.innerHTML = '';
  document.getElementById('stage')!.classList.add('dim');
  const el = document.createElement('div');
  el.className = `screen locker theme-${opp.venue}`;
  root.append(el);
  const name = NAMES.opponents[oppId];

  const render = () => {
    const p = save.progress[oppId];
    const rec = save.records[oppId];
    const defense = p.beaten && (lastMode[oppId] ?? true);
    const firstRun = oppId === 'brody' && p.attempts === 0;
    const slots: string[] = [];
    for (let i = 0; i < 4; i++) {
      const id = save.loadout[i];
      if (i >= save.slots) {
        const cost = i === save.slots ? nextSlotCost() : null;
        slots.push(`<button class="slot locked" data-buy-slot="${cost ?? ''}" ${cost === null ? 'disabled' : ''}>
          <div class="slot-icon">${ICONS.slot}</div><div class="slot-name">${cost === null ? 'Locked' : `Unlock · ${cost}`}</div></button>`);
      } else if (id) {
        const what = firstRun ? FIRST_RUN_TIP[id] : undefined;
        slots.push(`<button class="slot" data-slot="${i}"><div class="slot-icon">${ICONS[id]}</div><div class="slot-name">${tierName(id)}</div>${what ? `<div class="slot-tip">${what}</div>` : ''}</button>`);
      } else {
        slots.push(`<button class="slot empty" data-slot="${i}"><div class="slot-icon">+</div><div class="slot-name">Empty</div></button>`);
      }
    }
    const affordable = ITEM_ORDER.some((id) => (nextTierCost(id) ?? Infinity) <= save.se) || (nextSlotCost() ?? Infinity) <= save.se;
    el.innerHTML = `
      <header class="bar">
        <button class="btn small" id="back">‹ Map</button>
        <div class="bar-title">Locker Room</div>
        <div class="se-pill">${ICONS.se}<b>${save.se}</b></div>
        <button class="btn small" id="look">Look</button>
        <button class="btn small icon" id="gear" aria-label="Settings">⚙</button>
      </header>
      <div class="locker-body scroll">
        <div class="card intro">
          <div class="intro-pic"></div>
          <div class="intro-text">
            <div class="oc-label">${defense ? 'TITLE DEFENSE' : p.beaten ? 'REMATCH' : 'TONIGHT’S OPPONENT'}</div>
            <div class="oc-name">${name}</div>
            <div class="oc-home">${opp.intro.home}</div>
          </div>
          ${oppId === 'rob' ? robText() : `<div class="oc-taunt">“${opp.intro.taunt}”</div>`}
          ${
            p.beaten
              ? `<div class="mode"><button class="${!defense ? 'on' : ''}" data-mode="0">Rematch</button><button class="${defense ? 'on' : ''}" data-mode="1">Title defense <em>+25% SE</em></button></div>
                 <div class="mode-note">${defense ? 'He stays longer, hides his tells and attacks more.' : 'Same as your first meeting.'}</div>`
              : ''
          }
          ${rec.bestTimeGameS > 0 ? `<div class="intro-rec">Best <b>${fmt(rec.bestTimeGameS)}</b> · Wins <b>${rec.wins}</b> · Pass-outs <b>${rec.passOuts}</b> · Walk-outs <b>${rec.walkOuts}</b></div>` : ''}
        </div>
        <div class="bag">
          <div class="bag-title">YOUR BAG <em>${save.loadout.length}/${save.slots}</em></div>
          <div class="bag-row">
            <button class="you-pic" id="you" aria-label="Change your look"><span>YOU</span></button>
            <div class="slots">${slots.join('')}</div>
          </div>
          <div class="bag-note">${!save.loadout.includes('towel') ? 'No towel: you’ll wipe with your hand (shorter window). ' : ''}${!save.loadout.includes('flipflops') && VENUES[opp.venue].hazards.fungusEveryS ? 'No flip flops: you’ll lift bare feet (tighter, wobbly).' : ''}</div>
        </div>
      </div>
      <div class="locker-foot">
        <button class="btn shop-btn ${affordable ? 'badge' : ''}" id="shop">Shop</button>
        <button class="btn primary big" id="enter">ENTER SAUNA</button>
      </div>`;
    void portrait(oppId, { frames: { eyes: 'side', brows: 'neutral', mouth: 'smirk' } }).then((pic) => el.querySelector('.intro-pic')?.append(pic));

    el.querySelector('#back')!.addEventListener('click', async () => (await import('./Map')).showMap(app));
    el.querySelector('#gear')!.addEventListener('click', () => showSettings(render));
    void playerPic(save.player, 'full').then((pic) => el.querySelector('.you-pic')?.prepend(pic));
    for (const id of ['#look', '#you']) el.querySelector(id)!.addEventListener('click', () => showCreator(() => showLocker(app, oppId)));
    el.querySelector('#shop')!.addEventListener('click', () => showShop(render));
    el.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((b) =>
      b.addEventListener('click', () => {
        lastMode[oppId] = b.dataset.mode === '1';
        haptic('tap');
        render();
      }),
    );
    el.querySelectorAll<HTMLButtonElement>('[data-slot]').forEach((b) => b.addEventListener('click', () => pickItem(Number(b.dataset.slot), render)));
    el.querySelectorAll<HTMLButtonElement>('[data-buy-slot]').forEach((b) =>
      b.addEventListener('click', () => {
        const cost = nextSlotCost();
        if (cost === null) return;
        confirmBuy(`Unlock bag slot ${save.slots + 1}?`, 'Carry one more item into the sauna.', cost, () => buySlot() && render());
      }),
    );
    el.querySelector('#enter')!.addEventListener('click', () => {
      haptic('tap');
      audio.unlock();
      void startBout(app, oppId, defense);
    });
  };
  render();
  if (after) showResult(app, oppId, after, render);
  else if (oppId === 'rob' && save.progress.rob.attempts === 0) {
    // First visit: his invitation arrives as a text.
    const m = document.createElement('div');
    m.className = 'modal text-invite';
    m.innerHTML = `<div class="phone"><div class="ph-head"><span class="ph-av">R</span><b>${name}</b><small>now</small></div>${robText()}<div class="ph-hint">Tap to head over</div></div>`;
    ui().append(m);
    haptic('success');
    audio.auxTap();
    m.addEventListener('click', () => m.remove());
  }
}

/** Rob's text: the porch photo, "Sauna city baby.", and the reactions it got. */
function robText() {
  return `<div class="sms">
    <img class="sms-photo" alt="Rob in his silver steam tent on the back porch" src="${ASSET_BASE}fx/robPhoto.svg">
    <div class="sms-bubble">Sauna city baby.</div>
    <div class="sms-react"><span>😅</span><span>‼️</span><span>❤️</span><em>4</em></div>
    <div class="sms-reply">Reply</div>
  </div>`;
}

function sheet(title: string, body: string) {
  const m = document.createElement('div');
  m.className = 'modal sheet-wrap';
  m.innerHTML = `<div class="card sheet"><div class="sheet-head"><h2>${title}</h2><button class="btn small" data-close>Done</button></div><div class="sheet-body scroll">${body}</div></div>`;
  ui().append(m);
  const close = () => m.remove();
  m.querySelector('[data-close]')!.addEventListener('click', close);
  m.addEventListener('click', (e) => e.target === m && close());
  return { m, close };
}

function pickItem(slot: number, done: () => void) {
  const cur = save.loadout[slot];
  const owned = ITEM_ORDER.filter(owns);
  const body =
    owned
      .map((id) => {
        const where = save.loadout.indexOf(id);
        const t = ITEMS[id].tiers[tierOf(id)!];
        return `<button class="pick ${id === cur ? 'on' : ''}" data-id="${id}">
          <div class="pick-icon">${ICONS[id]}</div>
          <div class="pick-text"><b>${t.name}</b><span>${t.blurb}</span></div>
          <div class="pick-tag">${id === cur ? 'EQUIPPED' : where >= 0 ? 'SWAP' : ''}</div></button>`;
      })
      .join('') + (cur ? `<button class="pick" data-id=""><div class="pick-icon">∅</div><div class="pick-text"><b>Empty slot</b><span>Take it out of the bag.</span></div></button>` : '') +
    `<p class="small">Buy more in the Shop.</p>`;
  const { m, close } = sheet(`Slot ${slot + 1}`, body);
  m.querySelectorAll<HTMLButtonElement>('.pick').forEach((b) =>
    b.addEventListener('click', () => {
      haptic('tap');
      const id = b.dataset.id as ItemId | '';
      const lo = [...save.loadout];
      if (!id) lo.splice(slot, 1);
      else {
        const where = lo.indexOf(id);
        if (where >= 0) lo[where] = lo[slot]; // swap positions
        lo[slot] = id;
      }
      setLoadout(lo.filter(Boolean));
      close();
      done();
    }),
  );
}

function confirmBuy(title: string, text: string, cost: number, ok: () => void) {
  const m = document.createElement('div');
  m.className = 'modal top';
  m.innerHTML = `<div class="card confirm"><h2>${title}</h2><p>${text}</p>
    <div class="row"><button class="btn primary" id="ok">${ICONS.se} ${cost}</button><button class="btn" id="x">Cancel</button></div></div>`;
  ui().append(m);
  m.querySelector('#x')!.addEventListener('click', () => m.remove());
  m.querySelector('#ok')!.addEventListener('click', () => {
    m.remove();
    haptic('success');
    audio.perfect();
    ok();
  });
}

function showShop(done: () => void) {
  const body = () => {
    const row = (id: ItemId) => {
      const def = ITEMS[id];
      const t = tierOf(id);
      const cost = nextTierCost(id);
      const next = cost === null ? null : def.tiers[t === undefined ? 0 : t + 1];
      const pips = def.tiers.map((_, i) => `<i class="${t !== undefined && i <= t ? 'on' : ''}"></i>`).join('');
      return `<div class="shop-row">
        <div class="pick-icon">${ICONS[id]}</div>
        <div class="pick-text"><b>${t === undefined ? def.tiers[0].name : def.tiers[t].name}</b><div class="pips">${pips}</div>
          <span>${next ? (t === undefined ? next.blurb : `<b>${next.name}:</b> ${next.blurb}`) : def.tiers.length > 1 ? 'Fully upgraded.' : def.tiers[0].blurb}</span></div>
        ${next ? `<button class="btn buy" data-id="${id}" ${cost! > save.se ? 'disabled' : ''}>${t === undefined ? 'Buy' : 'Upgrade'}<small>${ICONS.se}${cost}</small></button>` : `<div class="pick-tag">${def.tiers.length > 1 ? 'MAX' : 'OWNED'}</div>`}
      </div>`;
    };
    const group = (title: string, note: string, ids: ItemId[]) =>
      ids.length ? `<div class="shop-head"><b>${title}</b><span>${note}</span></div>${ids.map(row).join('')}` : '';
    const of = (k: string) => ITEM_ORDER.filter((id) => ITEMS[id].kind === k);
    // Counter items appear once you've faced the opponent they're for.
    const counters = of('counter').filter((id) => (save.progress[ITEMS[id].counters!]?.attempts ?? 0) > 0);
    const rows =
      group('Gear', 'Responses and moves you can use in the bout.', [...of('response'), ...of('move')]) +
      group('Counters', 'Each softens one opponent’s signature attack (about half). Never needed to win.', counters) +
      group('Talismans', 'No effect in the bout. Each one multiplies the Sweat Equity you earn. They take a bag slot.', of('talisman'));
    const sc = nextSlotCost();
    const slotRow = `<div class="shop-row"><div class="pick-icon">${ICONS.slot}</div><div class="pick-text"><b>Bag slot ${sc === null ? '' : save.slots + 1}</b>
      <span>${sc === null ? 'Your bag is full size (4).' : 'Carry one more item into the sauna.'}</span></div>
      ${sc === null ? '<div class="pick-tag">MAX</div>' : `<button class="btn buy" data-slot ${sc > save.se ? 'disabled' : ''}>Unlock<small>${ICONS.se}${sc}</small></button>`}</div>`;
    return `<div class="shop-se">You have ${ICONS.se}<b>${save.se}</b> Sweat Equity. Earn more by sitting longer.</div>${slotRow}${rows}`;
  };
  const { m } = sheet('Pro Shop', body());
  const wire = () => {
    m.querySelectorAll<HTMLButtonElement>('.buy').forEach((b) =>
      b.addEventListener('click', () => {
        const okd = b.dataset.id ? buyItem(b.dataset.id as ItemId) : buySlot();
        if (okd) {
          haptic('success');
          audio.perfect();
          m.querySelector('.sheet-body')!.innerHTML = body();
          wire();
          done();
        }
      }),
    );
  };
  wire();
  m.querySelector('[data-close]')!.addEventListener('click', done);
}
