import type { OpponentDef } from '../types';

/**
 * Sage — barefoot hot-springs regular. Sunny, spaced out, lots of incense.
 * Tell: he stops smiling serenely and starts fanning himself with his dreamcatcher.
 */
export const SAGE: OpponentDef = {
  id: 'sage',
  venue: 'barrel',
  exitRangeGameMin: [14, 18],
  concealment: 0.18,
  gapS: [3.4, 5.6],
  gapMul: { cool: 1, warming: 0.92, cooking: 0.85, breaking: 0.8 },
  tauntEveryS: [6, 10],
  moves: [
    {
      id: 'incense',
      counteredBy: 'noseclip',
      cutIn: { label: 'INCENSE', face: { brows: 'raised', mouth: 'smirk', eyes: 'calm' }, show: ['incense'] },
      kind: 'buff',
      fx: 'haze',
      windupMs: 1500, // lights the bundle, waves it around
      strikeMs: 1000, // the sweet haze rolls over you
      recoverMs: 1700, // eyes closed, breathing it in: free ladle
      perfectFrac: 0,
      onHit: { heat: 2, haze: { s: 10, lagMs: 240 } },
      alwaysPunishable: true,
      weights: { cool: 3, warming: 3, cooking: 2, breaking: 2 },
      harder: [{}, { windupMs: 1200 }],
      callout: ['Little sandalwood for the soul, man.', 'Patchouli. It’s, like, grounding.', 'Breathe it in. Let it ride.'],
      cue: 'hiss',
    },
    {
      id: 'monologue',
      kind: 'still',
      fx: 'psych',
      windupMs: 1100, // gazes into the middle distance
      strikeMs: 4600, // a long, wandering speech about vibes; don't fidget
      recoverMs: 1300,
      perfectFrac: 0,
      balanceHitAt: 0.7,
      stillWander: 1.6,
      onHit: { heat: 6, blurS: 1.4 },
      weights: { cool: 2, warming: 2, cooking: 3, breaking: 3 },
      harder: [{}, { strikeMs: 5200 }],
      callout: [
        'So I was at this retreat, right, and the river told me something…',
        'Heat is just, like, cold that believes in itself.',
        'You ever think the sauna is sitting in US?',
        'My aura was beige for a whole year. Beige, man.',
      ],
      cue: 'silence',
    },
    {
      id: 'drum',
      kind: 'buff',
      fx: 'drum',
      windupMs: 1300, // the drum circle outside picks up; he starts tapping his knees
      strikeMs: 200,
      recoverMs: 1900, // grooving with his eyes shut: free ladle
      perfectFrac: 0,
      onHit: { hazardRush: { rateMul: 1.8, windowMul: 0.82, s: 9 } },
      alwaysPunishable: true,
      weights: { cool: 1, warming: 2, cooking: 2, breaking: 1 },
      callout: ['Oh, the drum circle’s back!', 'Feel that rhythm, brother.', 'Bum-ba-dum. Bum-ba-dum.'],
      cue: 'aux',
    },
  ],
  taunts: {
    cool: [
      'No shoes, no problems.',
      'The heat isn’t hot. It’s honest.',
      'I don’t own a watch. Time owns me.',
      'Mercury’s in retrograde, so, like, pace yourself.',
      'I did a cleanse. It cleansed me of cleanses.',
    ],
    warming: ['Mmm. Real nice in here.', 'Good energy. Good, good energy.', 'You’re glowing, man. Literally.', 'Heavy vibes. Heavy.'],
    cooking: ['*fans himself with the dreamcatcher*', 'Is it… is it warm, or is it me?', 'Whoa. Okay. Whoa.', '*fanning intensifies*'],
    breaking: ['The universe is… sweaty.', '*fans frantically*', 'Okay, okay, okay.', 'Not my best chakra day.'],
  },
  lines: {
    win: ['Gonna go float in the cold pool. Namaste, champ.', 'The river says you win. Who am I to argue?'],
    passout: ['Whoa, easy. Lie down. Find your breath.', 'Too much light, man. Rest.'],
    walkout: ['Follow your bliss, brother.', 'The door is a teacher too.'],
    hourglass: ['Time is a construct, but that one’s rude.', 'Whoa. Did the clock just… go backwards?'],
  },
  intro: {
    home: 'Moonwater Hot Springs, the barrel by the creek',
    taunt: 'Leave your shoes and your ego at the door, friend.',
  },
};
