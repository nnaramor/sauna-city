import type { OpponentDef } from '../types';

/**
 * Pekka — the Finnish final boss. Goofy and relentless. (Name is a placeholder: config/names.ts.)
 * Mixes in moves from the earlier opponents. Long exit time; tells come late.
 */
export const PEKKA: OpponentDef = {
  id: 'pekka',
  venue: 'smoke',
  exitRangeGameMin: [25, 30],
  // Three rounds of sauna → ice hole → rest. Each round has its own hidden exit; your Heat carries over.
  rounds: { exitRangeGameMin: [[17, 20], [18, 22], [20, 24]], plungeS: [5, 13] },
  concealment: 0.5,
  gapS: [2.9, 4.8],
  gapMul: { cool: 1, warming: 0.9, cooking: 0.82, breaking: 0.75 },
  tauntEveryS: [7, 12],
  moves: [
    {
      id: 'bigLoyly',
      cutIn: { label: 'BIG LÖYLY', face: { brows: 'neutral', mouth: 'flat', eyes: 'calm' } },
      kind: 'dodge',
      fx: 'wave',
      aimFixed: 'R', // the stove is on your right: the steam rolls from there
      windupMs: 1500, // a whole bucket raised over the stones
      strikeMs: 900,
      recoverMs: 1600,
      perfectFrac: 0.45,
      dodgeRule: 'away',
      onHit: { heat: 8, hot: { mul: 1.3, s: 6 } },
      weights: { cool: 2, warming: 3, cooking: 3, breaking: 3 },
      harder: [{}, { windupMs: 1250 }],
      callout: ['BIG LÖYLY!', 'Now we talk!', 'Bucket time!'],
      cue: 'hiss',
    },
    {
      id: 'stoke',
      kind: 'buff',
      fx: 'stoke',
      windupMs: 1300, // turns to the stove with a log
      strikeMs: 300,
      recoverMs: 2000, // back turned, poking the fire: free ladle
      perfectFrac: 0,
      onHit: { hot: { mul: 1.5, s: 10 } },
      alwaysPunishable: true,
      weights: { cool: 2, warming: 2, cooking: 2, breaking: 1 },
      harder: [{}, { recoverMs: 1600 }],
      callout: ['More wood.', 'Stove is hungry.', 'One more log. Maybe two.'],
      cue: 'stoke',
    },
    {
      id: 'silence',
      kind: 'still',
      fx: 'silence',
      windupMs: 800,
      strikeMs: 5000, // a long Finnish silence. Don’t fidget.
      recoverMs: 1000,
      perfectFrac: 0,
      balanceHitAt: 0.7,
      stillWander: 2.2,
      onHit: { heat: 7 },
      weights: { cool: 3, warming: 2, cooking: 2, breaking: 2 },
      harder: [{}, { strikeMs: 6000 }],
      callout: ['…', 'Mm.', 'Joo.'],
      cue: 'silence',
    },
    {
      id: 'vihta',
      kind: 'dodge',
      fx: 'flurry',
      hits: 4,
      windupMs: 1200,
      strikeMs: 3200,
      recoverMs: 1500,
      perfectFrac: 0.5,
      dodgeRule: 'away',
      onHit: { heat: 2.5, balanceKick: 0.2 },
      weights: { cool: 1, warming: 2, cooking: 3, breaking: 3 },
      harder: [{}, { windupMs: 1000, strikeMs: 2900 }],
      callout: ['Vihta! Like the Russians, but correct.', 'Birch for everybody!'],
      cue: 'swish',
    },
    {
      id: 'stomp',
      counteredBy: 'cushion',
      kind: 'balance',
      fx: 'bench',
      windupMs: 1300,
      strikeMs: 1400,
      recoverMs: 1400,
      perfectFrac: 0.4,
      kicks: [
        { atMs: 120, dir: 'aim', force: 0.85 },
        { atMs: 700, dir: 'away', force: 0.75 },
      ],
      balanceHitAt: 0.8,
      onHit: { heat: 5 },
      weights: { cool: 1, warming: 2, cooking: 2, breaking: 3 },
      harder: [{}, { windupMs: 1050 }],
      callout: ['Bench dance!', 'Hop hop!'],
      cue: 'stomp',
    },
  ],
  taunts: {
    cool: [
      'This is warm-up sauna. Real one starts later.',
      'In Finland, we have more saunas than cars.',
      'I was born in sauna. Literally. Ask my mother.',
      'After this, lake. You come?',
      'Sisu. You know sisu? You will.',
    ],
    warming: ['Ah, now it is nice.', 'Perfect. Like summer cottage.', 'You are good company. Quiet. Good.', 'Joo joo.'],
    cooking: ['The lake is very… nice idea.', 'Little bit hot. Little bit.', 'Sisu… sisu…', 'Ice hole is waiting. Patient ice hole.'],
    breaking: ['The lake. The lake. The LAKE.', 'Okay, okay, okay.', 'Who put so much wood?', 'Perkele…'],
  },
  lines: {
    win: ['Lake! Now! Both of us!', 'You have sisu. Now we swim!'],
    passout: ['Too much sisu. Lie in the snow.', 'Rest. Then sauna again.'],
    walkout: ['Lake is that way, friend.', 'Go cool. Come back. Is the Finnish way.'],
    hourglass: ['Your clock is broken. Mine too. Good.', 'In sauna, time is optional.'],
  },
  intro: {
    home: 'Lakeside Smoke Sauna, by the ice hole',
    taunt: 'Welcome to my sauna. You will leave when the lake freezes.',
  },
};
