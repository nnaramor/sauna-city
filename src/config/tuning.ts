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

  hazards: {
    sweat: {
      formMs: 1500, // bead slowly forms at the top of your view (telegraph)
      windowMs: 2000, // bead trickles, then speeds up toward your eye: swipe up
      perfectFrac: 0.4,
      missBlurS: 3.2,
      missHeat: 2,
    },
    fungus: {
      creepMs: 1700, // green shimmer creeps across the floor
      windowMs: 1100, // it's at your feet: tap Feet / Flip Flops
      perfectFrac: 0.4,
      missItchS: 4.0,
      missHeat: 3,
      /** Bare feet (no flip flops): window multiplier and balance kick on use. */
      bareWindowMul: 0.75,
      bareBalanceKick: 0.35,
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
    seMul: 0.25,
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
    counterMul: 0.5,
  },

  /** Rematch ("title defense") adjustments. */
  /** Pekka's Finnish cycle: sauna → ice hole → rest, three times. Heat carries over between rounds. */
  plunge: {
    /** Your Heat drops this much per real second while you hold yourself under. */
    coolPerS: 9,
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

  se: {
    /** SE per game minute survived = perGameMinute × venue multiplier. */
    perGameMinute: 3,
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
