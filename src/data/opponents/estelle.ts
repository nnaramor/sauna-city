import type { OpponentDef } from '../types';

/**
 * Estelle — Lower East Side schvitz regular, in the plastic chair she's sat in since 1974.
 * Tiny, ancient, unkillable. Tell: she pauses mid-sentence, which never happens.
 */
export const ESTELLE: OpponentDef = {
  id: 'estelle',
  venue: 'schvitz',
  exitRangeGameMin: [17, 21],
  concealment: 0.35,
  gapS: [3.0, 5.0],
  gapMul: { cool: 1, warming: 0.9, cooking: 0.84, breaking: 0.78 },
  tauntEveryS: [4.5, 7.5],
  moves: [
    {
      id: 'chatter',
      counteredBy: 'earplugs',
      cutIn: { label: 'THE CHATTER', face: { brows: 'raised', mouth: 'talk', eyes: 'wide' } },
      kind: 'buff',
      fx: 'chatter',
      windupMs: 900, // leans in: "Did I tell you about…"
      strikeMs: 2800, // the bubbles pile up over your view; tap them away
      recoverMs: 1300,
      perfectFrac: 0,
      onHit: { chatter: { n: 4, everyMs: 600 } },
      weights: { cool: 3, warming: 3, cooking: 2, breaking: 2 },
      harder: [{}, { windupMs: 750 }],
      callout: ['Did I tell you about my grandson?', 'So my knees, let me tell you about my knees.', 'You know what a bagel costs now?'],
      cue: 'tap',
    },
    {
      id: 'joke',
      kind: 'dodge',
      fx: 'psych',
      windupMs: 1700, // "Okay, okay, so a rabbi and a lifeguard…"
      strikeMs: 900, // the punchline: dodge = roll your eyes instead of groaning
      recoverMs: 1300, // she laughs at her own joke: free ladle
      perfectFrac: 0.45,
      dodgeRule: 'either',
      onHit: { heat: 4 },
      alwaysPunishable: true,
      weights: { cool: 2, warming: 2, cooking: 3, breaking: 3 },
      harder: [{}, { windupMs: 1400, dodgeRule: 'away' }],
      callout: [
        'Why don’t saunas ever get lonely? They’re always steamed!',
        'I told the doctor I broke my arm in two places. He said stop going to those places!',
        'What’s the best part of being ninety? No peer pressure!',
      ],
      cue: 'bell',
    },
    {
      id: 'oven',
      kind: 'buff',
      fx: 'stoke',
      windupMs: 1400, // reaches over with a towel and bangs the oven door open
      strikeMs: 900,
      recoverMs: 1800, // catches her breath: free ladle
      perfectFrac: 0,
      onHit: { heat: 2, hot: { mul: 1.45, s: 8 } },
      alwaysPunishable: true,
      weights: { cool: 1, warming: 2, cooking: 2, breaking: 1 },
      callout: ['It’s chilly. You’re not chilly?', 'Ach, it’s like a refrigerator in here.', 'Let me just warm it up a little.'],
      cue: 'stoke',
    },
  ],
  taunts: {
    cool: [
      'My grandson, the dentist, he says I should slow down. Ha!',
      'Forty years I’m coming here. The tiles were white once.',
      'You’re too skinny. You eat?',
      'In my day the steam was hotter and the men were quieter.',
      'Four dollars for a rugelach. Four dollars!',
      'My knees are terrible. My heart is perfect.',
    ],
    warming: ['So my neighbor, Mrs. Feld, she says to me, she says…', 'You’re still here? Good. Good for you.', 'My sister, may she rest, she could sit three hours.', 'This is nothing. This is a warm bath.'],
    cooking: ['So my grandson, the—', 'And then she says to me, she says…', 'The price of—', 'What was I… anyway.'],
    breaking: ['So…', 'And…', '…', 'Where was I.'],
  },
  lines: {
    win: ['Okay, okay. My stories are at four. You did good.', 'Fine. You win. Call your mother.'],
    passout: ['Sit up! Drink something! What are you, made of butter?', 'Too much schvitz. Take a cold shower, bubbeleh.'],
    walkout: ['Go, go. Eat something.', 'Leaving already? Your grandmother would be ashamed.'],
    hourglass: ['Don’t you play with the clock. I invented the clock.', 'That thing’s broken. Like my hip.'],
    chatter: [
      'My grandson, the dentist…',
      'Eleven dollars for lox!',
      'My knees, oy, my knees.',
      'You’re seeing someone?',
      'Mrs. Feld’s son, the lawyer…',
      'In 1974 this was a nickel.',
      'You should call your mother.',
      'The pharmacist, a lovely boy…',
      'Don’t sit like that.',
      'Have you eaten? You look pale.',
      'My cousin in Boca, she says…',
      'Who wears a watch in here?',
    ],
  },
  intro: {
    home: 'Rivington Street Baths, Lower East Side',
    taunt: 'That’s my chair. Everything else, you can have.',
  },
};
