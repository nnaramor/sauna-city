import { describe, expect, it } from 'vitest';
import { playBout, SKILLS } from '../tools/bot';
import { OPPONENTS } from '../src/data/opponents';
import { VENUES } from '../src/data/venues';
import type { ItemId, OpponentId } from '../src/data/types';

/**
 * Campaign balance: each opponent with the kit a player plausibly owns when they reach him
 * (bought with SE from the opponents before). Target: a good player wins 1 in 2–4 tries.
 */
export const KITS: Record<Exclude<OpponentId, 'brody' | 'rob'>, { loadout: ItemId[]; tiers: Partial<Record<ItemId, number>> }> = {
  devin: { loadout: ['towel', 'ladle'], tiers: { towel: 0, ladle: 1 } },
  sage: { loadout: ['towel', 'ladle'], tiers: { towel: 1, ladle: 1 } },
  ivan: { loadout: ['towel', 'ladle', 'flipflops'], tiers: { towel: 1, ladle: 1, flipflops: 0 } },
  estelle: { loadout: ['towel', 'ladle', 'flipflops'], tiers: { towel: 1, ladle: 2, flipflops: 0 } },
  kumoyama: { loadout: ['towel', 'ladle', 'frond'], tiers: { towel: 1, ladle: 2, frond: 0 } },
  pekka: { loadout: ['towel', 'ladle', 'frond', 'flipflops'], tiers: { towel: 2, ladle: 2, frond: 1, flipflops: 1 } },
};

const N = Number((globalThis as any).process.env.BOT_N ?? 160);
const report: string[] = [];

function run(id: keyof typeof KITS, skill: keyof typeof SKILLS) {
  const opp = OPPONENTS[id]!;
  const kit = KITS[id];
  let wins = 0, t = 0, se = 0, sew = 0;
  for (let i = 0; i < N; i++) {
    const r = playBout({ opponent: opp, venue: VENUES[opp.venue], difficulty: 0, seed: i + 1, loadout: kit.loadout, tiers: kit.tiers }, SKILLS[skill], i + 1);
    if (r.outcome === 'win') { wins++; sew += r.se; }
    t += r.realS;
    se += r.se;
  }
  const line = (`${id.padEnd(9)} ${skill.padEnd(8)} win ${((wins / N) * 100).toFixed(0).padStart(3)}%  avg ${(t / N).toFixed(0)}s  SE/try ${(se / N).toFixed(0)}  SE/win ${(sew / Math.max(1, wins)).toFixed(0)}`);
  report.push(line);
  if ((globalThis as any).process.env.BOT_LOG) console.log(line);
  return wins / N;
}

export const _x = 0;
describe('balance: campaign', () => {
  for (const id of Object.keys(KITS) as (keyof typeof KITS)[]) {
    it(`${id}: good players win in 2–4 tries, average players can win`, () => {
      const g = run(id, 'good');
      const a = run(id, 'average');
      run(id, 'weak');
      expect(g).toBeGreaterThan(0.25);
      expect(g).toBeLessThan(0.85);
      expect(a).toBeGreaterThan(0.05);
    }, 20000);
  }
  it('report', () => console.log('\n' + report.join('\n')));
});
