import type { OpponentDef } from '../types';

/**
 * Devin — tech bro at a biohacking studio.
 * Tell: he checks his sleep ring more and more often as he cooks.
 */
export const DEVIN: OpponentDef = {
  id: 'devin',
  venue: 'biohack',
  exitRangeGameMin: [12, 15],
  concealment: 0.1,
  gapS: [3.4, 5.6],
  gapMul: { cool: 1, warming: 0.9, cooking: 0.8, breaking: 0.75 },
  tauntEveryS: [6, 10],
  moves: [
    {
      id: 'infrared',
      counteredBy: 'sunglasses',
      cutIn: { label: 'INFRARED: MAX', face: { brows: 'raised', mouth: 'smirk', eyes: 'down' } },
      kind: 'buff',
      fx: 'infrared',
      windupMs: 1400, // thumb tapping his phone app
      strikeMs: 200,
      recoverMs: 1700, // admiring the graph: free ladle
      perfectFrac: 0,
      onHit: { hot: { mul: 1.6, s: 10 } },
      alwaysPunishable: true,
      weights: { cool: 2, warming: 3, cooking: 2, breaking: 1 },
      harder: [{}, { windupMs: 1100, recoverMs: 1400 }],
      callout: ['Infrared to max. Mitochondria, wake up.', 'Let me just… optimize this.', 'There’s an app for heat.'],
      cue: 'tap',
    },
    {
      id: 'score',
      kind: 'still',
      fx: 'psych',
      windupMs: 1200, // lifts his ring hand, squints at it
      strikeMs: 3000, // reads your "recovery score" aloud; don't flinch
      recoverMs: 1300,
      perfectFrac: 0,
      balanceHitAt: 0.7,
      stillWander: 1.8,
      onHit: { heat: 6 },
      weights: { cool: 2, warming: 2, cooking: 3, breaking: 3 },
      harder: [{}, { windupMs: 900, strikeMs: 3400 }],
      callout: [
        'Your recovery score is… 41. Oof.',
        'Says here you slept like a raccoon.',
        'Your HRV is giving “tired intern.”',
        'Readiness: low. Vibes: lower.',
      ],
      cue: 'ring',
    },
    {
      id: 'spritz',
      kind: 'dodge',
      fx: 'mist',
      windupMs: 1200, // shakes his electrolyte mister
      strikeMs: 700,
      recoverMs: 1300,
      perfectFrac: 0.45,
      dodgeRule: 'either',
      onHit: { heat: 3, blurS: 2.5 },
      weights: { cool: 2, warming: 2, cooking: 2, breaking: 2 },
      harder: [{}, { windupMs: 950, dodgeRule: 'away' }],
      callout: ['Electrolyte mist. You’re welcome.', 'Hydrate your face.', 'Structured water, bro.'],
      cue: 'shake',
    },
  ],
  taunts: {
    cool: [
      'I only drink water that’s been to Iceland.',
      'Cold plunge at five. Sauna at six. Sunlight at seven.',
      'I microdose… magnesium.',
      'My resting heart rate has a waitlist.',
      'I track everything. Even this conversation.',
    ],
    warming: [
      'Ring says I’m fine. Ring’s never wrong.',
      'This is a controlled stressor. Controlled.',
      'Quick ring check. Totally normal.',
      'My core temp is… trending.',
    ],
    cooking: [
      'Ring. Ring. Checking the ring.',
      'Is the infrared supposed to feel like this?',
      'My HRV is… that can’t be right.',
      'I need to log this. For science.',
    ],
    breaking: [
      'Ring says leave. I don’t listen to rings.',
      'Is it hot or is my ring broken?',
      'I’m going to write a thread about this.',
      'Hormesis. Hormesis. Hormesis.',
    ],
  },
  lines: {
    win: ['My ring says I won. Agree to disagree.', 'Logging this as a deload day.'],
    passout: ['Your readiness score just hit zero.', 'Should’ve worn a ring.'],
    walkout: ['Early exit. Smart, data-wise.', 'Logging that as a DNF.'],
    hourglass: ['Wait, my ring says we just started?', 'That timer isn’t synced to my app.'],
  },
  intro: {
    home: 'OptiMind Recovery Lab, infrared suite 2',
    taunt: 'I don’t sweat. I release toxins on a schedule.',
  },
};
