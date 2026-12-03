/**
 * Settings live in the save (src/save). `settings` is a stable object the rest of the game
 * reads every frame; it is refreshed whenever the save changes (load, import).
 */
import { defaultSettings, type SettingsV1 } from '../save/schema';
import { save, commit, onSaveChange } from '../save/store';

export type Settings = SettingsV1;

export const settings: Settings = defaultSettings();

export function syncSettingsFromSave() {
  Object.assign(settings, save.settings);
}
onSaveChange(syncSettingsFromSave);

export function saveSettings() {
  save.settings = { ...settings };
  void commit();
}

/** Small per-device memory (hint counters etc.). Not part of the save on purpose. */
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
