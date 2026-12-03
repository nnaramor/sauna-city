import type { BoutSim } from '../../sim/BoutSim';
import { TUNING } from '../../config/tuning';
import { NAMES } from '../../config/names';
import { portrait } from '../portrait';
import { save } from '../../save/store';
import { haptic } from '../../platform/haptics';
import { audio } from '../../audio/AudioEngine';

/**
 * Pekka's ice hole between rounds. A DOM scene over the bout: you and him up to the neck
 * in the lake. Hold the button to stay in; let go to climb out. His time in the ice is the
 * tell for how long he'll last next round.
 */
export class Plunge {
  readonly el = document.createElement('div');
  private heatFill: HTMLElement;
  private heatPct: HTMLElement;
  private hisLine: HTMLElement;
  private tip: HTMLElement;
  private you: HTMLElement;
  private him: HTMLElement;
  private hold: HTMLButtonElement;
  private card: HTMLElement;
  private youOutAt = -1;
  private gone = false;

  constructor(parent: HTMLElement, private sim: BoutSim, round: number) {
    const total = sim.rounds;
    const name = NAMES.opponents.pekka;
    this.el.className = 'plunge';
    this.el.innerHTML = `<div class="lk-sky"></div><div class="lk-trees"></div><div class="lk-sauna"><i></i></div>
      <div class="lk-ice"></div>
      <div class="pl-head">
        <div class="pl-round">ROUND ${round} OF ${total} DONE</div>
        <div class="pl-title">Into the ice hole!</div>
        <div class="pl-tip"></div>
      </div>
      <div class="pl-hole">
        <div class="pl-dip pl-him"></div><div class="pl-dip pl-you"></div>
        <div class="pl-water"></div>
      </div>
      <div class="pl-meters">
        <div class="pl-meter"><span>YOUR HEAT</span><div class="pl-bar"><i></i></div><b>0%</b></div>
        <div class="pl-his"></div>
      </div>
      <button class="pl-hold" aria-label="Hold to stay in">HOLD<br><small>to stay in</small></button>
      <div class="pl-card"></div>`;
    const q = (s: string) => this.el.querySelector(s) as HTMLElement;
    this.heatFill = q('.pl-bar i');
    this.heatPct = q('.pl-meter b');
    this.hisLine = q('.pl-his');
    this.tip = q('.pl-tip');
    this.you = q('.pl-you');
    this.him = q('.pl-him');
    this.card = q('.pl-card');
    this.hold = q('.pl-hold') as HTMLButtonElement;
    const first = round === 1;
    this.tip.innerHTML = first
      ? `Let go to climb out. Too short and you start hot; too long and you shiver. Watch ${name}: <b>the longer he stays in, the longer he'll last next round.</b>`
      : `Hold to stay in. Watch how long ${name} stays under.`;
    const press = (on: boolean) => (e: Event) => {
      e.preventDefault();
      sim.setBreath(on);
      this.hold.classList.toggle('down', on);
    };
    this.hold.addEventListener('pointerdown', press(true));
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) this.hold.addEventListener(ev, press(false));
    parent.append(this.el);

    void portrait('pekka', { crop: [70, 20, 460, 460] }).then((p) => this.him.append(p));
    const look = save.player;
    void portrait('playerFull', {
      crop: [140, 0, 260, 300],
      tint: { skin: look.skin, hair: look.hairColor },
      frames: { hair: look.hair, torso: look.body, face: 'open' },
      visible: { hair: look.hair !== 'bald' },
    }).then((p) => this.you.append(p));
    audio.splat();
    setTimeout(() => audio.splat(), 260);
    haptic('hit');
  }

  update() {
    if (this.gone) return;
    const s = this.sim;
    const pl = s.plunge;
    this.heatFill.style.transform = `scaleX(${s.heat / 100})`;
    this.heatPct.textContent = `${Math.floor(s.heat)}%`;
    const cold = pl.youIn && s.heat <= TUNING.plunge.coldHeat;
    this.el.classList.toggle('cold', cold);
    this.el.classList.toggle('grab', pl.youIn && pl.t < TUNING.plunge.graceS && !s.hold.pressed);
    const name = NAMES.opponents.pekka;
    this.hisLine.innerHTML = pl.himIn
      ? `${name}: <b>${pl.t.toFixed(1)} s</b> in the ice`
      : `${name} climbed out after <b>${pl.hisS.toFixed(1)} s</b>`;
    if (cold) this.tip.innerHTML = `<b class="pl-shiver">Shivering!</b> You're losing time. Let go.`;
    if (s.phase === 'rest' && !this.card.classList.contains('on')) {
      this.card.innerHTML = `<small>Rest on the dock</small>ROUND ${s.round + 1}`;
      this.card.classList.add('on');
    }
  }

  out(who: 'you' | 'him') {
    if (who === 'him') {
      this.him.classList.add('out');
      audio.swish();
      return;
    }
    this.youOutAt = this.sim.plunge.youS;
    this.you.classList.add('out');
    this.hold.classList.add('gone');
    this.hold.disabled = true;
    this.sim.setBreath(false);
    const h = this.sim.heat;
    this.tip.innerHTML =
      this.sim.plunge.shiverS > 0.5
        ? `Brr. You stayed in ${this.youOutAt.toFixed(1)} s: <b>shivering</b> into the next round.`
        : h > 45
          ? `Out after ${this.youOutAt.toFixed(1)} s, still at <b>${Math.floor(h)}% Heat</b>. That's a hot start.`
          : `Out after ${this.youOutAt.toFixed(1)} s. Nicely cooled.`;
    audio.swish();
  }

  destroy() {
    this.gone = true;
    this.sim.setBreath(false);
    this.el.classList.add('leaving');
    setTimeout(() => this.el.remove(), 450);
  }
}
