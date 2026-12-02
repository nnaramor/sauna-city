import type { Clip } from '../rig/Animator';

/** Arms rest rotated down out of frame; actions swing them up into view. */
export const ARM_REST = { L: -1.15, R: 1.15 };

export const PLAYER_CLIPS: Record<string, Clip> = {
  idle: {
    dur: 3000,
    loop: true,
    tracks: {
      back: [{ t: 0 }, { t: 1500, sy: 1.012, y: -3, e: 'inOut' }, { t: 3000, e: 'inOut' }],
      armL: [{ t: 0, rot: ARM_REST.L }, { t: 3000, rot: ARM_REST.L }],
      armR: [{ t: 0, rot: ARM_REST.R }, { t: 3000, rot: ARM_REST.R }],
    },
  },
  towel: {
    dur: 380,
    tracks: {
      armL: [{ t: 0 }, { t: 110, rot: 1.12, e: 'out' }, { t: 190, rot: 0.98, x: 20, y: -20, e: 'inOut' }, { t: 380, e: 'in' }],
      head: [{ t: 0 }, { t: 110, rot: -0.07, e: 'out' }, { t: 380, e: 'inOut' }],
    },
  },
  ladle: {
    dur: 560,
    tracks: {
      armR: [{ t: 0 }, { t: 170, rot: -1.05, e: 'out' }, { t: 280, rot: -0.95, x: -10, y: -10, e: 'out' }, { t: 560, e: 'in' }],
      back: [{ t: 0 }, { t: 200, rot: 0.025, e: 'out' }, { t: 560, e: 'inOut' }],
    },
  },
  feet: {
    dur: 420,
    tracks: {
      back: [{ t: 0 }, { t: 130, y: -30, e: 'out' }, { t: 420, e: 'in' }],
      head: [{ t: 0 }, { t: 130, y: -18, e: 'out' }, { t: 420, e: 'in' }],
    },
  },
  hit: {
    dur: 380,
    tracks: {
      back: [{ t: 0 }, { t: 60, y: 14, e: 'out' }, { t: 380, e: 'inOut' }],
      head: [{ t: 0 }, { t: 60, y: 18, rot: 0.06, e: 'out' }, { t: 380, e: 'inOut' }],
    },
  },
};
