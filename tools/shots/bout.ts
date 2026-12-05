/**
 * Boots straight into a bout for screenshots: /sauna-city/tools/shots/bout.html?opp=estelle
 * or into his locker room (portrait card): ...?opp=estelle&screen=locker
 * The scene is exposed as window.__bout (set by startBout); window.__ready flips once it runs.
 */
import '../../src/ui/styles/main.css';
import { Application } from 'pixi.js';
import { loadSave, save } from '../../src/save/store';
import { showLocker } from '../../src/ui/screens/Locker';
import { syncSettingsFromSave } from '../../src/ui/settings';
import { startBout } from '../../src/ui/screens/Bout';
import type { OpponentId } from '../../src/data/types';

async function boot() {
  await loadSave();
  syncSettingsFromSave();
  const app = new Application();
  await app.init({ resizeTo: window, antialias: true, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, 2), background: '#1a0f0a', preference: 'webgl' });
  document.getElementById('stage')!.appendChild(app.canvas);
  const opp = (new URLSearchParams(location.search).get('opp') ?? 'brody') as OpponentId;
  if (new URLSearchParams(location.search).get('screen') === 'locker') {
    // a mid-campaign save: everyone unlocked, a full bag
    Object.assign(save, { se: 740, slots: 4, created: true, loadout: ['towel', 'ladle', 'flipflops', 'frond'], inventory: { towel: 1, ladle: 1, flipflops: 0, frond: 0 } });
    for (const p of Object.values(save.progress)) p.unlocked = true;
    showLocker(app, opp);
  } else await startBout(app, opp);
  (window as unknown as { __ready: boolean }).__ready = true;
}
boot().catch((e) => (document.body.textContent = String(e?.stack ?? e)));
