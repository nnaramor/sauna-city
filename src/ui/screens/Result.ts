import type { BoutResult } from '../../sim/score';
import type { OpponentDef } from '../../data/types';
import { NAMES } from '../../config/names';

const fmt = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
const pick = <T>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

export function showResult(r: BoutResult, opp: OpponentDef, actions: { rematch(): void; title(): void }) {
  const ui = document.getElementById('ui')!;
  const name = NAMES.opponents[opp.id];
  const title = r.outcome === 'win' ? `${name} walked out!` : r.outcome === 'passout' ? 'You passed out.' : 'You walked out.';
  const sub = r.outcome === 'win' ? (r.earlyExit ? 'You drove him out early.' : 'You outlasted him.') : r.outcome === 'passout' ? 'Someone put a towel on your face.' : 'Partial credit for the time you sat.';
  const line = pick(r.outcome === 'win' ? opp.lines.win : r.outcome === 'passout' ? opp.lines.passout : opp.lines.walkout);
  const m = document.createElement('div');
  m.className = `screen result ${r.outcome}`;
  m.innerHTML = `
    ${r.outcome === 'passout' ? '<div class="towel-drop"></div>' : ''}
    <div class="card result-card">
      <div class="res-badge">${r.outcome === 'win' ? 'WIN' : r.outcome === 'passout' ? 'PASSED OUT' : 'WALKED OUT'}</div>
      <h2>${title}</h2>
      <p class="res-sub">${sub}</p>
      <div class="res-time"><div><b>${fmt(r.gameS)}</b><span>game minutes</span></div><div><b>${fmt(r.realS)}</b><span>real time</span></div></div>
      <div class="res-se">
        ${r.breakdown.map((b) => `<div class="se-row"><span>${b.label}</span><b>+${b.se}</b></div>`).join('')}
        <div class="se-row total"><span>Sweat Equity</span><b>${r.se} SE</b></div>
      </div>
      <div class="res-quote"><b>${name}:</b> “${line}”</div>
      <div class="row">
        <button class="btn primary" id="again">${r.outcome === 'win' ? 'Rematch' : 'Try again'}</button>
        <button class="btn" id="title">Title</button>
      </div>
      <p class="res-note">Sweat Equity, the shop and saves arrive in Phase 3.</p>
    </div>`;
  ui.append(m);
  m.querySelector('#again')!.addEventListener('click', () => actions.rematch());
  m.querySelector('#title')!.addEventListener('click', () => actions.title());
}
