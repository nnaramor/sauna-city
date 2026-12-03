import type { OpponentDef } from '../types';

/**
 * Brody — the tutorial. Slow, honest tells; short exit times.
 * Tell: he talks about macros nonstop while he's comfortable. When the macros talk stops, he's cooking.
 */
export const BRODY: OpponentDef = {
  id: 'brody',
  venue: 'gym',
  exitRangeGameMin: [10, 13],
  concealment: 0,
  gapS: [3.6, 6],
  gapMul: { cool: 1, warming: 0.92, cooking: 0.82, breaking: 0.75 },
  tauntEveryS: [6, 10],
  moves: [
    {
      id: 'curls',
      cutIn: { label: 'CURLS!', face: { brows: 'angry', mouth: 'grunt', eyes: 'squint' } },
      kind: 'balance',
      windupMs: 1500, // flex + grunt
      strikeMs: 2100,
      recoverMs: 1600,
      perfectFrac: 0.4,
      kicks: [
        { atMs: 250, dir: 'aim', force: 0.5 },
        { atMs: 950, dir: 'away', force: 0.55 },
        { atMs: 1650, dir: 'aim', force: 0.6 },
      ],
      balanceHitAt: 0.8,
      onHit: { heat: 4 },
      weights: { cool: 3, warming: 3, cooking: 2, breaking: 2 },
      harder: [{}, { windupMs: 1150 }],
      callout: ['Watch the form.', 'Curl season.', 'Spot me. Kidding.'],
      cue: 'grunt',
    },
    {
      id: 'snap',
      kind: 'dodge',
      windupMs: 1500, // twists a gym towel into a rat-tail, squeak squeak
      strikeMs: 750,
      recoverMs: 1400,
      perfectFrac: 0.45,
      dodgeRule: 'either',
      onHit: { heat: 5, balanceKick: 0.35 },
      weights: { cool: 2, warming: 3, cooking: 3, breaking: 2 },
      harder: [{}, { windupMs: 1100, dodgeRule: 'away' }],
      callout: ['Locker room classic.', 'Hold still, bro.', 'Rat-tail incoming!'],
      cue: 'twist',
    },
    {
      id: 'aux',
      kind: 'buff',
      windupMs: 1300, // phone out, speaker light blinking
      strikeMs: 200,
      recoverMs: 2000, // eyes closed, vibing: free ladle
      perfectFrac: 0,
      onHit: { hazardRush: { rateMul: 1.9, windowMul: 0.8, s: 9 } },
      alwaysPunishable: true,
      weights: { cool: 1, warming: 2, cooking: 2, breaking: 1 },
      callout: ['Who’s got the aux? Me.', 'This one SLAPS.', 'Pump-up playlist, go.'],
      cue: 'aux',
    },
  ],
  taunts: {
    cool: [
      'Two hundred grams of protein before noon.',
      'You track macros? You should track macros.',
      'Chicken, rice, broccoli. Every meal. Never bored.',
      'Carbs are a tool, bro. I respect the tool.',
      'Fats in the morning. Carbs post-lift.',
    ],
    warming: [
      'Anyway. Leg day tomorrow.',
      'Is this thing set to, like… extra?',
      'I’m not sweating. I’m glistening.',
      'You good? I’m good. I’m so good.',
    ],
    cooking: [
      'Who turned it up. Was that you.',
      'My pump is… evaporating.',
      'Hydration is a mindset.',
      'Gonna crush a shake after this. Any minute.',
    ],
    breaking: [
      'My pre-workout’s wearing off. Unrelated.',
      'Is the door… always that far?',
      'I think I left my car running.',
      'Bro. Bro. Bro.',
    ],
  },
  lines: {
    win: ['Gotta go refuel. This isn’t over.', 'Respect. Don’t tell anyone at the gym.'],
    passout: ['Sleep is gains, bro.', 'Rest day. I get it.'],
    walkout: ['See you next set.', 'Door’s that way. Oh, you found it.'],
    hourglass: ['Wait. We’ve only been in HOW long?', 'That timer’s broken. Right? Right?', 'Bro, time is fake in here.'],
  },
  tutorial: {
    firstMoveS: 16,
    moveUnlockS: { curls: 0, snap: 34, aux: 52 },
    sweatFromS: 5,
    fungusFromS: 24,
    gapMul: 1.5,
    untilS: 60,
  },
  intro: {
    home: 'Iron Temple Fitness, strip-mall location',
    taunt: 'I do sauna for the gains. What do YOU do it for?',
  },
};
