import type { BoutSim } from '../../sim/BoutSim';
import { haptic } from '../../platform/haptics';
import { attachDragPad } from '../../input/Gestures';
import { settings } from '../settings';
import { ICONS } from '../icons';
import { TUNING } from '../../config/tuning';
import type { ItemId } from '../../data/types';

export type MoveItem = Extract<ItemId, 'ladle' | 'frond' | 'yoga' | 'hourglass'>;
const MOVE_ITEMS: MoveItem[] = ['ladle', 'frond', 'yoga', 'hourglass'];
const LABEL: Record<MoveItem, string> = { ladle: 'LADLE', frond: 'FROND', yoga: 'POSE', hourglass: 'TIMER' };

export interface HudHandlers {
  feet(): void;
  lie(): void;
  move(id: MoveItem, at?: 'self' | 'him'): void;
  loyly(): void;
  walkout(): void;
  breath(pressed: boolean): void;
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
  private clockLabel = h('div', 'clock-label', 'MIN IN');
  private loylyFill = h('div', 'loyly-fill');
  private oppWrap = h('div', 'opp-meter');
  private oppFill = h('div', 'meter-fill opp');
  private bubbleEl = h('div', 'bubble');
  private top = h('div', 'hud-top');
  private calloutBox = h('div', 'callouts');
  private hintEl = h('div', 'hint');
  private coachEl = h('div', 'coach', '<div class="coach-card"></div><div class="coach-ghost"></div>');
  private coachLit: HTMLElement | null = null;
  /** Show his Heat meter: practice mode, or the first meeting with Brody. */
  readonly oppOn: boolean;
  private heatWrap: HTMLElement | null = null;
  private btnFeet: HTMLButtonElement;
  private btnLie: HTMLButtonElement;
  private btnLoyly: HTMLButtonElement;
  private moveBtns = new Map<MoveItem, { b: HTMLButtonElement; ring: HTMLElement }>();
  private breathEl = h('div', 'breath', '<div class="breath-ring"></div><div class="breath-core"></div><div class="breath-lbl"></div>');
  private sandEl = h('div', 'sand');
  private holdEl = h('div', 'hold-breath', '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="hb-track"/><circle cx="50" cy="50" r="44" class="hb-fill" pathLength="1"/></svg><div class="hb-lbl"></div>');
  private dragPad: HTMLElement | null = null;
  readDrag: (() => { x: number; y: number }) | null = null;
  private vignette = h('div', 'fx-vignette');
  private tunnel = h('div', 'fx-tunnel');
  readonly whiteout = h('div', 'fx-whiteout');
  private bubbleTimer = 0;
  private hintTimer = 0;
  bubbleVisible = false;

  constructor(parent: HTMLElement, sim: BoutSim, hd: HudHandlers, opts: { oppMeter?: boolean } = {}) {
    this.oppOn = settings.practice || !!opts.oppMeter;
    parent.append(this.vignette, this.tunnel, this.gestureLayer, this.el, this.whiteout);

    // --- top bar
    const top = this.top;
    const heat = h('div', 'heat');
    heat.append(h('div', 'meter-label', 'HEAT'));
    const bar = h('div', 'meter you');
    this.heatWrap = bar;
    bar.append(this.heatFill);
    heat.append(bar, this.heatPct);
    const loy = h('div', 'loyly');
    loy.append(h('div', 'loyly-label', 'LÖYLY'));
    const lb = h('div', 'loyly-bar');
    lb.append(this.loylyFill);
    loy.append(lb);
    heat.append(loy);
    if (this.oppOn) {
      this.oppWrap.append(h('div', 'meter-label', 'HIS HEAT'));
      const ob = h('div', 'meter');
      ob.append(this.oppFill);
      this.oppWrap.append(ob);
      heat.append(this.oppWrap);
    }

    const clock = h('div', 'clock');
    clock.append(this.clock, this.clockLabel);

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

    // --- bottom tray: Feet bottom-left; moves from the bag fill the right column, then the left.
    const tray = h('div', 'tray');
    const press = (b: HTMLElement) => {
      haptic('tap');
      b.classList.remove('pressed');
      void b.offsetWidth;
      b.classList.add('pressed');
    };
    const mk = (cls: string, label: string, icon: string, fn: () => void) => {
      const b = h('button', `tray-btn ${cls}`, `<div class="ring"></div><div class="icon">${icon}</div><div class="lbl">${label}</div>`) as HTMLButtonElement;
      b.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        press(b);
        fn();
      });
      return b;
    };
    const hasFlip = sim.has('flipflops');
    this.btnFeet = mk('feet', hasFlip ? 'FLIP FLOPS' : 'LIFT FEET', ICONS.feet, hd.feet);
    this.btnLoyly = mk('loyly-btn', 'LÖYLY!', ICONS.loyly, hd.loyly);
    // Lie Down is free and always there: the safe, low-reward turtle.
    this.btnLie = mk('move lie sm', 'LIE DOWN', ICONS.lie, hd.lie);

    const moves = sim.cfg.loadout.filter((id): id is MoveItem => (MOVE_ITEMS as ItemId[]).includes(id));
    const mkMove = (id: MoveItem, small: boolean) => {
      let b: HTMLButtonElement;
      if (id === 'frond') {
        // Tap = fan yourself. Flick up off the button = fan him.
        b = h('button', `tray-btn move frond${small ? ' sm' : ''}`, `<div class="ring"></div><div class="icon">${ICONS.frond}</div><div class="lbl">FROND</div><div class="flick">↑ him</div>`) as HTMLButtonElement;
        let y0 = 0;
        let down = false;
        b.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          e.preventDefault();
          b.setPointerCapture?.(e.pointerId);
          y0 = e.clientY;
          down = true;
          press(b);
        });
        const up = (e: PointerEvent) => {
          if (!down) return;
          down = false;
          hd.move('frond', e.clientY - y0 < -28 ? 'him' : 'self');
        };
        b.addEventListener('pointerup', up);
        b.addEventListener('pointercancel', () => (down = false));
      } else {
        b = mk(`move ${id}${small ? ' sm' : ''}`, LABEL[id], ICONS[id], () => hd.move(id));
      }
      this.moveBtns.set(id, { b, ring: b.querySelector('.ring')! });
      return b;
    };
    const right = h('div', 'tray-col right');
    const left = h('div', 'tray-col left');
    // Columns stack bottom-up: the first move sits in the thumb's resting spot.
    if (moves[0]) right.append(mkMove(moves[0], false));
    if (moves[1]) right.prepend(mkMove(moves[1], true));
    right.prepend(this.btnLoyly);
    left.append(this.btnFeet);
    // No foot fungus at this venue: keep the slot, hide the button.
    if (!sim.cfg.venue.hazards.fungusEveryS) this.btnFeet.style.visibility = 'hidden';
    for (const id of moves.slice(2)) left.prepend(mkMove(id, true));
    left.prepend(this.btnLie);

    // Keep the bottom-centre clear: your own head is the balance read-out.
    const center = h('div', 'tray-center');
    if (settings.control === 'drag') {
      this.dragPad = h('div', 'dragpad');
      const knob = h('div', 'dragknob');
      this.dragPad.append(knob);
      this.readDrag = attachDragPad(this.dragPad, knob);
      center.append(this.dragPad);
    }
    tray.append(left, center, right);

    // Press-and-hold anywhere: yoga breathing (IN/OUT), and holding your breath through a fart cloud.
    {
      const g = this.gestureLayer;
      g.addEventListener('pointerdown', () => hd.breath(true));
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave'] as const) g.addEventListener(ev, () => hd.breath(false));
    }
    if (moves.includes('yoga')) this.el.append(this.breathEl);
    this.el.append(this.holdEl);
    if (moves.includes('hourglass')) this.el.append(this.sandEl);

    this.el.append(top, this.bubbleEl, this.calloutBox, this.hintEl, tray, this.coachEl);
  }

  update(sim: BoutSim, dt: number) {
    const heat = sim.heat;
    this.heatFill.style.transform = `scaleX(${heat / 100})`;
    this.heatFill.style.background = heat > 80 ? '#ff2d1f' : heat > 55 ? '#ff7a1f' : '#ffb21f';
    this.heatPct.textContent = `${Math.floor(heat)}%`;
    this.el.classList.toggle('danger', heat > 80);
    this.clock.textContent = fmtClock(sim.gameT);
    if (sim.rounds > 1) this.clockLabel.textContent = `ROUND ${sim.round}/${sim.rounds}`;
    this.loylyFill.style.transform = `scaleX(${sim.loyly})`;
    this.btnLoyly.classList.toggle('ready', sim.loyly >= 1);
    if (this.oppOn) this.oppFill.style.transform = `scaleX(${Math.min(1, sim.oppH)})`;

    // cooldown rings; the ladle glows when he's open
    for (const [id, { b, ring }] of this.moveBtns) {
      const cd = id === 'yoga' ? 0 : sim.cd[id] / Math.max(0.01, sim.cdMax[id]);
      ring.style.setProperty('--cd', String(Math.max(0, Math.min(1, cd))));
      b.classList.toggle('cooling', cd > 0);
      if (id === 'ladle') b.classList.toggle('open', sim.punishOpen && sim.cd.ladle <= 0);
      if (id === 'yoga') b.classList.toggle('active', sim.yoga.on);
      if (id === 'hourglass') b.classList.toggle('active', sim.psychS > 0);
    }
    // breathing ring
    if (sim.yoga.on) {
      const phase = sim.breathPhase;
      const half = TUNING.yoga.cycleS / 2;
      const u = (sim.yoga.t % half) / half;
      const sc = phase === 'in' ? 0.55 + 0.45 * u : 1 - 0.45 * u;
      (this.breathEl.firstElementChild as HTMLElement).style.transform = `scale(${sc})`;
      this.breathEl.classList.add('on');
      this.breathEl.classList.toggle('out', phase === 'out');
      this.breathEl.classList.toggle('bad', !sim.yoga.inSync);
      (this.breathEl.lastElementChild as HTMLElement).textContent = phase === 'in' ? 'HOLD · IN' : 'LET GO · OUT';
    } else this.breathEl.classList.remove('on');
    this.sandEl.classList.toggle('on', sim.psychS > 0);
    // Fart cloud on you: frond it, or hold the screen to hold your breath.
    const cloud = sim.fartOnYou;
    const frondReady = sim.has('frond') && sim.cd.frond <= 0;
    this.holdEl.classList.toggle('on', !!cloud && !sim.yoga.on);
    if (cloud) {
      const need = cloud.windowMs * TUNING.hazards.fart.holdFrac;
      (this.holdEl.querySelector('.hb-fill') as SVGElement).style.strokeDashoffset = String(1 - Math.min(1, sim.hold.heldMs / need));
      this.holdEl.classList.toggle('held', sim.holdingBreath);
      (this.holdEl.querySelector('.hb-lbl') as HTMLElement).innerHTML = sim.holdingBreath
        ? 'HOLDING…'
        : frondReady
          ? 'FAN IT <small>or hold to hold your breath</small>'
          : 'HOLD YOUR BREATH <small>press and hold</small>';
    }
    this.moveBtns.get('frond')?.b.classList.toggle('open', !!sim.hazards.find((z) => z.kind === 'fart') && frondReady);
    this.btnLie.classList.toggle('active', sim.lie.on);
    (this.btnLie.querySelector('.lbl') as HTMLElement).textContent = sim.lie.on ? 'SIT UP' : 'LIE DOWN';
    const fungusAtFeet = sim.hazards.some((z) => z.kind === 'fungus' && z.phase === 'window');
    this.btnFeet.classList.toggle('open', fungusAtFeet);
    this.btnFeet.classList.toggle('warn', !fungusAtFeet && sim.hazards.some((z) => z.kind === 'fungus'));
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
    // Sit just above the taller button column.
    let top = Infinity;
    for (const c of this.el.querySelectorAll('.tray-col')) top = Math.min(top, c.getBoundingClientRect().top);
    if (top < Infinity) this.hintEl.style.bottom = `${this.el.clientHeight - top + 14}px`;
    this.hintEl.classList.add('show');
    this.hintTimer = s;
  }

  /**
   * A coaching card for the tutorial bout: the action slows while it's up.
   * ghost: the gesture to make; lit: what to look at or press.
   */
  coach(text: string, o: { ghost?: 'up' | 'side' | 'tap'; lit?: 'heat' | 'opp' | 'feet' | 'ladle'; pause?: boolean } = {}) {
    this.hintEl.classList.remove('show');
    (this.coachEl.firstElementChild as HTMLElement).innerHTML = text + (o.pause ? '<div class="coach-tap">tap to continue</div>' : '');
    const g = this.coachEl.lastElementChild as HTMLElement;
    g.className = `coach-ghost${o.ghost ? ' ' + o.ghost : ''}`;
    this.coachEl.classList.toggle('pause', !!o.pause);
    this.coachEl.classList.toggle('low', o.lit === 'heat' || o.lit === 'opp');
    this.coachLit?.classList.remove('coach-lit');
    this.coachLit =
      o.lit === 'heat' ? this.heatWrap : o.lit === 'opp' ? this.oppWrap : o.lit === 'feet' ? this.btnFeet : o.lit === 'ladle' ? (this.moveBtns.get('ladle')?.b ?? null) : null;
    this.coachLit?.classList.add('coach-lit');
    this.coachEl.classList.add('show');
  }

  /** Resolves on the next tap anywhere while a paused coach card is up. */
  coachTap() {
    return new Promise<void>((res) => {
      const on = (e: Event) => {
        e.stopPropagation();
        this.coachEl.removeEventListener('pointerdown', on);
        res();
      };
      this.coachEl.addEventListener('pointerdown', on);
    });
  }

  endCoach() {
    this.coachEl.classList.remove('show', 'pause');
    this.coachLit?.classList.remove('coach-lit');
    this.coachLit = null;
  }

  /** Flash his meter (the macros talk just stopped). */
  flashOpp() {
    this.oppWrap.classList.remove('flash');
    void this.oppWrap.offsetWidth;
    this.oppWrap.classList.add('flash');
  }

  destroy() {
    this.el.remove();
    this.gestureLayer.remove();
    this.vignette.remove();
    this.tunnel.remove();
    this.whiteout.remove();
  }
}

