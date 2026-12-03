import type { ItemId, OpponentId } from '../data/types';

export const ROSTER: OpponentId[] = ['brody', 'devin', 'ivan', 'kumoyama', 'pekka'];
export const ALL_OPPONENTS: OpponentId[] = [...ROSTER, 'rob'];
export const ALL_ITEMS: ItemId[] = ['towel', 'flipflops', 'ladle', 'frond', 'yoga', 'hourglass'];

export interface SettingsV1 {
  control: 'tilt' | 'drag';
  tiltSensitivity: number;
  haptics: boolean;
  sound: boolean;
  reducedMotion: boolean;
  practice: boolean;
}

export interface OpponentProgress {
  unlocked: boolean;
  beaten: boolean;
  /** Beaten in title-defense (rematch) mode. */
  defended: boolean;
  attempts: number;
}

export interface OpponentRecord {
  bestTimeGameS: number;
  wins: number;
  passOuts: number;
  walkOuts: number;
}

export interface SaveV1 {
  version: 1;
  createdAt: number;
  updatedAt: number;
  se: number;
  /** Owned tier index per item; missing = not owned. */
  inventory: Partial<Record<ItemId, number>>;
  slots: 2 | 3 | 4;
  loadout: ItemId[];
  progress: Record<OpponentId, OpponentProgress>;
  records: Record<OpponentId, OpponentRecord>;
  totals: { seEarned: number; bouts: number };
  secrets: { robUnlocked: boolean };
  settings: SettingsV1;
}

export type SaveLatest = SaveV1;
export const SAVE_VERSION = 1;

export function defaultSettings(): SettingsV1 {
  const reduce = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return { control: 'tilt', tiltSensitivity: 1, haptics: true, sound: true, reducedMotion: reduce, practice: false };
}

export function newSave(now = Date.now()): SaveLatest {
  const progress = {} as SaveV1['progress'];
  const records = {} as SaveV1['records'];
  for (const id of ALL_OPPONENTS) {
    progress[id] = { unlocked: id === 'brody', beaten: false, defended: false, attempts: 0 };
    records[id] = { bestTimeGameS: 0, wins: 0, passOuts: 0, walkOuts: 0 };
  }
  return {
    version: 1,
    createdAt: now,
    updatedAt: now,
    se: 0,
    inventory: { towel: 0, ladle: 0 },
    slots: 2,
    loadout: ['towel', 'ladle'],
    progress,
    records,
    totals: { seEarned: 0, bouts: 0 },
    secrets: { robUnlocked: false },
    settings: defaultSettings(),
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v: unknown, d: number, lo = -Infinity, hi = Infinity) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);

/**
 * Bring any older or partially-damaged save up to the latest version.
 * Unknown fields are dropped; missing fields get defaults; bad values are clamped.
 * Throws only if the input isn't a Sauna Survivor save at all.
 */
export function migrate(raw: unknown): SaveLatest {
  if (!isObj(raw) || typeof raw.version !== 'number') throw new Error('Not a Sauna Survivor save.');
  if (raw.version > SAVE_VERSION) throw new Error('This save is from a newer version of the game.');
  // v1 is the first version: future migrations chain here (v1 → v2 → …).
  const d = newSave(num(raw.createdAt, Date.now()));
  const s: SaveLatest = { ...d, createdAt: num(raw.createdAt, d.createdAt), updatedAt: num(raw.updatedAt, d.updatedAt) };
  s.se = Math.floor(num(raw.se, 0, 0));
  if (isObj(raw.inventory)) {
    s.inventory = {};
    for (const id of ALL_ITEMS) {
      const t = raw.inventory[id];
      if (typeof t === 'number' && t >= 0) s.inventory[id] = Math.floor(Math.min(t, 2));
    }
  }
  const slots = num(raw.slots, 2);
  s.slots = slots >= 4 ? 4 : slots >= 3 ? 3 : 2;
  if (Array.isArray(raw.loadout)) {
    s.loadout = raw.loadout.filter((x): x is ItemId => ALL_ITEMS.includes(x as ItemId) && s.inventory[x as ItemId] !== undefined);
    s.loadout = [...new Set(s.loadout)].slice(0, s.slots);
  }
  if (isObj(raw.progress))
    for (const id of ALL_OPPONENTS) {
      const p = raw.progress[id];
      if (isObj(p))
        s.progress[id] = {
          unlocked: bool(p.unlocked, s.progress[id].unlocked),
          beaten: bool(p.beaten, false),
          defended: bool(p.defended, false),
          attempts: Math.floor(num(p.attempts, 0, 0)),
        };
    }
  if (isObj(raw.records))
    for (const id of ALL_OPPONENTS) {
      const r = raw.records[id];
      if (isObj(r))
        s.records[id] = {
          bestTimeGameS: num(r.bestTimeGameS, 0, 0),
          wins: Math.floor(num(r.wins, 0, 0)),
          passOuts: Math.floor(num(r.passOuts, 0, 0)),
          walkOuts: Math.floor(num(r.walkOuts, 0, 0)),
        };
    }
  if (isObj(raw.totals)) s.totals = { seEarned: Math.floor(num(raw.totals.seEarned, 0, 0)), bouts: Math.floor(num(raw.totals.bouts, 0, 0)) };
  if (isObj(raw.secrets)) s.secrets = { robUnlocked: bool(raw.secrets.robUnlocked, false) };
  if (isObj(raw.settings)) {
    const st = raw.settings;
    s.settings = {
      control: st.control === 'drag' ? 'drag' : 'tilt',
      tiltSensitivity: num(st.tiltSensitivity, 1, 0.5, 2),
      haptics: bool(st.haptics, true),
      sound: bool(st.sound, true),
      reducedMotion: bool(st.reducedMotion, d.settings.reducedMotion),
      practice: bool(st.practice, false),
    };
  }
  return s;
}
