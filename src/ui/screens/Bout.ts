import type { Application } from 'pixi.js';
import { loadBundle } from '../../render/AssetLoader';
import { BoutScene } from '../../render/BoutScene';
import { BRODY } from '../../data/opponents/brody';
import { VENUES } from '../../data/venues';
import { wantAwake } from '../../platform/wakeLock';
import { showResult } from './Result';
import type { ItemId } from '../../data/types';

let current: BoutScene | null = null;

/** Phase 2: always Brody with Towel + Ladle. Phase 3 adds the locker room and loadouts. */
export async function startBout(app: Application, difficulty = 0) {
  const ui = document.getElementById('ui')!;
  ui.innerHTML = `<div class="screen loading"><div class="spinner"></div><div>Heating up…</div></div>`;
  await loadBundle({ characters: ['brody', 'player'], venue: 'gym' });
  ui.innerHTML = '';
  document.getElementById('stage')!.classList.remove('dim');
  wantAwake(true);
  const loadout: ItemId[] = ['towel', 'ladle'];
  current?.destroy();
  current = new BoutScene(
    app,
    ui,
    { opponent: BRODY, venue: VENUES.gym, difficulty, seed: (Math.random() * 2 ** 31) | 0, loadout },
    (result) => {
      wantAwake(false);
      showResult(result, BRODY, {
        rematch: () => {
          current?.destroy();
          current = null;
          void startBout(app, difficulty);
        },
        title: async () => {
          current?.destroy();
          current = null;
          const { showTitle } = await import('./Title');
          showTitle(app);
        },
      });
    },
  );
  // Handle for automated tests and debugging from the console.
  (window as unknown as { __bout?: BoutScene }).__bout = current;
}
