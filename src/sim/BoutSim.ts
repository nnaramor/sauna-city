import { TUNING } from '../config/tuning';
import type { BenchTier, Effect, HeatState, ItemId, MoveDef, OpponentDef, Side, VenueDef } from '../data/types';
import { Rng, clamp, lerp } from './rng';
import { itemMods, type ItemMods } from '../data/items';

const T = TUNING;

export interface BoutConfig {
  opponent: OpponentDef;
  venue: VenueDef;
  /** 0 = first meeting, 1 = title defense. */
  difficulty: number;
  seed: number;
  loadout: ItemId[];
  /** Owned tier per item (default 0 for anything equipped). */
  tiers?: Partial<Record<ItemId, number>>;
  /** Starting bench tier (default 'mid'). */
  bench?: BenchTier;
}

export type Command =
  | { type: 'towel' }
  | { type: 'dodge'; side: Side }
  | { type: 'feet' }
  | { type: 'ladle' }
  | { type: 'loyly' }
  | { type: 'walkout' }
  | { type: 'frond'; at: 'self' | 'him' }
  | { type: 'yoga' }
  | { type: 'hourglass' }
  | { type: 'bench'; dir: 'up' | 'down' }
  | { type: 'lie' }
  | { type: 'door' }
  | { type: 'switch' }
  | { type: 'shush'; id: number }
  | { type: 'swat'; id: number };

export type HazardKind = 'sweat' | 'fungus' | 'fart' | 'mosquito';
export type RoomEvent = 'lights' | 'door' | 'bbq';
export type Outcome = 'win' | 'passout' | 'walkout';
export type MovePhase = 'windup' | 'strike' | 'recover';

/** One of Estelle's speech bubbles: u/v are its place on screen (0..1), line picks the text. */
export interface ChatBubble {
  id: number;
  u: number;
  slot: number;
  v: number;
  line: number;
}

export interface HazardInst {
  id: number;
  kind: HazardKind;
  side: Side;
  phase: 'tele' | 'window';
  /** ms elapsed in current phase */
  t: number;
  teleMs: number;
  windowMs: number;
}

export interface MoveInst {
  def: MoveDef;
  phase: MovePhase;
  t: number;
  aim: Side;
  windupMs: number;
  strikeMs: number;
  recoverMs: number;
  dodgeRule: 'either' | 'away';
  resolved: boolean;
  /** True when the player beat it: punish window is open during recovery. */
  whiffed: boolean;
  maxOff: number;
  kicksDone: number;
  /** Flurry: current hit index, its side, hits landed, perfects. */
  hitIdx: number;
  hitAim: Side;
  hitDone: boolean;
  hitsLanded: number;
  hitPerfects: number;
  /** Still: the player touched something. */
  fidgeted: boolean;
}

export type SimEvent =
  | { type: 'hazardSpawn'; hazard: HazardInst }
  | { type: 'hazardWindow'; hazard: HazardInst }
  | { type: 'hazardResolved'; hazard: HazardInst; result: 'perfect' | 'ok' | 'miss' }
  | { type: 'moveWindup'; move: MoveInst; callout?: string }
  | { type: 'moveStrike'; move: MoveInst }
  | { type: 'moveResolved'; move: MoveInst; result: 'hit' | 'beaten' | 'perfect' }
  | { type: 'moveRecover'; move: MoveInst }
  | { type: 'subStrike'; move: MoveInst; i: number; aim: Side }
  | { type: 'subResolved'; move: MoveInst; i: number; result: 'hit' | 'beaten' | 'perfect' }
  | { type: 'fidget'; move: MoveInst }
  | { type: 'moveEnd'; move: MoveInst }
  | { type: 'balanceKick'; dir: number; force: number }
  | { type: 'playerHit'; heat: number; source: string }
  | { type: 'stagger' }
  | { type: 'towel'; hit: boolean }
  | { type: 'feet'; hit: boolean; bare: boolean }
  | { type: 'dodge'; side: Side }
  | { type: 'ladle'; punish: boolean; pressure: number }
  | { type: 'loylyReady' }
  | { type: 'loyly'; pressure: number }
  | { type: 'perfect'; source: string }
  | { type: 'taunt'; text: string; state: HeatState }
  | { type: 'stateChange'; state: HeatState }
  | { type: 'hazardRush'; s: number }
  | { type: 'frond'; at: 'self' | 'him'; amount: number }
  | { type: 'yoga'; on: boolean }
  | { type: 'lie'; on: boolean }
  | { type: 'lights'; on: boolean; by?: 'you' | 'auto'; perfect?: boolean }
  | { type: 'door'; open: boolean; by?: 'you' | 'auto' }
  | { type: 'fartBack' }
  | { type: 'lizardFled' }
  | { type: 'chatter'; bubble: ChatBubble }
  | { type: 'shush'; id: number }
  | { type: 'swat'; id: number; hit: boolean }
  | { type: 'bbq'; on: boolean; side?: Side; result?: 'perfect' | 'lured' }
  | { type: 'haze'; s: number }
  | { type: 'hourglass'; s: number }
  | { type: 'plunge'; round: number; hisS: number }
  | { type: 'plungeIn' }
  | { type: 'plungeOut'; who: 'you' | 'him'; s: number }
  | { type: 'shiver'; on: boolean }
  | { type: 'round'; round: number }
  | { type: 'bench'; you: BenchTier; him: BenchTier }
  | { type: 'end'; outcome: Outcome };

export interface BoutStats {
  perfects: number;
  hitsTaken: number;
  ladles: number;
  punishes: number;
  dodges: number;
  noHitBonuses: number;
  staggers: number;
}

/** Where your Heat came from: gross gain per source over the bout (cooling isn't netted out). */
export type HeatSource =
  | 'room' | 'offcenter' | 'ladle' | 'hot' | 'chatter'
  | 'sweat' | 'fungus' | 'mosquito' | 'fart' | 'bbq' | 'stagger' | 'moves';

export class BoutSim {
  readonly cfg: BoutConfig;
  readonly rng: Rng;
  drawnExitGameS: number;
  /** Multi-round bouts: the current round (1-based), how many there are, and where we are in the cycle. */
  round = 1;
  readonly rounds: number;
  phase: 'sauna' | 'plunge' | 'rest' = 'sauna';
  /** Game seconds into the current round (his exit clock); gameT is total sauna time. */
  roundGameT = 0;
  /** The ice hole between rounds. */
  /** waiting: you're both at the edge of the hole until you press to get in (waitT counts that). */
  plunge = { waiting: false, waitT: 0, t: 0, youIn: true, youS: 0, hisS: 0, himIn: true, shiverS: 0, restT: 0 };
  /** Bench tiers: where you sit, where he sits, and SE-weighted game time (time × bench seMul). */
  bench: { you: BenchTier; him: BenchTier; moveS: number } = { you: 'mid', him: 'mid', moveS: 0 };
  benchGameT = 0;
  /** Game seconds of SE time lost to shivering, and shivering wobble still to come. */
  shiverGameS = 0;
  wobbleS = 0;
  private nextExitGameS = 0;

  // --- public, read by the scene ---
  t = 0;
  gameT = 0;
  heat = 0;
  head = { x: 0, y: 0 };
  control = { x: 0, y: 0 };
  roomBoost = 0;
  blurS = 0;
  itchS = 0;
  stunS = 0;
  dodgeS = 0;
  dodgeSide: Side = 'L';
  rushS = 0;
  loyly = 0;
  cd = { ladle: 0, towel: 0, dodge: 0, feet: 0, frond: 0, hourglass: 0 };
  /** Max cooldowns for the current loadout (for HUD rings). */
  cdMax = { ladle: 1, frond: 1, hourglass: 1 };
  yoga = { on: false, t: 0, pressed: false, inSync: true, syncedS: 0 };
  /** Lie Down: on, time since the last toggle, and game-seconds spent lying (for scoring). */
  lie = { on: false, t: 99, gameS: 0 };
  /** Room hazards. */
  lights = { on: false, t: 0 };
  door = { open: false, t: 0 };
  /** Neighbour's BBQ smoke: which side it drifts from and how long it's been pulling. */
  bbq = { on: false, t: 0, side: 'R' as Side };
  /** Holding your breath (press-and-hold) and how long you've held through the current cloud. */
  hold = { pressed: false, heldMs: 0 };
  /** The live lizard talisman: still on the bench? */
  lizardHere = false;
  /** Incense haze: inputs land late while it lingers. */
  hazeS = 0;
  hazeLagMs = 0;
  /** Chatter bubbles on screen, and ones still queued to pop up. */
  bubbles: ChatBubble[] = [];
  private bubbleQueue: number[] = [];
  private bubbleSeq = 0;
  psychS = 0;
  /** Your heat rate is multiplied while this runs. */
  hotS = 0;
  hotMul = 1;
  /** His tells are hidden while this runs. */
  calmS = 0;
  private psychMul = 1;
  private exitMul = 1;
  private concealAdd = 0;
  private gapDiffMul = 1;
  private heatDiffMul = 1;
  pressure = 0;
  oppH = 0;
  oppRevealed = 0;
  oppState: HeatState = 'cool';
  move: MoveInst | null = null;
  hazards: HazardInst[] = [];
  ended = false;
  outcome: Outcome | null = null;
  stats: BoutStats = { perfects: 0, hitsTaken: 0, ladles: 0, punishes: 0, dodges: 0, noHitBonuses: 0, staggers: 0 };
  heatBy: Partial<Record<HeatSource, number>> = {};

  // --- internal ---
  private events: SimEvent[] = [];
  private cmds: Command[] = [];
  private acc = 0;
  private kickV = { x: 0, y: 0 };
  private wanderAng = 0;
  private edgeT = 0;
  private gapT: number;
  private tauntT: number;
  private nextSpawn: Record<HazardKind | RoomEvent, number>;
  private hazardSeq = 0;
  private lastPerfectT = -99;
  private lastDodgeOkT = -99;
  private lastHitT = 0;
  private lastTaunt = '';
  private rushRate = 1;
  private rushWindow = 1;
  private used = new Set<string>();
  /** Reactions queued while lying down (they land a beat late). */
  private delayed: Array<{ cmd: Command; at: number }> = [];
  private lieDelayed = new WeakSet<Command>();

  constructor(cfg: BoutConfig) {
    this.cfg = cfg;
    this.rng = new Rng(cfg.seed);
    if (cfg.difficulty >= 1) {
      // Title defense: he stays longer, hides tells better, attacks more often.
      this.exitMul = TUNING.titleDefense.exitMul;
      this.concealAdd = TUNING.titleDefense.concealAdd;
      this.gapDiffMul = TUNING.titleDefense.gapMul;
      this.heatDiffMul = TUNING.titleDefense.heatMul;
    }
    this.rounds = cfg.opponent.rounds?.exitRangeGameMin.length ?? 1;
    const b0 = cfg.bench ?? 'mid';
    this.bench = { you: b0, him: 'mid', moveS: 0 };
    this.drawnExitGameS = this.drawExit(1);
    this.cdMax = {
      ladle: this.mod('ladle')?.cooldownS ?? T.moves.ladle.cooldownS,
      frond: this.mod('frond')?.cooldownS ?? 14,
      hourglass: this.mod('hourglass')?.cooldownS ?? 28,
    };
    this.lizardHere = this.has('lizard');
    this.wanderAng = this.rng.range(0, Math.PI * 2);
    this.gapT = this.rng.range(2.5, 4); // first move comes a little early so you meet him
    this.tauntT = 1.2;
    const hz = cfg.venue.hazards;
    const first = (r?: readonly [number, number]) => (r ? this.rng.range(r[0], r[1]) : Infinity);
    this.nextSpawn = {
      sweat: first(hz.sweatEveryS) * 0.6,
      fungus: first(hz.fungusEveryS) * 0.8,
      fart: first(hz.fartEveryS),
      lights: first(hz.lightsEveryS),
      door: first(hz.doorEveryS),
      mosquito: first(hz.mosquitoEveryS) * 0.6,
      bbq: first(hz.bbqEveryS),
    };
    const tut = this.tutorial;
    if (tut) {
      this.gapT = tut.firstMoveS;
      this.nextSpawn.sweat = tut.sweatFromS;
      this.nextSpawn.fungus = tut.fungusFromS;
      // room hazards wait until the lesson's over
      for (const k of ['fart', 'lights', 'door', 'bbq'] as const) this.nextSpawn[k] += tut.untilS;
    }
  }

  private drawExit(round: number) {
    const [lo, hi] = this.cfg.opponent.rounds?.exitRangeGameMin[round - 1] ?? this.cfg.opponent.exitRangeGameMin;
    return this.rng.range(lo, hi) * 60 * this.exitMul;
  }

  /** Staging data while it applies (first meeting, early in the bout). */
  get tutorial() {
    const t = this.cfg.opponent.tutorial;
    return t && this.cfg.difficulty === 0 && this.t < t.untilS ? t : undefined;
  }

  has(item: ItemId) {
    return this.cfg.loadout.includes(item);
  }

  /** Mods of an equipped item, or null if it isn't in the loadout. */
  mod(item: ItemId): ItemMods | null {
    if (!this.has(item)) return null;
    return itemMods(item, this.cfg.tiers?.[item] ?? 0);
  }

  /** Press-and-hold anywhere: the yoga breath, and holding your breath through a fart cloud. */
  setBreath(pressed: boolean) {
    this.yoga.pressed = pressed;
    this.hold.pressed = pressed;
  }

  /** The fart cloud currently on you (its window is open). */
  get fartOnYou() {
    return this.hazards.find((h) => h.kind === 'fart' && h.phase === 'window');
  }

  /** Holding your breath through a cloud: your hands are busy (other reactions are blocked). */
  get holdingBreath() {
    return this.hold.pressed && !!this.fartOnYou && !this.yoga.on;
  }

  /** Yoga breathing cycle: IN (hold) for the first half, OUT (release) for the second. */
  get breathPhase(): 'in' | 'out' {
    return this.yoga.t % T.yoga.cycleS < T.yoga.cycleS / 2 ? 'in' : 'out';
  }

  send(cmd: Command) {
    this.cmds.push(cmd);
  }

  setControl(x: number, y: number) {
    this.control.x = clamp(x, -1, 1);
    this.control.y = clamp(y, -1, 1);
  }

  /** Advance by real time. Returns events produced. */
  update(realDt: number): SimEvent[] {
    const step = 1 / T.sim.hz;
    this.acc += Math.min(realDt, 0.25);
    while (this.acc >= step && !this.ended) {
      this.acc -= step;
      this.step(step);
    }
    const out = this.events;
    this.events = [];
    return out;
  }

  get effectiveExitGameS() {
    return Math.max(1, this.drawnExitGameS - this.pressure);
  }

  get earlyExit() {
    return this.pressure >= this.drawnExitGameS * T.opponent.earlyExitFrac;
  }

  /** True while a ladle would count as a punish. */
  get punishOpen() {
    const m = this.move;
    return !!m && m.phase === 'recover' && (m.whiffed || !!m.def.alwaysPunishable);
  }

  private emit(e: SimEvent) {
    this.events.push(e);
  }

  // ------------------------------------------------------------------ step
  step(dt: number) {
    this.t += dt;
    if (this.phase !== 'sauna') return this.stepPlunge(dt);
    const ts = this.cfg.venue.timeScale;
    this.gameT += dt * ts;
    this.benchGameT += dt * ts * T.bench[this.bench.you].seMul;
    this.roundGameT += dt * ts * T.bench[this.bench.him].oppMul;
    this.bench.moveS = Math.max(0, this.bench.moveS - dt);
    this.wobbleS = Math.max(0, this.wobbleS - dt);

    for (const c of this.cmds.splice(0)) this.handle(c);
    if (this.delayed.length) {
      const due = this.delayed.filter((d) => d.at <= this.t);
      this.delayed = this.delayed.filter((d) => d.at > this.t);
      for (const d of due) this.handle(d.cmd, true);
    }
    if (this.ended) return;
    this.lie.t += dt;
    if (this.lie.on) this.lie.gameS += dt * this.cfg.venue.timeScale;

    // timers
    this.blurS = Math.max(0, this.blurS - dt);
    this.itchS = Math.max(0, this.itchS - dt);
    this.stunS = Math.max(0, this.stunS - dt);
    this.dodgeS = Math.max(0, this.dodgeS - dt);
    this.rushS = Math.max(0, this.rushS - dt);
    this.hotS = Math.max(0, this.hotS - dt);
    if (this.hotS <= 0) this.hotMul = 1;
    this.calmS = Math.max(0, this.calmS - dt);
    this.hazeS = Math.max(0, this.hazeS - dt);
    if (this.bubbleQueue.length) {
      this.bubbleQueue = this.bubbleQueue.map((x) => x - dt);
      while (this.bubbleQueue.length && this.bubbleQueue[0] <= 0) {
        this.bubbleQueue.shift();
        if (this.bubbles.length >= T.chatter.max) continue;
        // Bubbles land where the action is: over his face, your brow, the floor.
        // A free slot on a 2x4 grid (below the meters, above the buttons), so bubbles don't stack.
        const used = new Set(this.bubbles.map((x) => x.slot));
        const free = [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => !used.has(k));
        const slot = free[Math.floor(this.rng.next() * free.length)] ?? 0;
        const u = (slot % 2 ? 0.66 : 0.3) + this.rng.range(-0.1, 0.1);
        const v = 0.2 + Math.floor(slot / 2) * 0.12 + this.rng.range(-0.03, 0.03);
        const b: ChatBubble = { id: ++this.bubbleSeq, u, v, slot, line: this.bubbleSeq * 7 };
        this.bubbles.push(b);
        this.emit({ type: 'chatter', bubble: b });
      }
    }
    if (this.psychS > 0) {
      this.psychS = Math.max(0, this.psychS - dt);
      // he believes there's longer to go: his clock effectively runs faster
      this.pressure += (this.psychMul - 1) * this.cfg.venue.timeScale * dt;
    }
    if (this.yoga.on) this.stepYoga(dt);
    if (this.rushS <= 0) {
      this.rushRate = 1;
      this.rushWindow = 1;
    }
    for (const k of Object.keys(this.cd) as (keyof typeof this.cd)[]) this.cd[k] = Math.max(0, this.cd[k] - dt);
    this.roomBoost *= Math.exp(-dt / T.moves.ladle.roomBoostDecayS);
    this.pressure += this.roomBoost * T.opponent.roomBoostPressurePerS * dt;

    this.stepBalance(dt);
    this.stepHeat(dt);
    this.stepOpponent(dt);
    this.stepHazards(dt);
    this.stepRoom(dt);
    this.stepNoHit();

    if (this.lizardHere && this.heat >= T.gear.lizardFleeHeat) {
      this.lizardHere = false;
      this.emit({ type: 'lizardFled' });
    }
    if (this.heat >= 100) this.end('passout');
  }

  /** Sweat Equity multiplier from talismans still with you (they stack). */
  get talismanMul() {
    let k = 1;
    for (const id of this.cfg.loadout) {
      if (id === 'lizard' && !this.lizardHere) continue;
      k *= this.mod(id)?.seMul ?? 1;
    }
    return k;
  }

  /** True when you carry the counter item for this move. */
  countered(def: MoveDef) {
    return !!def.counteredBy && this.has(def.counteredBy);
  }

  private stepBalance(dt: number) {
    const B = T.balance;
    const hf = this.heat / 100;
    const itch = this.itchS > 0 ? 1.7 : 1;
    this.wanderAng += (this.rng.next() - 0.5) * 2 * B.wanderChangeRate * dt * 6;
    const m = this.move;
    const restless = m && m.phase === 'strike' && m.def.kind === 'still' ? (m.def.stillWander ?? 1) : 1;
    const still = (this.yoga.on ? T.yoga.wanderMul : 1) * (this.lie.on ? T.lie.wanderMul : 1) * restless;
    const shiver = this.wobbleS > 0 ? T.plunge.wobbleMul : 1;
    const wMag = lerp(B.wanderAtCool, B.wanderAtHot, hf * hf) * itch * still * shiver;
    const wx = Math.cos(this.wanderAng) * wMag;
    const wy = Math.sin(this.wanderAng) * wMag * 0.6;
    const spring = lerp(B.springAtCool, B.springAtHot, hf) * (this.yoga.on ? T.yoga.springMul : 1) * (this.lie.on ? T.lie.springMul : 1);

    let cx = 0,
      cy = 0;
    if (this.stunS <= 0 && !this.lie.on) {
      cx = this.control.x * B.controlGain;
      cy = this.control.y * B.controlGain;
      if (this.itchS > 0) {
        cx += (this.rng.next() - 0.5) * 1.4;
        cy += (this.rng.next() - 0.5) * 1.0;
      }
    }

    if (this.bbq.on) cx += T.hazards.bbq.pull * (this.bbq.side === 'L' ? -1 : 1) * Math.min(1, this.bbq.t / 0.8);

    const decay = Math.exp(-dt * 6);
    this.kickV.x *= decay;
    this.kickV.y *= decay;

    const h = this.head;
    h.x += (wx - h.x * spring + cx + this.kickV.x) * dt;
    h.y += (wy - h.y * spring + cy + this.kickV.y) * dt;
    const len = Math.hypot(h.x, h.y);
    if (len > 1) {
      h.x /= len;
      h.y /= len;
    }

    if (len >= 0.97) this.edgeT += dt;
    else this.edgeT = Math.max(0, this.edgeT - dt * 2);
    if (this.edgeT >= B.staggerAfterS && this.stunS <= 0) {
      this.edgeT = 0;
      this.stunS = B.staggerStunS;
      h.x *= 0.35;
      h.y *= 0.35;
      this.stats.staggers++;
      if (this.yoga.on) this.setYoga(false);
      this.emit({ type: 'stagger' });
      this.applyEffect({ heat: B.staggerHeat }, 'stagger');
    }
  }

  private stepHeat(dt: number) {
    const P = T.player;
    const off = Math.min(1, Math.hypot(this.head.x, this.head.y));
    const offK = clamp((off - P.offCenterFree) / (1 - P.offCenterFree), 0, 1);
    const offMul = 1 + (P.offCenterMaxMul - 1) * offK;
    let rate = this.cfg.venue.baseHeatRate * this.heatDiffMul * (1 + this.roomBoost * P.roomBoostHeatMul) * offMul;
    rate *= this.hotMul;
    rate *= T.bench[this.bench.you].heatMul;
    if (this.lie.on) rate *= T.lie.heatMul;
    // Earplugs: fewer bubbles (softenEffect) and the ones that get through bother you less.
    const chatterK = 1 + this.bubbles.length * T.chatter.heatPerBubble * (this.has('earplugs') ? T.gear.counterMul : 1);
    rate *= chatterK;
    if (this.yoga.on) rate *= this.yoga.inSync ? (this.mod('yoga')?.syncedMul ?? 0.3) : T.yoga.offSyncMul;
    // Peel the multipliers off one at a time to split the gain by cause.
    const gain = rate * dt;
    const afterOff = gain / offMul;
    const afterHot = afterOff / this.hotMul;
    const afterBoost = afterHot / (1 + this.roomBoost * P.roomBoostHeatMul);
    const base = afterBoost / chatterK;
    const added = Math.min(100, this.heat + gain) - this.heat;
    const k = gain > 0 ? added / gain : 0; // the 100 cap trims every share alike
    this.addHeatBy('offcenter', (gain - afterOff) * k);
    this.addHeatBy('hot', (afterOff - afterHot) * k);
    this.addHeatBy('ladle', (afterHot - afterBoost) * k);
    this.addHeatBy('chatter', (afterBoost - base) * k);
    this.addHeatBy('room', base * k);
    this.heat += added;
  }

  private addHeatBy(src: HeatSource, v: number) {
    if (v > 0) this.heatBy[src] = (this.heatBy[src] ?? 0) + v;
  }

  private stepNoHit() {
    const S = T.se;
    const since = this.t - this.lastHitT;
    // award each completed stretch once
    const earned = Math.floor(since / S.noHitStretchS);
    if (earned > this._noHitAwardedThisStretch) {
      this._noHitAwardedThisStretch = earned;
      this.stats.noHitBonuses++;
    }
  }
  private _noHitAwardedThisStretch = 0;

  // ------------------------------------------------------------- opponent
  private heatState(r: number): HeatState {
    const s = T.opponent.states;
    return r >= s.breaking ? 'breaking' : r >= s.cooking ? 'cooking' : r >= s.warming ? 'warming' : 'cool';
  }

  private stepOpponent(dt: number) {
    const opp = this.cfg.opponent;
    this.oppH = this.roundGameT / this.effectiveExitGameS;
    const c = Math.min(0.95, opp.concealment + this.concealAdd);
    this.oppRevealed = this.calmS > 0 || this.lights.on ? 0 : clamp((this.oppH - c) / (1 - c), 0, 1);
    const st = this.heatState(this.oppRevealed);
    if (st !== this.oppState) {
      this.oppState = st;
      this.emit({ type: 'stateChange', state: st });
    }
    if (this.oppH >= 1 && (!this.move || this.move.phase !== 'strike')) {
      // he bails (mid-move too, except while something is already flying at you)
      this.move = null;
      if (this.round < this.rounds) this.startPlunge();
      else this.end('win');
      return;
    }

    const m = this.move;
    if (!m) {
      this.gapT -= dt;
      const blocked = (!this.cfg.venue.allowOverlap && this.hazards.length > 0) || this.busyCount >= T.pace.maxBusy;
      if (this.gapT <= 0 && !blocked) this.startMove();
      // taunts while idle
      if (this.calmS <= 0) this.tauntT -= dt;
      if (this.tauntT <= 0) {
        const lines = opp.taunts[this.oppState];
        let text = this.rng.pick(lines);
        if (text === this.lastTaunt && lines.length > 1) text = this.rng.pick(lines);
        this.lastTaunt = text;
        this.emit({ type: 'taunt', text, state: this.oppState });
        this.tauntT = this.rng.range(opp.tauntEveryS[0], opp.tauntEveryS[1]);
      }
      return;
    }

    m.t += dt * 1000;
    if (m.phase === 'windup' && m.t >= m.windupMs) {
      m.phase = 'strike';
      m.t = 0;
      this.emit({ type: 'moveStrike', move: m });
      if (m.def.kind === 'buff') this.applyEffect(m.def.onHit, m.def.id, m.aim);
      if (m.def.hits) this.startSubHit(m, 0);
    } else if (m.phase === 'strike') {
      if (m.def.hits) {
        const per = m.strikeMs / m.def.hits;
        if (!m.hitDone && m.t >= per * (m.hitIdx + 1)) this.resolveSubHit(m, 'hit');
        if (m.hitDone && m.hitIdx + 1 < m.def.hits && m.t >= per * (m.hitIdx + 1)) this.startSubHit(m, m.hitIdx + 1);
      }
      if (m.def.kind === 'still') m.maxOff = Math.max(m.maxOff, Math.hypot(this.head.x, this.head.y));
      if (m.def.kind === 'balance') {
        m.maxOff = Math.max(m.maxOff, Math.hypot(this.head.x, this.head.y));
        const kicks = m.def.kicks ?? [];
        while (m.kicksDone < kicks.length && m.t >= kicks[m.kicksDone].atMs) {
          const k = kicks[m.kicksDone++];
          const aimSign = m.aim === 'L' ? -1 : 1;
          const dir = k.dir === 'aim' ? aimSign : -aimSign;
          const force = k.force * (this.countered(m.def) ? T.gear.counterMul : 1);
          this.kickV.x += dir * force * 6;
          this.emit({ type: 'balanceKick', dir, force });
        }
      }
      if (m.t >= m.strikeMs) this.endStrike(m);
    } else if (m.phase === 'recover' && m.t >= m.recoverMs) {
      this.emit({ type: 'moveEnd', move: m });
      this.move = null;
      this.gapT = this.rng.range(opp.gapS[0], opp.gapS[1]) * T.pace.gapMul * opp.gapMul[this.oppState] * (this.tutorial?.gapMul ?? 1) * this.gapDiffMul;
      this.tauntT = Math.max(this.tauntT, 1.5);
    }
  }

  private startSubHit(m: MoveInst, i: number) {
    m.hitIdx = i;
    m.hitDone = false;
    m.hitAim = i % 2 === 0 ? m.aim : m.aim === 'L' ? 'R' : 'L';
    this.emit({ type: 'subStrike', move: m, i, aim: m.hitAim });
  }

  private resolveSubHit(m: MoveInst, result: 'hit' | 'beaten' | 'perfect') {
    m.hitDone = true;
    if (result === 'hit') {
      m.hitsLanded++;
      this.applyEffect(m.def.onHit, m.def.id, m.hitAim);
    } else if (result === 'perfect') m.hitPerfects++;
    this.emit({ type: 'subResolved', move: m, i: m.hitIdx, result });
    if (m.hitIdx + 1 >= (m.def.hits ?? 1)) {
      // whole flurry settled
      m.resolved = true;
      const clean = m.hitsLanded === 0;
      m.whiffed = clean;
      const perfect = clean && m.hitPerfects * 2 >= (m.def.hits ?? 1);
      if (perfect) this.registerPerfect(m.def.id);
      this.emit({ type: 'moveResolved', move: m, result: clean ? (perfect ? 'perfect' : 'beaten') : 'hit' });
    }
  }

  private startMove() {
    const opp = this.cfg.opponent;
    const d = this.cfg.difficulty;
    // Never ask you to sit still while something is already dripping or creeping at you.
    const ok = (mv: MoveDef) => mv.kind !== 'still' || this.hazards.length === 0;
    const fresh = opp.moves.find((mv) => this.tutorial && !this.used.has(mv.id) && ok(mv) && this.t >= (this.tutorial.moveUnlockS[mv.id] ?? 0));
    const def = fresh ?? this.rng.weighted(
      opp.moves.filter((mv) => ok(mv) && (mv.minDifficulty ?? 0) <= d && this.t >= (this.tutorial?.moveUnlockS[mv.id] ?? 0)),
      (mv) => mv.weights[this.oppState],
    );
    if (!def) return;
    this.used.add(def.id);
    const over = def.harder?.[Math.min(d, def.harder.length - 1)] ?? {};
    const m: MoveInst = {
      def,
      phase: 'windup',
      t: 0,
      aim: def.aimFixed ?? (this.rng.chance(0.5) ? 'L' : 'R'),
      windupMs: over.windupMs ?? def.windupMs,
      strikeMs: over.strikeMs ?? def.strikeMs,
      recoverMs: over.recoverMs ?? def.recoverMs,
      dodgeRule: over.dodgeRule ?? def.dodgeRule ?? 'either',
      resolved: false,
      whiffed: false,
      maxOff: 0,
      kicksDone: 0,
      hitIdx: 0,
      hitAim: 'L',
      hitDone: true,
      hitsLanded: 0,
      hitPerfects: 0,
      fidgeted: false,
    };
    this.move = m;
    const callout = def.callout ? this.rng.pick(def.callout) : undefined;
    this.emit({ type: 'moveWindup', move: m, callout });
  }

  private endStrike(m: MoveInst) {
    if (!m.resolved) {
      m.resolved = true;
      if (m.def.kind === 'balance') {
        const hitAt = m.def.balanceHitAt ?? 0.8;
        if (m.maxOff >= hitAt) {
          this.applyEffect(m.def.onHit, m.def.id, m.aim);
          this.emit({ type: 'moveResolved', move: m, result: 'hit' });
        } else {
          m.whiffed = true;
          const perfect = m.maxOff < hitAt * 0.55 && !this.lie.on; // lying it out is safe, not skilful
          if (perfect) this.registerPerfect(m.def.id);
          this.emit({ type: 'moveResolved', move: m, result: perfect ? 'perfect' : 'beaten' });
        }
      } else if (m.def.kind === 'still') {
        const hitAt = m.def.balanceHitAt ?? 0.7;
        if (m.fidgeted || m.maxOff >= hitAt) {
          this.applyEffect(m.def.onHit, m.def.id, m.aim);
          this.emit({ type: 'moveResolved', move: m, result: 'hit' });
        } else {
          m.whiffed = true;
          const perfect = m.maxOff < hitAt * 0.5 && !this.lie.on;
          if (perfect) this.registerPerfect(m.def.id);
          this.emit({ type: 'moveResolved', move: m, result: perfect ? 'perfect' : 'beaten' });
        }
      } else if (m.def.kind === 'dodge' && !m.def.hits) {
        this.applyEffect(m.def.onHit, m.def.id, m.aim);
        this.emit({ type: 'moveResolved', move: m, result: 'hit' });
      }
    }
    m.phase = 'recover';
    m.t = 0;
    this.emit({ type: 'moveRecover', move: m });
  }

  // -------------------------------------------------------------- hazards
  /** Things demanding a reaction right now: his move (windup/strike), live hazards, the lights or door. */
  get busyCount() {
    const m = this.move;
    return (m && m.phase !== 'recover' ? 1 : 0) + this.hazards.length + (this.lights.on ? 1 : 0) + (this.door.open ? 1 : 0) + (this.bbq.on ? 1 : 0);
  }

  private stepHazards(dt: number) {
    const v = this.cfg.venue;
    for (const kind of ['sweat', 'fungus', 'fart', 'mosquito'] as HazardKind[]) {
      if (this.nextSpawn[kind] === Infinity) continue;
      this.nextSpawn[kind] -= dt * this.rushRate;
      if (this.nextSpawn[kind] > 0) continue;
      const busy =
        this.hazards.some((h) => h.kind === kind) ||
        this.busyCount >= T.pace.maxBusy ||
        (!v.allowOverlap && (this.hazards.length > 0 || (this.move !== null && this.move.phase !== 'recover'))) ||
        (this.move !== null && this.move.def.kind === 'still' && this.move.phase !== 'recover');
      if (busy) {
        this.nextSpawn[kind] = 0.5;
        continue;
      }
      this.spawnHazard(kind);
      const range = { sweat: v.hazards.sweatEveryS, fungus: v.hazards.fungusEveryS, fart: v.hazards.fartEveryS, mosquito: v.hazards.mosquitoEveryS }[kind]!;
      this.nextSpawn[kind] = this.rng.range(range[0], range[1]) * T.pace.hazardEveryMul;
    }

    for (const h of [...this.hazards]) {
      h.t += dt * 1000;
      if (h.phase === 'tele' && h.t >= h.teleMs) {
        h.phase = 'window';
        h.t = 0;
        this.emit({ type: 'hazardWindow', hazard: h });
      } else if (h.phase === 'window') {
        if (h.kind === 'fart' && this.holdingBreath) this.hold.heldMs += dt * 1000;
        if (h.t < h.windowMs) continue;
        this.removeHazard(h);
        const H = T.hazards;
        if (h.kind === 'fart' && this.hold.heldMs >= h.windowMs * H.fart.holdFrac) {
          // you held your breath through it
          this.emit({ type: 'hazardResolved', hazard: h, result: 'ok' });
          continue;
        }
        this.emit({ type: 'hazardResolved', hazard: h, result: 'miss' });
        if (h.kind === 'sweat') this.applyEffect({ heat: H.sweat.missHeat, blurS: H.sweat.missBlurS }, 'sweat');
        else if (h.kind === 'fungus') this.applyEffect({ heat: H.fungus.missHeat, itchS: H.fungus.missItchS }, 'fungus');
        else if (h.kind === 'mosquito') this.applyEffect({ heat: H.mosquito.missHeat, itchS: H.mosquito.missItchS }, 'mosquito');
        else this.applyEffect({ heat: H.fart.missHeat, blurS: H.fart.missBlurS }, 'fart');
      }
    }
  }

  private spawnHazard(kind: HazardKind) {
    const H = T.hazards;
    let windowMs: number, teleMs: number;
    if (kind === 'sweat') {
      teleMs = H.sweat.formMs;
      windowMs = H.sweat.windowMs * (this.mod('towel')?.windowMul ?? T.moves.towel.bareWindowMul);
    } else if (kind === 'fungus') {
      teleMs = H.fungus.creepMs;
      windowMs = H.fungus.windowMs * (this.mod('flipflops')?.windowMul ?? H.fungus.bareWindowMul);
    } else if (kind === 'mosquito') {
      teleMs = H.mosquito.buzzMs;
      windowMs = H.mosquito.windowMs;
    } else {
      teleMs = H.fart.driftMs;
      windowMs = H.fart.windowMs;
      this.hold.heldMs = 0;
    }
    windowMs *= this.rushWindow;
    teleMs *= this.rushWindow;
    const h: HazardInst = {
      id: ++this.hazardSeq,
      kind,
      side: this.rng.chance(0.5) ? 'L' : 'R',
      phase: 'tele',
      t: 0,
      teleMs,
      windowMs,
    };
    this.hazards.push(h);
    this.emit({ type: 'hazardSpawn', hazard: h });
  }

  private removeHazard(h: HazardInst) {
    this.hazards = this.hazards.filter((x) => x !== h);
  }

  // ---------------------------------------------------------- room hazards
  private stepRoom(dt: number) {
    const H = T.hazards;
    const m = this.move;
    // Never flip the lights or open the door while he's asking you to sit perfectly still.
    const still = !!m && m.def.kind === 'still' && m.phase !== 'recover';
    for (const k of ['lights', 'door'] as const) {
      const active = k === 'lights' ? this.lights.on : this.door.open;
      if (active) continue;
      this.nextSpawn[k] -= dt;
      if (this.nextSpawn[k] > 0) continue;
      if (!(k === 'lights' ? this.cfg.venue.hazards.lightsEveryS : this.cfg.venue.hazards.doorEveryS)) {
        this.nextSpawn[k] = Infinity;
        continue;
      }
      if (still || this.busyCount >= T.pace.maxBusy) {
        this.nextSpawn[k] = 1;
        continue;
      }
      const r = k === 'lights' ? this.cfg.venue.hazards.lightsEveryS! : this.cfg.venue.hazards.doorEveryS!;
      this.nextSpawn[k] = this.rng.range(r[0], r[1]) * T.pace.hazardEveryMul;
      if (k === 'lights') {
        this.lights = { on: true, t: 0 };
        this.emit({ type: 'lights', on: true });
      } else {
        this.door = { open: true, t: 0 };
        this.emit({ type: 'door', open: true });
      }
    }
    this.stepBbq(dt);
    if (this.lights.on) {
      this.lights.t += dt;
      if (this.lights.t >= H.lights.maxS) {
        this.lights.on = false;
        this.emit({ type: 'lights', on: false, by: 'auto' });
      }
    }
    if (this.door.open) {
      this.door.t += dt;
      // Cool air for both of you: your Heat drops, his clock slows.
      this.heat = Math.max(0, this.heat - H.door.coolPerS * dt);
      this.pressure = Math.max(-this.drawnExitGameS * 0.25, this.pressure - H.door.breather * this.cfg.venue.timeScale * dt);
      if (this.door.t >= H.door.maxOpenS) {
        this.door.open = false;
        this.emit({ type: 'door', open: false, by: 'auto' });
      }
    }
  }

  /** The neighbour fires up the grill: the smell pulls your head toward the yard. */
  private stepBbq(dt: number) {
    const B = T.hazards.bbq;
    const r = this.cfg.venue.hazards.bbqEveryS;
    if (!r) return;
    if (!this.bbq.on) {
      this.nextSpawn.bbq -= dt;
      if (this.nextSpawn.bbq > 0) return;
      const m = this.move;
      if ((m && m.def.kind === 'still' && m.phase !== 'recover') || this.busyCount >= T.pace.maxBusy) {
        this.nextSpawn.bbq = 1;
        return;
      }
      this.nextSpawn.bbq = this.rng.range(r[0], r[1]) * T.pace.hazardEveryMul;
      this.bbq = { on: true, t: 0, side: this.rng.chance(0.5) ? 'L' : 'R' };
      this.emit({ type: 'bbq', on: true, side: this.bbq.side });
      return;
    }
    this.bbq.t += dt;
    const toward = this.head.x * (this.bbq.side === 'L' ? -1 : 1);
    if (toward >= B.lureAt) {
      this.bbq.on = false;
      this.emit({ type: 'bbq', on: false, result: 'lured' });
      this.applyEffect({ heat: B.missHeat, blurS: B.missBlurS }, 'bbq');
    } else if (this.bbq.t >= B.durS) {
      this.bbq.on = false;
      this.registerPerfect('bbq');
      this.emit({ type: 'bbq', on: false, result: 'perfect' });
    }
  }

  private doSwat(id: number) {
    const h = this.hazards.find((x) => x.id === id && x.kind === 'mosquito');
    if (!h) return;
    this.removeHazard(h);
    const perfect = h.phase === 'window' && h.t <= h.windowMs * T.hazards.mosquito.perfectFrac;
    if (perfect) this.registerPerfect('mosquito');
    this.emit({ type: 'swat', id, hit: true });
    this.emit({ type: 'hazardResolved', hazard: h, result: perfect ? 'perfect' : 'ok' });
  }

  private doSwitch() {
    if (!this.lights.on) return;
    const perfect = this.lights.t <= T.hazards.lights.perfectS;
    this.lights.on = false;
    if (perfect) this.registerPerfect('lights');
    this.emit({ type: 'lights', on: false, by: 'you', perfect });
  }

  private doShush(id: number) {
    const n = this.bubbles.length;
    this.bubbles = this.bubbles.filter((b) => b.id !== id);
    if (this.bubbles.length < n) this.emit({ type: 'shush', id });
  }

  private doDoor() {
    if (!this.door.open) return;
    this.door.open = false;
    this.emit({ type: 'door', open: false, by: 'you' });
  }

  // ------------------------------------------------------------- the Finnish cycle
  /** He's had enough of this round: everybody out, into the ice hole. */
  private startPlunge() {
    const P = this.cfg.opponent.rounds!;
    this.phase = 'plunge';
    this.nextExitGameS = this.drawExit(this.round + 1);
    // The tell: his plunge time tracks how long he'll last next round.
    const [lo, hi] = P.exitRangeGameMin[this.round];
    const k = clamp((this.nextExitGameS / (60 * this.exitMul) - lo) / Math.max(0.01, hi - lo), 0, 1);
    const hisS = lerp(P.plungeS[0], P.plungeS[1], k) + this.rng.range(-0.6, 0.6);
    this.plunge = { waiting: true, waitT: 0, t: 0, youIn: false, youS: 0, hisS, himIn: false, shiverS: 0, restT: 0 };
    // Whatever you were holding in the sauna doesn't drop you in: getting in takes a fresh press.
    this.setBreath(false);
    this.hazards.length = 0;
    this.bubbles = [];
    this.bubbleQueue = [];
    this.delayed = [];
    this.hazeS = this.blurS = this.itchS = this.stunS = this.hotS = this.psychS = this.calmS = 0;
    this.hotMul = 1;
    this.roomBoost = 0;
    if (this.yoga.on) this.setYoga(false);
    if (this.lie.on) this.setLie(false);
    if (this.lights.on) this.lights = { on: false, t: 0 };
    if (this.door.open) this.door = { open: false, t: 0 };
    this.bbq.on = false;
    this.head.x = this.head.y = 0;
    this.emit({ type: 'plunge', round: this.round, hisS });
  }

  private stepPlunge(dt: number) {
    const P = T.plunge;
    const pl = this.plunge;
    for (const c of this.cmds.splice(0)) if (c.type === 'walkout') return this.end('walkout');
    if (pl.waiting) {
      // At the edge: nothing happens (and the clock doesn't run) until you press and hold.
      pl.waitT += dt;
      if (pl.waitT < P.armS) this.hold.pressed = false;
      else if (this.hold.pressed) {
        pl.waiting = false;
        pl.youIn = pl.himIn = true;
        this.emit({ type: 'plungeIn' });
      }
      return;
    }
    pl.t += dt;
    if (pl.himIn && pl.t >= pl.hisS) {
      pl.himIn = false;
      this.emit({ type: 'plungeOut', who: 'him', s: pl.hisS });
    }
    if (pl.youIn) {
      pl.youS = pl.t;
      this.heat = Math.max(0, this.heat - P.coolPerS * dt);
      const cold = this.heat <= P.coldHeat;
      if (cold) {
        if (pl.shiverS === 0) this.emit({ type: 'shiver', on: true });
        pl.shiverS += dt;
        this.shiverGameS += P.shiverGameSPerS * dt;
      }
      const letGo = !this.hold.pressed && pl.t >= P.graceS;
      if (letGo || pl.t >= P.maxS) {
        pl.youIn = false;
        this.wobbleS = Math.min(P.wobbleMaxS, pl.shiverS * P.wobbleSPerS);
        this.emit({ type: 'plungeOut', who: 'you', s: pl.youS });
      }
      return;
    }
    if (this.phase === 'plunge' && !pl.himIn) this.phase = 'rest';
    this.heat = Math.max(0, this.heat - P.restCoolPerS * dt);
    if (this.phase !== 'rest') return;
    pl.restT += dt;
    if (pl.restT >= P.restS) this.startRound();
  }

  private startRound() {
    this.round++;
    this.phase = 'sauna';
    this.roundGameT = 0;
    this.pressure = 0;
    this.drawnExitGameS = this.nextExitGameS;
    this.oppH = 0;
    this.oppRevealed = 0;
    this.oppState = 'cool';
    this.move = null;
    this.gapT = this.rng.range(2.5, 4);
    if (this.wobbleS > 0) this.emit({ type: 'shiver', on: true });
    this.emit({ type: 'round', round: this.round });
  }

  /** Move up or down a bench tier, if the venue has one there. */
  private doBench(dir: 'up' | 'down') {
    const tiers = this.cfg.venue.benches;
    if (!tiers || this.bench.moveS > 0 || this.yoga.on || this.lie.on) return;
    const order: BenchTier[] = ['low', 'mid', 'high'];
    const to = order[order.indexOf(this.bench.you) + (dir === 'up' ? 1 : -1)];
    if (!to || !tiers.includes(to)) return;
    this.bench.you = to;
    this.bench.moveS = T.bench.moveS;
    this.emit({ type: 'bench', you: to, him: this.bench.him });
  }

  // ------------------------------------------------------------- commands
  private handle(c: Command, late = false) {
    if (this.ended) return;
    if (c.type === 'walkout') {
      this.end('walkout');
      return;
    }
    if (this.phase !== 'sauna') return; // in the ice hole or on the dock: only holding on counts
    const m = this.move;
    if (m && m.def.kind === 'still' && m.phase === 'strike' && !m.fidgeted) {
      m.fidgeted = true;
      this.emit({ type: 'fidget', move: m });
    }
    if (this.stunS > 0) return;
    if (c.type === 'shush') return this.doShush(c.id);
    if (c.type === 'swat') return this.doSwat(c.id);
    if (c.type === 'bench') return this.doBench(c.dir);
    if (this.bench.moveS > 0) return; // mid-climb
    // Incense haze: everything you do lands a beat late.
    if (!late && this.hazeS > 0 && c.type !== 'lie') {
      this.delayed.push({ cmd: c, at: this.t + this.hazeLagMs / 1000 });
      return;
    }
    if (c.type === 'door') return this.doDoor();
    if (c.type === 'switch') return this.doSwitch();
    if (this.holdingBreath && c.type !== 'frond') return; // hands busy, cheeks puffed
    if (c.type === 'lie') return this.doLie();
    if (c.type === 'yoga') {
      if (this.lie.on) this.setLie(false);
      return this.doYoga();
    }
    if (this.yoga.on) return; // posing: no reactions until you come out of it
    if (this.lie.on || this.lie.t < T.lie.toggleS) {
      // Flat on the bench: no reaching the stove or fanning him; reactions land a beat late.
      if (c.type === 'ladle' || c.type === 'loyly' || c.type === 'hourglass' || (c.type === 'frond' && c.at === 'him')) return;
      if (!this.lieDelayed.has(c) && (c.type === 'towel' || c.type === 'feet' || c.type === 'dodge')) {
        this.lieDelayed.add(c);
        this.delayed.push({ cmd: c, at: this.t + T.lie.reactDelayS });
        return;
      }
    }
    switch (c.type) {
      case 'towel':
        return this.doTowel();
      case 'feet':
        return this.doFeet();
      case 'dodge':
        return this.doDodge(c.side);
      case 'ladle':
        return this.doLadle();
      case 'loyly':
        return this.doLoyly();
      case 'frond':
        return this.doFrond(c.at);
      case 'hourglass':
        return this.doHourglass();
    }
  }

  private resolveHazard(kind: HazardKind, perfectFrac: number): boolean {
    const h = this.hazards.find((x) => x.kind === kind && x.phase === 'window');
    if (!h) return false;
    this.removeHazard(h);
    const perfect = h.t <= h.windowMs * perfectFrac;
    if (perfect) this.registerPerfect(kind);
    this.emit({ type: 'hazardResolved', hazard: h, result: perfect ? 'perfect' : 'ok' });
    return true;
  }

  private doTowel() {
    if (this.cd.towel > 0) return;
    this.cd.towel = T.moves.towel.cooldownS;
    const hit = this.resolveHazard('sweat', T.hazards.sweat.perfectFrac);
    if (!hit && this.blurS > 0) this.blurS *= 0.5; // wiping your eyes helps a bit
    const cool = this.mod('towel')?.coolOnWipe ?? 0;
    if (hit && cool) this.heat = Math.max(0, this.heat - cool);
    this.emit({ type: 'towel', hit });
  }

  private doFeet() {
    if (this.cd.feet > 0) return;
    this.cd.feet = 0.4;
    const bare = !this.has('flipflops');
    const hit = this.resolveHazard('fungus', this.mod('flipflops')?.perfectFrac ?? T.hazards.fungus.perfectFrac);
    if (bare) this.kickV.x += (this.rng.chance(0.5) ? -1 : 1) * T.hazards.fungus.bareBalanceKick * 6;
    this.emit({ type: 'feet', hit, bare });
  }

  private doDodge(side: Side) {
    if (this.cd.dodge > 0) return;
    const D = T.moves.dodge;
    this.dodgeS = D.durationS;
    this.dodgeSide = side;
    this.cd.dodge = D.durationS + D.cooldownS;
    this.emit({ type: 'dodge', side });
    const m = this.move;
    if (m && m.def.hits && m.phase === 'strike' && !m.hitDone) {
      const ok = m.dodgeRule === 'either' || side !== m.hitAim;
      const per = m.strikeMs / m.def.hits;
      const into = m.t - per * m.hitIdx;
      if (ok) {
        this.stats.dodges++;
        this.lastDodgeOkT = this.t;
        this.cd.dodge = 0.2; // ready for the next swing
      }
      this.resolveSubHit(m, ok ? (into <= per * m.def.perfectFrac ? 'perfect' : 'beaten') : 'hit');
      return;
    }
    if (m && m.def.kind === 'dodge' && m.phase === 'strike' && !m.resolved) {
      const ok = m.dodgeRule === 'either' || side !== m.aim;
      m.resolved = true;
      if (ok) {
        m.whiffed = true;
        this.stats.dodges++;
        this.lastDodgeOkT = this.t;
        const perfect = m.t <= m.strikeMs * m.def.perfectFrac;
        if (perfect) this.registerPerfect(m.def.id);
        this.emit({ type: 'moveResolved', move: m, result: perfect ? 'perfect' : 'beaten' });
      } else {
        this.applyEffect(m.def.onHit, m.def.id, m.aim);
        this.emit({ type: 'moveResolved', move: m, result: 'hit' });
      }
      this.endStrike(m);
    }
  }

  private doLadle() {
    if (!this.has('ladle') || this.cd.ladle > 0) return;
    const L = T.moves.ladle;
    const m = this.mod('ladle');
    this.cd.ladle = m?.cooldownS ?? L.cooldownS;
    const self = Math.min(100 - this.heat, m?.selfHeat ?? L.selfHeat);
    this.heat += self;
    this.addHeatBy('ladle', self);
    this.roomBoost += L.roomBoost;
    let p = L.pressure * (m?.pressureMul ?? 1);
    const punish = this.punishOpen;
    if (punish) {
      p *= L.punishMul;
      this.stats.punishes++;
    }
    if (this.t - this.lastPerfectT <= L.afterPerfectWindowS) p *= L.afterPerfectMul;
    if (this.t - this.lastDodgeOkT <= L.afterPerfectWindowS) {
      this.addLoyly(T.moves.loyly.perDodgeLadle);
      this.lastDodgeOkT = -99;
    }
    this.pressure += p;
    this.stats.ladles++;
    this.emit({ type: 'ladle', punish, pressure: p });
    if (this.heat >= 100) this.end('passout');
  }

  private doFrond(at: 'self' | 'him') {
    const m = this.mod('frond');
    if (!m || this.cd.frond > 0) return;
    this.cd.frond = m.cooldownS ?? 14;
    const cloud = this.hazards.find((h) => h.kind === 'fart');
    if (cloud) {
      // The fan goes into the cloud: wave it off, or (better) send it back at him.
      this.removeHazard(cloud);
      const back = at === 'him';
      if (back) {
        this.pressure += T.hazards.fart.backPressure;
        this.registerPerfect('fart');
        this.emit({ type: 'fartBack' });
      }
      this.emit({ type: 'hazardResolved', hazard: cloud, result: back ? 'perfect' : 'ok' });
      return;
    }
    if (at === 'self') {
      const amount = m.cool ?? 6;
      this.heat = Math.max(0, this.heat - amount);
      this.emit({ type: 'frond', at, amount });
    } else {
      const punish = this.punishOpen;
      const amount = (m.fanPressure ?? 4) * (punish ? T.moves.ladle.punishMul : 1);
      if (punish) this.stats.punishes++;
      this.pressure += amount;
      this.emit({ type: 'frond', at, amount });
    }
  }

  private doHourglass() {
    const m = this.mod('hourglass');
    if (!m || this.cd.hourglass > 0) return;
    this.cd.hourglass = m.cooldownS ?? 28;
    this.psychS = m.durS ?? 8;
    this.psychMul = m.rateMul ?? 1.5;
    this.emit({ type: 'hourglass', s: this.psychS });
  }

  private doLie() {
    if (this.lie.t < T.lie.toggleS) return;
    this.setLie(!this.lie.on);
  }

  private setLie(on: boolean) {
    if (this.lie.on === on) return;
    this.lie.on = on;
    this.lie.t = 0;
    this.emit({ type: 'lie', on });
  }

  private doYoga() {
    if (!this.has('yoga')) return;
    this.setYoga(!this.yoga.on);
  }

  private setYoga(on: boolean) {
    if (this.yoga.on === on) return;
    this.yoga.on = on;
    this.yoga.t = 0;
    this.yoga.inSync = true;
    this.emit({ type: 'yoga', on });
  }

  private stepYoga(dt: number) {
    const Y = T.yoga;
    this.yoga.t += dt;
    const half = Y.cycleS / 2;
    const into = this.yoga.t % half; // time since the last IN/OUT switch
    const want = this.breathPhase === 'in';
    this.yoga.inSync = this.yoga.pressed === want || into < Y.graceS;
    if (this.yoga.inSync) this.yoga.syncedS += dt;
  }

  private doLoyly() {
    if (this.loyly < 1) return;
    this.loyly = 0;
    const p = T.moves.loyly.pressure;
    this.pressure += p;
    this.emit({ type: 'loyly', pressure: p });
  }

  private registerPerfect(source: string) {
    this.stats.perfects++;
    this.lastPerfectT = this.t;
    this.emit({ type: 'perfect', source });
    this.addLoyly(T.moves.loyly.perPerfect);
  }

  private addLoyly(v: number) {
    const was = this.loyly;
    this.loyly = Math.min(1, this.loyly + v);
    if (was < 1 && this.loyly >= 1) this.emit({ type: 'loylyReady' });
  }

  private applyEffect(e: Effect, source: string, aim: Side = 'L') {
    const def = this.cfg.opponent.moves.find((mv) => mv.id === source);
    if (def && this.countered(def)) e = softenEffect(e, T.gear.counterMul);
    let harmful = false;
    if (e.heat) {
      const add = Math.min(100 - this.heat, e.heat);
      this.heat += add;
      const known = ['sweat', 'fungus', 'mosquito', 'fart', 'bbq', 'stagger'];
      this.addHeatBy((known.includes(source) ? source : 'moves') as HeatSource, add);
      harmful = true;
    }
    if (e.blurS) this.blurS = Math.max(this.blurS, e.blurS);
    if (e.itchS) this.itchS = Math.max(this.itchS, e.itchS);
    if (e.balanceKick) this.kickV.x += (aim === 'L' ? -1 : 1) * e.balanceKick * 6;
    if (e.hazardRush) {
      this.rushS = e.hazardRush.s;
      this.rushRate = e.hazardRush.rateMul;
      this.rushWindow = e.hazardRush.windowMul;
      this.emit({ type: 'hazardRush', s: e.hazardRush.s });
    }
    if (e.hot) {
      this.hotS = Math.max(this.hotS, e.hot.s);
      this.hotMul = Math.max(this.hotMul, e.hot.mul);
    }
    if (e.calmS) this.calmS = Math.max(this.calmS, e.calmS);
    if (e.haze) {
      this.hazeS = Math.max(this.hazeS, e.haze.s);
      this.hazeLagMs = e.haze.lagMs;
      this.emit({ type: 'haze', s: e.haze.s });
    }
    if (e.chatter) for (let i = 0; i < e.chatter.n; i++) this.bubbleQueue.push((i * e.chatter.everyMs) / 1000);
    if (e.oppCool) this.pressure = Math.max(-this.drawnExitGameS * 0.15, this.pressure - e.oppCool);
    if (harmful) {
      this.stats.hitsTaken++;
      this.lastHitT = this.t;
      this._noHitAwardedThisStretch = 0;
      this.emit({ type: 'playerHit', heat: e.heat ?? 0, source });
    }
  }

  private end(outcome: Outcome) {
    if (this.ended) return;
    this.ended = true;
    this.outcome = outcome;
    this.emit({ type: 'end', outcome });
  }
}

/** Scale an effect's strength (counter items): amounts and durations shrink, multipliers move toward 1. */
export function softenEffect(e: Effect, k: number): Effect {
  const toward1 = (m: number) => 1 + (m - 1) * k;
  return {
    ...e,
    ...(e.heat ? { heat: e.heat * k } : {}),
    ...(e.blurS ? { blurS: e.blurS * k } : {}),
    ...(e.itchS ? { itchS: e.itchS * k } : {}),
    ...(e.balanceKick ? { balanceKick: e.balanceKick * k } : {}),
    ...(e.calmS ? { calmS: e.calmS * k } : {}),
    ...(e.haze ? { haze: { s: e.haze.s, lagMs: e.haze.lagMs * k } } : {}),
    ...(e.chatter ? { chatter: { n: Math.max(1, Math.round(e.chatter.n * k)), everyMs: e.chatter.everyMs / k } } : {}),
    ...(e.hot ? { hot: { s: e.hot.s * k, mul: toward1(e.hot.mul) } } : {}),
    ...(e.hazardRush ? { hazardRush: { s: e.hazardRush.s * k, rateMul: toward1(e.hazardRush.rateMul), windowMul: toward1(e.hazardRush.windowMul) } } : {}),
  };
}
