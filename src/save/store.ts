import type { ItemId, OpponentId } from '../data/types';
import { ITEMS, SLOT_COSTS } from '../data/items';
import type { BoutResult } from '../sim/score';
import { migrate, newSave, ROSTER, SAVE_VERSION, type SaveLatest } from './schema';
import { readRaw, writeRaw } from './db';

/** The live save. Loaded once at boot; every change goes through commit(). */
export let save: SaveLatest = newSave();

const listeners = new Set<() => void>();
export const onSaveChange = (fn: () => void) => (listeners.add(fn), () => listeners.delete(fn));

let writeChain: Promise<void> = Promise.resolve();
export function commit() {
  save.updatedAt = Date.now();
  const snap = JSON.parse(JSON.stringify(save));
  writeChain = writeChain.then(() => writeRaw(snap));
  for (const fn of listeners) fn();
  return writeChain;
}

/** Load (or create) the save. Migrates Phase 2's localStorage settings on first run. */
export async function loadSave(): Promise<SaveLatest> {
  const raw = await readRaw();
  if (raw === undefined) {
    save = newSave();
    try {
      const old = localStorage.getItem('ss.settings.v1');
      if (old) save.settings = migrate({ version: 1, settings: JSON.parse(old) }).settings;
    } catch {
      /* ignore */
    }
    await commit();
  } else {
    try {
      save = migrate(raw);
    } catch (e) {
      console.warn('Save unreadable, starting fresh', e);
      save = newSave();
    }
  }
  return save;
}

// ---------- queries ----------

export const owns = (id: ItemId) => save.inventory[id] !== undefined;
export const tierOf = (id: ItemId) => save.inventory[id];

export function nextTierCost(id: ItemId): number | null {
  const t = save.inventory[id];
  const next = t === undefined ? 0 : t + 1;
  const tier = ITEMS[id].tiers[next];
  return tier ? tier.cost : null;
}

export function nextSlotCost(): number | null {
  return save.slots >= 4 ? null : SLOT_COSTS[(save.slots + 1) as 3 | 4];
}

// ---------- actions ----------

/** Buy the item, or its next tier. Returns false if unaffordable or maxed. */
export function buyItem(id: ItemId): boolean {
  const cost = nextTierCost(id);
  if (cost === null || cost > save.se) return false;
  save.se -= cost;
  const had = save.inventory[id];
  save.inventory[id] = had === undefined ? 0 : had + 1;
  // A newly bought item drops into a free slot.
  if (had === undefined && save.loadout.length < save.slots) save.loadout.push(id);
  void commit();
  return true;
}

export function buySlot(): boolean {
  const cost = nextSlotCost();
  if (cost === null || cost > save.se) return false;
  save.se -= cost;
  save.slots = (save.slots + 1) as 3 | 4;
  void commit();
  return true;
}

export function setLoadout(items: ItemId[]) {
  save.loadout = [...new Set(items.filter(owns))].slice(0, save.slots);
  void commit();
}

export interface Applied {
  seAdded: number;
  newBest: boolean;
  unlocked: OpponentId | null;
  firstWin: boolean;
  /** An item handed to you after the bout (Brody's spare flip flops). */
  gift: ItemId | null;
}

/** Record a finished bout. */
export function applyResult(opp: OpponentId, r: BoutResult, titleDefense: boolean): Applied {
  const p = save.progress[opp];
  const rec = save.records[opp];
  p.attempts++;
  save.totals.bouts++;
  save.se += r.se;
  save.totals.seEarned += r.se;
  let newBest = false;
  let unlocked: OpponentId | null = null;
  const firstWin = r.outcome === 'win' && !p.beaten;
  if (r.outcome === 'win') {
    rec.wins++;
    if (titleDefense) p.defended = true;
    if (!r.layDown) p.cleanWin = true;
    p.beaten = true;
    const i = ROSTER.indexOf(opp);
    const next = ROSTER[i + 1];
    if (next && !save.progress[next].unlocked) {
      save.progress[next].unlocked = true;
      unlocked = next;
    }
  } else if (r.outcome === 'passout') rec.passOuts++;
  else rec.walkOuts++;
  // Pass out on Brody without flip flops and he leaves you his spares: the first item lesson shouldn't cost seven losses.
  let gift: ItemId | null = null;
  if (opp === 'brody' && r.outcome === 'passout' && save.inventory.flipflops === undefined) {
    save.inventory.flipflops = 0;
    gift = 'flipflops';
  }
  if (r.gameS > rec.bestTimeGameS) {
    newBest = rec.bestTimeGameS > 0 || r.outcome === 'win';
    rec.bestTimeGameS = r.gameS;
  }
  void commit();
  return { seAdded: r.se, newBest, unlocked, firstWin, gift };
}

// ---------- export / import ----------

export function exportJson(): string {
  return JSON.stringify({ game: 'sauna-city', ...save }, null, 1);
}

export function parseImport(text: string): SaveLatest {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('That file isn’t valid save data.');
  }
  // 'sauna-survivor' is the game's earlier name; those exports still import.
  const game = raw && typeof raw === 'object' ? (raw as { game?: string }).game : undefined;
  if (game !== 'sauna-city' && game !== 'sauna-survivor') throw new Error('Not a Sauna City save.');
  return migrate(raw);
}

export async function replaceSave(s: SaveLatest) {
  save = { ...s, version: SAVE_VERSION as 1 };
  await commit();
}
