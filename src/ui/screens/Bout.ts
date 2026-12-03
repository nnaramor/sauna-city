import type { Application } from 'pixi.js';
import { loadBundle } from '../../render/AssetLoader';
import { BoutScene } from '../../render/BoutScene';
import { OPPONENTS } from '../../data/opponents';
import { VENUES } from '../../data/venues';
import type { OpponentId } from '../../data/types';
import { wantAwake } from '../../platform/wakeLock';
import { save, applyResult } from '../../save/store';

let current: BoutScene | null = null;

/** Run a bout with the saved loadout, then return to the locker room with the result. */
export async function startBout(app: Application, oppId: OpponentId, titleDefense = false) {
  const opp = OPPONENTS[oppId];
  if (!opp) return;
  const ui = document.getElementById('ui')!;
  ui.innerHTML = `<div class="screen loading"><div class="spinner"></div><div>Heating up…</div></div>`;
  try {
    await Promise.race([
      loadBundle({ characters: [oppId, 'player'], venue: opp.venue }),
      new Promise((_, no) => setTimeout(() => no(new Error('Timed out loading the room.')), 25000)),
    ]);
  } catch (err) {
    console.error(err);
    const msg = err instanceof Error ? err.message : String(err);
    ui.innerHTML = `<div class="screen loading load-fail">
      <div class="lf-title">The sauna won’t heat up</div>
      <div class="lf-msg"></div>
      <div class="lf-row"><button class="btn small" id="lf-back">‹ Back</button><button class="btn primary" id="lf-retry">Retry</button></div></div>`;
    ui.querySelector('.lf-msg')!.textContent = msg;
    ui.querySelector('#lf-retry')!.addEventListener('click', () => startBout(app, oppId, titleDefense));
    ui.querySelector('#lf-back')!.addEventListener('click', async () => (await import('./Locker')).showLocker(app, oppId));
    return;
  }
  ui.innerHTML = '';
  document.getElementById('stage')!.classList.remove('dim');
  wantAwake(true);
  current?.destroy();
  current = new BoutScene(
    app,
    ui,
    {
      opponent: opp,
      venue: VENUES[opp.venue],
      difficulty: titleDefense ? 1 : 0,
      seed: (Math.random() * 2 ** 31) | 0,
      loadout: [...save.loadout],
      tiers: { ...save.inventory },
    },
    async (result) => {
      wantAwake(false);
      const applied = applyResult(oppId, result, titleDefense);
      current?.destroy();
      current = null;
      (await import('./Locker')).showLocker(app, oppId, { result, applied, titleDefense });
    },
  );
  // Handle for automated tests and debugging from the console.
  (window as unknown as { __bout?: BoutScene }).__bout = current;
}
