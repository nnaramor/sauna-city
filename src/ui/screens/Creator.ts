import { HAIR_COLORS, HAIR_STYLES, SKIN_TONES, type Appearance, type HairStyle } from '../../save/schema';
import { save, commit } from '../../save/store';
import { portrait } from '../portrait';
import { haptic } from '../../platform/haptics';

const ui = () => document.getElementById('ui')!;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** A DOM picture of the player in a given look: 'full' (3/4 rear, whole body) or 'back' (the bout's view). */
export function playerPic(look: Appearance, view: 'full' | 'back' = 'full', face = 'open') {
  const bald = look.hair === 'bald';
  const tint = { skin: look.skin, hair: look.hairColor };
  if (view === 'back')
    return portrait('player', {
      crop: [-40, 40, 800, 560],
      tint,
      frames: { hair: look.hair },
      visible: { hair: !bald, shine: bald, wrap: look.body === 'f', sweat: false },
    });
  return portrait('playerFull', {
    crop: [100, 0, 440, 700],
    tint,
    frames: { hair: look.hair, torso: look.body, towel: look.body === 'f' ? 'wrap' : 'waist', face },
    visible: { hair: !bald, flipflops: true },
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
        <div class="creator-stage"><div class="cr-full"></div><div class="cr-back"><div class="cr-back-pic"></div><span>In the sauna</span></div></div>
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
    void playerPic(look, 'full').then((p) => g === gen && el.querySelector('.cr-full')?.append(p));
    void playerPic(look, 'back').then((p) => g === gen && el.querySelector('.cr-back-pic')?.append(p));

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
