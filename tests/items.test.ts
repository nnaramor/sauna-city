import { TUNING } from '../src/config/tuning';
import { describe, expect, it } from 'vitest';
import { BoutSim, type BoutConfig } from '../src/sim/BoutSim';
import { BRODY } from '../src/data/opponents/brody';
import { DEVIN } from '../src/data/opponents/devin';
import { scoreBout } from '../src/sim/score';
import { VENUES } from '../src/data/venues';
import type { ItemId } from '../src/data/types';
import { playBout, SKILLS } from '../tools/bot';

const cfg = (loadout: ItemId[], tiers: BoutConfig['tiers'] = {}, difficulty = 0): BoutConfig => ({ opponent: BRODY, venue: VENUES.gym, difficulty, seed: 9, loadout, tiers });
const step = (sim: BoutSim, s: number) => { for (let i = 0; i < s * 60; i++) sim.update(1 / 60); };

describe('items', () => {
  it('a better towel widens the sweat window', () => {
    const bare = new BoutSim(cfg(['ladle']));
    const t0 = new BoutSim(cfg(['towel']));
    const t1 = new BoutSim(cfg(['towel'], { towel: 1 }));
    const win = (s: BoutSim) => { for (let i = 0; i < 60 * 60; i++) { s.update(1 / 60); const h = s.hazards.find((h) => h.kind === 'sweat'); if (h) return h.windowMs; } return 0; };
    expect(win(t0)).toBeGreaterThan(win(bare));
    expect(win(t1)).toBeGreaterThan(win(t0));
  });
  it('frond cools you and needs to recharge', () => {
    const sim = new BoutSim(cfg(['frond']));
    sim.heat = 50;
    sim.send({ type: 'frond', at: 'self' });
    step(sim, 0.05);
    expect(sim.heat).toBeLessThan(48);
    const h = sim.heat;
    sim.send({ type: 'frond', at: 'self' });
    step(sim, 0.05);
    expect(sim.heat).toBeGreaterThanOrEqual(h);
  });
  it('hourglass speeds his clock', () => {
    const a = new BoutSim(cfg(['hourglass']));
    const b = new BoutSim(cfg([]));
    a.send({ type: 'hourglass' });
    step(a, 6);
    step(b, 6);
    expect(a.oppH).toBeGreaterThan(b.oppH);
  });
  it('yoga in sync slows heat; it blocks reactions', () => {
    const y = new BoutSim(cfg(['yoga']));
    const n = new BoutSim(cfg([]));
    y.send({ type: 'yoga' });
    for (let i = 0; i < 60 * 12; i++) { y.setBreath(y.breathPhase === 'in'); y.update(1 / 60); n.update(1 / 60); }
    expect(y.yoga.on).toBe(true);
    expect(y.heat).toBeLessThan(n.heat * 0.6);
    y.send({ type: 'towel' });
    step(y, 0.05);
    expect(y.cd.towel).toBe(0);
  });
  it('lie down: slower heat, no wobble, late reactions, no offense, less SE', () => {
    const l = new BoutSim(cfg(['ladle', 'towel']));
    const n = new BoutSim(cfg(['ladle', 'towel']));
    l.send({ type: 'lie' });
    step(l, 10);
    step(n, 10);
    expect(l.lie.on).toBe(true);
    expect(l.heat).toBeLessThan(n.heat * 0.7);
    expect(Math.hypot(l.head.x, l.head.y)).toBeLessThan(0.05);
    l.send({ type: 'ladle' });
    step(l, 0.05);
    expect(l.stats.ladles).toBe(0);
    l.send({ type: 'towel' });
    step(l, 0.05);
    expect(l.cd.towel).toBe(0); // still queued
    step(l, 0.3);
    expect(l.cd.towel).toBeGreaterThan(0);
    // sit up, and the toggle has a short lockout
    l.send({ type: 'lie' });
    step(l, 0.05);
    expect(l.lie.on).toBe(false);
    l.send({ type: 'lie' });
    step(l, 0.05);
    expect(l.lie.on).toBe(false);
  });
  it('time spent lying earns less Sweat Equity', () => {
    const N = 60;
    let a = 0, b = 0;
    for (let i = 1; i <= N; i++) {
      const sit = playBout({ ...cfg(['towel', 'ladle']), seed: i }, SKILLS.good, i);
      const lie = playBout({ ...cfg(['towel', 'ladle']), seed: i }, { ...SKILLS.good, lieAt: 30 }, i);
      if (sit.outcome === 'win') a += sit.se / sit.gameS;
      if (lie.outcome === 'win') b += lie.se / lie.gameS;
    }
    expect(b).toBeLessThan(a);
  });
  it('room hazards: lights hide tells, the door cools both of you, the cloud can be fanned or held', () => {
    const sim = new BoutSim(cfg(['frond']));
    step(sim, 1);
    (sim as any).nextSpawn.lights = 0;
    (sim as any).nextSpawn.door = 0;
    step(sim, 0.1);
    expect(sim.lights.on).toBe(true);
    expect(sim.door.open).toBe(true);
    expect(sim.oppRevealed).toBe(0);
    sim.heat = 40;
    const p0 = sim.pressure;
    step(sim, 2);
    expect(sim.heat).toBeLessThan(40);
    expect(sim.pressure).toBeLessThan(p0);
    sim.send({ type: 'switch' });
    sim.send({ type: 'door' });
    step(sim, 0.05);
    expect(sim.lights.on).toBe(false);
    expect(sim.door.open).toBe(false);
    // the cloud: hold your breath through it
    const a = new BoutSim(cfg([]));
    (a as any).spawnHazard('fart');
    step(a, 2.3);
    a.setBreath(true);
    step(a, 3);
    expect(a.hazards.some((h) => h.kind === 'fart')).toBe(false);
    expect(a.stats.hitsTaken).toBe(0);
    // or fan it back at him
    const b = new BoutSim(cfg(['frond']));
    (b as any).spawnHazard('fart');
    step(b, 1);
    const pb = b.pressure;
    b.send({ type: 'frond', at: 'him' });
    step(b, 0.05);
    expect(b.hazards.some((h) => h.kind === 'fart')).toBe(false);
    expect(b.pressure).toBeGreaterThan(pb + 5);
  });
  it('talismans multiply SE; the lizard bolts when it gets hot', () => {
    const a = new BoutSim(cfg(['rock', 'crystal']));
    expect(a.talismanMul).toBeCloseTo(1.08 * 1.12);
    step(a, 30);
    (a as any).end('walkout');
    const b = new BoutSim(cfg([]));
    step(b, 30);
    (b as any).end('walkout');
    expect(scoreBout(a).se).toBeGreaterThan(scoreBout(b).se);
    const l = new BoutSim(cfg(['lizard']));
    expect(l.talismanMul).toBeCloseTo(1.25);
    l.heat = 80;
    step(l, 0.05);
    expect(l.lizardHere).toBe(false);
    expect(l.talismanMul).toBe(1);
  });
  it('a counter item softens the signature attack by TUNING.gear.counterMul', () => {
    const hit = (loadout: ItemId[]) => {
      const sim = new BoutSim({ opponent: DEVIN, venue: VENUES.biohack, difficulty: 0, seed: 3, loadout });
      const ir = DEVIN.moves.find((m) => m.id === 'infrared')!;
      (sim as any).applyEffect(ir.onHit, 'infrared');
      return sim.hotMul;
    };
    const bare = hit([]);
    const shades = hit(['sunglasses']);
    expect(bare).toBeGreaterThan(1);
    expect(shades - 1).toBeCloseTo((bare - 1) * TUNING.gear.counterMul);
  });
  it('title defense keeps him in longer', () => {
    let a = 0, b = 0;
    for (let s = 1; s < 40; s++) {
      a += new BoutSim({ ...cfg([]), seed: s }).drawnExitGameS;
      b += new BoutSim({ ...cfg([], {}, 1), seed: s }).drawnExitGameS;
    }
    expect(b).toBeGreaterThan(a * 1.1);
  });
  it('upgrades help a struggling player', () => {
    const N = 150;
    const rate = (loadout: ItemId[], tiers: BoutConfig['tiers']) => {
      let w = 0;
      for (let i = 1; i <= N; i++) if (playBout({ ...cfg(loadout, tiers), seed: i }, SKILLS.weak, i).outcome === 'win') w++;
      return w / N;
    };
    const base = rate(['towel', 'ladle'], {});
    const geared = rate(['towel', 'ladle', 'frond'], { towel: 1, ladle: 1 });
    expect(geared).toBeGreaterThan(base);
  }, 20000);
});
