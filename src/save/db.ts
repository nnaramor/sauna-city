import { openDB, type IDBPDatabase } from 'idb';

/**
 * Persistent storage for the single save slot. IndexedDB first; localStorage if IndexedDB
 * is unavailable (some private modes). Both hold the same JSON.
 */
/** Kept from the game's earlier name so existing saves still load. */
const DB = 'sauna-survivor';
const STORE = 'save';
const KEY = 'slot0';
const LS_KEY = 'ss.save.slot0';

let dbp: Promise<IDBPDatabase | null> | null = null;
function db() {
  dbp ??= (typeof indexedDB === 'undefined'
    ? Promise.resolve(null)
    : openDB(DB, 1, { upgrade: (d) => void d.createObjectStore(STORE) }).catch(() => null));
  return dbp;
}

export async function readRaw(): Promise<unknown> {
  const d = await db();
  if (d) {
    try {
      const v = await d.get(STORE, KEY);
      if (v !== undefined) return v;
    } catch {
      /* fall through */
    }
  }
  try {
    const s = localStorage.getItem(LS_KEY);
    return s ? JSON.parse(s) : undefined;
  } catch {
    return undefined;
  }
}

export async function writeRaw(v: unknown): Promise<void> {
  const d = await db();
  let ok = false;
  if (d) {
    try {
      await d.put(STORE, structuredClone(v), KEY);
      ok = true;
    } catch {
      /* fall through */
    }
  }
  // Mirror to localStorage as a cheap backup (the save is a few KB).
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(v));
    ok = true;
  } catch {
    /* ignore */
  }
  if (!ok) console.warn('Save could not be written.');
}
