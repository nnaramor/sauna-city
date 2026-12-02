/**
 * Settings. Phase 2 keeps them in localStorage; Phase 3 moves them into the IndexedDB save.
 */
export interface Settings {
  control: 'tilt' | 'drag';
  tiltSensitivity: number; // 0.5 .. 2
  haptics: boolean;
  sound: boolean;
  reducedMotion: boolean;
  practice: boolean;
}

const KEY = 'ss.settings.v1';
const DEFAULTS: Settings = {
  control: 'tilt',
  tiltSensitivity: 1,
  haptics: true,
  sound: true,
  reducedMotion: false,
  practice: false,
};

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    /* private mode or blocked storage */
  }
  const s = { ...DEFAULTS };
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) s.reducedMotion = true;
  return s;
}

export const settings: Settings = load();

export function saveSettings() {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}

/** Small per-device memory (hint counters etc.). */
export function memGet(key: string, def = 0): number {
  try {
    return Number(localStorage.getItem('ss.mem.' + key) ?? def) || def;
  } catch {
    return def;
  }
}
export function memSet(key: string, v: number) {
  try {
    localStorage.setItem('ss.mem.' + key, String(v));
  } catch {
    /* ignore */
  }
}
