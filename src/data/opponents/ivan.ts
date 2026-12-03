import type { OpponentDef } from '../types';

/**
 * Ivan — banya master with a birch venik and a felt hat.
 * Tell: chatty when comfortable; he starts humming when it hurts, then goes quiet.
 */
export const IVAN: OpponentDef = {
  id: 'ivan',
  venue: 'banya',
  exitRangeGameMin: [15, 19],
  concealment: 0.25,
  gapS: [3.2, 5.2],
  gapMul: { cool: 1, warming: 0.9, cooking: 0.82, breaking: 0.75 },
  tauntEveryS: [6, 10],
  moves: [
    {
      id: 'whisk',
      cutIn: { label: 'VENIK!', face: { brows: 'angry', mouth: 'grin', eyes: 'wide' }, show: ['venik'] },
      kind: 'dodge',
      fx: 'flurry',
      hits: 3,
      windupMs: 1300, // raises the venik, leaves rustling
      strikeMs: 2700,
      recoverMs: 1500,
      perfectFrac: 0.5,
      dodgeRule: 'away',
      onHit: { heat: 2.5, balanceKick: 0.2 },
      weights: { cool: 3, warming: 3, cooking: 2, breaking: 2 },
      harder: [{}, { windupMs: 1050, strikeMs: 2400 }],
      callout: ['A little venik, for health.', 'Birch is medicine!', 'Hold still. This is love.'],
      cue: 'swish',
    },
    {
      id: 'whiskLong',
      kind: 'dodge',
      fx: 'flurry',
      hits: 5,
      windupMs: 1400,
      strikeMs: 4200,
      recoverMs: 1700,
      perfectFrac: 0.5,
      dodgeRule: 'away',
      onHit: { heat: 2.2, balanceKick: 0.2 },
      weights: { cool: 0, warming: 1, cooking: 2, breaking: 3 },
      harder: [{}, { windupMs: 1150, strikeMs: 3800 }],
      callout: ['Full treatment!', 'Grandmother’s rhythm!'],
      cue: 'swish',
    },
    {
      id: 'steam',
      kind: 'buff',
      fx: 'wave',
      windupMs: 1600, // a ladle on the stones, then he grabs a towel
      strikeMs: 1200, // wafts the steam down at you
      recoverMs: 1800, // catches his breath: free ladle
      perfectFrac: 0,
      onHit: { heat: 3, hot: { mul: 1.5, s: 8 } },
      alwaysPunishable: true,
      weights: { cool: 2, warming: 2, cooking: 2, breaking: 1 },
      harder: [{}, { windupMs: 1300, recoverMs: 1500 }],
      callout: ['Steam master is here.', 'Now we make real par.', 'Feel that? That is banya.'],
      cue: 'hiss',
    },
  ],
  taunts: {
    cool: [
      'In my village, this is spring.',
      'Banya is not hot. Banya is honest.',
      'Felt hat keeps the head wise.',
      'First the steam, then the soul.',
      'My grandfather sat until the stove went out.',
    ],
    warming: [
      'Good par today. Good par.',
      'You are still here. Respect.',
      'We sit. We talk. We sit more.',
      'Mm. Yes.',
    ],
    cooking: ['Hmm-hm-hmmm…', 'Hmm hmm hm, hmmm…', 'Hm-hmm. Hmm.', 'Hmmmmm…'],
    breaking: ['…', '…', '…hm.', '……'],
  },
  lines: {
    win: ['Enough par. Now the cold bucket.', 'You have strong soul. Weak hat.'],
    passout: ['Too much par. Lie down, little pelmeni.', 'Next time, wear the hat.'],
    walkout: ['The door is not a sin.', 'Go, drink tea, come back.'],
    hourglass: ['Your clock is lying to me.', 'Time in banya is… soft.'],
  },
  intro: {
    home: 'Birch & Stone Banya, back room',
    taunt: 'I will show you real steam. Bring a hat.',
  },
};
