/**
 * Boots straight into a bout for screenshots: /sauna-city/tools/shots/bout.html?opp=estelle
 * The scene is exposed as window.__bout (set by startBout); window.__ready flips once it runs.
 */
import '../../src/ui/styles/main.css';
import { Application } from 'pixi.js';
import { loadSave } from '../../src/save/store';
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
  await startBout(app, opp);
  (window as unknown as { __ready: boolean }).__ready = true;
}
boot().catch((e) => (document.body.textContent = String(e?.stack ?? e)));
