import { it } from 'vitest';
import { playBout, SKILLS } from '../tools/bot';
import { OPPONENTS } from '../src/data/opponents';
import { VENUES } from '../src/data/venues';
import { KITS } from './campaign.test';
const N = 60;
function rate(id: keyof typeof KITS, base: number, skill: 'good' | 'average') {
  const opp = OPPONENTS[id]!;
  const v = { ...VENUES[opp.venue], baseHeatRate: base };
  let w = 0;
  for (let i = 0; i < N; i++) if (playBout({ opponent: opp, venue: v, difficulty: 0, seed: i + 101, loadout: KITS[id].loadout, tiers: KITS[id].tiers }, SKILLS[skill], i + 101).outcome === 'win') w++;
  return w / N;
}
it('tune', () => {
  for (const id of Object.keys(KITS) as (keyof typeof KITS)[]) {
    let lo = 0.2, hi = 1.2;
    for (let k = 0; k < 8; k++) { const mid = (lo + hi) / 2; if (rate(id, mid, 'good') > 0.5) lo = mid; else hi = mid; }
    const b = (lo + hi) / 2;
    console.log('TUNE', id, b.toFixed(3), 'good', rate(id, b, 'good').toFixed(2), 'avg', rate(id, b, 'average').toFixed(2));
  }
}, 600000);
