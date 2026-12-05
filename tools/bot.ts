/**
 * Headless balance bot. Plays bouts against BoutSim with a modelled human:
 * reaction-time distribution, miss rate, laggy tilt correction, a ladle policy.
 * Used by tests/balance.test.ts to check the "good player wins in 2–4 tries" curve.
 */
import { BoutSim, type BoutConfig, type Command } from '../src/sim/BoutSim';
import { scoreBout, type BoutResult } from '../src/sim/score';
import { Rng, clamp } from '../src/sim/rng';

export interface Skill {
  name: string;
  reactMs: number;
  reactSd: number;
  miss: number;
  wrongSide: number;
  tiltGain: number;
  tiltLagMs: number;
  /** Will ladle in punish windows while own heat is below this. */
  ladleHeatCap: number;
  /** Chance per second to throw a non-punish ladle while cool. */
  ladleRandom: number;
  /** Lie down at this Heat, sit back up 20 below it. Unset = never lies down. */
  lieAt?: number;
  /** Climbs out of the ice hole at about this Heat. */
  plungeTo: number;
}

export const SKILLS: Record<string, Skill> = {
  good: { name: 'good', reactMs: 330, reactSd: 110, miss: 0.06, wrongSide: 0.05, tiltGain: 2.4, tiltLagMs: 140, ladleHeatCap: 82, ladleRandom: 0.08, plungeTo: 16 },
  average: { name: 'average', reactMs: 470, reactSd: 170, miss: 0.13, wrongSide: 0.12, tiltGain: 1.8, tiltLagMs: 220, ladleHeatCap: 75, ladleRandom: 0.12, plungeTo: 24 },
  weak: { name: 'weak', reactMs: 640, reactSd: 240, miss: 0.25, wrongSide: 0.25, tiltGain: 1.2, tiltLagMs: 320, ladleHeatCap: 70, ladleRandom: 0.2, plungeTo: 35 },
};

export function playBout(cfg: BoutConfig, skill: Skill, seed: number): BoutResult & { sim: BoutSim } {
  const sim = new BoutSim(cfg);
  const rng = new Rng(seed * 7919 + 13);
  const pending: Array<{ at: number; cmd: Command }> = [];
  const headHist: Array<{ x: number; y: number }> = [];
  const lagSteps = Math.round(skill.tiltLagMs / (1000 / 60));
  const react = () => Math.max(120, skill.reactMs + (rng.next() + rng.next() + rng.next() - 1.5) * 2 * skill.reactSd) / 1000;
  const schedule = (cmd: Command, delayS: number) => pending.push({ at: sim.t + delayS, cmd });
  let holdUntil = -1;
  let doorWatch = false;

  while (!sim.ended && sim.t < 600) {
    headHist.push({ ...sim.head });
    const lagged = headHist[Math.max(0, headHist.length - 1 - lagSteps)];
    if (headHist.length > 200) headHist.shift();
    sim.setControl(clamp(-lagged.x * skill.tiltGain, -1, 1), clamp(-lagged.y * skill.tiltGain, -1, 1));

    // Pekka's ice hole: hold on until you've cooled down to about your target, then climb out.
    if (sim.phase !== 'sauna') {
      pending.length = 0;
      holdUntil = -1;
      const pl = sim.plunge;
      sim.setBreath(pl.waiting ? pl.waitT > 1.2 : pl.youIn && sim.heat > skill.plungeTo + (rng.next() - 0.5) * 8);
      sim.update(1 / 60);
      continue;
    }
    // Sitting through a "hold still" move: keep your hands to yourself.
    const holdStill = !!sim.move && sim.move.def.kind === 'still' && sim.move.phase !== 'recover';
    for (let i = pending.length - 1; i >= 0; i--) {
      if (holdStill) break;
      if (pending[i].at <= sim.t) {
        sim.send(pending[i].cmd);
        pending.splice(i, 1);
      }
    }

    const events = sim.update(1 / 60);
    for (const e of events) {
      if (e.type === 'hazardWindow' && e.hazard.kind === 'fart') {
        if (rng.chance(skill.miss)) continue;
        // Fan it back at him if the frond is ready, else hold your breath through it.
        if (sim.has('frond') && sim.cd.frond <= 0.5 && !sim.lie.on) schedule({ type: 'frond', at: 'him' }, react());
        else holdUntil = sim.t + react() + e.hazard.windowMs / 1000;
      } else if (e.type === 'chatter') {
        // tap each bubble away (sometimes you leave one up)
        if (!rng.chance(skill.miss * 2)) schedule({ type: 'shush', id: e.bubble.id }, react() * 1.4);
      } else if (e.type === 'lights' && e.on && !rng.chance(skill.miss)) {
        schedule({ type: 'switch' }, react() * 1.3);
      } else if (e.type === 'door' && e.open) {
        // A decision: close it unless you're the one who needs the air.
        if (sim.heat < 60) schedule({ type: 'door' }, react() * 1.5);
        else doorWatch = true;
      } else if (e.type === 'hazardWindow' && !rng.chance(skill.miss)) {
        if (e.hazard.kind === 'mosquito') schedule({ type: 'swat', id: e.hazard.id }, react());
        else schedule({ type: e.hazard.kind === 'sweat' ? 'towel' : 'feet' }, react());
      } else if (e.type === 'subStrike' && !rng.chance(skill.miss)) {
        const correct: 'L' | 'R' = e.aim === 'L' ? 'R' : 'L';
        const side = rng.chance(skill.wrongSide) ? e.aim : correct;
        schedule({ type: 'dodge', side }, react() * 0.7);
      } else if (e.type === 'moveStrike' && e.move.def.kind === 'dodge' && !e.move.def.hits && !rng.chance(skill.miss)) {
        const correct: 'L' | 'R' = e.move.aim === 'L' ? 'R' : 'L';
        const side = rng.chance(skill.wrongSide) ? e.move.aim : correct;
        schedule({ type: 'dodge', side }, react() * 0.8);
      } else if (e.type === 'moveRecover' && (e.move.whiffed || e.move.def.alwaysPunishable)) {
        if (sim.heat < skill.ladleHeatCap) schedule({ type: 'ladle' }, react());
        else if (sim.has('frond')) schedule({ type: 'frond', at: 'him' }, react());
      } else if (e.type === 'loylyReady') {
        schedule({ type: 'loyly' }, 1.5);
      }
    }
    if (doorWatch && sim.door.open && sim.heat < 35) {
      sim.send({ type: 'door' });
      doorWatch = false;
    }
    const holding = holdUntil > sim.t && holdUntil - sim.t < 3.5 && !!sim.fartOnYou;
    if (!sim.yoga.on) sim.setBreath(holding);
    if (holdStill) continue;
    if (!sim.move && sim.heat < 45 && rng.chance(skill.ladleRandom / 60)) schedule({ type: 'ladle' }, 0);
    if (sim.has('frond') && sim.cd.frond <= 0 && sim.heat > 35) schedule({ type: 'frond', at: 'self' }, react());
    if (sim.has('hourglass') && sim.cd.hourglass <= 0 && sim.t > 5) schedule({ type: 'hourglass' }, react());
    if (skill.lieAt !== undefined && sim.lie.t > 1) {
      if (!sim.lie.on && sim.heat >= skill.lieAt) sim.send({ type: 'lie' });
      else if (sim.lie.on && sim.heat < skill.lieAt - 20) sim.send({ type: 'lie' });
    }
    // yoga: pose during quiet stretches, breathe in rhythm, bail when something starts
    if (sim.has('yoga')) {
      const quiet = !sim.move && sim.hazards.length === 0;
      if (!sim.yoga.on && quiet && sim.heat > 25 && rng.chance(0.5 / 60)) sim.send({ type: 'yoga' });
      if (sim.yoga.on && (!quiet || sim.yoga.t > 9)) sim.send({ type: 'yoga' });
      sim.setBreath(sim.breathPhase === 'in' ? !rng.chance(skill.miss) : rng.chance(skill.miss));
    }
  }
  return { ...scoreBout(sim), sim };
}
