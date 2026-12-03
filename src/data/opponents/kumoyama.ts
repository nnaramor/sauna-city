import type { OpponentDef } from '../types';

/**
 * Kumoyama — sumo wrestler and bathhouse regular.
 * Tell: very subtle sweat. Special: totonou, a blissful calm where he shows no tells at all.
 */
export const KUMOYAMA: OpponentDef = {
  id: 'kumoyama',
  venue: 'sento',
  exitRangeGameMin: [18, 22],
  concealment: 0.4,
  gapS: [3.4, 5.6],
  gapMul: { cool: 1, warming: 0.9, cooking: 0.82, breaking: 0.75 },
  tauntEveryS: [8, 13],
  moves: [
    {
      id: 'stomp',
      counteredBy: 'cushion',
      cutIn: { label: 'SHIKO STOMP', face: { brows: 'angry', mouth: 'blow', eyes: 'squint' } },
      kind: 'balance',
      fx: 'bench',
      windupMs: 1500, // leg raised high, the whole bench holds its breath
      strikeMs: 1400,
      recoverMs: 1500,
      perfectFrac: 0.4,
      kicks: [
        { atMs: 120, dir: 'aim', force: 0.95 },
        { atMs: 750, dir: 'away', force: 0.7 },
      ],
      balanceHitAt: 0.8,
      onHit: { heat: 5 },
      weights: { cool: 3, warming: 3, cooking: 2, breaking: 2 },
      harder: [{}, { windupMs: 1200 }],
      callout: ['Shiko.', 'Hup.', 'The bench must also train.'],
      cue: 'stomp',
    },
    {
      id: 'tsuppari',
      kind: 'dodge',
      fx: 'flurry',
      hits: 2,
      windupMs: 1100, // palms back
      strikeMs: 1800,
      recoverMs: 1400,
      perfectFrac: 0.5,
      dodgeRule: 'away',
      onHit: { heat: 3, balanceKick: 0.4 },
      weights: { cool: 2, warming: 2, cooking: 3, breaking: 2 },
      harder: [{}, { windupMs: 900, strikeMs: 1600 }],
      callout: ['Tsuppari!', 'Push, push.'],
      cue: 'swish',
    },
    {
      id: 'exhale',
      kind: 'buff',
      fx: 'inhale',
      windupMs: 2000, // one enormous breath in
      strikeMs: 2500, // and out, slowly, across the whole room
      recoverMs: 1300,
      perfectFrac: 0,
      onHit: { hot: { mul: 1.45, s: 12 } },
      alwaysPunishable: true,
      weights: { cool: 1, warming: 2, cooking: 2, breaking: 2 },
      callout: ['Hhhhhhh…'],
      cue: 'inhale',
    },
    {
      id: 'totonou',
      kind: 'buff',
      fx: 'calm',
      windupMs: 1500, // eyes close, hands on knees
      strikeMs: 200,
      recoverMs: 1000,
      perfectFrac: 0,
      onHit: { calmS: 14 },
      weights: { cool: 0, warming: 2, cooking: 3, breaking: 2 },
      harder: [{}, { recoverMs: 800 }],
      callout: ['…totonou.', 'Ahh. Balance.'],
      cue: 'bell',
    },
  ],
  taunts: {
    cool: [
      'Rinse first. Always rinse first.',
      'Chanko nabe after this. Very big pot.',
      'The cold bath is my friend. You will meet him.',
      'A calm heart is a heavy heart.',
      'In the ring, eight seconds. In here, forever.',
    ],
    warming: ['Good heat.', 'Breathe from the belly.', 'Mm. The steam is honest today.', 'Do not rush the sauna.'],
    cooking: ['The cold bath is calling. I do not answer.', 'Very good. Very… good.', 'Belly breathing. Belly.', 'Hm.'],
    breaking: ['The cold bath is… very loud now.', 'One more breath.', 'Patience is also a muscle.', 'Hhh.'],
  },
  lines: {
    win: ['Your patience is very heavy. Cold bath time.', 'You stood your ground. Like a pillar.'],
    passout: ['Rest now. The floor is cool.', 'Too much, too fast.'],
    walkout: ['Leaving is also a technique.', 'Rinse. Return.'],
    hourglass: ['Time is… sliding?', 'Strange clock. Very strange.'],
  },
  intro: {
    home: 'Kumo-no-Yu bathhouse, men’s side',
    taunt: 'In the ring I win in seconds. In here I win in hours.',
  },
};
