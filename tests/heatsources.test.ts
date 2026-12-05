import { describe, expect, it } from 'vitest';
import { playBout, SKILLS } from '../tools/bot';
import { OPPONENTS } from '../src/data/opponents';
import { VENUES } from '../src/data/venues';

describe('heat sources', () => {
  it('a pass-out accounts for at least 100 Heat, and every source is non-negative', () => {
    let checked = 0;
    for (const id of ['brody', 'estelle', 'rob'] as const) {
      const opp = OPPONENTS[id]!;
      for (let i = 0; i < 20 && checked < 12; i++) {
        const r = playBout({ opponent: opp, venue: VENUES[opp.venue], difficulty: 1, seed: i + 7, loadout: ['towel', 'ladle'] }, SKILLS.weak, i + 7);
        const vals = Object.values(r.heatBy);
        for (const v of vals) expect(v).toBeGreaterThan(0);
        const total = vals.reduce((a, b) => a + b, 0);
        expect(total).toBeGreaterThanOrEqual(r.sim.heat - 1e-6);
        if (r.outcome === 'passout') {
          expect(total).toBeGreaterThanOrEqual(100 - 1e-6);
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(0);
  });
});
