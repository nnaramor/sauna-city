import type { ItemId, OpponentId } from '../data/types';

/** Campaign order. Beating one unlocks the next. */
/** Campaign order: the US Circuit (Brody → Estelle), then the World Circuit (Ivan → the champion). */
export const ROSTER: OpponentId[] = ['brody', 'devin', 'sage', 'estelle', 'ivan', 'kumoyama', 'pekka'];
export const ALL_OPPONENTS: OpponentId[] = [...ROSTER, 'rob'];
export { ITEM_ORDER as ALL_ITEMS } from '../data/items';
import { ITEM_ORDER as ALL_ITEMS } from '../data/items';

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
  /** Won at least once without lying down. (Saves from before this was tracked count every win.) */
  cleanWin: boolean;
  attempts: number;
}

export interface OpponentRecord {
  bestTimeGameS: number;
  wins: number;
  passOuts: number;
  walkOuts: number;
}

/** Player creator choices. Skin and hair are tints applied to neutral art. */
export interface Appearance {
  body: 'm' | 'f';
  hair: HairStyle;
  hairColor: string;
  skin: string;
}
export const HAIR_STYLES = ['bald', 'buzz', 'short', 'long', 'bun', 'curly', 'ponytail'] as const;
export type HairStyle = (typeof HAIR_STYLES)[number];
export const SKIN_TONES = ['#f8dcc8', '#f1c7a5', '#e9b08a', '#d99a6c', '#c08052', '#a0663e', '#7e4c2c', '#5c3620', '#40261a'];
export const HAIR_COLORS = ['#1e1612', '#3a2418', '#5a3a22', '#8a5a32', '#c48a44', '#e8c46a', '#f0e2b0', '#b0b0b0', '#c4271f', '#3a6fd6'];
export function defaultAppearance(): Appearance {
  return { body: 'm', hair: 'short', hairColor: '#3a2418', skin: '#e9b08a' };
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
  /** One-time map moments already shown (the spin to Eurasia when the World Circuit opens). */
  seen: { world: boolean };
  settings: SettingsV1;
  player: Appearance;
  /** False until the player creator has been completed once. */
  created: boolean;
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
    progress[id] = { unlocked: id === 'brody', beaten: false, defended: false, cleanWin: false, attempts: 0 };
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
    seen: { world: false },
    settings: defaultSettings(),
    player: defaultAppearance(),
    created: false,
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v: unknown, d: number, lo = -Infinity, hi = Infinity) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);

/**
 * Bring any older or partially-damaged save up to the latest version.
 * Unknown fields are dropped; missing fields get defaults; bad values are clamped.
 * Throws only if the input isn't a Sauna City save at all.
 */
export function migrate(raw: unknown): SaveLatest {
  if (!isObj(raw) || typeof raw.version !== 'number') throw new Error('Not a Sauna City save.');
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
          cleanWin: bool(p.cleanWin, bool(p.beaten, false)),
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
  if (isObj(raw.seen)) s.seen = { world: bool(raw.seen.world, false) };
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
  if (isObj(raw.player)) {
    const p = raw.player;
    const hex = (v: unknown, d: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : d);
    s.player = {
      body: p.body === 'f' ? 'f' : 'm',
      hair: HAIR_STYLES.includes(p.hair as HairStyle) ? (p.hair as HairStyle) : 'short',
      hairColor: hex(p.hairColor, s.player.hairColor),
      skin: hex(p.skin, s.player.skin),
    };
  }
  // Older saves never saw the creator, so they get it once on their next launch.
  s.created = typeof raw.created === 'boolean' ? raw.created : false;
  // The roster grows and reorders: anyone after an opponent you've beaten is open.
  for (let i = 0; i + 1 < ROSTER.length; i++) if (s.progress[ROSTER[i]].beaten) s.progress[ROSTER[i + 1]].unlocked = true;
  return s;
}
