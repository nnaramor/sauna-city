import type { OpponentDef, OpponentId } from '../types';
import { BRODY } from './brody';
import { DEVIN } from './devin';
import { IVAN } from './ivan';
import { SAGE } from './sage';
import { ESTELLE } from './estelle';
import { KUMOYAMA } from './kumoyama';
import { PEKKA } from './pekka';
import { ROB } from './rob';

/** Opponents that are playable in this build. The rest show as "coming soon". */
export const OPPONENTS: Partial<Record<OpponentId, OpponentDef>> = { brody: BRODY, devin: DEVIN, sage: SAGE, ivan: IVAN, estelle: ESTELLE, kumoyama: KUMOYAMA, pekka: PEKKA, rob: ROB };

/** Map card blurbs. */
export const TEASERS: Record<OpponentId, { venue: string; blurb: string }> = {
  brody: { venue: 'gym', blurb: 'Gym bro. Snaps towels. Talks macros.' },
  devin: { venue: 'biohack', blurb: 'Tech bro. Controls the infrared from his phone.' },
  sage: { venue: 'barrel', blurb: 'Barefoot, beaming, and burning a lot of incense.' },
  ivan: { venue: 'banya', blurb: 'Banya master. Wields a birch venik.' },
  estelle: { venue: 'schvitz', blurb: 'Tiny, ancient, unkillable. Has opinions about your grandmother.' },
  kumoyama: { venue: 'sento', blurb: 'Sumo wrestler. Calm as a pond, heavy as a boulder.' },
  pekka: { venue: 'smoke', blurb: 'The champion. Nobody has seen him leave.' },
  rob: { venue: 'porch', blurb: 'Zipped into a silver steam tent on the back porch. Never wants to leave.' },
};
