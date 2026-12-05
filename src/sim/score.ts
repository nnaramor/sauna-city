import { TUNING } from '../config/tuning';
import type { BoutSim, HeatSource } from './BoutSim';

export interface BoutResult {
  outcome: 'win' | 'passout' | 'walkout';
  realS: number;
  gameS: number;
  earlyExit: boolean;
  /** You lay down for part of the bout (at least a tenth of a game minute). */
  layDown: boolean;
  se: number;
  breakdown: Array<{ label: string; se: number }>;
  /** Gross Heat gained per source. */
  heatBy: Partial<Record<HeatSource, number>>;
}

export function scoreBout(sim: BoutSim): BoutResult {
  const S = TUNING.se;
  const outcome = sim.outcome ?? 'walkout';
  // Shivering in the ice hole too long costs you time.
  const gameMin = Math.max(0, sim.gameT - sim.shiverGameS) / 60;
  const shivMin = sim.shiverGameS / 60;
  // Time spent lying down only earns a fraction.
  const lieMin = sim.lie.gameS / 60;
  // Bench tiers weight the time (higher pays more); on a single-bench venue benchGameT equals gameT.
  const benchMin = Math.max(0, sim.benchGameT - sim.shiverGameS) / 60;
  const timeSE = (benchMin - lieMin * (1 - TUNING.lie.seMul)) * S.perGameMinute * sim.cfg.venue.seMul;
  const breakdown: BoutResult['breakdown'] = [];
  const early = outcome === 'win' && sim.earlyExit;
  if (outcome === 'win') {
    const notes = [lieMin >= 0.1 ? `${lieMin.toFixed(1)} lying down` : '', shivMin >= 0.1 ? `${shivMin.toFixed(1)} lost shivering` : ''].filter(Boolean);
    breakdown.push({ label: `Time survived (${gameMin.toFixed(1)} min${notes.length ? `, ${notes.join(', ')}` : ''})`, se: timeSE });
    if (early) breakdown.push({ label: 'Drove him out early', se: S.earlyExitBonus });
    if (sim.stats.perfects) breakdown.push({ label: `Perfect counters ×${sim.stats.perfects}`, se: sim.stats.perfects * S.perPerfect });
    if (sim.stats.noHitBonuses)
      breakdown.push({ label: `No-hit stretches ×${sim.stats.noHitBonuses}`, se: sim.stats.noHitBonuses * S.noHitStretchBonus });
  } else {
    const frac = outcome === 'walkout' ? S.walkOutFrac : S.passOutFrac;
    breakdown.push({ label: `Time survived (${gameMin.toFixed(1)} min) × ${Math.round(frac * 100)}%`, se: timeSE * frac });
  }
  const tk = sim.talismanMul;
  if (tk > 1 && breakdown.length) {
    const sub = breakdown.reduce((a, b) => a + b.se, 0);
    breakdown.push({ label: `Talismans ×${tk.toFixed(2)}`, se: sub * (tk - 1) });
  }
  if (sim.cfg.difficulty >= 1 && breakdown.length) {
    const sub = breakdown.reduce((a, b) => a + b.se, 0);
    breakdown.push({ label: 'Title defense bonus', se: sub * (TUNING.titleDefense.seMul - 1) });
  }
  const se = Math.round(breakdown.reduce((a, b) => a + b.se, 0));
  return { outcome, heatBy: { ...sim.heatBy }, realS: sim.t, gameS: sim.gameT, earlyExit: early, layDown: lieMin >= 0.1, se, breakdown: breakdown.map((b) => ({ ...b, se: Math.round(b.se) })).filter((b, i) => i === 0 || b.se > 0) };
}
