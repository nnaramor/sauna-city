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
  await loadBundle({ characters: [oppId, 'player'], venue: opp.venue });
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
