import { describe, it, expect, beforeEach } from 'vitest';
import { migrate, newSave } from '../src/save/schema';
import * as store from '../src/save/store';
import type { BoutResult } from '../src/sim/score';

const res = (outcome: BoutResult['outcome'], se: number, gameS = 600): BoutResult => ({ outcome, se, gameS, realS: 100, earlyExit: false, layDown: false, breakdown: [], heatBy: {} });

describe('save schema', () => {
  it('round-trips a fresh save', () => {
    const s = newSave(1);
    expect(migrate(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('repairs damaged fields and rejects junk', () => {
    const s = migrate({ version: 1, se: -5, slots: 9, inventory: { towel: 7, bogus: 1 }, loadout: ['towel', 'towel', 'frond'] });
    expect(s.se).toBe(0);
    expect(s.slots).toBe(4);
    expect(s.inventory).toEqual({ towel: 2 });
    expect(s.loadout).toEqual(['towel']);
    expect(() => migrate({ hello: 1 })).toThrow();
    expect(() => migrate({ version: 99 })).toThrow();
  });
});

describe('store actions', () => {
  beforeEach(async () => {
    await store.replaceSave(newSave());
  });
  it('wins earn SE, unlock the next opponent, and set records', () => {
    const a = store.applyResult('brody', res('win', 120), false);
    expect(a.unlocked).toBe('devin');
    expect(a.firstWin).toBe(true);
    expect(store.save.se).toBe(120);
    expect(store.save.progress.devin.unlocked).toBe(true);
    expect(store.save.records.brody.wins).toBe(1);
    expect(store.save.records.brody.bestTimeGameS).toBe(600);
  });
  it('a win lying down leaves the flag plain until you win sitting up', () => {
    store.applyResult('brody', { ...res('win', 50), layDown: true }, false);
    expect(store.save.progress.brody.beaten).toBe(true);
    expect(store.save.progress.brody.cleanWin).toBe(false);
    store.applyResult('brody', res('win', 50), false);
    expect(store.save.progress.brody.cleanWin).toBe(true);
    store.applyResult('brody', { ...res('win', 50), layDown: true }, false);
    expect(store.save.progress.brody.cleanWin).toBe(true);
  });
  it('buys items, tiers and slots', () => {
    store.save.se = 1000;
    expect(store.buyItem('frond')).toBe(true); // 2 slots full: owned but not equipped
    expect(store.owns('frond')).toBe(true);
    expect(store.save.loadout).toEqual(['towel', 'ladle']);
    expect(store.buySlot()).toBe(true);
    expect(store.save.slots).toBe(3);
    expect(store.buyItem('ladle')).toBe(true);
    expect(store.tierOf('ladle')).toBe(1);
    expect(store.save.se).toBe(1000 - 100 - 150 - 120);
  });
  it('refuses unaffordable purchases', () => {
    expect(store.buyItem('hourglass')).toBe(false);
    expect(store.owns('hourglass')).toBe(false);
  });
  it('import validates the marker', () => {
    expect(() => store.parseImport('{"version":1}')).toThrow();
    expect(store.parseImport(store.exportJson().replace('"sauna-city"', '"sauna-survivor"')).se).toBe(store.save.se);
    const back = store.parseImport(store.exportJson());
    expect(back.loadout).toEqual(store.save.loadout);
  });
});

describe('world map save fields', () => {
  it('remembers the World Circuit spin once seen, and defaults it off for older saves', () => {
    const old = migrate({ version: 1, se: 5 });
    expect(old.seen.world).toBe(false);
    const seen = migrate({ version: 1, seen: { world: true } });
    expect(seen.seen.world).toBe(true);
  });
  it('the US Circuit comes first: beating Estelle opens Ivan', () => {
    const s = migrate({ version: 1, progress: { brody: { beaten: true }, devin: { beaten: true }, sage: { beaten: true }, estelle: { beaten: true } } });
    expect(s.progress.ivan.unlocked).toBe(true);
    expect(s.progress.kumoyama.unlocked).toBe(false);
  });
  it('older saves count every win as sitting up', () => {
    const s = migrate({ version: 1, progress: { brody: { beaten: true }, devin: { beaten: false } } });
    expect(s.progress.brody.cleanWin).toBe(true);
    expect(s.progress.devin.cleanWin).toBe(false);
  });
});
