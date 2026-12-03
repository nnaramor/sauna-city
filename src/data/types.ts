export type Side = 'L' | 'R';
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
  fx?: 'whip' | 'flurry' | 'mist' | 'wave' | 'infrared' | 'psych' | 'silence' | 'calm' | 'aux' | 'stoke' | 'bench' | 'inhale' | 'haze' | 'chatter' | 'drum';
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
  /** The counter item that roughly halves this move's effect. */
  counteredBy?: ItemId;
  /** Signature move: a close-up cut-in panel pops in at windup. */
  cutIn?: { label: string; face?: Record<string, string>; show?: string[] };
}

export interface OpponentDef {
  id: OpponentId;
  venue: VenueId;
  exitRangeGameMin: [number, number];
  /** 0..1, how late tells appear. */
  concealment: number;
  /** Real seconds between moves, before state scaling. */
  gapS: [number, number];
  gapMul: Record<HeatState, number>;
  moves: MoveDef[];
  taunts: Record<HeatState, string[]>;
  tauntEveryS: [number, number];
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
  rounds?: { exitRangeGameMin: Array<[number, number]>; plungeS: [number, number] };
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
    sweatEveryS: [number, number];
    fungusEveryS: [number, number];
    /** Room hazards; leave out for none at this venue. */
    fartEveryS?: [number, number];
    lightsEveryS?: [number, number];
    doorEveryS?: [number, number];
  };
  /** Tutorial venues never stack a hazard on top of an attack. */
  allowOverlap: boolean;
}
