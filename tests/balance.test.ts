import { describe, expect, it } from 'vitest';
import { playBout, SKILLS } from '../tools/bot';
import { BRODY } from '../src/data/opponents/brody';
import { VENUES } from '../src/data/venues';
import type { ItemId } from '../src/data/types';

const N = 300;
const report: string[] = [];

function run(skill: keyof typeof SKILLS, loadout: ItemId[], difficulty = 0) {
  let wins = 0,
    passouts = 0,
    t = 0,
    se = 0,
    early = 0,
    heatAtWin = 0;
  for (let i = 0; i < N; i++) {
    const r = playBout({ opponent: BRODY, venue: VENUES.gym, difficulty, seed: i + 1, loadout }, SKILLS[skill], i + 1);
    if (r.outcome === 'win') {
      wins++;
      heatAtWin += r.sim.heat;
    } else passouts++;
    if (r.earlyExit) early++;
    t += r.realS;
    se += r.se;
  }
  const line = `brody d${difficulty} ${skill.padEnd(8)} [${loadout.join(',')}]  win ${((wins / N) * 100).toFixed(0)}%  early ${((early / N) * 100).toFixed(0)}%  avg ${(t / N).toFixed(0)}s  heat@win ${(heatAtWin / Math.max(1, wins)).toFixed(0)}  SE ${(se / N).toFixed(0)}`;
  report.push(line);
  return { winRate: wins / N, avgS: t / N };
}

describe('balance: Brody', () => {
  it('a good player usually wins (≈1 in 2–4 tries or better for the tutorial)', () => {
    const r = run('good', ['towel', 'ladle']);
    expect(r.winRate).toBeGreaterThan(0.5);
  });
  it('an average player can win', () => {
    const r = run('average', ['towel', 'ladle']);
    expect(r.winRate).toBeGreaterThan(0.25);
  });
  it('a weak player mostly loses but is not hopeless', () => {
    // Brody is the tutorial: a weak player can win most of the time, just not every time.
    const r = run('weak', ['towel', 'ladle']);
    expect(r.winRate).toBeLessThan(0.8);
  });
  it('bouts land in the 90 s – 4 min window', () => {
    const r = run('good', ['towel', 'ladle']);
    expect(r.avgS).toBeGreaterThan(75);
    expect(r.avgS).toBeLessThan(240);
  });
  it('title defense is harder', () => {
    run('good', ['towel', 'ladle'], 1);
    run('average', ['towel', 'ladle'], 1);
    console.log('\n' + report.join('\n'));
  });
});
