import type { OpponentDef, OpponentId } from '../types';
import { BRODY } from './brody';
import { DEVIN } from './devin';
import { IVAN } from './ivan';
import { KUMOYAMA } from './kumoyama';
import { PEKKA } from './pekka';

/** Opponents that are playable in this build. The rest show as "coming soon". */
export const OPPONENTS: Partial<Record<OpponentId, OpponentDef>> = { brody: BRODY, devin: DEVIN, ivan: IVAN, kumoyama: KUMOYAMA, pekka: PEKKA };

/** Map card blurbs. */
export const TEASERS: Record<OpponentId, { venue: string; blurb: string }> = {
  brody: { venue: 'gym', blurb: 'Gym bro. Snaps towels. Talks macros.' },
  devin: { venue: 'biohack', blurb: 'Tech bro. Controls the infrared from his phone.' },
  ivan: { venue: 'banya', blurb: 'Banya master. Wields a birch venik.' },
  kumoyama: { venue: 'sento', blurb: 'Sumo wrestler. Calm as a pond, heavy as a boulder.' },
  pekka: { venue: 'smoke', blurb: 'The champion. Nobody has seen him leave.' },
  rob: { venue: 'porch', blurb: '???' },
};
