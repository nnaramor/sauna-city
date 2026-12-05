/**
 * Boots straight into a screen for screenshots:
 *   /sauna-city/tools/shots/bout.html?opp=estelle                a bout (Brody counts as already met: no coaching)
 *   ...?opp=brody&coach=1                                         Brody's first meeting, with the coaching cards
 *   ...?opp=estelle&screen=locker                                 his locker room, mid-campaign save
 *   ...?screen=title|title-veteran|creator|map|map-fresh|first-locker|result&opp=brody|first-win
 * The scene is exposed as window.__bout (set by startBout); window.__ready flips once it runs.
 */
import '../../src/ui/styles/main.css';
import { Application } from 'pixi.js';
import { loadSave, save, applyResult } from '../../src/save/store';
import { showLocker } from '../../src/ui/screens/Locker';
import { syncSettingsFromSave, memSet } from '../../src/ui/settings';
import { startBout } from '../../src/ui/screens/Bout';
import { showTitle } from '../../src/ui/screens/Title';
import { showMap } from '../../src/ui/screens/Map';
import { showCreator, playerPic, BACK_CROP } from '../../src/ui/screens/Creator';
import { OPPONENTS } from '../../src/data/opponents';
import { VENUES } from '../../src/data/venues';
import { playBout, SKILLS } from '../bot';
import type { OpponentId } from '../../src/data/types';

/** Mid-campaign: everyone unlocked, a full bag, some Sweat Equity. */
function veteran() {
  Object.assign(save, { se: 740, slots: 4, created: true, loadout: ['towel', 'ladle', 'flipflops', 'frond'], inventory: { towel: 1, ladle: 1, flipflops: 0, frond: 0 } });
  for (const p of Object.values(save.progress)) p.unlocked = true;
}

/** Everyone beaten, Rob unlocked: the full map. */
function champion() {
  veteran();
  for (const [id, p] of Object.entries(save.progress)) {
    Object.assign(p, { unlocked: true, beaten: true, attempts: 3 });
    save.records[id as OpponentId] = { bestTimeGameS: 600, wins: 1, passOuts: 0, walkOuts: 0 };
  }
  save.secrets.robUnlocked = true;
  save.seen.world = true;
  save.totals.bouts = 24;
  memSet('seen.map', 1);
}

async function boot() {
  await loadSave();
  syncSettingsFromSave();
  const app = new Application();
  await app.init({ resizeTo: window, antialias: true, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, 2), background: '#1a0f0a', preference: 'webgl' });
  document.getElementById('stage')!.appendChild(app.canvas);
  const q = new URLSearchParams(location.search);
  const opp = (q.get('opp') ?? 'brody') as OpponentId;
  const screen = q.get('screen');
  if (screen === 'locker') {
    veteran();
    showLocker(app, opp);
  } else if (screen === 'title') showTitle(app);
  else if (screen === 'title-veteran') {
    champion();
    Object.assign(save.progress.pekka, { beaten: false });
    save.secrets.robUnlocked = false;
    save.progress.rob.unlocked = false;
    showTitle(app);
  } else if (screen === 'creator') showCreator(() => {});
  else if (screen === 'player-lora') {
    // The player's back view on a transparent page, one element per LoRA image.
    document.body.style.background = 'transparent';
    const ui = document.getElementById('ui')!;
    ui.style.cssText = 'position:static;display:flex;flex-wrap:wrap;gap:20px;padding:20px';
    document.getElementById('stage')!.style.display = 'none';
    const looks = [
      { id: 'back_bust', crop: BACK_CROP.bust, cooked: false, body: false },
      { id: 'back_bust_cooked', crop: BACK_CROP.bust, cooked: true, body: false },
      { id: 'back_wide', crop: BACK_CROP.wide, cooked: false, body: false },
      { id: 'back_wide_cooked', crop: BACK_CROP.wide, cooked: true, body: false },
    ];
    for (const l of looks) {
      const box = document.createElement('div');
      box.id = l.id;
      box.style.width = '512px';
      box.append(await playerPic(save.player, l.crop, { cooked: l.cooked, body: l.body }));
      ui.append(box);
    }
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => (i.onload = i.onerror = r)))));
  }
  else if (screen === 'map') {
    champion();
    showMap(app);
  } else if (screen === 'map-fresh') {
    // just after the first Brody bout: the map's first appearance
    save.progress.brody.attempts = 1;
    showMap(app);
  } else if (screen === 'first-locker') showLocker(app, 'brody');
  else if (screen === 'result') {
    // A real bout from the balance bot, scored and shown the way the game does.
    const o = OPPONENTS[opp]!;
    const first = q.get('first') === '1';
    if (!first) veteran();
    const want = (q.get('outcome') ?? 'passout') as 'passout' | 'win';
    let r = null;
    for (let seed = 1; seed < 400 && !r; seed++) {
      const x = playBout({ opponent: o, venue: VENUES[o.venue], difficulty: 0, seed, loadout: [...save.loadout], tiers: { ...save.inventory } }, SKILLS[want === 'win' ? 'good' : 'weak'], seed);
      if (x.outcome === want) r = x;
    }
    if (!r) throw new Error('no ' + want + ' bout found');
    const { sim: _s, ...result } = r;
    const applied = applyResult(opp, result, false);
    showLocker(app, opp, { result, applied, titleDefense: false });
  } else {
    if (q.get('coach') !== '1') save.progress.brody.beaten = true;
    await startBout(app, opp);
  }
  (window as unknown as { __ready: boolean }).__ready = true;
}
boot().catch((e) => (document.body.textContent = String(e?.stack ?? e)));
