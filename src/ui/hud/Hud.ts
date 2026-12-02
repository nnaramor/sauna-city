import type { BoutSim } from '../../sim/BoutSim';
import { haptic } from '../../platform/haptics';
import { attachDragPad } from '../../input/Gestures';
import { settings } from '../settings';

export interface HudHandlers {
  feet(): void;
  ladle(): void;
  loyly(): void;
  walkout(): void;
}

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
};

function fmtClock(gameS: number) {
  const m = Math.floor(gameS / 60);
  const s = Math.floor(gameS % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export class Hud {
  readonly el = h('div', 'hud');
  readonly gestureLayer = h('div', 'gesture-layer');
  private heatFill = h('div', 'meter-fill');
  private heatPct = h('span', 'meter-pct');
  private clock = h('div', 'clock-time');
  private loylyFill = h('div', 'loyly-fill');
  private oppWrap = h('div', 'opp-meter');
  private oppFill = h('div', 'meter-fill opp');
  private bubbleEl = h('div', 'bubble');
  private top = h('div', 'hud-top');
  private calloutBox = h('div', 'callouts');
  private hintEl = h('div', 'hint');
  private btnFeet: HTMLButtonElement;
  private btnLadle: HTMLButtonElement;
  private btnLoyly: HTMLButtonElement;
  private ladleRing: HTMLElement;
  private dragPad: HTMLElement | null = null;
  readDrag: (() => { x: number; y: number }) | null = null;
  private vignette = h('div', 'fx-vignette');
  private tunnel = h('div', 'fx-tunnel');
  readonly whiteout = h('div', 'fx-whiteout');
  private bubbleTimer = 0;
  private hintTimer = 0;
  bubbleVisible = false;

  constructor(parent: HTMLElement, sim: BoutSim, hd: HudHandlers) {
    parent.append(this.vignette, this.tunnel, this.gestureLayer, this.el, this.whiteout);

    // --- top bar
    const top = this.top;
    const heat = h('div', 'heat');
    heat.append(h('div', 'meter-label', 'HEAT'));
    const bar = h('div', 'meter');
    bar.append(this.heatFill);
    heat.append(bar, this.heatPct);
    const loy = h('div', 'loyly');
    loy.append(h('div', 'loyly-label', 'LÖYLY'));
    const lb = h('div', 'loyly-bar');
    lb.append(this.loylyFill);
    loy.append(lb);
    heat.append(loy);
    if (settings.practice) {
      this.oppWrap.append(h('div', 'meter-label', 'HIS HEAT'));
      const ob = h('div', 'meter');
      ob.append(this.oppFill);
      this.oppWrap.append(ob);
      heat.append(this.oppWrap);
    }

    const clock = h('div', 'clock');
    clock.append(this.clock, h('div', 'clock-label', 'MIN IN'));

    const door = h('button', 'door-btn', `<svg viewBox="0 0 32 40" width="26" height="32"><rect x="3" y="2" width="26" height="36" rx="3" fill="#b9783f" stroke="#2b1a14" stroke-width="3"/><circle cx="23" cy="21" r="2.5" fill="#2b1a14"/></svg><span>OUT</span>`) as HTMLButtonElement;
    door.setAttribute('aria-label', 'Walk out');
    let confirmT = 0;
    door.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      const now = performance.now();
      if (now - confirmT < 2000) {
        hd.walkout();
      } else {
        confirmT = now;
        door.classList.add('confirm');
        door.querySelector('span')!.textContent = 'SURE?';
        setTimeout(() => {
          door.classList.remove('confirm');
          door.querySelector('span')!.textContent = 'OUT';
        }, 2000);
      }
    });
    top.append(heat, clock, door);

    // --- bottom tray
    const tray = h('div', 'tray');
    const mk = (cls: string, label: string, icon: string, fn: () => void) => {
      const b = h('button', `tray-btn ${cls}`, `<div class="ring"></div><div class="icon">${icon}</div><div class="lbl">${label}</div>`) as HTMLButtonElement;
      b.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        haptic('tap');
        b.classList.remove('pressed');
        void b.offsetWidth;
        b.classList.add('pressed');
        fn();
      });
      return b;
    };
    const hasFlip = sim.has('flipflops');
    this.btnFeet = mk('feet', hasFlip ? 'FLIP FLOPS' : 'LIFT FEET', ICON_FEET, hd.feet);
    this.btnLadle = mk('ladle', 'LADLE', ICON_LADLE, hd.ladle);
    this.btnLoyly = mk('loyly-btn', 'LÖYLY!', ICON_LOYLY, hd.loyly);
    this.ladleRing = this.btnLadle.querySelector('.ring')!;
    if (!sim.has('ladle')) this.btnLadle.style.visibility = 'hidden';

    // Keep the bottom-centre clear: your own head is the balance read-out.
    const center = h('div', 'tray-center');
    if (settings.control === 'drag') {
      this.dragPad = h('div', 'dragpad');
      const knob = h('div', 'dragknob');
      this.dragPad.append(knob);
      this.readDrag = attachDragPad(this.dragPad, knob);
      center.append(this.dragPad);
    }
    tray.append(this.btnFeet, center, this.btnLadle);
    this.btnLoyly.classList.add('floating');
    this.el.append(this.btnLoyly);

    this.el.append(top, this.bubbleEl, this.calloutBox, this.hintEl, tray);
  }

  update(sim: BoutSim, dt: number) {
    const heat = sim.heat;
    this.heatFill.style.transform = `scaleX(${heat / 100})`;
    this.heatFill.style.background = heat > 80 ? '#ff2d1f' : heat > 55 ? '#ff7a1f' : '#ffb21f';
    this.heatPct.textContent = `${Math.floor(heat)}%`;
    this.el.classList.toggle('danger', heat > 80);
    this.clock.textContent = fmtClock(sim.gameT);
    this.loylyFill.style.transform = `scaleX(${sim.loyly})`;
    this.btnLoyly.classList.toggle('ready', sim.loyly >= 1);
    if (settings.practice) this.oppFill.style.transform = `scaleX(${Math.min(1, sim.oppH)})`;

    // ladle cooldown ring + punish glow
    const cd = sim.cd.ladle / 3.5;
    this.ladleRing.style.setProperty('--cd', String(Math.max(0, Math.min(1, cd))));
    this.btnLadle.classList.toggle('cooling', sim.cd.ladle > 0);
    this.btnLadle.classList.toggle('open', sim.punishOpen && sim.cd.ladle <= 0);
    const fungusAtFeet = sim.hazards.some((z) => z.kind === 'fungus' && z.phase === 'window');
    this.btnFeet.classList.toggle('open', fungusAtFeet);
    this.el.classList.toggle('stunned', sim.stunS > 0);
    this.el.classList.toggle('itch', sim.itchS > 0 && !settings.reducedMotion);

    // screen effects
    const v = Math.max(0, (heat - 50) / 50);
    this.vignette.style.opacity = String(Math.min(1, v * v * 1.1 + (sim.stunS > 0 ? 0.3 : 0)));
    const tun = Math.max(0, (heat - 84) / 16);
    this.tunnel.style.opacity = String(Math.min(1, tun * 1.3));
    const pulse = settings.reducedMotion ? 0 : Math.sin(performance.now() / 260) * 0.04 * tun;
    this.tunnel.style.transform = `scale(${3.2 - tun * 2.1 + pulse})`;

    if (this.bubbleTimer > 0) {
      this.bubbleTimer -= dt;
      if (this.bubbleTimer <= 0) {
        this.bubbleEl.classList.remove('show');
        this.bubbleVisible = false;
      }
    }
    if (this.hintTimer > 0) {
      this.hintTimer -= dt;
      if (this.hintTimer <= 0) this.hintEl.classList.remove('show');
    }
  }

  /** Speech bubble anchored above a screen point. */
  bubble(text: string, x: number, y: number, kind: 'talk' | 'shout' = 'talk', crack = 0) {
    this.bubbleEl.textContent = text;
    this.bubbleEl.className = `bubble show ${kind}${crack > 0.5 ? ' crack' : ''}`;
    this.bubbleEl.style.setProperty('--crack', String(crack));
    this.positionBubble(x, y);
    this.bubbleTimer = Math.min(3.2, 1.4 + text.length * 0.04);
    this.bubbleVisible = true;
  }
  positionBubble(x: number, y: number) {
    const w = this.el.clientWidth;
    const half = this.bubbleEl.offsetWidth / 2;
    const bx = Math.max(half + 8, Math.min(w - half - 8, x));
    const minBottom = this.top.getBoundingClientRect().bottom + this.bubbleEl.offsetHeight + 16;
    this.bubbleEl.style.left = `${bx}px`;
    this.bubbleEl.style.top = `${Math.max(minBottom, y)}px`;
    this.bubbleEl.style.setProperty('--tail', `${x - bx}px`);
  }

  callout(text: string, kind: 'good' | 'bad' | 'info' = 'good', x?: number, y?: number) {
    const c = h('div', `callout ${kind}`, text);
    if (x !== undefined && y !== undefined) {
      c.style.left = `${x}px`;
      c.style.top = `${y}px`;
    }
    this.calloutBox.append(c);
    setTimeout(() => c.remove(), 1100);
  }

  hint(text: string, s = 3.2) {
    this.hintEl.innerHTML = text;
    this.hintEl.classList.add('show');
    this.hintTimer = s;
  }

  destroy() {
    this.el.remove();
    this.gestureLayer.remove();
    this.vignette.remove();
    this.tunnel.remove();
    this.whiteout.remove();
  }
}

const ICON_FEET = `<svg viewBox="0 0 48 48"><path d="M10 40c-2-8 2-14 4-20 2-6 8-8 10-2 2 7-2 12-4 18-1 4-8 10-10 4z" fill="#f0b48a" stroke="#2b1a14" stroke-width="3"/><path d="M30 40c-2-8 2-14 4-20 2-6 8-8 10-2 2 7-2 12-4 18-1 4-8 10-10 4z" fill="#f0b48a" stroke="#2b1a14" stroke-width="3"/><path d="M6 44h40" stroke="#4da3ff" stroke-width="5" stroke-linecap="round"/></svg>`;
const ICON_LADLE = `<svg viewBox="0 0 48 48"><path d="M8 40L32 14" stroke="#8a5a32" stroke-width="6" stroke-linecap="round"/><path d="M30 16c-2-6 4-12 10-10s8 10 2 12-10 2-12-2z" fill="#a8743f" stroke="#2b1a14" stroke-width="3"/><circle cx="38" cy="10" r="3" fill="#7fc4e8"/></svg>`;
const ICON_LOYLY = `<svg viewBox="0 0 48 48"><path d="M14 40c-6-8 4-12-2-22M24 42c-6-10 6-14-2-28M34 40c-6-8 4-12-2-22" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
