import { HAIR_COLORS, HAIR_STYLES, SKIN_TONES, type Appearance, type HairStyle } from '../../save/schema';
import { save, commit } from '../../save/store';
import { portrait } from '../portrait';
import { haptic } from '../../platform/haptics';

const ui = () => document.getElementById('ui')!;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Crops (character space [x, y, w, h]) for the player's back, as seen in the bout. */
export const BACK_CROP = {
  /** Shoulders edge to edge: the look builder. */
  wide: [20, 0, 680, 590],
  /** Head and shoulders: the locker card and results. */
  bust: [130, 30, 460, 560],
  /** Head to knees: standing in the ice hole. */
  full: [-12, 20, 744, 1440],
} as const;

/** Mix two #rrggbb colours: t = 0 gives a, 1 gives b. */
function mix(a: string, b: string, t: number) {
  const ch = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, '0')).join('');
}

/**
 * A DOM picture of the player in a given look: your back, as you see it in the sauna.
 * `cooked` (passed out): skin flushed red and dripping sweat. `body`: the rest of you below the
 * shoulders (back, butt, legs), without the hand towel: for the ice hole.
 */
export function playerPic(look: Appearance, crop: readonly [number, number, number, number] = BACK_CROP.bust, opts: { cooked?: boolean; body?: boolean } = {}) {
  const { cooked = false, body = false } = opts;
  const bald = look.hair === 'bald';
  return portrait('player', {
    crop: [...crop],
    tint: { skin: cooked ? mix(look.skin, '#e8553f', 0.45) : look.skin, hair: look.hairColor },
    frames: { hair: look.hair },
    // Arms rest out of frame in the bout; leave them (and the ladle and towel in hand) out here too.
    visible: { hair: !bald, shine: bald, wrap: look.body === 'f', sweat: cooked, lower: body, lowerArms: body, lowerWrap: body && look.body === 'f', drape: !body, armL: false, armR: false, towelHand: false, ladle: false },
  });
}

/** Pick body, hair and skin. `done` runs after "Looks good". */
export function showCreator(done: () => void, opts: { first?: boolean } = {}) {
  const look: Appearance = { ...save.player };
  const root = ui();
  const el = document.createElement('div');
  el.className = 'screen locker creator';
  root.innerHTML = '';
  root.append(el);
  let gen = 0;

  const render = () => {
    el.innerHTML = `
      <header class="bar">
        ${opts.first ? '<div></div>' : '<button class="btn small" id="cancel">‹ Back</button>'}
        <div class="bar-title">${opts.first ? 'Who’s sweating?' : 'Your look'}</div>
        <div></div>
      </header>
      <div class="creator-body scroll">
        <div class="creator-stage"><div class="cr-back"></div></div>
        <div class="cr-group"><div class="cr-label">BODY</div>
          <div class="chips">
            <button class="chip ${look.body === 'm' ? 'on' : ''}" data-body="m">Waist towel</button>
            <button class="chip ${look.body === 'f' ? 'on' : ''}" data-body="f">Towel wrap</button>
          </div></div>
        <div class="cr-group"><div class="cr-label">HAIR</div>
          <div class="chips">${HAIR_STYLES.map((h) => `<button class="chip ${look.hair === h ? 'on' : ''}" data-hair="${h}">${cap(h)}</button>`).join('')}</div>
          <div class="swatches">${HAIR_COLORS.map((c) => `<button class="swatch ${look.hairColor === c ? 'on' : ''}" data-hc="${c}" style="background:${c}" aria-label="Hair colour ${c}"></button>`).join('')}</div></div>
        <div class="cr-group"><div class="cr-label">SKIN</div>
          <div class="swatches">${SKIN_TONES.map((c) => `<button class="swatch ${look.skin === c ? 'on' : ''}" data-skin="${c}" style="background:${c}" aria-label="Skin tone ${c}"></button>`).join('')}</div></div>
      </div>
      <div class="locker-foot"><button class="btn primary big" id="ok">LOOKS GOOD</button></div>`;
    const g = ++gen;
    void playerPic(look, BACK_CROP.wide).then((p) => g === gen && el.querySelector('.cr-back')?.append(p));

    const pick = (sel: string, fn: (v: string) => void) =>
      el.querySelectorAll<HTMLButtonElement>(sel).forEach((b) =>
        b.addEventListener('click', () => {
          haptic('tap');
          fn(Object.values(b.dataset)[0]!);
          render();
        }),
      );
    pick('[data-body]', (v) => (look.body = v as Appearance['body']));
    pick('[data-hair]', (v) => (look.hair = v as HairStyle));
    pick('[data-hc]', (v) => (look.hairColor = v));
    pick('[data-skin]', (v) => (look.skin = v));
    el.querySelector('#cancel')?.addEventListener('click', done);
    el.querySelector('#ok')!.addEventListener('click', () => {
      haptic('success');
      save.player = look;
      save.created = true;
      commit();
      done();
    });
  };
  render();
}
