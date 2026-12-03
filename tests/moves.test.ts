import { describe, expect, it } from 'vitest';
import { BoutSim, type SimEvent } from '../src/sim/BoutSim';
import { IVAN } from '../src/data/opponents/ivan';
import { DEVIN } from '../src/data/opponents/devin';
import { KUMOYAMA } from '../src/data/opponents/kumoyama';
import { VENUES } from '../src/data/venues';
import type { OpponentDef } from '../src/data/types';

/** An opponent that only ever does one move, right away. */
function only(opp: OpponentDef, id: string): OpponentDef {
  const w = { cool: 1, warming: 1, cooking: 1, breaking: 1 };
  return { ...opp, moves: opp.moves.filter((m) => m.id === id).map((m) => ({ ...m, weights: w })), gapS: [0.1, 0.1] };
}
function sim(opp: OpponentDef) {
  const s = new BoutSim({ opponent: opp, venue: { ...VENUES[opp.venue], hazards: { sweatEveryS: [999, 999], fungusEveryS: [999, 999] } }, difficulty: 0, seed: 7, loadout: ['towel', 'ladle'] });
  return s;
}
function run(s: BoutSim, secs: number, on?: (e: SimEvent) => void) {
  for (let i = 0; i < secs * 60; i++) for (const e of s.update(1 / 60)) on?.(e);
}

describe('flurry', () => {
  it('each swing needs its own swipe, away from that swing', () => {
    const s = sim(only(IVAN, 'whisk'));
    const results: string[] = [];
    let done = false;
    run(s, 12, (e) => {
      if (done) return;
      if (e.type === 'subStrike') s.send({ type: 'dodge', side: e.aim === 'L' ? 'R' : 'L' });
      if (e.type === 'subResolved') results.push(e.result);
      if (e.type === 'moveResolved') done = true;
    });
    expect(results.length).toBe(3);
    expect(results.every((r) => r !== 'hit')).toBe(true);
  });
  it('ignoring it lands every swing', () => {
    const s = sim(only(IVAN, 'whisk'));
    let hits = 0;
    let done = false;
    run(s, 12, (e) => {
      if (done) return;
      if (e.type === 'subResolved' && e.result === 'hit') hits++;
      if (e.type === 'moveResolved') done = true;
    });
    expect(hits).toBe(3);
  });
});

describe('still', () => {
  it('touching anything during the reading is a hit', () => {
    const s = sim(only(DEVIN, 'score'));
    let result = '';
    run(s, 12, (e) => {
      if (e.type === 'moveStrike') s.send({ type: 'ladle' });
      if (e.type === 'moveResolved' && !result) result = e.result;
    });
    expect(result).toBe('hit');
  });
  it('holding still beats it', () => {
    const s = sim(only(DEVIN, 'score'));
    let result = '';
    for (let i = 0; i < 12 * 60 && !result; i++) {
      s.setControl(-s.head.x * 2.5, -s.head.y * 2.5);
      for (const e of s.update(1 / 60)) if (e.type === 'moveResolved') result = e.result;
    }
    expect(result).not.toBe('hit');
  });
});

describe('totonou', () => {
  it('hides his tells while it lasts', () => {
    const s = sim(only(KUMOYAMA, 'totonou'));
    let calm = false;
    run(s, 7, (e) => {
      if (e.type === 'moveStrike') calm = true;
    });
    expect(calm).toBe(true);
    expect(s.calmS).toBeGreaterThan(0);
    expect(s.oppRevealed).toBe(0);
  });
});
