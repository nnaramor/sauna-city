import { TUNING } from '../config/tuning';
import { Application, BlurFilter, Container, DisplacementFilter, Graphics, Sprite } from 'pixi.js';
import { BoutSim, type BoutConfig, type HazardInst, type SimEvent } from '../sim/BoutSim';
import { scoreBout, type BoutResult } from '../sim/score';
import { ASSET_BASE, getManifest, tex, type FrameEntry } from './AssetLoader';
import { Rig } from './rig/Rig';
import { Animator, mirrorClip } from './rig/Animator';
import { clipsFor, MIRROR_ON_R, restOf } from './clips/moves';
import type { Clip } from './rig/Animator';
import { PLAYER_CLIPS } from './clips/player';
import { Steam, makeNoiseTexture } from './fx/Steam';
import { Plunge } from '../ui/hud/Plunge';
import { Hud } from '../ui/hud/Hud';
import { audio } from '../audio/AudioEngine';
import { haptic } from '../platform/haptics';
import { tilt } from '../input/Tilt';
import { attachGestures } from '../input/Gestures';
import { settings, memGet, memSet } from '../ui/settings';
import { NAMES } from '../config/names';
import { ICONS } from '../ui/icons';
import { save } from '../save/store';
import { applyLook } from './look';

/** One-time hints the coaching cards replace on Brody's first meeting. */
const COACHED = new Set(['sweat', 'dodge', 'fungus', 'punish']);
const W = 720;
const H = 1560;
const SAFE_H = 1280;
const SEAT = { x: 360, y: 752 };
const PLAYER_Y = 1020;
/** Room + opponent sit a bit lower so the HUD strip never covers his face. */
const WORLD_DY = 100;
/** Camera centre (scene y) while lying down: his bench, at eye level. */
const LIE_PIVOT_Y = SEAT.y + WORLD_DY - 300;
/** Height of your bench plank in the foreground while lying down (scene units). */
const LIE_PLANK_H = 380;
/** Right edge of the room art (scene x); lying down, it lines up with the top of the screen. */
const ROOM_RIGHT = 820;
/**
 * Where the door and light switch hang in each venue (scene coords, top-left) and the door's scale.
 * They sit on the wall beside him and you tap them in the scene.
 */
const ROOM_SPOTS: Record<string, { door: [number, number]; sw: [number, number]; s: number }> = {
  default: { door: [74, 316], sw: [8, 470], s: 0.66 },
};
/** Entrance cutscene length (s); tap to skip. */
const INTRO_S = 3.6;
const STOVE = { x: 640, y: 990 };

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface Tween {
  t: number;
  dur: number;
  fn: (u: number) => void;
  done?: () => void;
}

export class BoutScene {
  readonly sim: BoutSim;
  private app: Application;
  private onEnd: (r: BoutResult, sim: BoutSim) => void;

  private camera = new Container();
  private world = new Container();
  private lens = new Container();
  private back = new Container();
  private mid = new Container();
  private front = new Container();
  private floorFx = new Container();
  private projFx = new Container();
  private props = new Map<string, Sprite>();
  private brody: Rig;
  private clips: Record<string, Clip>;
  private hiddenParts: string[] = [];
  private aura!: Sprite;
  private stillEl: HTMLElement | null = null;
  private stillFill: HTMLElement | null = null;
  private stoveFlare = 0;
  private sgW = 0;
  private sgH = 0;
  private brodyAnim = new Animator();
  private player: Rig;
  private playerAnim = new Animator();
  private steam: Steam;
  private shimmerSprite: Sprite;
  private shimmer: DisplacementFilter;
  private blur = new BlurFilter({ strength: 0, quality: 2 });
  private hud: Hud;
  private beads = new Map<number, Sprite>();
  /** Foot fungus: a DOM blob creeping in from the side, just above the button tray (the floor itself is hidden under the HUD). */
  private fungi = new Map<number, { el: HTMLElement; destroy: () => void }>();
  /** Rob's porch: the ceiling fan blades (spin until he pulls the chain), BBQ smoke. */
  private fanBlades: Container | null = null;
  private fanSpin = 1;
  private bbqEl: HTMLElement | null = null;
  private snap: { s: Sprite; done: boolean; result: 'hit' | 'dodged' | null; to: { x: number; y: number }; aim: 'L' | 'R' } | null = null;
  private waves: Array<{ s: Sprite; t: number; dur: number; y0: number; y1: number; up: boolean }> = [];
  private drops: Array<{ s: Sprite; vy: number; vx: number; life: number }> = [];
  private notes: Array<{ s: Sprite; life: number; vx: number }> = [];
  private tweens: Tween[] = [];

  private scale = 1;
  private viewH = H;
  private shake = 0;
  private benchJolt = 0;
  private dodgeX = 0;
  private sweatBoost = 0;
  private flushBoost = 0;
  private glanceT = 8;
  private fidgetT = 9;
  private dripT = 4;
  private talkT = 0;
  private talkOpen = false;
  private introT = INTRO_S;
  private introZoom = 0;
  private entrance: HTMLElement | null = null;
  private ended = false;
  private endT = 0;
  private time = 0;
  private keys = new Set<string>();
  private lieK = 0;
  private plungeUi: Plunge | null = null;
  private doorS: Sprite | null = null;
  private doorOpenS: Sprite | null = null;
  private switchS: Sprite | null = null;
  private switchOnS: Sprite | null = null;
  private cloudFx = new Container();
  private lizard: Sprite | null = null;
  private hazeEl = document.createElement('div');
  private bubbleEls = new Map<number, HTMLElement>();
  private overlayEl!: HTMLElement;
  private lizardGone = false;
  private clouds = new Map<number, Sprite>();
  private lightsEl = document.createElement('div');
  private coldEl = document.createElement('div');
  private tapRings = { door: document.createElement('div'), sw: document.createElement('div') };
  /** Your own bench plank, close to your face while lying down. */
  private liePlank = new Graphics();
  private pivotY0 = 0;
  private hintShown = new Set<string>();
  /** Brody's first meeting: his Heat meter shows, and the first of each thing slows down with a coaching card. */
  private coaching: boolean;
  /** Sim speed (coaching slows it; 0 pauses). */
  private slow = 1;
  private lesson: { id: string; done: (e: SimEvent) => boolean; realS: number; maxS: number } | null = null;
  private macrosNoted = false;
  private destroyed = false;
  private tick = () => this.update(this.app.ticker.deltaMS / 1000);
  private onResize = () => this.resize();
  private onKeyDown = (e: KeyboardEvent) => this.key(e, true);
  private onKeyUp = (e: KeyboardEvent) => this.key(e, false);

  constructor(app: Application, overlay: HTMLElement, cfg: BoutConfig, onEnd: (r: BoutResult, sim: BoutSim) => void) {
    this.app = app;
    this.onEnd = onEnd;
    this.sim = new BoutSim(cfg);
    this.coaching = cfg.opponent.id === 'brody' && cfg.difficulty === 0 && !save.progress.brody.beaten;
    const m = getManifest();

    // ---- venue
    const venue = m.venues[cfg.venue.id];
    for (const [id, p] of Object.entries(venue.props).sort((a, b) => a[1].z - b[1].z)) {
      const s = new Sprite(tex(p));
      s.anchor.set(p.anchor[0], p.anchor[1]);
      s.width = p.w;
      s.height = p.h;
      s.position.set(p.pos[0], p.pos[1]);
      ({ back: this.back, mid: this.mid, front: this.front })[p.layer].addChild(s);
      this.props.set(id, s);
    }
    {
      const blades = this.props.get('fanBlades');
      if (blades) {
        const c = new Container();
        c.position.set(360, 176);
        c.scale.set(1, 0.2);
        blades.parent!.addChildAt(c, blades.parent!.getChildIndex(blades));
        c.addChild(blades);
        blades.position.set(0, 0);
        this.fanBlades = c;
      }
    }
    // ---- room hazard props: door + light switch on the wall beside him
    {
      const hz = cfg.venue.hazards;
      const spot = ROOM_SPOTS[cfg.venue.id] ?? ROOM_SPOTS.default;
      const put = (f: FrameEntry, x: number, y: number, k: number, visible = true) => {
        const sp = new Sprite(tex(f));
        sp.width = f.w * k;
        sp.height = f.h * k;
        sp.position.set(x, y);
        sp.visible = visible;
        this.back.addChild(sp);
        return sp;
      };
      if (hz.doorEveryS) {
        this.doorS = put(m.fx.door, spot.door[0], spot.door[1], spot.s);
        this.doorOpenS = put(m.fx.doorOpen, spot.door[0] - 30 * spot.s, spot.door[1], spot.s, false);
      }
      if (hz.lightsEveryS) {
        this.switchS = put(m.fx.switch, spot.sw[0], spot.sw[1], 1);
        this.switchOnS = put(m.fx.switchOn, spot.sw[0] + 16, spot.sw[1] + 16, 1, false);
      }
    }
    const sg0 = this.props.get('stoveGlow');
    if (sg0) [this.sgW, this.sgH] = [sg0.width, sg0.height];
    for (const id of ['speakerLight', 'irGlow']) {
      const s = this.props.get(id);
      if (s) s.alpha = 0;
    }

    // ---- characters
    const ce = m.characters[cfg.opponent.id];
    this.clips = clipsFor(cfg.opponent.id, restOf(ce));
    this.hiddenParts = Object.entries(ce.parts).filter(([, p]) => p.hidden).map(([id]) => id);
    this.brody = new Rig(ce);
    this.brody.root.position.set(SEAT.x, SEAT.y);
    this.brodyAnim.play('base', this.clips.idle);
    this.player = new Rig(m.characters.player);
    applyLook(this.player, save.player);
    this.player.root.position.set(0, PLAYER_Y);
    this.playerAnim.play('base', PLAYER_CLIPS.idle);

    // ---- steam + shimmer
    this.steam = new Steam(tex(m.fx.puff), settings.reducedMotion ? 160 : 300);
    this.steam.density = cfg.venue.steamDensity;
    this.shimmerSprite = new Sprite(makeNoiseTexture());
    this.shimmerSprite.scale.set(4);
    this.shimmer = new DisplacementFilter({ sprite: this.shimmerSprite, scale: 0 });
    this.shimmer.resolution = 1;
    this.blur.resolution = 0.5;

    // calm aura (totonou): a soft gold glow behind him
    this.aura = new Sprite(tex(m.fx.puff));
    this.aura.anchor.set(0.5);
    this.aura.tint = 0xffd27a;
    this.aura.blendMode = 'add';
    const au = ce.sockets?.aura ?? { x: 0, y: -240 };
    this.aura.position.set(SEAT.x + au.x * ce.scale, SEAT.y + au.y * ce.scale);
    this.aura.scale.set(7);
    this.aura.alpha = 0;

    this.world.addChild(this.back, this.aura, this.brody.root, this.mid, this.floorFx, this.front, this.steam.view, this.projFx, this.shimmerSprite);
    this.world.y = WORLD_DY;
    this.cloudFx.y = WORLD_DY;
    this.camera.addChild(this.world, this.player.root, this.cloudFx);
    if (this.sim.has('lizard')) {
      // Your lizard talisman, on the bench edge in the lower-left corner of your view.
      this.lizard = new Sprite(tex(m.fx.lizard));
      this.lizard.anchor.set(0.5);
      this.lizard.scale.set(0.7);
      this.lens.addChild(this.lizard);
    }
    this.liePlank.visible = false;
    this.lens.addChild(this.liePlank);
    app.stage.addChild(this.camera, this.lens);
    this.applyFilters();

    // ---- HUD + input
    this.lightsEl.className = 'fx-lights';
    this.coldEl.className = 'fx-cold';
    this.tapRings.door.className = 'tap-ring';
    this.tapRings.sw.className = 'tap-ring';
    this.hazeEl.className = 'fx-haze';
    this.overlayEl = overlay;
    overlay.append(this.hazeEl, this.lightsEl, this.coldEl);
    this.hud = new Hud(overlay, this.sim, {
      feet: () => this.sim.send({ type: 'feet' }),
      lie: () => this.sim.send({ type: 'lie' }),
      move: (id, at) => this.sim.send(id === 'frond' ? { type: 'frond', at: at ?? 'self' } : { type: id }),
      loyly: () => this.sim.send({ type: 'loyly' }),
      walkout: () => this.sim.send({ type: 'walkout' }),
      breath: (p) => this.sim.setBreath(p),
    }, { oppMeter: this.coaching });
    overlay.append(this.tapRings.door, this.tapRings.sw);
    attachGestures(this.hud.gestureLayer, {
      swipeUp: () => {
        haptic('tap');
        this.sim.send({ type: 'towel' });
      },
      swipe: (side) => {
        haptic('tap');
        this.sim.send({ type: 'dodge', side });
      },
      tap: (x, y) => this.onTap(x, y),
    });
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.resize();

    // ---- entrance: the door swings open, steam rolls out, he looks up, you sit
    this.playEntrance(overlay, cfg);
    app.ticker.add(this.tick);
  }

  // ------------------------------------------------------------------ entrance
  private playEntrance(overlay: HTMLElement, cfg: BoutConfig) {
    const name = NAMES.opponents[cfg.opponent.id];
    const rm = settings.reducedMotion;
    const el = document.createElement('div');
    el.className = `entrance${rm ? ' rm' : ''}`;
    el.innerHTML = `<div class="door-frame"><div class="door-panel"><div class="door-window"></div><div class="door-handle"></div></div></div>
      <div class="ent-name"><small>${NAMES.venues[cfg.venue.id]}</small>${name}</div>
      <div class="ent-seat">Take your seat</div><div class="ent-skip">tap to skip</div>`;
    overlay.append(el);
    this.entrance = el;
    this.hud.el.classList.add('hidden');
    this.introZoom = rm ? 0 : 1;
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.endEntrance(true);
    });
    audio.startAmbient();
    tilt.calibrate();
    setTimeout(() => !this.destroyed && this.introT > 0 && audio.door(), 150);
    setTimeout(() => {
      if (this.destroyed || this.introT <= 0) return;
      this.steam.wave(1500, 200, 40, 1.4);
    }, 500);
    setTimeout(() => {
      if (this.destroyed || this.introT <= 0) return;
      this.brodyAnim.play('overlay', { dur: 1500, tracks: { head: [{ t: 0, rot: 0.05, y: 14 }, { t: 700, rot: 0.05, y: 14 }, { t: 1100, e: 'out' }] }, frames: { eyes: [[0, 'closed'], [800, 'open']], mouth: [[0, 'flat'], [1100, 'smirk']] } });
    }, 1100);
  }

  private endEntrance(skipped: boolean) {
    if (!this.entrance) return;
    const el = this.entrance;
    this.entrance = null;
    if (skipped) {
      this.introT = Math.min(this.introT, 0.25);
      this.brodyAnim.stop('overlay');
    }
    el.classList.add('gone');
    this.hud.el.classList.remove('hidden');
    setTimeout(() => el.remove(), 300);
  }

  // ------------------------------------------------------------------ layout
  private resize() {
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    let s = w / W;
    if (h / s < SAFE_H) s = h / SAFE_H;
    this.scale = s;
    this.viewH = h / s;
    for (const c of [this.camera, this.lens]) {
      c.scale.set(s);
      c.position.set(w / 2, h / 2);
      const top = Math.min(60, Math.max(0, H - this.viewH) / 2);
      c.pivot.set(W / 2, top + this.viewH / 2);
    }
    this.pivotY0 = this.camera.pivot.y;
    const bot = this.viewTop() + this.viewH;
    const g = this.liePlank.clear();
    g.rect(-120, bot - LIE_PLANK_H, W + 240, LIE_PLANK_H + 40).fill(0xb9783f);
    for (let i = 0; i < 4; i++) g.rect(-120, bot - LIE_PLANK_H + 40 + i * 78, W + 240, 6).fill({ color: 0x8a5228, alpha: 0.6 });
    g.rect(-120, bot - LIE_PLANK_H, W + 240, 22).fill(0xd9a066);
    g.rect(-120, bot - LIE_PLANK_H - 4, W + 240, 8).fill(0x2b1a14);
  }

  private viewTop() {
    return this.lens.pivot.y - this.viewH / 2;
  }

  private applyFilters() {
    const wantShimmer = !settings.reducedMotion;
    this.world.filters = wantShimmer ? [this.shimmer] : [];
  }

  private toScreen(c: Container, dx = 0, dy = 0) {
    const p = c.toGlobal({ x: dx, y: dy });
    return { x: p.x, y: p.y };
  }

  /** An opponent socket (from his skeleton) in screen space. */
  private oppScreen(name: string, jitter?: [number, number]) {
    const s = this.brody.socket(name, jitter);
    return s ? this.toScreen(s.node, s.x, s.y) : this.toScreen(this.brody.root);
  }

  /** An opponent socket in world space. */
  private oppWorld(name: string, jitter?: [number, number]) {
    const s = this.brody.socket(name, jitter);
    return this.world.toLocal(s ? s.node.toGlobal({ x: s.x, y: s.y }) : this.brody.root.toGlobal({ x: 0, y: 0 }));
  }

  private key(e: KeyboardEvent, down: boolean) {
    if (down) this.keys.add(e.key);
    else this.keys.delete(e.key);
    if (!down && e.key.toLowerCase() === 'b') this.sim.setBreath(false);
    if (!down || e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'w') this.sim.send({ type: 'towel' });
    else if (k === 'arrowleft' || k === 'q') this.sim.send({ type: 'dodge', side: 'L' });
    else if (k === 'arrowright' || k === 'e') this.sim.send({ type: 'dodge', side: 'R' });
    else if (k === 'f') this.sim.send({ type: 'feet' });
    else if (k === 'k') this.sim.send({ type: 'lie' });
    else if (k === 'l') this.sim.send({ type: 'ladle' });
    else if (k === ' ') this.sim.send({ type: 'loyly' });
    else if (k === 'r') this.sim.send({ type: 'frond', at: 'self' });
    else if (k === 't') this.sim.send({ type: 'frond', at: 'him' });
    else if (k === 'y') this.sim.send({ type: 'yoga' });
    else if (k === 'h') this.sim.send({ type: 'hourglass' });
    else if (k === 'b') this.sim.setBreath(true);
  }

  private readControl(dt: number) {
    if (settings.control === 'tilt' && tilt.hasData) return tilt.read(dt);
    const d = this.hud.readDrag?.();
    if (d && (d.x || d.y)) return d;
    let x = 0,
      y = 0;
    if (this.keys.has('a') || this.keys.has('A')) x -= 1;
    if (this.keys.has('d') || this.keys.has('D')) x += 1;
    if (this.keys.has('s') || this.keys.has('S')) y += 1;
    if (this.keys.has('x') || this.keys.has('X')) y -= 1;
    return { x, y };
  }

  private once(id: string, text: string, s = 3.4) {
    if (this.coaching && COACHED.has(id)) return; // the lesson card covers it
    if (this.hintShown.has(id)) return;
    const n = memGet('hint.' + id);
    if (n >= 2) return;
    this.hintShown.add(id);
    memSet('hint.' + id, n + 1);
    this.hud.hint(text, s);
  }

  /** Start a coaching lesson (once per save): slow the sim, show the card, wait for the action. */
  private teach(id: string, text: string, o: Parameters<Hud['coach']>[1] & { slow?: number; done: (e: SimEvent) => boolean; maxS?: number }) {
    if (!this.coaching || this.lesson || this.ended || memGet('coach.' + id) > 0) return;
    memSet('coach.' + id, 1);
    this.lesson = { id, done: o.done, realS: 0, maxS: o.maxS ?? 9 };
    this.slow = o.slow ?? 0.15;
    this.hud.coach(text, o);
  }

  private endLesson() {
    if (!this.lesson) return;
    this.lesson = null;
    this.slow = 1;
    this.hud.endCoach();
  }

  /** The opening pause: point at both meters, then let him start. */
  private async teachMeters() {
    if (!this.coaching || memGet('coach.meters') > 0) return false;
    memSet('coach.meters', 1);
    this.lesson = { id: 'meters', done: () => false, realS: 0, maxS: Infinity };
    this.slow = 0;
    this.hud.coach('This is <b>your Heat</b>. It climbs the whole time you sit. Hit 100% and you pass out.', { lit: 'heat', pause: true });
    await this.hud.coachTap();
    if (this.destroyed) return true;
    this.hud.coach('This is <b>his Heat</b>. When his hits 100%, he walks out and you win. Just outlast him.', { lit: 'opp', pause: true });
    await this.hud.coachTap();
    if (this.destroyed) return true;
    this.endLesson();
    this.once('balance', settings.control === 'tilt' && tilt.hasData ? 'Tilt your phone to keep your head <b>centered</b>' : 'Drag the pad to keep your head <b>centered</b>', 4);
    return true;
  }

  // ------------------------------------------------------------------ frame
  private update(dt: number) {
    if (this.destroyed) return;
    dt = Math.min(dt, 0.05);
    this.time += dt;
    const sim = this.sim;

    if (this.introT > 0) {
      this.introT -= dt;
      this.introZoom = Math.max(0, Math.min(this.introZoom, this.introT / (INTRO_S - 1.2)));
      if (this.introT <= 0.3) this.endEntrance(false);
      if (this.introT <= 0) {
        this.introZoom = 0;
        if (this.coaching && memGet('coach.meters') === 0) void this.teachMeters();
        else this.once('balance', settings.control === 'tilt' && tilt.hasData ? 'Tilt your phone to keep your head <b>centered</b>' : 'Drag the pad to keep your head <b>centered</b>', 4);
      }
    } else if (!this.ended) {
      const c = this.readControl(dt);
      sim.setControl(c.x, c.y);
      for (const e of sim.update(dt * this.slow)) {
        this.handle(e);
        if (this.lesson?.done(e)) this.endLesson();
      }
      if (this.lesson && this.slow > 0 && (this.lesson.realS += dt) > this.lesson.maxS) this.endLesson();
      if (sim.punishOpen && sim.cd.ladle <= 0 && sim.has('ladle'))
        this.teach('punish', 'He’s distracted. <b>Tap LADLE</b>: steam on the stones hits him hardest when he’s open like this.', {
          lit: 'ladle',
          slow: 0.3,
          done: (e) => e.type === 'ladle' || (e.type === 'moveEnd' && !this.sim.punishOpen),
        });
      if (Math.hypot(sim.head.x, sim.head.y) > 0.72) this.once('offcenter', 'Off-center = you heat up <b>faster</b>. Straighten up!');
      if (sim.punishOpen && sim.cd.ladle <= 0 && sim.has('ladle')) this.once('punish', 'He’s open! Tap <b>LADLE</b> now', 2.5);
    } else {
      this.endT += dt;
    }

    const sdt = this.introT > 0 ? dt : dt * this.slow;
    this.updateTweens(sdt);
    this.updateBrody(sdt);
    this.updatePlayer(sdt);
    this.updateHazards();
    this.updateTapRings();
    this.updateLizard(dt);
    this.steam.view.alpha += ((sim.lights.on ? 0.3 : 1) - this.steam.view.alpha) * Math.min(1, dt * 12);
    this.hazeEl.style.opacity = String(Math.min(1, sim.hazeS / 2));
    this.updateFx(dt);
    this.updateCamera(dt);
    this.hud.update(sim, dt);
    this.plungeUi?.update();
    if (!this.ended) audio.update(dt, sim.heat, this.roomHeat());
    if (this.hud.bubbleVisible) {
      const p = this.oppScreen('bubble');
      this.hud.positionBubble(p.x, p.y);
    }
  }

  private roomHeat() {
    return Math.min(1, this.sim.cfg.venue.roomTemp + this.sim.roomBoost * 0.8 + this.sim.heat / 400);
  }

  // ------------------------------------------------------------------ events
  private handle(e: SimEvent) {
    const sim = this.sim;
    switch (e.type) {
      case 'moveWindup': {
        const def = e.move.def;
        this.playBrodyAction('windup_' + def.id, e.move.aim, true);
        this.playCue(def.cue, e.move.windupMs);
        if (def.id === 'curls') this.once('curls', 'Bench shake coming — <b>hold your balance</b>!');
        else if (def.id === 'snap') this.once('dodge', 'He’s twisting his towel! <b>Swipe ← or →</b> to dodge the snap', 3.2);
        else if (def.kind === 'balance') this.once('balanceMove', 'He’s rocking the bench — <b>hold your balance</b>!');
        else if (def.hits) this.once('flurry', 'A flurry! <b>Swipe away</b> from every swing', 3.2);
        else if (def.kind === 'still') this.once('still', '<b>Don’t flinch.</b> Keep centered and touch nothing until it passes.', 3.6);
        else if (def.kind === 'dodge' && def.aimFixed) this.once('fixedDodge', 'Watch where it’s aimed — <b>swipe</b> to the other side', 3);
        if (def.fx === 'calm') this.once('calm', 'Total calm: his tells are hidden. <b>Survive it.</b>', 3.2);
        if (def.fx === 'fan') this.once('fan', 'He’s reaching for the fan chain — his arm’s out of the tent. <b>LADLE</b> him!', 3.4);
        if (def.fx === 'jug') this.once('jug', 'Water break: he’s cooling off. Both hands on the jug — <b>LADLE</b> him!', 3.4);
        if (def.fx === 'infrared' || def.fx === 'stoke' || def.fx === 'inhale') this.once('hot', 'He’s heating the room — <b>LADLE</b> him while he’s busy!', 3.2);
        if (e.callout) this.say(e.callout, 'shout');
        break;
      }
      case 'moveStrike': {
        const id = e.move.def.id;
        if (id === 'snap')
          this.teach('snap', 'Towel snap! <b>Swipe ← or →</b> to dodge it.', { ghost: 'side', done: (x) => x.type === 'moveResolved' && x.move.def.id === 'snap' });
        this.playBrodyAction('strike_' + id, e.move.aim, true);
        if (id === 'snap') this.launchSnap(e.move.aim, e.move.strikeMs);
        if (id === 'aux') {
          this.once('aux', 'Music speeds up hazards. He’s vibing — <b>LADLE</b> him!', 3.5);
        }
        this.strikeFx(e.move);
        break;
      }
      case 'subStrike': {
        const id = e.move.def.id;
        const clip = this.clips[(e.aim === 'L' ? 'swingL_' : 'swingR_') + id];
        if (clip) this.brodyAnim.play('action', clip, { hold: true });
        audio.swat(id !== 'tsuppari');
        this.launchLeaf(e.aim, e.move.strikeMs / Math.max(1, e.move.def.hits ?? 1), id === 'tsuppari');
        break;
      }
      case 'subResolved': {
        if (e.result === 'hit') {
          this.shake = Math.max(this.shake, 9);
          haptic('hit');
          audio.oof();
        } else if (e.result === 'perfect') audio.perfect();
        break;
      }
      case 'fidget': {
        audio.fail();
        this.hud.callout('FLINCHED!', 'bad');
        this.stillEl?.classList.add('broke');
        break;
      }
      case 'balanceKick':
        audio.creak(0.9 + Math.random() * 0.3);
        this.benchJolt = 1;
        this.shake = Math.max(this.shake, 6 * e.force);
        break;
      case 'moveResolved': {
        const scr = this.oppScreen('callout');
        const k = e.move.def.kind;
        if (e.result === 'perfect') {
          audio.perfect();
          this.hud.callout(k === 'still' ? 'UNBOTHERED' : 'PERFECT!', 'good', scr.x, scr.y + 120);
        } else if (e.result === 'beaten') {
          this.hud.callout(k === 'dodge' ? 'DODGED' : k === 'still' ? 'UNFAZED' : 'STEADY', 'info', scr.x, scr.y + 120);
        } else if (k === 'still' && !e.move.fidgeted) {
          audio.fail();
          this.hud.callout('RATTLED', 'bad');
        }
        if (k === 'still') this.hideStill();
        if (e.move.def.id === 'snap') this.resolveSnap(e.result !== 'hit');
        break;
      }
      case 'moveRecover': {
        const id = e.move.def.id;
        this.playBrodyAction('recover_' + id, e.move.aim, false);
        break;
      }
      case 'moveEnd':
        this.brodyAnim.stop('action');
        this.hideStill();
        break;
      case 'hazardSpawn':
        if (e.hazard.kind === 'fart') {
          this.spawnCloud(e.hazard);
          audio.creak(0.5);
          this.once('fart', sim.has('frond') ? 'Uh oh. <b>Fan it</b> with the frond (flick ↑ to send it back at him), or <b>hold the screen</b> to hold your breath.' : 'Uh oh. <b>Hold the screen</b> to hold your breath until it passes.', 4);
        } else if (e.hazard.kind === 'sweat') {
          audio.drip();
          this.spawnBead(e.hazard);
        } else if (e.hazard.kind === 'mosquito') {
          audio.buzz();
          this.spawnMosquito(e.hazard);
          this.once('mosquito', 'Mosquito! <b>Tap it</b> when it lands on you.', 3.2);
        } else {
          this.spawnFungus(e.hazard);
          this.once('fungus', 'Foot fungus creeping in! Tap <b>FEET</b> when it reaches you', 3.5);
        }
        break;
      case 'hazardWindow': {
        const hz = e.hazard;
        if (hz.kind === 'sweat') {
          this.teach('sweat', 'Sweat’s about to drip in your eye. <b>Swipe UP</b> to wipe it.', { ghost: 'up', done: (x) => x.type === 'hazardResolved' && x.hazard === hz });
          this.once('sweat', '<b>Swipe UP</b> to wipe the sweat!', 2.5);
        } else if (hz.kind === 'fungus')
          this.teach('fungus', sim.has('flipflops') ? 'Fungus at your toes! <b>Tap FLIP FLOPS</b>.' : 'Fungus at your toes! <b>Tap LIFT FEET</b>.', { lit: 'feet', done: (x) => x.type === 'hazardResolved' && x.hazard === hz });
        break;
      }
      case 'hazardResolved':
        this.resolveHazardFx(e.hazard, e.result);
        if (e.result === 'perfect') {
          audio.perfect();
          this.hud.callout('PERFECT!', 'good');
        } else if (e.result === 'miss') {
          audio.fail();
          this.hud.callout(e.hazard.kind === 'sweat' ? 'SWEAT IN YOUR EYES' : e.hazard.kind === 'mosquito' ? 'BITTEN!' : 'ITCHY!', 'bad');
        }
        break;
      case 'towel':
        this.playerAnim.play('action', PLAYER_CLIPS.towel);
        audio.swish();
        break;
      case 'feet':
        this.playerAnim.play('action', PLAYER_CLIPS.feet);
        audio.thud();
        break;
      case 'dodge':
        audio.whoosh();
        break;
      case 'ladle': {
        this.playerAnim.play('action', PLAYER_CLIPS.ladle);
        setTimeout(() => this.ladleFx(false, e.punish), 170);
        if (e.punish) {
          haptic('success');
          const scr = this.toScreen(this.brody.node('head')!, 0, 0);
          this.hud.callout('PUNISH!', 'good', scr.x, scr.y + 60);
        }
        break;
      }
      case 'loyly':
        this.ladleFx(true, true);
        this.hud.callout('LÖYLY!!', 'good');
        break;
      case 'loylyReady':
        audio.ready();
        this.hud.callout('LÖYLY READY', 'info');
        this.once('loyly', 'Perfect counters charged your <b>LÖYLY</b>. Unleash it!', 3);
        break;
      case 'perfect':
        break;
      case 'playerHit':
        this.playerAnim.play('overlay', PLAYER_CLIPS.hit);
        this.shake = Math.max(this.shake, 10 + e.heat * 2);
        audio.oof();
        haptic('hit');
        break;
      case 'stagger':
        audio.dizzy();
        this.hud.callout('STAGGERED!', 'bad');
        break;
      case 'taunt': {
        const crack = sim.oppRevealed > 0.85 ? 1 : 0;
        this.say(e.text, 'talk', crack);
        if (this.coaching && !this.macrosNoted && (e.state === 'cooking' || e.state === 'breaking')) {
          this.macrosNoted = true;
          this.hud.flashOpp();
          setTimeout(() => !this.destroyed && !this.lesson && this.hud.hint('He stopped talking macros. <b>Check his Heat:</b> he’s cooking. Keep sitting.', 4.5), 1800);
        }
        break;
      }
      case 'hazardRush':
        audio.startMusic(e.s);
        break;
      case 'frond': {
        this.playerAnim.play('action', PLAYER_CLIPS.towel);
        audio.swish();
        if (e.at === 'self') {
          this.hud.callout(`−${Math.round(e.amount)} HEAT`, 'info');
          this.steam.wave(1500, 1900, 10, 0.8);
        } else {
          this.steam.wave(1400, 420, 18, 0.8);
          setTimeout(() => {
            if (this.ended || this.destroyed) return;
            this.brodyAnim.play('overlay', this.clips.hit);
            this.flushBoost = Math.min(0.8, this.flushBoost + 0.3);
          }, 350);
          this.once('frondHim', 'Fanning hot air at him wears him down. Best when he’s <b>open</b>.', 3);
        }
        break;
      }
      case 'lights':
        this.lightsEl.classList.toggle('on', e.on);
        if (this.switchOnS) this.switchOnS.visible = e.on;
        if (e.on) {
          audio.crack();
          haptic('hit');
          this.hud.callout('LIGHTS!', 'info');
          this.once('lights', 'Someone hit the lights: his tells are washed out. <b>Tap the switch</b> to kill them.', 3.5);
        } else if (e.by === 'you') audio.swish();
        break;
      case 'door':
        if (this.doorS) this.doorS.visible = !e.open;
        if (this.doorOpenS) this.doorOpenS.visible = e.open;
        this.coldEl.classList.toggle('on', e.open);
        audio.door();
        if (e.open) {
          this.hud.callout('DOOR!', 'info');
          this.steam.wave(200, 600, 10, 0.5);
          this.once('door', 'Door’s open: cool air for <b>both</b> of you. <b>Tap the door</b> to close it, or leave it if you need the air.', 4.2);
        }
        break;
      case 'haze':
        audio.hiss(false);
        this.once('haze', 'Incense haze: everything you do lands <b>a beat late</b>. Act early.', 3.6);
        break;
      case 'chatter': {
        const lines = sim.cfg.opponent.lines.chatter ?? ['…'];
        const b = document.createElement('button');
        b.className = 'chat-bubble';
        b.textContent = lines[e.bubble.line % lines.length];
        b.style.left = `${e.bubble.u * 100}%`;
        b.style.top = `${10 + e.bubble.v * 70}%`;
        b.style.setProperty('--tilt', `${((e.bubble.line % 7) - 3) * 2}deg`);
        b.addEventListener('pointerdown', (ev) => {
          ev.stopPropagation();
          ev.preventDefault();
          haptic('tap');
          this.sim.send({ type: 'shush', id: e.bubble.id });
        });
        this.overlayEl.append(b);
        this.bubbleEls.set(e.bubble.id, b);
        audio.auxTap();
        this.once('chatter', 'She won’t stop talking: <b>tap the bubbles</b> away. Each one left up makes you hotter.', 3.6);
        break;
      }
      case 'swat':
        audio.splat();
        haptic('tap');
        break;
      case 'bbq':
        if (e.on) {
          this.showBbq(e.side ?? 'L');
          this.hud.callout('SMELL THAT?', 'info');
          this.once('bbq', 'Somebody’s smoking a brisket. Don’t drift toward it: <b>stay centered</b> until the smoke clears.', 3.8);
        } else {
          this.hideBbq();
          if (e.result === 'lured') {
            audio.fail();
            this.hud.callout('LURED BY THE BBQ', 'bad');
          } else {
            audio.perfect();
            this.hud.callout('RESISTED!', 'good');
          }
        }
        break;
      case 'shush': {
        const b = this.bubbleEls.get(e.id);
        this.bubbleEls.delete(e.id);
        if (b) {
          b.classList.add('pop');
          setTimeout(() => b.remove(), 220);
        }
        break;
      }
      case 'lizardFled':
        this.lizardGone = true;
        this.hud.callout('LIZARD BOLTED', 'bad');
        this.once('lizard', 'Your lizard bolted: it’s <b>dangerously hot</b>. His Sweat Equity bonus went with him.', 3.5);
        audio.swish();
        break;
      case 'fartBack':
        setTimeout(() => {
          if (this.ended || this.destroyed) return;
          this.brodyAnim.play('overlay', this.clips.hit);
          this.say(pick(['Hey!', 'Rude.', 'Wasn’t me.', 'Okay, fair.']), 'shout');
        }, 450);
        break;
      case 'lie':
        audio.swish();
        this.benchJolt = 0.6;
        if (e.on) this.once('lie', 'Lying down: <b>slow Heat</b>, no wobble, but your reactions are a beat late and you earn <b>much less SE</b>.', 4);
        break;
      case 'yoga':
        if (e.on) {
          audio.ready();
          this.once('yoga', '<b>Hold</b> the screen while the ring grows. <b>Let go</b> while it shrinks.', 4);
        } else audio.swish();
        break;
      case 'hourglass': {
        audio.twist(900);
        const f = document.createElement('div');
        f.className = 'hourglass-flip';
        f.innerHTML = ICONS.hourglass;
        this.hud.el.append(f);
        setTimeout(() => f.remove(), 1300);
        const lines = sim.cfg.opponent.lines.hourglass;
        if (lines?.length) setTimeout(() => !this.ended && !this.destroyed && this.say(pick(lines), 'talk'), 900);
        this.brodyAnim.play('overlay', this.clips.glance);
        break;
      }
      case 'stateChange':
        break;
      case 'plunge':
        // Everybody out: clear the room and head for the ice hole.
        for (const b of this.bubbleEls.values()) b.remove();
        this.bubbleEls.clear();
        for (const s of this.beads.values()) s.destroy();
        for (const s of this.fungi.values()) s.destroy();
        this.beads.clear();
        this.fungi.clear();
        this.brodyAnim.stop('action');
        audio.door();
        this.plungeUi = new Plunge(this.hud.el.parentElement!, sim, e.round);
        break;
      case 'plungeIn':
        this.plungeUi?.in();
        break;
      case 'plungeOut':
        this.plungeUi?.out(e.who);
        break;
      case 'shiver':
        if (sim.phase === 'sauna') this.hud.hint('Still shivering from the ice: your head wobbles more for a bit.', 2.6);
        break;
      case 'round':
        this.plungeUi?.destroy();
        this.plungeUi = null;
        audio.door();
        this.hud.callout(`ROUND ${e.round}`, 'info');
        break;
      case 'end':
        this.plungeUi?.destroy();
        this.plungeUi = null;
        this.finish(e.outcome);
        break;
    }
  }

  private say(text: string, kind: 'talk' | 'shout', crack = 0) {
    const p = this.oppScreen('bubble');
    this.hud.bubble(text, p.x, p.y, kind, crack);
    this.talkT = 0;
  }

  private playCue(cue: string, ms: number) {
    switch (cue) {
      case 'grunt': return audio.grunt();
      case 'twist': return audio.twist(ms);
      case 'aux': return audio.auxTap();
      case 'tap': return audio.auxTap();
      case 'ring': return audio.chime();
      case 'shake': return audio.rattle(ms);
      case 'swish': return audio.swish();
      case 'hiss': return audio.hiss(false);
      case 'stomp': return audio.grunt();
      case 'inhale': return audio.breath(true, ms / 1000);
      case 'bell': return audio.bell();
      case 'stoke': return audio.creak(0.7);
      case 'silence': return;
      default: return;
    }
  }

  /** Visuals at the moment a move lands. */
  private strikeFx(m: { def: import('../data/types').MoveDef; aim: 'L' | 'R'; strikeMs: number }) {
    const fx = m.def.fx;
    if (m.def.kind === 'balance' && m.def.id === 'stomp') {
      audio.stomp();
      this.shake = Math.max(this.shake, 14);
      this.steam.burst(SEAT.x, SEAT.y + 120, 14, 0.8);
    }
    if (m.def.kind === 'still') this.showStill(m.strikeMs);
    switch (fx) {
      case 'mist':
        audio.spray();
        this.launchMist(m.aim, m.strikeMs);
        break;
      case 'wave': {
        const big = m.def.id === 'bigLoyly';
        audio.hiss(big);
        this.steam.burst(STOVE.x, STOVE.y, big ? 46 : 26, big ? 1.5 : 1);
        const s = new Sprite(tex(getManifest().fx.wave));
        s.anchor.set(0.5);
        s.x = big ? (m.aim === 'L' ? 220 : 500) : 360;
        s.tint = 0xffb48a;
        this.projFx.addChild(s);
        this.waves.push({ s, t: 0, dur: big ? 0.9 : 1.3, y0: 520, y1: 1700, up: false });
        this.steam.wave(520, 1600, big ? 26 : 16, big ? 1 : 1.4);
        break;
      }
      case 'stoke':
        audio.stoke();
        this.stoveFlare = 1;
        this.steam.burst(STOVE.x, STOVE.y - 40, 20, 1.2);
        break;
      case 'inhale':
        audio.breath(false, m.strikeMs / 1000);
        this.steam.wave(SEAT.y - 200, 1500, 20, m.strikeMs / 1000);
        break;
      case 'calm':
        audio.chime();
        break;
      case 'infrared':
        audio.hum(0.8);
        break;
      case 'drum':
        for (let i = 0; i < 4; i++) setTimeout(() => { if (!this.destroyed) { audio.stomp(); this.benchJolt = 0.5; } }, i * 260);
        this.hud.callout('DRUM CIRCLE', 'info');
        break;
      case 'haze':
        this.steam.burst(SEAT.x, SEAT.y - 120, 18, 1.2);
        break;
      case 'fan':
        audio.crack();
        this.hud.callout('FAN OFF', 'info');
        this.once('fanOff', 'No breeze: the porch heats up <b>faster</b> for a while.', 3.2);
        break;
      case 'hype':
        audio.bell();
        haptic('hit');
        this.shake = Math.max(this.shake, 10);
        this.hud.callout('SAUNA CITY, BABY!', 'bad');
        this.reactions();
        break;
      case 'jug':
        audio.glug(4);
        break;
    }
  }

  /** "Sauna city, baby!" — the reaction emoji float up like the text thread. */
  private reactions() {
    const row = document.createElement('div');
    row.className = 'react-float';
    row.innerHTML = ['😅', '‼️', '❤️'].map((e, i) => `<span style="--i:${i}">${e}</span>`).join('');
    this.overlayEl.append(row);
    setTimeout(() => row.remove(), 2200);
  }

  private spawnMosquito(h: HazardInst) {
    const b = document.createElement('button');
    b.className = 'mosquito';
    b.setAttribute('aria-label', 'Swat the mosquito');
    b.innerHTML = `<img alt="" src="${ASSET_BASE + getManifest().fx.mosquito.src}">`;
    b.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
      ev.preventDefault();
      this.sim.send({ type: 'swat', id: h.id });
    });
    // each one wanders its own path, then lands somewhere on your arms or shoulders
    const seed = (h.id * 9301 + 49297) % 233280;
    b.dataset.ax = String(0.18 + ((seed % 100) / 100) * 0.64);
    b.dataset.ay = String(0.5 + ((seed % 37) / 37) * 0.18);
    this.overlayEl.append(b);
    this.fungi.set(h.id, { el: b, destroy: () => b.remove() });
  }

  private showBbq(side: 'L' | 'R') {
    this.hideBbq();
    const el = document.createElement('div');
    el.className = `bbq-smoke from-${side === 'L' ? 'l' : 'r'}`;
    const src = ASSET_BASE + getManifest().fx.bbqSmoke.src;
    el.innerHTML = `<img alt="" src="${src}"><img alt="" src="${src}"><img alt="" src="${src}"><b>🍖</b>`;
    this.overlayEl.append(el);
    this.bbqEl = el;
  }
  private hideBbq() {
    const el = this.bbqEl;
    this.bbqEl = null;
    if (!el) return;
    el.classList.add('gone');
    setTimeout(() => el.remove(), 600);
  }

  private showStill(ms: number) {
    this.hideStill();
    const el = document.createElement('div');
    el.className = 'still-meter';
    el.innerHTML = '<span>HOLD STILL</span><i><b></b></i>';
    el.style.setProperty('--dur', ms + 'ms');
    this.hud.el.append(el);
    this.stillEl = el;
    this.stillFill = el.querySelector('b');
  }

  private hideStill() {
    const el = this.stillEl;
    if (!el) return;
    this.stillEl = this.stillFill = null;
    el.classList.add('gone');
    setTimeout(() => el.remove(), 350);
  }

  private playBrodyAction(name: string, aim: 'L' | 'R', hold: boolean) {
    const clip = this.clips[name];
    if (!clip) return;
    const mirror = aim === 'R' && [...MIRROR_ON_R].some((id) => name.endsWith('_' + id));
    this.brodyAnim.play('action', mirror ? mirrorClip(clip) : clip, { hold });
  }

  // ------------------------------------------------------------------ brody
  private updateBrody(dt: number) {
    const sim = this.sim;
    const r = Math.min(1, sim.oppRevealed + this.sweatBoost * 0.5);
    this.sweatBoost = Math.max(0, this.sweatBoost - dt * 0.5);
    this.flushBoost = Math.max(0, this.flushBoost - dt * 0.8);
    this.brodyAnim.setSpeed('base', 1 + 1.6 * sim.oppRevealed);
    this.brodyAnim.update(dt * 1000);

    // Tells: glances at the door, fidgets.
    if (!this.ended && this.introT <= 0) {
      const busy = this.brodyAnim.isPlaying('action') || this.brodyAnim.isPlaying('overlay');
      if (sim.oppRevealed > 0.3) {
        this.glanceT -= dt;
        if (this.glanceT <= 0 && !busy) {
          this.brodyAnim.play('overlay', this.clips.glance);
          this.glanceT = lerp(11, 2.6, (sim.oppRevealed - 0.3) / 0.7) * (0.8 + Math.random() * 0.4);
        }
      }
      if (sim.oppRevealed > 0.5) {
        this.fidgetT -= dt;
        if (this.fidgetT <= 0 && !busy) {
          this.brodyAnim.play('overlay', this.clips.fidget);
          audio.creak(1.2);
          this.fidgetT = lerp(9, 3, (sim.oppRevealed - 0.5) / 0.5) * (0.8 + Math.random() * 0.4);
        }
      }
      if (sim.oppRevealed > 0.45) {
        this.dripT -= dt;
        if (this.dripT <= 0) {
          this.spawnDrop();
          this.dripT = lerp(3, 0.5, (sim.oppRevealed - 0.45) / 0.55);
        }
      }
    }

    // Faces: clip frames win, then talking, then heat-state defaults.
    const A = this.brodyAnim.frames;
    let mouth = r < 0.6 ? 'smirk' : r < 0.85 ? 'flat' : 'o';
    if (this.hud.bubbleVisible) {
      this.talkT -= dt;
      if (this.talkT <= 0) {
        this.talkOpen = !this.talkOpen;
        this.talkT = 0.09 + Math.random() * 0.08;
      }
      mouth = this.talkOpen ? 'talk' : mouth === 'o' ? 'flat' : mouth;
    }
    this.brody.setFrame('mouth', A.get('mouth') ?? mouth);
    this.brody.setFrame('eyes', A.get('eyes') ?? (r < 0.6 ? 'open' : 'squint'));
    this.brody.setFrame('brows', A.get('brows') ?? (r < 0.85 ? 'neutral' : 'worried'));
    for (const [id, v] of this.brodyAnim.show) this.brody.setVisible(id, v);
    for (const id of this.hiddenParts) if (!this.brodyAnim.show.has(id)) this.brody.setVisible(id, false);
    if (sim.calmS > 0 && !A.get('eyes')) this.brody.setFrame('eyes', 'calm');
    if (this.fanBlades) {
      // the fan stops while he has it switched off (his only heat move)
      this.fanSpin += ((sim.hotS > 0 ? 0 : 1) - this.fanSpin) * Math.min(1, dt * 1.5);
      this.fanBlades.children[0].rotation += dt * 9 * this.fanSpin;
    }
    this.aura.alpha += ((sim.calmS > 0 ? 0.35 + 0.08 * Math.sin(this.time * 2) : 0) - this.aura.alpha) * Math.min(1, dt * 3);
    const ir = this.props.get('irGlow');
    if (ir) ir.alpha += ((sim.hotS > 0 ? 0.75 + 0.2 * Math.sin(this.time * 5) : 0.1) - ir.alpha) * Math.min(1, dt * 4);
    this.stoveFlare = Math.max(0, this.stoveFlare - dt * 0.25);
    const sg = this.props.get('stoveGlow');
    if (sg) {
      sg.scale.x = sg.scale.y = 1;
      sg.width = this.sgW * (1 + 0.25 * this.stoveFlare);
      sg.height = this.sgH * (1 + 0.6 * this.stoveFlare + (sim.hotS > 0 ? 0.15 : 0));
    }
    this.hud.el.classList.toggle('hot', sim.hotS > 0);
    if (this.stillFill && sim.move) {
      const m = sim.move;
      const hitAt = m.def.balanceHitAt ?? 0.7;
      const off = Math.min(1, Math.hypot(sim.head.x, sim.head.y) / hitAt);
      this.stillFill.style.width = `${Math.round(off * 100)}%`;
      this.stillEl!.classList.toggle('danger', off > 0.7);
    }

    this.brody.setAlpha('sweatHead', smooth(0.12, 0.6, r));
    this.brody.setFrame('sweatHead', r > 0.62 ? 'heavy' : 'light');
    this.brody.setAlpha('sweatBody', smooth(0.3, 0.8, r));
    this.brody.setFrame('sweatBody', r > 0.7 ? 'heavy' : 'light');
    this.brody.setAlpha('flush', Math.min(1, smooth(0.28, 0.95, sim.oppRevealed) * 0.95 + this.flushBoost));

    // heavier breathing as he cooks
    const br = Math.sin(this.time * (2.6 + 5 * sim.oppRevealed)) * 0.012 * sim.oppRevealed;
    this.brodyAnim.add('torso', { sy: 1 + br });
    this.brody.applyPose(this.brodyAnim.pose);

    // speaker light blinks during aux windup / music
    const sl = this.props.get('speakerLight');
    if (sl) {
      const m = sim.move;
      const auxWind = m && m.def.id === 'aux' && m.phase === 'windup';
      sl.alpha = auxWind ? (Math.sin(this.time * 18) > 0 ? 1 : 0.2) : sim.rushS > 0 ? 0.5 + 0.5 * Math.sin(this.time * 13.4) : 0;
      if (sim.rushS > 0 && Math.random() < dt * 3) this.spawnNote();
    }
  }

  private spawnDrop() {
    const p = this.oppWorld('drip', [Math.random(), Math.random()]);
    const s = new Sprite(tex(getManifest().fx.drop));
    s.anchor.set(0.5);
    s.position.set(p.x, p.y);
    s.scale.set(0.9 + Math.random() * 0.4);
    this.projFx.addChild(s);
    this.drops.push({ s, vy: 40, vx: (Math.random() - 0.5) * 40, life: 1.2 });
  }

  private spawnNote() {
    const sp = this.props.get('speaker');
    if (!sp) return;
    const s = new Sprite(tex(getManifest().fx.note));
    s.anchor.set(0.5);
    s.position.set(sp.x + 50, sp.y + 20);
    s.scale.set(0.8);
    this.projFx.addChild(s);
    this.notes.push({ s, life: 1.4, vx: (Math.random() - 0.3) * 60 });
  }

  // ------------------------------------------------------------------ player
  private updatePlayer(dt: number) {
    const sim = this.sim;
    this.playerAnim.update(dt * 1000);
    // balance: your head drifts with the sim
    // (Part of the sway goes to your shoulders so the head tilts on its neck instead of sliding.)
    this.playerAnim.add('head', { x: sim.head.x * 22, y: sim.head.y * 28, rot: sim.head.x * 0.3 });
    this.playerAnim.add('back', { x: sim.head.x * 30, y: sim.head.y * 12, rot: sim.head.x * 0.03 });
    if (sim.stunS > 0) this.playerAnim.add('head', { rot: Math.sin(this.time * 9) * 0.12 });
    this.player.applyPose(this.playerAnim.pose);
    this.bendNeck();
    this.player.setAlpha('sweat', smooth(40, 90, sim.heat));
    // dodge lean
    const target = sim.dodgeS > 0 ? (sim.dodgeSide === 'L' ? -1 : 1) : 0;
    this.dodgeX += (target - this.dodgeX) * (1 - Math.exp(-dt * (target ? 22 : 9)));
    this.player.root.x = this.dodgeX * 150;
    this.player.root.rotation = this.dodgeX * 0.14;
    // Lie Down: ease toward flat; your back sinks out of frame as the view tips.
    const lt = sim.lie.on ? 1 : 0;
    this.lieK += (lt - this.lieK) * (1 - Math.exp(-dt / (TUNING.lie.toggleS / 3)));
    this.player.root.y = PLAYER_Y + this.lieK * 760;
  }

  /**
   * Shear the neck (pivot where it meets the traps) so its top stays under the skull wherever the
   * head's pose has put it. The base stays flat on the shoulders.
   */
  private bendNeck() {
    const neck = this.player.node('neck');
    const head = this.player.node('head');
    if (!neck || !head) return;
    // Character space: head pivot y 380, neck pivot y 394, neck top (under the skull) y 280.
    const L = 394 - 280;
    const d = 280 - 380;
    const dx = head.x - neck.x - d * Math.sin(head.rotation);
    const dy = head.y - neck.y + d * Math.cos(head.rotation);
    neck.skew.x = Math.atan2(-dx, -dy);
    neck.scale.y = Math.hypot(dx, dy) / L;
  }

  // ------------------------------------------------------------------ hazards
  private spawnBead(h: HazardInst) {
    const s = new Sprite(tex(getManifest().fx.bead));
    s.anchor.set(0.5);
    s.scale.set(0);
    s.x = h.side === 'L' ? 220 : 500;
    this.lens.addChild(s);
    this.beads.set(h.id, s);
  }

  private spawnCloud(h: HazardInst) {
    const s = new Sprite(tex(getManifest().fx.cloud));
    s.anchor.set(0.5);
    s.alpha = 0;
    this.cloudFx.addChild(s);
    this.clouds.set(h.id, s);
  }

  /** Taps in the scene: the light switch and the door. */
  private onTap(x: number, y: number) {
    const r = this.app.canvas.getBoundingClientRect();
    const px = x - r.left;
    const py = y - r.top;
    const hit = (sp: Sprite | null) => {
      if (!sp || !sp.visible) return false;
      const b = sp.getBounds();
      const pad = 30;
      return px >= b.minX - pad && px <= b.maxX + pad && py >= b.minY - pad && py <= b.maxY + pad;
    };
    if (this.sim.lights.on && hit(this.switchS)) {
      haptic('tap');
      this.sim.send({ type: 'switch' });
    } else if (this.sim.door.open && hit(this.doorOpenS)) {
      haptic('tap');
      this.sim.send({ type: 'door' });
    }
  }

  private updateLizard(dt: number) {
    const z = this.lizard;
    if (!z) return;
    const top = this.viewTop();
    const homeX = 96;
    const homeY = top + this.viewH * 0.53;
    if (this.lizardGone) {
      // scurries off the bench, wiggling
      z.x -= 900 * dt;
      z.rotation = Math.PI + Math.sin(this.time * 40) * 0.15;
      if (z.x < -200) {
        z.destroy();
        this.lizard = null;
      }
      return;
    }
    // Calm: slow tail sway and the odd head turn. Getting hot: twitchy little shuffles (a warning).
    const nerves = Math.max(0, (this.sim.heat - 50) / (TUNING.gear.lizardFleeHeat - 50));
    const jit = nerves > 0 ? Math.sin(this.time * (8 + nerves * 30)) * nerves : 0;
    z.x = homeX + jit * 6;
    z.y = homeY + Math.sin(this.time * 0.7) * 2;
    z.rotation = -0.25 + Math.sin(this.time * 0.9) * 0.05 + jit * 0.12;
  }

  /** Pulsing rings over the switch / open door so they read as tappable. */
  private updateTapRings() {
    const r = this.app.canvas.getBoundingClientRect();
    const place = (el: HTMLElement, sp: Sprite | null, on: boolean) => {
      el.classList.toggle('on', on && !!sp);
      if (!on || !sp) return;
      const b = sp.getBounds();
      const size = Math.max(64, Math.min(b.width, b.height));
      el.style.cssText = `left:${r.left + b.minX + b.width / 2 - size / 2}px;top:${r.top + b.minY + b.height / 2 - size / 2}px;width:${size}px;height:${size}px`;
    };
    place(this.tapRings.sw, this.switchS, this.sim.lights.on && !this.ended);
    place(this.tapRings.door, this.doorOpenS, this.sim.door.open && !this.ended);
  }

  private spawnFungus(h: HazardInst) {
    const el = document.createElement('div');
    el.className = `fungus-creep from-${h.side === 'L' ? 'l' : 'r'}`;
    el.innerHTML = `<img alt="" src="${ASSET_BASE + getManifest().fx.fungus.src}"><i class="fc-glow"></i>`;
    this.overlayEl.append(el);
    this.fungi.set(h.id, { el, destroy: () => el.remove() });
  }

  private updateHazards() {
    const top = this.viewTop();
    for (const h of this.sim.hazards) {
      if (h.kind === 'sweat') {
        const s = this.beads.get(h.id);
        if (!s) continue;
        const y0 = top + 120;
        const y1 = top + this.viewH * 0.66; // reaching here = in your eye
        if (h.phase === 'tele') {
          // swells slowly at your hairline, wobbling
          const u = h.t / h.teleMs;
          const g = Math.pow(u, 0.7);
          s.scale.set(0.35 + 0.55 * g, (0.35 + 0.55 * g) * (1 + 0.06 * Math.sin(this.time * 9)));
          s.y = y0 + 6 * g;
          s.rotation = Math.sin(this.time * 4) * 0.04;
        } else {
          // trickle first, then it lets go
          const u = h.t / h.windowMs;
          const e = Math.pow(u, 2.4);
          s.y = y0 + 6 + e * (y1 - y0 - 6);
          s.scale.set(0.9 + e * 0.3, 0.9 + e * 0.45);
          s.rotation = 0;
        }
      } else if (h.kind === 'fart') {
        const s = this.clouds.get(h.id);
        if (!s) continue;
        const wob = Math.sin(this.time * 3 + h.id) * 0.06;
        if (h.phase === 'tele') {
          // rolls along his bench toward you
          const u = h.t / h.teleMs;
          const e = u * u * (3 - 2 * u);
          s.x = lerp(SEAT.x + (h.side === 'L' ? -190 : 190), 360, e) + Math.sin(this.time * 2) * 20;
          s.y = lerp(SEAT.y - 20, 980, e * e);
          s.scale.set(lerp(0.7, 2.4, e) * (1 + wob));
          s.alpha = Math.min(0.9, u * 4);
        } else {
          s.x = 360 + Math.sin(this.time * 1.6) * 30;
          s.y = 980 + Math.sin(this.time * 2.3) * 14;
          s.scale.set(2.5 * (1 + wob));
          s.alpha = 0.82;
        }
      } else if (h.kind === 'mosquito') {
        const f = this.fungi.get(h.id);
        if (!f) continue;
        const ax = +f.el.dataset.ax!, ay = +f.el.dataset.ay!;
        let x: number, y: number;
        if (h.phase === 'tele') {
          // buzzes in loops, drifting toward where it'll land
          const u = h.t / h.teleMs;
          const r = 0.22 * (1 - u) + 0.02;
          x = lerp(0.5, ax, u) + Math.sin(this.time * 5.3 + h.id) * r;
          y = lerp(0.3, ay, u) + Math.sin(this.time * 7.1 + h.id * 2) * r * 0.6;
        } else {
          x = ax + Math.sin(this.time * 30) * 0.002;
          y = ay;
        }
        f.el.style.left = `${(x * 100).toFixed(2)}%`;
        f.el.style.top = `${(y * 100).toFixed(2)}%`;
        f.el.classList.toggle('landed', h.phase === 'window');
      } else {
        const f = this.fungi.get(h.id);
        if (!f) continue;
        // creeps in from the side toward your feet; at your feet it throbs
        const u = h.phase === 'tele' ? h.t / h.teleMs : 1;
        f.el.style.setProperty('--u', u.toFixed(3));
        f.el.classList.toggle('at-feet', h.phase === 'window');
      }
    }
  }

  private resolveHazardFx(h: HazardInst, result: 'perfect' | 'ok' | 'miss') {
    if (h.kind === 'sweat') {
      const s = this.beads.get(h.id);
      this.beads.delete(h.id);
      if (!s) return;
      if (result === 'miss') {
        this.tween(0.6, (u) => {
          s.scale.set(1.25 + u * 1.8);
          s.alpha = 1 - u;
        }, () => s.destroy());
      } else {
        const y0 = s.y;
        this.tween(0.28, (u) => {
          s.y = y0 - u * 300;
          s.x += (s.x < 360 ? -1 : 1) * 6;
          s.alpha = 1 - u;
        }, () => s.destroy());
      }
    } else if (h.kind === 'fart') {
      const s = this.clouds.get(h.id);
      this.clouds.delete(h.id);
      if (!s) return;
      const [x0, y0, k0] = [s.x, s.y, s.scale.x];
      if (result === 'perfect') {
        // fanned straight back at him
        this.tween(0.5, (u) => {
          s.x = lerp(x0, SEAT.x, u);
          s.y = lerp(y0, SEAT.y - 200, u);
          s.scale.set(lerp(k0, 1.4, u));
          s.alpha = u < 0.7 ? 0.85 : (1 - u) * 2.8;
        }, () => s.destroy());
      } else if (result === 'miss') {
        this.tween(0.8, (u) => {
          s.scale.set(k0 * (1 + u * 1.5));
          s.alpha = 0.85 * (1 - u);
        }, () => s.destroy());
      } else {
        this.tween(0.6, (u) => {
          s.y = y0 - u * 260;
          s.x = x0 + u * 120;
          s.alpha = 0.85 * (1 - u);
        }, () => s.destroy());
      }
    } else if (h.kind === 'mosquito') {
      const f = this.fungi.get(h.id);
      this.fungi.delete(h.id);
      if (!f) return;
      f.el.classList.add(result === 'miss' ? 'bit' : 'squashed');
      setTimeout(() => f.destroy(), 500);
    } else {
      const f = this.fungi.get(h.id);
      this.fungi.delete(h.id);
      if (!f) return;
      f.el.classList.add(result === 'miss' ? 'spread' : 'gone');
      setTimeout(() => f.destroy(), result === 'miss' ? 900 : 350);
    }
  }

  // ------------------------------------------------------------------ projectiles
  /** The towel whips out from his fist toward one side of you. */
  private launchSnap(aim: 'L' | 'R', ms: number) {
    const m = getManifest();
    const from = this.oppWorld('fistR');
    const to = { x: aim === 'L' ? 150 : 570, y: 1080 };
    const s = new Sprite(tex(m.fx.whip));
    s.anchor.set(0, 0.5);
    s.position.copyFrom(from);
    s.rotation = Math.atan2(to.y - from.y, to.x - from.x);
    s.scale.set(0.05, 1);
    this.projFx.addChild(s);
    const snap = { s, done: false, result: null as 'hit' | 'dodged' | null, to, aim };
    this.snap = snap;
    audio.whoosh();
    this.tween(ms / 1000, (u) => {
      if (snap.result === null || !snap.done) {
        // stay attached to his fist as the arm flings out
        const f = this.oppWorld('fistR');
        s.position.copyFrom(f);
        s.rotation = Math.atan2(to.y - f.y, to.x - f.x) + Math.sin(u * 20) * 0.03 * (1 - u);
        const len = Math.hypot(to.x - f.x, to.y - f.y) / 412;
        const e = u * u * u; // slow uncoil, fast crack
        s.scale.set(0.05 + (len - 0.05) * e, 1 + 0.6 * e);
      }
    }, () => {
      snap.done = true;
      if (snap.result) this.crackSnap(snap);
    });
  }

  /** A venik/palm swing: leaves fly at one side of you. */
  private launchLeaf(aim: 'L' | 'R', ms: number, palm: boolean) {
    const m = getManifest();
    const from = this.oppWorld(palm && aim === 'L' ? 'fistL' : 'fistR');
    const to = { x: aim === 'L' ? 170 : 550, y: 1120 };
    const n = palm ? 1 : 4;
    for (let i = 0; i < n; i++) {
      const s = new Sprite(tex(palm ? m.fx.palm : m.fx.leaf));
      s.anchor.set(0.5);
      s.position.copyFrom(from);
      this.projFx.addChild(s);
      const jx = (Math.random() - 0.5) * 120;
      const jy = (Math.random() - 0.5) * 80;
      const spin = (Math.random() - 0.5) * 8;
      const dur = (ms / 1000) * (0.75 + i * 0.06);
      this.tween(dur, (u) => {
        const e = u * u;
        s.x = lerp(from.x, to.x + jx, e);
        s.y = lerp(from.y, to.y + jy, e) - Math.sin(u * Math.PI) * 60;
        s.scale.set(lerp(0.5, palm ? 2.2 : 1.4, e));
        s.rotation = spin * u;
        s.alpha = u > 0.85 ? (1 - u) / 0.15 : 1;
      }, () => s.destroy());
    }
  }

  /** Electrolyte mist sprays across one side of your view. */
  private launchMist(aim: 'L' | 'R', ms: number) {
    const m = getManifest();
    const from = this.oppWorld('fistR');
    const s = new Sprite(tex(m.fx.spray));
    s.anchor.set(0, 0.5);
    s.position.copyFrom(from);
    const to = { x: aim === 'L' ? 170 : 550, y: 1060 };
    s.rotation = Math.atan2(to.y - from.y, to.x - from.x);
    s.alpha = 0.9;
    this.projFx.addChild(s);
    const len = Math.hypot(to.x - from.x, to.y - from.y) / 400;
    this.tween(ms / 1000, (u) => {
      s.scale.set(0.1 + (len - 0.1) * Math.sqrt(u), 0.6 + 1.6 * u);
      s.alpha = 0.9 * (1 - u * u);
    }, () => s.destroy());
  }

  private resolveSnap(dodged: boolean) {
    const snap = this.snap;
    if (!snap) return;
    snap.result = dodged ? 'dodged' : 'hit';
    if (snap.done) this.crackSnap(snap);
  }

  private crackSnap(snap: NonNullable<BoutScene['snap']>) {
    if (this.snap === snap) this.snap = null;
    audio.crack();
    const m = getManifest();
    const c = new Sprite(tex(m.fx.crack));
    c.anchor.set(0.5);
    if (snap.result === 'hit') {
      c.position.set(snap.aim === 'L' ? 220 : 500, this.viewTop() + this.viewH * 0.55);
      this.lens.addChild(c);
      this.shake = Math.max(this.shake, 16);
    } else {
      c.position.set(snap.to.x, snap.to.y);
      this.projFx.addChild(c);
    }
    const big = snap.result === 'hit' ? 1.6 : 0.9;
    this.tween(0.35, (u) => {
      c.scale.set(big * (0.4 + u * 0.8));
      c.alpha = 1 - u * u;
      c.rotation = u * 0.6;
    }, () => c.destroy());
    const s = snap.s;
    const sx = s.scale.x;
    this.tween(0.25, (u) => {
      s.scale.x = sx * (1 - u);
      s.alpha = 1 - u * 0.5;
    }, () => s.destroy());
  }

  private ladleFx(loyly: boolean, punish: boolean) {
    const m = getManifest();
    audio.hiss(loyly);
    this.steam.burst(STOVE.x, STOVE.y, loyly ? 50 : 26, loyly ? 1.6 : 1);
    const s = new Sprite(tex(m.fx.wave));
    s.anchor.set(0.5);
    s.x = 360;
    if (loyly) s.tint = 0xff5a3a;
    this.projFx.addChild(s);
    if (loyly) {
      this.waves.push({ s, t: 0, dur: 0.9, y0: 1250, y1: 450, up: true });
      this.steam.wave(1250, 400, 30, 0.9);
    } else {
      this.waves.push({ s, t: 0, dur: 1.3, y0: 520, y1: 1700, up: false });
      this.steam.wave(520, 1600, 16, 1.4);
    }
    // his reaction
    setTimeout(() => {
      if (this.ended || this.destroyed) return;
      this.brodyAnim.play('overlay', this.clips.hit);
      this.sweatBoost = Math.min(1, this.sweatBoost + (loyly ? 1 : punish ? 0.7 : 0.4));
      this.flushBoost = Math.min(0.8, this.flushBoost + (loyly ? 0.8 : punish ? 0.5 : 0.25));
      for (let i = 0; i < (loyly ? 8 : punish ? 5 : 2); i++) this.spawnDrop();
    }, loyly ? 500 : 250);
  }

  // ------------------------------------------------------------------ fx + camera
  private updateFx(dt: number) {
    const sim = this.sim;
    const rh = this.roomHeat();
    this.steam.heat = rh;
    this.steam.update(dt);
    this.shimmerSprite.y -= dt * (30 + 90 * rh);
    this.shimmerSprite.x += dt * 8;
    this.shimmer.scale.x = 2 + 9 * rh;
    this.shimmer.scale.y = 3 + 14 * rh;

    const blurAmt = sim.blurS > 0 ? Math.min(1, sim.blurS / 1.2) * 4 : 0;
    const tunnelBlur = Math.max(0, (sim.heat - 88) / 12) * 2;
    const b = blurAmt + tunnelBlur;
    this.blur.strength = b;
    const wantBlur = b > 0.2;
    if (wantBlur !== !!this.camera.filters?.length) this.camera.filters = wantBlur ? [this.blur] : [];

    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.t += dt;
      const u = w.t / w.dur;
      if (u >= 1) {
        w.s.destroy();
        this.waves.splice(i, 1);
        continue;
      }
      w.s.y = lerp(w.y0, w.y1, u);
      w.s.scale.set(w.up ? lerp(1.4, 0.8, u) : lerp(0.9, 2.0, u));
      w.s.alpha = Math.sin(u * Math.PI) * 0.9;
    }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.life -= dt;
      d.vy += 900 * dt;
      d.s.y += d.vy * dt;
      d.s.x += d.vx * dt;
      d.s.alpha = Math.min(1, d.life * 3);
      if (d.life <= 0) {
        d.s.destroy();
        this.drops.splice(i, 1);
      }
    }
    for (let i = this.notes.length - 1; i >= 0; i--) {
      const n = this.notes[i];
      n.life -= dt;
      n.s.y -= 90 * dt;
      n.s.x += n.vx * dt + Math.sin(this.time * 6 + i) * 0.8;
      n.s.alpha = Math.min(1, n.life);
      if (n.life <= 0) {
        n.s.destroy();
        this.notes.splice(i, 1);
      }
    }
  }

  private updateCamera(dt: number) {
    const sim = this.sim;
    const rm = settings.reducedMotion ? 0.35 : 1;
    this.shake = Math.max(0, this.shake - dt * 40);
    this.benchJolt = Math.max(0, this.benchJolt - dt * 5);
    const sx = (Math.random() - 0.5) * this.shake * rm;
    const sy = (Math.random() - 0.5) * this.shake * rm;
    let rot = sim.head.x * 0.06 * rm;
    if (sim.stunS > 0) rot += Math.sin(this.time * 7) * 0.05 * rm;
    if (sim.itchS > 0) rot += (Math.random() - 0.5) * 0.01 * rm;
    if (this.ended && sim.outcome === 'passout') rot += Math.min(0.5, this.endT * 0.25);
    // Lying down: the view tips 90° and drops to bench level, zoomed so the room still fills the screen.
    const lk = this.lieK * this.lieK * (3 - 2 * this.lieK);
    rot += -Math.PI / 2 * lk;
    this.camera.rotation = rot;
    const z = this.introZoom * this.introZoom * (3 - 2 * this.introZoom);
    // Zoom a little; the room's right edge meets the top of the screen and the gap at the bottom is your own bench.
    const lieZoom = 1.12;
    this.camera.scale.set(this.scale * (1 + 0.14 * z) * (1 + (lieZoom - 1) * lk));
    const pivotX = ROOM_RIGHT - this.viewH / lieZoom / 2;
    this.camera.pivot.x = W / 2 + (pivotX - W / 2) * lk;
    this.camera.pivot.y = this.pivotY0 + (LIE_PIVOT_Y - this.pivotY0) * lk;
    this.liePlank.visible = lk > 0.01;
    this.liePlank.y = (1 - lk) * (LIE_PLANK_H + 60);
    const s = this.scale;
    const w = this.app.screen.width;
    const h = this.app.screen.height;
    this.camera.position.set(w / 2 + (sx - sim.head.x * 26 - this.dodgeX * 40) * s, h / 2 + (sy + sim.head.y * 18 + Math.sin(this.benchJolt * 12) * this.benchJolt * 8 - z * 90) * s);
  }

  // ------------------------------------------------------------------ tweens
  private tween(dur: number, fn: (u: number) => void, done?: () => void) {
    this.tweens.push({ t: 0, dur, fn, done });
  }
  private updateTweens(dt: number) {
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      const tw = this.tweens[i];
      tw.t += dt;
      const u = Math.min(1, tw.t / tw.dur);
      tw.fn(u);
      if (u >= 1) {
        this.tweens.splice(i, 1);
        tw.done?.();
      }
    }
  }

  // ------------------------------------------------------------------ end
  private finish(outcome: 'win' | 'passout' | 'walkout') {
    this.ended = true;
    audio.stopMusic();
    const result = scoreBout(this.sim);
    const opp = this.sim.cfg.opponent;
    const done = (delay: number) => setTimeout(() => !this.destroyed && this.onEnd(result, this.sim), delay);
    // clear hazards
    for (const s of this.beads.values()) s.destroy();
    for (const s of this.fungi.values()) s.destroy();
    this.beads.clear();
    this.fungi.clear();
    this.hideBbq();
    this.snap?.s.destroy();
    this.snap = null;

    if (outcome === 'win' && opp.id === 'pekka') {
      this.brodyAnim.stop('action');
      this.say(pick(opp.lines.win), 'talk', 1);
      audio.stopAmbient();
      setTimeout(() => !this.destroyed && this.lakeJump(), 1600);
      setTimeout(() => audio.win(), 5200);
      done(6400);
    } else if (outcome === 'win') {
      this.brodyAnim.stop('action');
      this.brodyAnim.play('overlay', this.clips.glance);
      this.say(pick(opp.lines.win), 'talk', 1);
      const root = this.brody.root;
      const x0 = root.x,
        y0 = root.y,
        sc = root.scale.x;
      setTimeout(() => audio.door(), 900);
      this.tween(0.5, (u) => (root.y = y0 - 34 * u), () => {
        this.tween(1.6, (u) => {
          root.x = lerp(x0, 690, u);
          root.y = y0 - 34 - 40 * u + Math.abs(Math.sin(u * 14)) * -10;
          root.scale.set(sc * (1 - 0.12 * u));
          root.alpha = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3;
        });
      });
      setTimeout(() => audio.win(), 1800);
      audio.stopAmbient();
      done(2800);
    } else if (outcome === 'passout') {
      audio.passOut();
      this.brodyAnim.stop('action');
      this.brodyAnim.play('action', this.clips.flex, { hold: true });
      this.say(pick(opp.lines.passout), 'talk');
      this.hud.whiteout.classList.add('on');
      audio.stopAmbient();
      done(2600);
    } else {
      this.hud.whiteout.classList.add('on', 'black');
      this.say(pick(opp.lines.walkout), 'talk');
      audio.stopAmbient();
      done(1300);
    }
  }

  /** Pekka's ending: you both run out of the smoke sauna and jump through the ice hole. */
  private lakeJump() {
    const el = document.createElement('div');
    el.className = `lake-cut${settings.reducedMotion ? ' rm' : ''}`;
    el.innerHTML = `<div class="lk-sky"></div><div class="lk-trees"></div><div class="lk-sauna"><i></i></div>
      <div class="lk-ice"><div class="lk-hole"></div></div><div class="lk-dock"></div>
      <div class="lk-runner lk-pekka"><b></b></div><div class="lk-runner lk-you"><b></b></div>
      <div class="lk-splash s1"></div><div class="lk-splash s2"></div><div class="lk-word">AVANTO!</div>`;
    this.hud.el.parentElement?.append(el);
    audio.door();
    setTimeout(() => audio.whoosh(), 1400);
    setTimeout(() => audio.splat(), 2050);
    setTimeout(() => audio.splat(), 2350);
    setTimeout(() => el.classList.add('gone'), 4400);
    setTimeout(() => el.remove(), 5000);
  }

  destroy() {
    this.destroyed = true;
    this.app.ticker.remove(this.tick);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    audio.stopMusic();
    audio.stopAmbient();
    this.hud.destroy();
    this.app.stage.removeChild(this.camera, this.lens);
    this.plungeUi?.destroy();
    for (const b of this.bubbleEls.values()) b.remove();
    this.camera.destroy({ children: true });
    this.lens.destroy({ children: true });
  }
}

function pick<T>(a: readonly T[]): T {
  return a[Math.floor(Math.random() * a.length)];
}
