import type { OpponentDef, OpponentId } from '../types';
import { BRODY } from './brody';

/** Opponents that are playable in this build. The rest show as "coming soon". */
export const OPPONENTS: Partial<Record<OpponentId, OpponentDef>> = { brody: BRODY };

/** Map card blurbs (shown once a name is unlocked, before the opponent is built). */
export const TEASERS: Record<OpponentId, { venue: string; blurb: string }> = {
  brody: { venue: 'gym', blurb: 'Gym bro. Snaps towels. Talks macros.' },
  devin: { venue: 'biohack', blurb: 'Biohacker. Has a ring that tracks his ring.' },
  ivan: { venue: 'banya', blurb: 'Banya master. Wields a birch venik.' },
  kumoyama: { venue: 'sento', blurb: 'Bathhouse regular. Calm as a pond.' },
  pekka: { venue: 'smoke', blurb: 'The champion. Nobody has seen him sweat.' },
  rob: { venue: 'porch', blurb: '???' },
};
