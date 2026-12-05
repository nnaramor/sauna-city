/**
 * ALL balance numbers live here. Change values, reload, play.
 *
 * Units:
 *   heat          0..100 (player passes out at 100)
 *   rates         heat % per REAL second
 *   ms / s        real time unless the name says "game"
 *   game seconds  the clock on screen (real seconds × venue timeScale)
 */

export const TUNING = {
  sim: {
    hz: 60,
  },

  player: {
    /** Heat added on top of the base rate per unit of room boost (ladle steam lingering). */
    roomBoostHeatMul: 1.0,
    /** Base-rate multiplier at full off-center (|head| = 1). Linear from offCenterFree. */
    offCenterMaxMul: 2.6,
    /** Head offset below this costs nothing. */
    offCenterFree: 0.3,
  },

  balance: {
    /** Random wander force at 0 Heat and at 100 Heat (head units / s). */
    wanderAtCool: 0.10,
    wanderAtHot: 0.95,
    /** How quickly the wander direction changes (higher = twitchier). */
    wanderChangeRate: 0.9,
    /** Self-centering spring at 0 Heat and at 100 Heat (fades as you cook). */
    springAtCool: 1.2,
    springAtHot: 0.15,
    /** How hard full tilt (or full drag) pushes the head (head units / s). */
    controlGain: 2.2,
    /** Seconds pinned at the edge before a stagger. */
    staggerAfterS: 0.55,
    staggerHeat: 7,
    staggerStunS: 1.1,
    /** Tilt angle (degrees) that counts as full input at sensitivity 1. */
    tiltFullDeg: 22,
    /** Front/back tilt counts less than left/right. */
    tiltYWeight: 0.6,
  },

  /**
   * Pacing: how much happens at once. Gaps between his moves and between hazards are
   * stretched by these, and a new hazard waits while you're already handling two things.
   */
  pace: {
    gapMul: 1.15,
    hazardEveryMul: 1.2,
    /** Max things demanding a reaction at once (his move in windup/strike counts as one). */
    maxBusy: 2,
  },

  hazards: {
    sweat: {
      formMs: 1500, // bead slowly forms at the top of your view (telegraph)
      windowMs: 2000, // bead trickles, then speeds up toward your eye: swipe up
      perfectFrac: 0.4,
      missBlurS: 3.2,
      missHeat: 2,
    },
    fungus: {
      creepMs: 2200, // green shimmer creeps across the floor (the Feet button glows green meanwhile)
      windowMs: 1300, // it's at your feet: tap Feet / Flip Flops
      perfectFrac: 0.4,
      missItchS: 4.0,
      missHeat: 3,
      /** Bare feet (no flip flops): window multiplier and balance kick on use. */
      bareWindowMul: 0.75,
      bareBalanceKick: 0.35,
    },
    /** Mosquito (the porch): buzzes around, then lands on you. Tap it to swat it before it bites. */
    mosquito: {
      buzzMs: 2000, // flying loops on screen (you can swat it in the air too, but it's harder to hit)
      windowMs: 1500, // landed: swat it before it bites
      perfectFrac: 0.45,
      missHeat: 3,
      missItchS: 3,
    },
    /** BBQ smoke from next door: it pulls your head toward the yard. Stay centered until it drifts off. */
    bbq: {
      durS: 4.5,
      /** Pull on your head toward the smell (same units as tilt control). */
      pull: 0.85,
      /** Your head this far toward the grill and you've been lured. */
      lureAt: 0.78,
      missHeat: 4,
      missBlurS: 1.2,
    },
    /** Flatulence: a green cloud drifts along the bench. Frond it away (at him is better) or hold your breath. */
    fart: {
      driftMs: 2200, // the cloud rolls along the bench toward you
      windowMs: 2600, // it's on you: frond it, or hold your breath until it passes
      /** Hold your breath for this share of the window to get through it. */
      holdFrac: 0.7,
      missHeat: 5,
      missBlurS: 2.0,
      /** Fanning it back at him adds this much pressure (game s). */
      backPressure: 10,
    },
    /** Someone flips the overhead light on: tells and steam wash out until you hit the switch. */
    lights: {
      maxS: 6, // someone else turns it off eventually
      perfectS: 1.0,
    },
    /** Someone opens the door: cool air for both of you until you close it. */
    door: {
      maxOpenS: 10, // someone closes it eventually
      /** Your Heat drops this much per real second while it's open. */
      coolPerS: 0.9,
      /** His clock runs this much slower while it's open (0.5 = half speed). */
      breather: 0.85,
    },
  },

  moves: {
    ladle: {
      cooldownS: 3.5,
      selfHeat: 3,
      /** Room boost added (decays). Raises everyone's heat. */
      roomBoost: 0.45,
      roomBoostDecayS: 7,
      /** Game seconds removed from his exit time. */
      pressure: 3,
      /** Multiplier when thrown during his recovery (after he whiffed). */
      punishMul: 2.5,
      /** Multiplier when thrown within this window after your perfect counter. */
      afterPerfectWindowS: 1.0,
      afterPerfectMul: 1.4,
    },
    towel: {
      cooldownS: 0.3,
      /** Bare hand window multiplier (no towel owned). */
      bareWindowMul: 0.8,
    },
    dodge: {
      durationS: 0.42,
      cooldownS: 0.35,
    },
    loyly: {
      /** Meter gained per perfect counter (0..1). */
      perPerfect: 0.15,
      /** Extra for a dodge followed by a ladle within afterPerfectWindowS. */
      perDodgeLadle: 0.1,
      pressure: 35,
      /** Pressure trickle while his room is scorched (game s per real s). */
      roomBoost: 0.0,
    },
  },

  yoga: {
    /** One breath: hold for the first half (IN), release for the second (OUT). */
    cycleS: 6,
    /** Slack after each IN/OUT switch before you count as out of sync. */
    graceS: 0.45,
    /** Heat-gain multiplier when out of sync. In-sync value comes from the item tier. */
    offSyncMul: 0.85,
    /** Holding still: head wander and self-centering while posing. */
    wanderMul: 0.4,
    springMul: 2,
  },

  /** Lie Down: flat on the bench, out of the hottest air. Free, always available. */
  lie: {
    /** Heat-gain multiplier while lying (stacks with nothing else; yoga gets you up). */
    heatMul: 0.5,
    /** Head wander while lying (0 = no wobble) and extra self-centering. */
    wanderMul: 0,
    springMul: 3,
    /** Towel/feet/dodge land this much later while you're lying down. */
    reactDelayS: 0.2,
    /** Share of time-survived Sweat Equity you keep for time spent lying. */
    seMul: 0.4,
    /** Lying down / sitting up takes this long; the button is locked meanwhile. */
    toggleS: 0.5,
  },

  /** Estelle's chatter bubbles. */
  chatter: {
    /** Each bubble still on screen raises your heat rate by this share. */
    heatPerBubble: 0.06,
    max: 7,
  },

  /** Talismans and counter items. */
  gear: {
    /** The lizard bolts at this Heat (and takes his bonus with him). */
    lizardFleeHeat: 72,
    /** Counter items scale the countered move's effect by this. */
    counterMul: 0.65,
  },

  /** Rematch ("title defense") adjustments. */
  /** Pekka's Finnish cycle: sauna → ice hole → rest, three times. Heat carries over between rounds. */
  plunge: {
    /** Your Heat drops this much per real second while you hold yourself under. */
    coolPerS: 9,
    /** You start at the edge of the hole: the hold button wakes up after this many seconds, then you press to get in. */
    armS: 0.8,
    /** Seconds to grab the edge before letting go counts as climbing out. */
    graceS: 1.2,
    /** Below this Heat the cold bites: you start shivering. */
    coldHeat: 12,
    /** Game seconds of Sweat Equity time lost per real second spent shivering. */
    shiverGameSPerS: 20,
    /** Seconds of shivering wobble next round, per second spent shivering (capped). */
    wobbleSPerS: 2.5,
    wobbleMaxS: 15,
    /** Head wander multiplier while the shivers last. */
    wobbleMul: 2.4,
    /** Nobody stays in longer than this. */
    maxS: 20,
    /** Rest on the dock after you're both out, and how much Heat you shed there per second. */
    restS: 3.5,
    restCoolPerS: 0.8,
  },

  /**
   * Bench tiers (data model only for now: no venue offers more than one bench yet).
   * heatMul: your Heat rate. oppMul: how fast his exit clock runs. seMul: SE for time spent there.
   */
  bench: {
    low: { heatMul: 0.8, oppMul: 0.85, seMul: 0.85 },
    mid: { heatMul: 1, oppMul: 1, seMul: 1 },
    high: { heatMul: 1.25, oppMul: 1.2, seMul: 1.35 },
    /** Climbing or stepping down takes this long (no reactions meanwhile). */
    moveS: 0.8,
  },

  titleDefense: {
    exitMul: 1.15,
    concealAdd: 0.1,
    gapMul: 0.85,
    heatMul: 1.08,
    seMul: 1.25,
  },

  opponent: {
    /** Pressure added per real second per unit of room boost (lingering ladle steam). */
    roomBoostPressurePerS: 0.6,
    /** Driving him out this fraction before his drawn exit earns the early bonus. */
    earlyExitFrac: 0.15,
    /** Revealed-heat thresholds for taunt / behaviour states. */
    states: { warming: 0.35, cooking: 0.6, breaking: 0.85 },
  },

  /**
   * Per-opponent balance: hidden exit time (game minutes), how late his tells show (0..1),
   * real seconds between moves and how that shrinks as he heats up, and taunt spacing.
   * Move timings (windup / strike / recover windows) are next to each move in data/opponents/.
   */
  opponents: {
    brody: {
      exitRangeGameMin: [10, 13],
      concealment: 0,
      gapS: [3.6, 6],
      gapMul: { cool: 1, warming: 0.92, cooking: 0.82, breaking: 0.75 },
      tauntEveryS: [6, 10],
    },
    devin: {
      exitRangeGameMin: [13, 16.5],
      concealment: 0.1,
      gapS: [3.4, 5.6],
      gapMul: { cool: 1, warming: 0.9, cooking: 0.8, breaking: 0.75 },
      tauntEveryS: [6, 10],
    },
    estelle: {
      exitRangeGameMin: [16.8, 20.8],
      concealment: 0.35,
      gapS: [3.0, 5.0],
      gapMul: { cool: 1, warming: 0.9, cooking: 0.84, breaking: 0.78 },
      tauntEveryS: [4.5, 7.5],
    },
    ivan: {
      exitRangeGameMin: [17.3, 21.3],
      concealment: 0.25,
      gapS: [3.2, 5.2],
      gapMul: { cool: 1, warming: 0.9, cooking: 0.82, breaking: 0.75 },
      tauntEveryS: [6, 10],
    },
    kumoyama: {
      exitRangeGameMin: [22.5, 25.5],
      concealment: 0.4,
      gapS: [3.4, 5.6],
      gapMul: { cool: 1, warming: 0.9, cooking: 0.82, breaking: 0.75 },
      tauntEveryS: [8, 13],
    },
    pekka: {
      exitRangeGameMin: [25, 30], // not used while `rounds` is set
      // Three rounds of sauna → ice hole → rest. Each round has its own hidden exit; your Heat carries over.
      rounds: { exitRangeGameMin: [[20.5, 23.5], [21.5, 25.5], [23, 27]], plungeS: [5, 13] },
      concealment: 0.5,
      gapS: [2.9, 4.8],
      gapMul: { cool: 1, warming: 0.9, cooking: 0.82, breaking: 0.75 },
      tauntEveryS: [7, 12],
    },
    rob: {
      // He never wants to leave: an enormous exit time, and tells that barely move.
      exitRangeGameMin: [62, 72],
      concealment: 0.75,
      gapS: [3.4, 5.6],
      gapMul: { cool: 1, warming: 0.92, cooking: 0.85, breaking: 0.8 },
      tauntEveryS: [6, 10],
    },
    sage: {
      exitRangeGameMin: [15, 19],
      concealment: 0.18,
      gapS: [3.4, 5.6],
      gapMul: { cool: 1, warming: 0.92, cooking: 0.85, breaking: 0.8 },
      tauntEveryS: [6, 10],
    },
  },

  /** Per-venue balance: your Heat %/real second at rest, game seconds per real second, SE multiplier, hazard timing. */
  venues: {
    gym: {
      baseHeatRate: 0.45,
      timeScale: 6,
      seMul: 1.0,
      hazards: { sweatEveryS: [8, 13], fungusEveryS: [15, 22], lightsEveryS: [35, 55], doorEveryS: [40, 60] },
      allowOverlap: false,
    },
    biohack: {
      baseHeatRate: 0.43,
      timeScale: 6,
      seMul: 1.3,
      hazards: { sweatEveryS: [6, 10], fungusEveryS: [11, 17], lightsEveryS: [28, 42], doorEveryS: [45, 70] },
      allowOverlap: false,
    },
    barrel: {
      baseHeatRate: 0.4,
      timeScale: 7,
      seMul: 1.45,
      hazards: { sweatEveryS: [6, 10], fungusEveryS: [10, 16], fartEveryS: [28, 42], lightsEveryS: [60, 90], doorEveryS: [35, 55] },
      allowOverlap: true,
    },
    banya: {
      baseHeatRate: 0.37,
      timeScale: 7.5,
      seMul: 1.6,
      hazards: { sweatEveryS: [5, 9], lightsEveryS: [50, 80], doorEveryS: [35, 55] },
      allowOverlap: true,
    },
    schvitz: {
      baseHeatRate: 0.45,
      timeScale: 7.8,
      seMul: 1.75,
      hazards: { sweatEveryS: [5, 8], fungusEveryS: [9, 14], fartEveryS: [35, 50], lightsEveryS: [40, 60], doorEveryS: [30, 45] },
      allowOverlap: true,
    },
    sento: {
      baseHeatRate: 0.52,
      timeScale: 8,
      seMul: 1.9,
      hazards: { sweatEveryS: [5, 8], lightsEveryS: [45, 70], doorEveryS: [40, 60] },
      allowOverlap: true,
    },
    smoke: {
      baseHeatRate: 0.7,
      timeScale: 9,
      seMul: 2.5,
      hazards: { sweatEveryS: [4, 7], doorEveryS: [30, 50] },
      allowOverlap: true,
    },
    porch: {
      // Not a sauna at all: North Carolina in August. You sweat anyway.
      baseHeatRate: 0.56,
      timeScale: 13,
      seMul: 3.0,
      hazards: { sweatEveryS: [5, 8], mosquitoEveryS: [6, 10], bbqEveryS: [24, 36] },
      allowOverlap: true,
    },
  },

  se: {
    /** SE per game minute survived = perGameMinute × venue multiplier. */
    perGameMinute: 5,
    earlyExitBonus: 40,
    perPerfect: 3,
    /** Bonus per this many real seconds without taking a hit. */
    noHitStretchS: 30,
    noHitStretchBonus: 6,
    walkOutFrac: 0.5,
    passOutFrac: 0.35,
  },
} as const;

export type Tuning = typeof TUNING;
