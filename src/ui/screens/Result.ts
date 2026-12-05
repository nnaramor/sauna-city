import type { Application } from 'pixi.js';
import type { BoutResult } from '../../sim/score';
import type { OpponentId } from '../../data/types';
import { NAMES } from '../../config/names';
import { OPPONENTS } from '../../data/opponents';
import type { Applied } from '../../save/store';
import { save } from '../../save/store';
import { ICONS } from '../icons';
import { settings } from '../settings';
import { playerPic } from './Creator';
import { ITEMS, ITEM_ORDER } from '../../data/items';
import type { ItemId } from '../../data/types';
import type { HeatSource } from '../../sim/BoutSim';

/** Name, a fix you can do with your hands, and the item that helps (if any). */
const CAUSE: Record<HeatSource, { label: string; color: string; fix: string; item?: (opp: OpponentId) => ItemId | undefined }> = {
  room: { label: 'The room', color: '#c9a27a', fix: 'Every second in here costs Heat. The way out is making him leave sooner: <b>LADLE</b> when he’s open.' },
  offcenter: { label: 'Leaning', color: '#e0703a', fix: 'Your head drifted off-center, and that heats you faster. Keep it in the middle.' },
  ladle: { label: 'Your steam', color: '#f0b54a', fix: 'Your ladle heats you too. Save it for when he’s <b>open</b> (the button glows gold).' },
  hot: { label: 'His heat moves', color: '#d8432f', fix: 'He cranked the room. <b>LADLE</b> him while he’s busy doing it.', item: (o) => (o === 'devin' ? 'sunglasses' : undefined) },
  chatter: { label: 'Chatter', color: '#b07ad8', fix: '<b>Tap the bubbles</b> away. Every one left up heats you.', item: () => 'earplugs' },
  sweat: { label: 'Sweat in your eyes', color: '#5aa8e8', fix: '<b>Swipe UP</b> as the drop reaches your eye.', item: () => 'towel' },
  fungus: { label: 'Foot fungus', color: '#7fb85a', fix: 'Tap the <b>feet button</b> when it reaches your toes.', item: () => 'flipflops' },
  mosquito: { label: 'Mosquitoes', color: '#8a8a8a', fix: '<b>Tap the mosquito</b> when it lands.' },
  fart: { label: 'The cloud', color: '#a3a64a', fix: '<b>Hold the screen</b> to hold your breath until it passes.', item: () => 'frond' },
  bbq: { label: 'BBQ smoke', color: '#6a4a3a', fix: 'Don’t drift toward the smoke: stay centered.' },
  stagger: { label: 'Staggering', color: '#e05a8a', fix: 'You hit the edge and stumbled. Pull back before you reach the rim.' },
  moves: { label: 'His attacks', color: '#c0392b', fix: '<b>Swipe ← or →</b> to dodge, and hold your balance when he shakes the bench.', item: (o) => ITEM_ORDER.find((id) => ITEMS[id].counters === o) },
};

/** The bar of where your Heat came from, and fixes for the two biggest causes you could have avoided. */
function cookedYou(oppId: OpponentId, r: BoutResult) {
  const parts = (Object.entries(r.heatBy) as Array<[HeatSource, number]>).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const total = parts.reduce((a, [, v]) => a + v, 0);
  if (total < 1) return '';
  const shown = parts.filter(([, v]) => v / total >= 0.03);
  const pct = (v: number) => Math.round((v / total) * 100);
  const bar = shown.map(([k, v]) => `<i style="flex:${v};background:${CAUSE[k].color}" title="${CAUSE[k].label}"></i>`).join('');
  const legend = shown.map(([k, v]) => `<span><i style="background:${CAUSE[k].color}"></i>${CAUSE[k].label} ${pct(v)}%</span>`).join('');
  const avoidable = shown.filter(([k]) => k !== 'room').slice(0, 2);
  const tips = (avoidable.length ? avoidable : shown.slice(0, 1)).map(([k, v]) => {
    const c = CAUSE[k];
    const id = c.item?.(oppId);
    let gear = '';
    if (id) {
      const owned = save.inventory[id] !== undefined;
      const name = ITEMS[id].tiers[0].name;
      if (!owned) gear = `<div class="ck-gear">${ICONS[id]}<span><b>${name}</b> helps. Shop · ${ICONS.se}${ITEMS[id].tiers[0].cost}</span></div>`;
      else if (!save.loadout.includes(id)) gear = `<div class="ck-gear">${ICONS[id]}<span>You own <b>${name}</b>. Put it in your bag.</span></div>`;
    }
    return `<div class="ck-tip"><b>${c.label} · ${pct(v)}%</b><p>${c.fix}</p>${gear}</div>`;
  });
  return `<div class="cooked"><div class="ck-title">WHAT COOKED YOU</div><div class="ck-bar">${bar}</div><div class="ck-legend">${legend}</div>${tips.join('')}</div>`;
}

export interface AfterBout {
  result: BoutResult;
  applied: Applied;
  titleDefense: boolean;
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
const pick = <T>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

/** Result card over the locker room. A pass-out lands a towel on your face first. */
export function showResult(app: Application, oppId: OpponentId, a: AfterBout, refresh: () => void) {
  const ui = document.getElementById('ui')!;
  const opp = OPPONENTS[oppId]!;
  const r = a.result;
  const name = NAMES.opponents[oppId];

  const card = () => {
    const title = r.outcome === 'win' ? `${name} walked out!` : r.outcome === 'passout' ? 'You passed out.' : 'You walked out.';
    const sub =
      r.outcome === 'win' ? (r.earlyExit ? 'You drove him out early.' : 'You outlasted him.') : r.outcome === 'passout' ? 'You woke up in the locker room with a towel on your face.' : 'Partial credit for the time you sat.';
    const line = pick(r.outcome === 'win' ? opp.lines.win : r.outcome === 'passout' ? opp.lines.passout : opp.lines.walkout);
    const news: string[] = [];
    if (a.applied.newBest) news.push(`<div class="news best">NEW BEST TIME</div>`);
    if (a.applied.firstWin) news.push(`<div class="news">Title defense unlocked for ${name}</div>`);
    if (a.applied.firstWin && oppId === 'brody') news.push(`<div class="news">Next time there’s no meter for his Heat. Read him: the sweat, the red face, and what he talks about.</div>`);
    if (a.applied.gift) {
      const t = ITEMS[a.applied.gift].tiers[0];
      news.push(`<div class="news gift">${ICONS[a.applied.gift]}<span><b>${name} left you his spare ${t.name}.</b> “You looked rough, bro.” Tap a bag slot to put them in.</span></div>`);
    }
    if (a.applied.unlocked) news.push(`<div class="news unlock">${NAMES.opponents[a.applied.unlocked]} wants a word. New sauna on the Circuit.</div>`);
    // Beating the Finn: a text from North Carolina with the passcode for the secret porch.
    if (oppId === 'pekka' && r.outcome === 'win' && !save.secrets.robUnlocked)
      news.push(`<div class="sms res-sms">
        <div class="sms-from">📱 New message · (919) North Carolina</div>
        <div class="sms-bubble">Heard you beat the Finn. Come sit on my porch sometime.</div>
        <div class="sms-bubble">Passcode: <b>SAUNA CITY BABY</b></div>
        <div class="sms-note">Enter it on the title screen.</div>
      </div>`);
    const m = document.createElement('div');
    m.className = `modal result ${r.outcome}`;
    m.innerHTML = `
      <div class="card result-card scroll">
        <div class="res-you"></div>
        <div class="res-badge">${r.outcome === 'win' ? (a.titleDefense ? 'TITLE DEFENDED' : 'WIN') : r.outcome === 'passout' ? 'PASSED OUT' : 'WALKED OUT'}</div>
        <h2>${title}</h2>
        <p class="res-sub">${sub}</p>
        <div class="res-time"><div><b>${fmt(r.gameS)}</b><span>game minutes</span></div><div><b>${fmt(r.realS)}</b><span>real time</span></div></div>
        <div class="res-se">
          ${r.breakdown.map((b) => `<div class="se-row"><span>${b.label}</span><b>+${b.se}</b></div>`).join('')}
          <div class="se-row total"><span>Sweat Equity</span><b>+${r.se}</b></div>
          <div class="se-row bal"><span>Balance</span><b>${ICONS.se} <span class="count">${save.se - r.se}</span></b></div>
        </div>
        ${r.outcome !== 'win' ? cookedYou(oppId, r) : ''}
        ${news.join('')}
        <div class="res-quote"><b>${name}:</b> “${line}”</div>
        <div class="row">
          <button class="btn primary" id="again">${r.outcome === 'win' ? 'Rematch' : 'Try again'}</button>
          <button class="btn" id="locker">Locker Room</button>
        </div>
      </div>`;
    ui.append(m);
    const face = r.outcome === 'win' ? 'open' : r.outcome === 'passout' ? 'ko' : 'squint';
    void playerPic(save.player, 'full', face).then((pic) => m.querySelector('.res-you')?.append(pic));
    // Count the balance up.
    const c = m.querySelector('.count') as HTMLElement;
    const from = save.se - r.se;
    const t0 = performance.now();
    const step = () => {
      const u = Math.min(1, (performance.now() - t0 - 400) / 900);
      c.textContent = String(Math.round(from + r.se * Math.max(0, u)));
      if (u < 1 && m.isConnected) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    m.querySelector('#again')!.addEventListener('click', async () => {
      m.remove();
      (await import('./Bout')).startBout(app, oppId, a.titleDefense);
    });
    m.querySelector('#locker')!.addEventListener('click', () => {
      m.remove();
      refresh();
    });
  };

  if (r.outcome === 'passout') {
    // White → locker room fades in → towel lands on your face → lifts → card.
    const w = document.createElement('div');
    w.className = 'wake';
    w.innerHTML = `<div class="wake-white"></div><div class="towel-drop"></div>`;
    ui.append(w);
    setTimeout(() => w.remove(), settings.reducedMotion ? 600 : 2600);
    setTimeout(card, settings.reducedMotion ? 300 : 2300);
  } else card();
}
