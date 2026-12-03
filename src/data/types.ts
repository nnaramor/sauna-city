export type Side = 'L' | 'R';
/** Bench tiers (a later venue): higher is hotter for both of you and pays more. */
export type BenchTier = 'low' | 'mid' | 'high';
export type HeatState = 'cool' | 'warming' | 'cooking' | 'breaking';
export type OpponentId = 'brody' | 'devin' | 'sage' | 'ivan' | 'estelle' | 'kumoyama' | 'pekka' | 'rob';
export type VenueId = 'gym' | 'biohack' | 'barrel' | 'banya' | 'schvitz' | 'sento' | 'smoke' | 'porch';
export type ItemId =
  | 'towel' | 'flipflops' | 'ladle' | 'frond' | 'yoga' | 'hourglass'
  // talismans: no effect in the bout, multiply the Sweat Equity you earn
  | 'rock' | 'crystal' | 'book' | 'lizard'
  // counter items: each softens one opponent's signature attack
  | 'sunglasses' | 'noseclip' | 'earplugs' | 'cushion';

/** Something that happens to the player. */
export interface Effect {
  heat?: number;
  blurS?: number;
  itchS?: number;
  /** Signed: negative pushes head left. 'aim' resolved at runtime. */
  balanceKick?: number;
  /** Hazards spawn faster and with shorter windows for a while. */
  hazardRush?: { rateMul: number; windowMul: number; s: number };
  /** Your Heat rises faster for a while (infrared panels, stoked stove, thick steam). */
  hot?: { mul: number; s: number };
  /** Opponent effects: hide his tells for a while (totonou), or cool himself down. */
  calmS?: number;
  oppCool?: number;
  /** Incense haze: your inputs land this late for a while. */
  haze?: { s: number; lagMs: number };
  /** Chatter: this many speech bubbles pile up over the screen, one every everyMs. Tap to clear. */
  chatter?: { n: number; everyMs: number };
}

export interface BalanceKick {
  atMs: number;
  /** 'aim' = toward the move's aim side, 'away' = the opposite. */
  dir: 'aim' | 'away';
  force: number;
}

export interface MoveDef {
  id: string;
  /**
   * dodge:   something flies at you; swipe during the strike window.
   * balance: the bench shakes; stay centered through the strike (tilt).
   * buff:    no counter; applies an effect. Recovery is usually punishable.
   * still:   sit through it: touch nothing and keep your head centered (psych games, long silences).
   */
  kind: 'dodge' | 'balance' | 'buff' | 'still';
  /** dodge: a flurry of this many hits, alternating sides, each needing its own swipe. */
  hits?: number;
  /** Always aims at this side (e.g. the stove side). */
  aimFixed?: Side;
  /** still: head wander multiplier while it runs (restlessness). */
  stillWander?: number;
  /** How the scene draws it. */
  fx?: 'whip' | 'flurry' | 'mist' | 'wave' | 'infrared' | 'psych' | 'silence' | 'calm' | 'aux' | 'stoke' | 'bench' | 'inhale' | 'haze' | 'chatter' | 'drum' | 'fan' | 'hype' | 'jug';
  windupMs: number;
  strikeMs: number;
  recoverMs: number;
  perfectFrac: number;
  /** dodge: which swipe works. 'either' (tutorial), or 'away' from his aim. */
  dodgeRule?: 'either' | 'away';
  /** balance: kicks during strike, and the head offset that counts as a hit. */
  kicks?: BalanceKick[];
  balanceHitAt?: number;
  /** Applied when the move lands (or immediately for buffs). */
  onHit: Effect;
  /** Recovery is punishable even if it landed (e.g. Brody vibing to his music). */
  alwaysPunishable?: boolean;
  weights: Record<HeatState, number>;
  /** Only appears at or above this difficulty. */
  minDifficulty?: number;
  /** Per-difficulty overrides (index = difficulty). */
  harder?: Array<Partial<Pick<MoveDef, 'windupMs' | 'strikeMs' | 'recoverMs' | 'dodgeRule'>>>;
  /** Speech bubble at windup. */
  callout?: string[];
  /** Sound cue id played at windup. */
  cue: string;
  /** The counter item that softens this move's effect (by TUNING.gear.counterMul). */
  counteredBy?: ItemId;
}

export interface OpponentDef {
  id: OpponentId;
  venue: VenueId;
  exitRangeGameMin: readonly [number, number];
  /** 0..1, how late tells appear. */
  concealment: number;
  /** Real seconds between moves, before state scaling. */
  gapS: readonly [number, number];
  gapMul: Record<HeatState, number>;
  moves: MoveDef[];
  taunts: Record<HeatState, string[]>;
  tauntEveryS: readonly [number, number];
  lines: { win: string[]; passout: string[]; walkout: string[]; hourglass?: string[]; chatter?: string[] };
  /**
   * First-meeting staging (difficulty 0 only): introduce one thing at a time.
   * Times are real seconds into the bout.
   */
  tutorial?: {
    firstMoveS: number;
    moveUnlockS: Record<string, number>;
    sweatFromS: number;
    fungusFromS: number;
    /** Extra multiplier on gaps between moves while staging. */
    gapMul: number;
    /** Staging ends (normal pacing) after this many seconds. */
    untilS: number;
  };
  intro: { home: string; taunt: string };
  /**
   * Multi-round bout (Pekka only): one exit range per round, with a cold plunge and a rest between.
   * His plunge time is the tell: the longer he stays in the ice, the longer he'll last next round.
   */
  rounds?: { readonly exitRangeGameMin: ReadonlyArray<readonly [number, number]>; readonly plungeS: readonly [number, number] };
}

export interface VenueDef {
  id: VenueId;
  /** Player Heat % per real second at rest. */
  baseHeatRate: number;
  /** Game seconds per real second. */
  timeScale: number;
  seMul: number;
  /** Visual room temperature 0..1 (steam colour, shimmer). */
  roomTemp: number;
  steamDensity: number;
  hazards: {
    sweatEveryS: readonly [number, number];
    /** Leave out where there's no floor to creep across (the porch deck has mosquitoes instead). */
    fungusEveryS?: readonly [number, number];
    /** Outdoors: mosquitoes land on you (tap to swat), and the neighbour's BBQ smoke pulls your head toward the yard. */
    mosquitoEveryS?: readonly [number, number];
    bbqEveryS?: readonly [number, number];
    /** Room hazards; leave out for none at this venue. */
    fartEveryS?: readonly [number, number];
    lightsEveryS?: readonly [number, number];
    doorEveryS?: readonly [number, number];
  };
  /** Tutorial venues never stack a hazard on top of an attack. */
  allowOverlap: boolean;
  /** Bench tiers you can move between mid-bout. Absent = one bench ('mid'), as in every venue so far. */
  benches?: readonly BenchTier[];
}
