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
