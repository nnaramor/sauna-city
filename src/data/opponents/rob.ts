import type { OpponentDef } from '../types';
import { TUNING } from '../../config/tuning';

/**
 * Rob — the secret opponent. Zipped into a quilted silver steam tent on a screened back porch
 * in North Carolina, only his bald head sticking out, grinning. His is the coolest "sauna" in the
 * game and he's the hardest to beat, because he never wants to leave. Tells barely move.
 * Unlocked by beating the champion, then entering SAUNA CITY BABY on the title screen.
 */
export const ROB: OpponentDef = {
  id: 'rob',
  venue: 'porch',
  ...TUNING.opponents.rob,
  moves: [
    {
      id: 'fanOff',
      kind: 'buff',
      fx: 'fan',
      windupMs: 1300, // an arm snakes out of the tent toward the fan's pull chain
      strikeMs: 300,
      recoverMs: 1800, // arm still out, fiddling with the chain: free ladle
      perfectFrac: 0,
      onHit: { hot: { mul: 1.4, s: 12 } },
      alwaysPunishable: true,
      weights: { cool: 3, warming: 3, cooking: 2, breaking: 1 },
      callout: ['Fan’s off. Feel that?', 'Click.', 'Let’s make this a real sauna.'],
      cue: 'tap',
    },
    {
      id: 'hype',
      kind: 'buff',
      fx: 'hype',
      windupMs: 900, // big inhale, grin widening
      strikeMs: 600,
      recoverMs: 1400,
      perfectFrac: 0,
      // A morale hit for you, and he's so pumped his tells vanish for a while.
      onHit: { heat: 3, blurS: 1.2, calmS: 6 },
      weights: { cool: 1, warming: 2, cooking: 3, breaking: 4 },
      callout: ['SAUNA CITY, BABY!'],
      cue: 'bell',
    },
    {
      id: 'jug',
      kind: 'buff',
      fx: 'jug',
      windupMs: 1100, // unzips an arm hole, reaches for the gallon jug
      strikeMs: 1400, // glug, glug, glug
      recoverMs: 1500,
      perfectFrac: 0,
      onHit: { oppCool: 150 },
      alwaysPunishable: true, // both hands on the jug: hit him with the ladle
      weights: { cool: 1, warming: 2, cooking: 3, breaking: 3 },
      callout: ['Gotta hydrate.', 'Gallon of water a day, baby.', 'Hold on, water break.'],
      cue: 'swish',
    },
    {
      id: 'hose',
      kind: 'dodge',
      fx: 'mist',
      windupMs: 1100, // the steamer hose wriggles loose from the tent
      strikeMs: 700,
      recoverMs: 1300,
      perfectFrac: 0.45,
      dodgeRule: 'away',
      onHit: { heat: 4, blurS: 2 },
      weights: { cool: 2, warming: 2, cooking: 2, breaking: 2 },
      harder: [{}, { windupMs: 900 }],
      callout: ['Whoa, the hose!', 'She’s loose again—', 'Duck!'],
      cue: 'hiss',
    },
    {
      id: 'porchStory',
      kind: 'still',
      fx: 'silence',
      windupMs: 900,
      strikeMs: 4200, // a long porch story: sit still and nod
      recoverMs: 1200,
      perfectFrac: 0,
      stillWander: 1.3,
      onHit: { heat: 5, blurS: 1 },
      weights: { cool: 2, warming: 2, cooking: 1, breaking: 1 },
      callout: ['Let me tell you about this porch.', 'You hear that? Cicadas.', 'So I bought this tent online…'],
      cue: 'silence',
    },
  ],
  taunts: {
    cool: ['Sauna city, baby.', 'I could live in here.', 'Pull up a chair. Porch is open.', 'Best forty-nine dollars I ever spent.'],
    warming: [
      'It’s not the heat, it’s the humidity. Also the heat.',
      'My wife says I’ve been in here since Tuesday.',
      'Mosquitoes can’t get you in a tent. Mostly.',
      'You don’t even need a sauna in North Carolina. I just like the tent.',
    ],
    cooking: ['Smell that? Somebody’s smoking a brisket.', 'I’m not sweating. I’m marinating.', 'Ninety-four degrees, hundred percent humidity. Free sauna, baby.', 'Fan’s staying off.'],
    breaking: ['Okay… one more minute.', 'Is it hot out here or is it me?', 'I’m fine. I’m great. Sauna city.', 'You hear the ice cream truck?'],
  },
  lines: {
    win: ['Alright, alright. You win. Sauna city, baby.', 'Okay. I’m gonna go stand in front of the freezer.'],
    passout: ['Hydrate, buddy. Whole jug right there.', 'North Carolina got you. Happens to everybody.'],
    walkout: ['More porch for me.', 'Door’s always open. Screen door, anyway.'],
    hourglass: ['Time doesn’t exist on the porch.', 'Clock? I’ve got a sundial. It’s the shade.'],
  },
  intro: {
    home: 'The Back Porch, North Carolina',
    taunt: 'Sauna city, baby.',
  },
};
