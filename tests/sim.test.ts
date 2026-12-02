import { describe, expect, it } from 'vitest';
import { BoutSim, type BoutConfig } from '../src/sim/BoutSim';
import { scoreBout } from '../src/sim/score';
import { BRODY } from '../src/data/opponents/brody';
import { VENUES } from '../src/data/venues';

const cfg = (seed = 1): BoutConfig => ({ opponent: BRODY, venue: VENUES.gym, difficulty: 0, seed, loadout: ['towel', 'ladle'] });
const run = (sim: BoutSim, s: number) => { const ev = []; for (let i = 0; i < s * 60; i++) ev.push(...sim.update(1 / 60)); return ev; };

describe('BoutSim', () => {
  it('is deterministic for a seed', () => {
    const a = new BoutSim(cfg(7)), b = new BoutSim(cfg(7));
    run(a, 30); run(b, 30);
    expect(a.heat).toBe(b.heat);
    expect(a.drawnExitGameS).toBe(b.drawnExitGameS);
  });
  it('exit time is drawn inside the opponent range', () => {
    for (let s = 1; s < 50; s++) {
      const x = new BoutSim(cfg(s)).drawnExitGameS / 60;
      expect(x).toBeGreaterThanOrEqual(BRODY.exitRangeGameMin[0]);
      expect(x).toBeLessThanOrEqual(BRODY.exitRangeGameMin[1]);
    }
  });
  it('towel in the window clears a sweat drip', () => {
    const sim = new BoutSim(cfg(3));
    let cleared = false;
    for (let i = 0; i < 60 * 60 && !cleared; i++) {
      const w = sim.hazards.find((h) => h.kind === 'sweat' && h.phase === 'window');
      if (w) sim.send({ type: 'towel' });
      cleared = sim.update(1 / 60).some((e) => e.type === 'hazardResolved' && e.result !== 'miss' && e.hazard.kind === 'sweat');
    }
    expect(cleared).toBe(true);
  });
  it('passes out at 100 heat', () => {
    const sim = new BoutSim(cfg());
    sim.heat = 99.99;
    run(sim, 1);
    expect(sim.outcome).toBe('passout');
  });
  it('walk-out pays partial SE', () => {
    const sim = new BoutSim(cfg());
    run(sim, 20);
    sim.send({ type: 'walkout' });
    run(sim, 0.1);
    const r = scoreBout(sim);
    expect(r.outcome).toBe('walkout');
    expect(r.se).toBeGreaterThan(0);
  });
  it('a punish ladle pulls his exit earlier than a plain one', () => {
    const plain = new BoutSim(cfg(5));
    plain.send({ type: 'ladle' });
    run(plain, 0.1);
    const pressPlain = plain.pressure;
    const p = new BoutSim(cfg(5));
    for (let i = 0; i < 60 * 60; i++) { if (p.punishOpen) { p.send({ type: 'ladle' }); p.update(1 / 60); break; } p.update(1 / 60); }
    expect(p.stats.punishes).toBe(1);
    expect(p.pressure).toBeGreaterThan(pressPlain);
  });
});
