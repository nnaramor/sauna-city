import { ASSET_BASE, getManifest } from '../../render/AssetLoader';
import { portrait } from '../portrait';
import { save } from '../../save/store';
import { settings } from '../settings';
import type { MoveDef } from '../../data/types';

type Crop = [number, number, number, number];
/** Close-up crops in character space (16:9). */
const EYE: Crop = [252, 48, 224, 126];
const FEET: Crop = [318, 572, 224, 126];
const OPP_FACE: Crop = [80, 70, 440, 248];
const BROW: [number, number] = [344, 92];
const TOES: [number, number] = [430, 664];

/**
 * Quick angled close-up panels: the bead at your eye, the fungus at your toes,
 * his face as a signature move winds up. Pure DOM, never pauses the game.
 */
export class CutIns {
  private el = document.createElement('div');
  private timer = 0;

  constructor(parent: HTMLElement, private oppId: string) {
    this.el.className = 'cutin';
    parent.append(this.el);
  }

  sweat() {
    void this.show('L', 'SWEAT!', this.playerPic(EYE, { face: 'wince' }, 'bead', BROW));
  }

  fungus(flipflops: boolean) {
    void this.show('L', 'FUNGUS!', this.playerPic(FEET, {}, 'fungus', [TOES[0] - 70, TOES[1] - 8], flipflops));
  }

  move(def: MoveDef) {
    const c = def.cutIn;
    if (!c) return;
    const visible = Object.fromEntries((c.show ?? []).map((k) => [k, true]));
    void this.show('R', c.label, portrait(this.oppId, { crop: OPP_FACE, frames: c.face, visible }));
  }

  private async playerPic(crop: Crop, frames: Record<string, string>, fx: 'bead' | 'fungus', at: [number, number], flipflops = false) {
    const look = save.player;
    const bald = look.hair === 'bald';
    const pic = await portrait('playerFull', {
      crop,
      tint: { skin: look.skin, hair: look.hairColor },
      frames: { hair: look.hair, torso: look.body, towel: look.body === 'f' ? 'wrap' : 'waist', ...frames },
      visible: { hair: !bald, flipflops },
    });
    const f = getManifest().fx[fx];
    const img = document.createElement('img');
    img.src = ASSET_BASE + f.src;
    const k = fx === 'bead' ? 0.45 : 0.6;
    img.style.cssText = `position:absolute;width:${f.w * k}px;height:${f.h * k}px;left:${at[0] - crop[0] - f.w * k * f.anchor[0]}px;top:${at[1] - crop[1] - f.h * k * f.anchor[1]}px`;
    pic.querySelector('.portrait-inner')?.append(img);
    return pic;
  }

  private async show(side: 'L' | 'R', label: string, picP: Promise<HTMLElement>) {
    const pic = await picP;
    const el = this.el;
    clearTimeout(this.timer);
    el.className = `cutin ${side === 'L' ? 'from-l' : 'from-r'}${settings.reducedMotion ? ' calm' : ''}`;
    el.innerHTML = `<div class="cutin-panel"><div class="cutin-pic"></div><div class="cutin-lbl">${label}</div></div>`;
    el.querySelector('.cutin-pic')!.append(pic);
    void el.offsetWidth;
    el.classList.add('in');
    this.timer = window.setTimeout(() => {
      el.classList.remove('in');
      el.classList.add('out');
    }, 950);
  }

  destroy() {
    clearTimeout(this.timer);
    this.el.remove();
  }
}
