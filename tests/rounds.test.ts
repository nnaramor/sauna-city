import { describe, expect, it } from 'vitest';
import { BoutSim } from '../src/sim/BoutSim';
import { scoreBout } from '../src/sim/score';
import { PEKKA } from '../src/data/opponents/pekka';
import { VENUES } from '../src/data/venues';
import { TUNING } from '../src/config/tuning';

const mk = (seed = 1) => new BoutSim({ opponent: PEKKA, venue: VENUES.smoke, difficulty: 0, seed, loadout: [] });
const endRound = (s: BoutSim) => {
  s.roundGameT = 1e6;
  s.move = null;
  s.update(0.05);
};

describe("Pekka's Finnish cycle", () => {
  it('runs three rounds: sauna → plunge → rest, and only the last exit wins', () => {
    const s = mk();
    expect(s.rounds).toBe(3);
    s.heat = 60;
    endRound(s);
    expect(s.phase).toBe('plunge');
    expect(s.ended).toBe(false);
    // hold on through the grace and a couple of seconds: Heat drops
    s.setBreath(true);
    for (let i = 0; i < 120; i++) s.update(1 / 60);
    expect(s.heat).toBeLessThan(60 - TUNING.plunge.coolPerS * 1.5);
    s.setBreath(false);
    for (let i = 0; i < 60 * 25; i++) s.update(1 / 60);
    expect(s.round).toBe(2);
    expect(s.phase).toBe('sauna');
    expect(s.heat).toBeGreaterThan(20); // Heat carries over
    endRound(s);
    for (let i = 0; i < 60 * 25; i++) s.update(1 / 60);
    expect(s.round).toBe(3);
    endRound(s);
    expect(s.outcome).toBe('win');
  });

  it("his plunge time tracks how long he'll last next round", () => {
    const pairs: Array<[number, number]> = [];
    for (let seed = 1; seed < 40; seed++) {
      const s = mk(seed);
      let his = 0;
      s.roundGameT = 1e6;
      for (const e of s.update(0.05)) if (e.type === 'plunge') his = e.hisS;
      pairs.push([his, s['nextExitGameS'] as number]);
    }
    const lo = pairs.filter((p) => p[0] < 8).map((p) => p[1]);
    const hi = pairs.filter((p) => p[0] > 10).map((p) => p[1]);
    const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    expect(avg(hi)).toBeGreaterThan(avg(lo));
  });

  it('staying in too long costs time and leaves you shivering', () => {
    const s = mk();
    s.heat = 20;
    endRound(s);
    s.setBreath(true);
    for (let i = 0; i < 60 * 10; i++) s.update(1 / 60);
    s.setBreath(false);
    s.update(0.05);
    expect(s.plunge.youIn).toBe(false);
    expect(s.shiverGameS).toBeGreaterThan(0);
    expect(s.wobbleS).toBeGreaterThan(0);
    for (let i = 0; i < 60 * 25; i++) s.update(1 / 60);
    expect(s.round).toBe(2);
    expect(scoreBout(s).gameS).toBe(s.gameT);
  });
});
