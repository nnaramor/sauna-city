import './ui/styles/main.css';
import { Application } from 'pixi.js';
import { registerSW } from 'virtual:pwa-register';
import { showTitle } from './ui/screens/Title';
import { loadSave } from './save/store';
import { syncSettingsFromSave } from './ui/settings';

async function boot() {
  // Ask the browser not to evict our storage.
  try {
    await navigator.storage?.persist?.();
  } catch {
    /* not supported */
  }
  await loadSave();
  syncSettingsFromSave();

  const app = new Application();
  await app.init({
    resizeTo: window,
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    background: '#1a0f0a',
    preference: 'webgl',
    powerPreference: 'high-performance',
  });
  const stage = document.getElementById('stage')!;
  stage.appendChild(app.canvas);

  // Stop the page from scrolling/zooming on iOS during play.
  document.addEventListener('touchmove', (e) => { if (!(e.target as Element).closest?.('.scroll')) e.preventDefault(); }, { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  showTitle(app);
  registerSW({ immediate: true });
}

boot().catch((err) => {
  document.body.innerHTML = `<pre style="color:#fff;padding:20px;white-space:pre-wrap">Failed to start:\n${String(err?.stack || err)}</pre>`;
});
