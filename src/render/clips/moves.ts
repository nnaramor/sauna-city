import type { Clip, Key } from '../rig/Animator';
import type { OpponentId } from '../../data/types';
import { BRODY_CLIPS } from './brody';

/**
 * Clips for the cast. Every opponent has his own skeleton (tools/placeholder-art/skeletons) but the
 * same part names, so clips are keyed by move id and reused across opponents: values are offsets
 * from each body's rest pose, and x/y travel is scaled by his skeleton's tScale. Where a shared
 * clip doesn't read on a body, ADAPT below re-aims or patches it for him. Arm rotation: positive swings the
 * screen-left arm outward/up; the screen-right arm mirrors with negative values.
 */
function wiggle(from: number, to: number, step: number, a: number, base = 0, prop: 'rot' | 'y' | 'x' | 'sy' = 'rot'): Key[] {
  const keys: Key[] = [];
  let s = 1;
  for (let t = from; t <= to; t += step, s = -s) keys.push({ t, [prop]: base + a * s, e: 'inOut' });
  return keys;
}

// --- flurries: arm raised, then one swing per hit toward that side
const raiseR = (dur: number, prop: string): Clip => ({
  dur,
  tracks: {
    upperArmR: [{ t: 0 }, { t: 300, rot: -2.5, e: 'back' }, ...wiggle(380, dur, 140, 0.12, -2.5)],
    forearmR: [{ t: 0 }, { t: 300, rot: -0.5, e: 'out' }, ...wiggle(380, dur, 140, 0.25, -0.5)],
    torso: [{ t: 0 }, { t: 300, rot: 0.04, e: 'out' }],
    head: [{ t: 0 }, { t: 300, rot: -0.06, y: -4, e: 'out' }],
  },
  show: { [prop]: [[0, true]] },
  frames: { mouth: [[0, 'grin']], eyes: [[0, 'squint']], brows: [[0, 'angry']] },
});
const swingR = (side: 'L' | 'R', prop: string): Clip => ({
  dur: 420,
  tracks:
    side === 'L'
      ? {
          upperArmR: [{ t: 0, rot: -2.5 }, { t: 130, rot: 0.5, e: 'out' }, { t: 420, rot: -0.2, e: 'inOut' }],
          forearmR: [{ t: 0, rot: -0.5 }, { t: 130, rot: 1.0, e: 'out' }, { t: 420, rot: 0.2, e: 'inOut' }],
          torso: [{ t: 0 }, { t: 130, rot: -0.07, e: 'out' }, { t: 420, e: 'inOut' }],
        }
      : {
          upperArmR: [{ t: 0, rot: -2.5 }, { t: 130, rot: -1.25, e: 'out' }, { t: 420, rot: -1.6, e: 'inOut' }],
          forearmR: [{ t: 0, rot: -0.5 }, { t: 130, rot: -0.2, e: 'out' }, { t: 420, rot: -0.4, e: 'inOut' }],
          torso: [{ t: 0 }, { t: 130, rot: 0.06, e: 'out' }, { t: 420, e: 'inOut' }],
        },
  show: { [prop]: [[0, true]] },
  frames: { mouth: [[0, 'talk']], eyes: [[0, 'wide']], brows: [[0, 'angry']] },
});
const lowerR = (dur: number, prop: string): Clip => ({
  dur,
  tracks: {
    upperArmR: [{ t: 0, rot: -0.6 }, { t: 400, e: 'inOut' }],
    forearmR: [{ t: 0, rot: 0.3 }, { t: 400, e: 'inOut' }],
    torso: wiggle(0, dur, 300, 0.02, 1, 'sy'),
    head: [{ t: 0 }, { t: 300, rot: 0.1, y: 8, e: 'out' }, { t: dur - 200, rot: 0.1, y: 8 }, { t: dur, e: 'inOut' }],
  },
  show: { [prop]: [[0, true], [dur - 150, false]] },
  frames: { mouth: [[0, 'o']], eyes: [[0, 'closed']], brows: [[0, 'worried']] },
});

// --- tsuppari: palms back, then a straight-arm shove to one side per hit
const shove = (side: 'L' | 'R'): Clip => {
  const up = side === 'L' ? 'upperArmL' : 'upperArmR';
  const fo = side === 'L' ? 'forearmL' : 'forearmR';
  const k = side === 'L' ? 1 : -1;
  return {
    dur: 450,
    tracks: {
      [up]: [{ t: 0, rot: 0.9 * k }, { t: 110, rot: 1.45 * k, sy: 1.15, e: 'out' }, { t: 450, rot: 0.9 * k, e: 'inOut' }],
      [fo]: [{ t: 0, rot: 1.5 * k }, { t: 110, rot: 0.05 * k, e: 'out' }, { t: 450, rot: 1.5 * k, e: 'inOut' }],
      torso: [{ t: 0 }, { t: 110, rot: -0.06 * k, x: -10 * k, e: 'out' }, { t: 450, e: 'inOut' }],
    },
    frames: { mouth: [[0, 'grunt']], eyes: [[0, 'squint']], brows: [[0, 'angry']] },
  };
};

const SHARED: Record<string, Clip> = {
  // ---------------------------------------------------------- venik / vihta flurries
  windup_whisk: raiseR(1300, 'venik'),
  windup_whiskLong: raiseR(1400, 'venik'),
  windup_vihta: raiseR(1200, 'venik'),
  swingL_whisk: swingR('L', 'venik'),
  swingR_whisk: swingR('R', 'venik'),
  swingL_whiskLong: swingR('L', 'venik'),
  swingR_whiskLong: swingR('R', 'venik'),
  swingL_vihta: swingR('L', 'venik'),
  swingR_vihta: swingR('R', 'venik'),
  strike_whisk: { dur: 100, tracks: {}, show: { venik: [[0, true]] } },
  strike_whiskLong: { dur: 100, tracks: {}, show: { venik: [[0, true]] } },
  strike_vihta: { dur: 100, tracks: {}, show: { venik: [[0, true]] } },
  recover_whisk: lowerR(1500, 'venik'),
  recover_whiskLong: lowerR(1700, 'venik'),
  recover_vihta: lowerR(1500, 'venik'),

  // ---------------------------------------------------------- tsuppari
  windup_tsuppari: {
    dur: 1100,
    tracks: {
      upperArmL: [{ t: 0 }, { t: 300, rot: 0.9, e: 'back' }],
      forearmL: [{ t: 0 }, { t: 300, rot: 1.5, e: 'back' }, ...wiggle(360, 1100, 120, 0.08, 1.5)],
      upperArmR: [{ t: 0 }, { t: 300, rot: -0.9, e: 'back' }],
      forearmR: [{ t: 0 }, { t: 300, rot: -1.5, e: 'back' }, ...wiggle(360, 1100, 120, 0.08, -1.5)],
      torso: [{ t: 0 }, { t: 300, sy: 1.04, sx: 1.03, e: 'out' }],
    },
    frames: { mouth: [[0, 'grunt']], eyes: [[0, 'squint']], brows: [[0, 'angry']] },
  },
  strike_tsuppari: { dur: 100, tracks: {} },
  swingL_tsuppari: shove('L'),
  swingR_tsuppari: shove('R'),
  recover_tsuppari: {
    dur: 1400,
    tracks: {
      upperArmL: [{ t: 0, rot: 0.9 }, { t: 400, e: 'inOut' }],
      forearmL: [{ t: 0, rot: 1.5 }, { t: 400, e: 'inOut' }],
      upperArmR: [{ t: 0, rot: -0.9 }, { t: 400, e: 'inOut' }],
      forearmR: [{ t: 0, rot: -1.5 }, { t: 400, e: 'inOut' }],
      torso: wiggle(0, 1400, 280, 0.025, 1, 'sy'),
    },
    frames: { mouth: [[0, 'o']], eyes: [[0, 'closed']], brows: [[0, 'worried']] },
  },

  // ---------------------------------------------------------- stomp (authored for aim L; mirrored for R)
  windup_stomp: {
    dur: 1500,
    tracks: {
      torso: [{ t: 0 }, { t: 500, rot: 0.16, x: 22, y: -16, e: 'out' }, ...wiggle(600, 1500, 180, 0.015, 0.16)],
      legs: [{ t: 0 }, { t: 500, rot: -0.12, x: -18, y: -24, e: 'out' }],
      upperArmL: [{ t: 0 }, { t: 500, rot: 0.6, e: 'out' }],
      upperArmR: [{ t: 0 }, { t: 500, rot: -0.3, e: 'out' }],
      head: [{ t: 0 }, { t: 500, rot: -0.1, e: 'out' }],
    },
    frames: { mouth: [[0, 'grunt']], eyes: [[0, 'squint']], brows: [[0, 'angry']] },
  },
  strike_stomp: {
    dur: 1400,
    tracks: {
      torso: [{ t: 0, rot: 0.16, x: 22, y: -16 }, { t: 120, rot: -0.04, y: 14, sy: 0.92, e: 'in' }, { t: 500, y: 4, sy: 0.98, e: 'out' }, { t: 750, rot: 0.06, y: 12, sy: 0.94, e: 'in' }, { t: 1400, e: 'inOut' }],
      legs: [{ t: 0, rot: -0.12, x: -18, y: -24 }, { t: 120, e: 'in' }],
      upperArmL: [{ t: 0, rot: 0.6 }, { t: 120, rot: 0.2, e: 'out' }, { t: 1400, e: 'inOut' }],
      upperArmR: [{ t: 0, rot: -0.3 }, { t: 120, rot: -0.2, e: 'out' }, { t: 1400, e: 'inOut' }],
    },
    frames: { mouth: [[0, 'grunt']], eyes: [[0, 'squint']], brows: [[0, 'angry']] },
  },
  recover_stomp: {
    dur: 1500,
    tracks: { torso: wiggle(0, 1500, 300, 0.02, 1, 'sy'), head: [{ t: 0 }, { t: 300, y: 8, rot: 0.08, e: 'out' }, { t: 1300, y: 8, rot: 0.08 }, { t: 1500, e: 'inOut' }] },
    frames: { mouth: [[0, 'o']], eyes: [[0, 'closed']], brows: [[0, 'neutral']] },
  },

  // ---------------------------------------------------------- exhale (huge breath in, slow breath out)
  windup_exhale: {
    dur: 2000,
    tracks: { torso: [{ t: 0 }, { t: 1900, sx: 1.08, sy: 1.07, e: 'inOut' }], head: [{ t: 0 }, { t: 1900, y: -14, rot: -0.05, e: 'inOut' }], upperArmL: [{ t: 0 }, { t: 1900, rot: 0.2 }], upperArmR: [{ t: 0 }, { t: 1900, rot: -0.2 }] },
    frames: { mouth: [[0, 'o']], eyes: [[0, 'closed']], brows: [[0, 'raised']] },
  },
  strike_exhale: {
    dur: 2500,
    tracks: { torso: [{ t: 0, sx: 1.08, sy: 1.07 }, { t: 2400, e: 'inOut' }], head: [{ t: 0, y: -14, rot: -0.05 }, { t: 2400, e: 'inOut' }], upperArmL: [{ t: 0, rot: 0.2 }, { t: 2400 }], upperArmR: [{ t: 0, rot: -0.2 }, { t: 2400 }] },
    frames: { mouth: [[0, 'blow']], eyes: [[0, 'closed']], brows: [[0, 'neutral']] },
  },
  recover_exhale: { dur: 1300, tracks: { head: [{ t: 0 }, { t: 300, y: 6, e: 'out' }, { t: 1300, e: 'inOut' }] }, frames: { mouth: [[0, 'smirk']], eyes: [[0, 'calm']] } },

  // ---------------------------------------------------------- totonou
  windup_totonou: {
    dur: 1500,
    tracks: {
      upperArmL: [{ t: 0 }, { t: 600, rot: -0.25, e: 'inOut' }],
      forearmL: [{ t: 0 }, { t: 600, rot: 0.35, e: 'inOut' }],
      upperArmR: [{ t: 0 }, { t: 600, rot: 0.25, e: 'inOut' }],
      forearmR: [{ t: 0 }, { t: 600, rot: -0.35, e: 'inOut' }],
      head: [{ t: 0 }, { t: 900, y: 6, rot: 0.02, e: 'inOut' }],
    },
    frames: { eyes: [[0, 'closed'], [900, 'calm']], mouth: [[0, 'flat'], [900, 'smirk']], brows: [[0, 'neutral']] },
  },
  strike_totonou: { dur: 200, tracks: {}, frames: { eyes: [[0, 'calm']], mouth: [[0, 'smirk']] } },
  recover_totonou: {
    dur: 1000,
    tracks: { upperArmL: [{ t: 0, rot: -0.25 }, { t: 1000, e: 'inOut' }], forearmL: [{ t: 0, rot: 0.35 }, { t: 1000, e: 'inOut' }], upperArmR: [{ t: 0, rot: 0.25 }, { t: 1000, e: 'inOut' }], forearmR: [{ t: 0, rot: -0.35 }, { t: 1000, e: 'inOut' }], head: [{ t: 0, y: 6 }, { t: 1000, e: 'inOut' }] },
    frames: { eyes: [[0, 'calm']], mouth: [[0, 'smirk']] },
  },

  // ---------------------------------------------------------- Devin: phone, ring, mister
  windup_infrared: {
    dur: 1400,
    tracks: { upperArmL: [{ t: 0 }, { t: 260, rot: 0.55, e: 'back' }], forearmL: [{ t: 0 }, { t: 260, rot: -1.6, e: 'back' }, ...wiggle(320, 1400, 90, 0.04, -1.6)], head: [{ t: 0 }, { t: 260, rot: 0.05, y: 8, e: 'out' }] },
    show: { phone: [[0, true]] },
    frames: { mouth: [[0, 'smirk']], eyes: [[0, 'down']], brows: [[0, 'raised']] },
  },
  strike_infrared: { dur: 200, tracks: { upperArmL: [{ t: 0, rot: 0.55 }, { t: 200, rot: 0.8, e: 'out' }], forearmL: [{ t: 0, rot: -1.6 }, { t: 200, rot: -2.0, e: 'out' }] }, show: { phone: [[0, true]] }, frames: { mouth: [[0, 'grin']], eyes: [[0, 'open']] } },
  recover_infrared: {
    dur: 1700,
    tracks: { upperArmL: [{ t: 0, rot: 0.8 }, { t: 1500, rot: 0.55 }, { t: 1700, e: 'inOut' }], forearmL: [{ t: 0, rot: -2.0 }, { t: 1500, rot: -1.6 }, { t: 1700, e: 'inOut' }], head: [{ t: 0, y: 8, rot: 0.05 }, { t: 1700, e: 'inOut' }] },
    show: { phone: [[0, true], [1600, false]] },
    frames: { mouth: [[0, 'grin']], eyes: [[0, 'down']], brows: [[0, 'raised']] },
  },
  windup_score: {
    dur: 1200,
    tracks: { upperArmL: [{ t: 0 }, { t: 300, rot: 0.45, e: 'back' }], forearmL: [{ t: 0 }, { t: 300, rot: -2.15, e: 'back' }], head: [{ t: 0 }, { t: 300, rot: 0.06, y: 10, e: 'out' }] },
    frames: { mouth: [[0, 'flat']], eyes: [[0, 'down']], brows: [[0, 'raised']] },
  },
  strike_score: {
    dur: 3000,
    tracks: { upperArmL: [{ t: 0, rot: 0.45 }, { t: 2800, rot: 0.45 }, { t: 3000, rot: 0.2 }], forearmL: [{ t: 0, rot: -2.15 }, { t: 2800, rot: -2.15 }, { t: 3000, rot: -1 }], head: [{ t: 0, rot: 0.06, y: 10 }, { t: 400, rot: -0.04, y: 0, e: 'inOut' }] },
    frames: { mouth: [[0, 'smirk']], eyes: [[0, 'down'], [400, 'open']], brows: [[0, 'raised']] },
  },
  recover_score: { dur: 1300, tracks: { upperArmL: [{ t: 0, rot: 0.2 }, { t: 400, e: 'inOut' }], forearmL: [{ t: 0, rot: -1 }, { t: 400, e: 'inOut' }] }, frames: { mouth: [[0, 'smirk']], eyes: [[0, 'side']] } },
  windup_spritz: {
    dur: 1200,
    tracks: { upperArmR: [{ t: 0 }, { t: 250, rot: -0.5, e: 'out' }], forearmR: [{ t: 0 }, { t: 250, rot: -1.5, e: 'back' }, ...wiggle(300, 1200, 80, 0.25, -1.5)] },
    show: { mister: [[0, true]] },
    frames: { mouth: [[0, 'grin']], eyes: [[0, 'squint']], brows: [[0, 'raised']] },
  },
  strike_spritz: { dur: 700, tracks: { upperArmR: [{ t: 0, rot: -0.5 }, { t: 120, rot: -1.3, e: 'out' }], forearmR: [{ t: 0, rot: -1.5 }, { t: 120, rot: -0.4, e: 'out' }] }, show: { mister: [[0, true]] }, frames: { mouth: [[0, 'talk']], eyes: [[0, 'wide']] } },
  recover_spritz: { dur: 1300, tracks: { upperArmR: [{ t: 0, rot: -1.3 }, { t: 400, e: 'inOut' }], forearmR: [{ t: 0, rot: -0.4 }, { t: 400, e: 'inOut' }] }, show: { mister: [[0, true], [400, false]] }, frames: { mouth: [[0, 'o']], eyes: [[0, 'side']], brows: [[0, 'worried']] } },

  // ---------------------------------------------------------- Ivan: steam master
  windup_steam: {
    dur: 1600,
    tracks: { torso: [{ t: 0 }, { t: 400, rot: 0.08, e: 'out' }], upperArmR: [{ t: 0 }, { t: 400, rot: -1.2, e: 'out' }, { t: 800, rot: -0.6, e: 'inOut' }, { t: 1100, rot: -2.4, e: 'out' }], forearmR: [{ t: 0 }, { t: 400, rot: -0.6, e: 'out' }, { t: 1100, rot: -0.4 }] },
    show: { venik: [[1000, true]] },
    frames: { mouth: [[0, 'grin']], eyes: [[0, 'side'], [1000, 'squint']], brows: [[0, 'raised']] },
  },
  strike_steam: {
    dur: 1200,
    tracks: { upperArmR: wiggle(0, 1200, 200, 0.5, -2.2), forearmR: wiggle(0, 1200, 200, 0.4, -0.3), torso: [{ t: 0, rot: 0.08 }, { t: 300, rot: 0, e: 'inOut' }] },
    show: { venik: [[0, true]] },
    frames: { mouth: [[0, 'talk']], eyes: [[0, 'squint']], brows: [[0, 'angry']] },
  },
  recover_steam: lowerR(1800, 'venik'),

  // ---------------------------------------------------------- Pekka: big löyly, stove, silence
  windup_bigLoyly: {
    dur: 1500,
    tracks: { upperArmR: [{ t: 0 }, { t: 500, rot: -2.7, e: 'back' }], forearmR: [{ t: 0 }, { t: 500, rot: -0.3, e: 'out' }], torso: [{ t: 0 }, { t: 500, rot: 0.05, sy: 1.04, e: 'out' }], head: [{ t: 0 }, { t: 500, rot: 0.05, y: -6, e: 'out' }] },
    show: { bucket: [[0, true]] },
    frames: { mouth: [[0, 'grin']], eyes: [[0, 'wide']], brows: [[0, 'raised']] },
  },
  strike_bigLoyly: { dur: 900, tracks: { upperArmR: [{ t: 0, rot: -2.7 }, { t: 160, rot: -1.0, e: 'out' }], forearmR: [{ t: 0, rot: -0.3 }, { t: 160, rot: -0.9, e: 'out' }], torso: [{ t: 0, rot: 0.05 }, { t: 160, rot: 0.1, e: 'out' }] }, show: { bucket: [[0, true]] }, frames: { mouth: [[0, 'talk']], eyes: [[0, 'wide']] } },
  recover_bigLoyly: { dur: 1600, tracks: { upperArmR: [{ t: 0, rot: -1.0 }, { t: 500, e: 'inOut' }], forearmR: [{ t: 0, rot: -0.9 }, { t: 500, e: 'inOut' }], torso: [{ t: 0, rot: 0.1 }, { t: 600, e: 'inOut' }], head: wiggle(0, 1600, 200, 0.05) }, show: { bucket: [[0, true], [500, false]] }, frames: { mouth: [[0, 'grin']], eyes: [[0, 'closed']] } },
  windup_stoke: { dur: 1300, tracks: { torso: [{ t: 0 }, { t: 500, rot: 0.12, x: 20, e: 'out' }], upperArmR: [{ t: 0 }, { t: 500, rot: -0.9, e: 'out' }], forearmR: [{ t: 0 }, { t: 500, rot: -0.8, e: 'out' }], head: [{ t: 0 }, { t: 500, rot: 0.15, e: 'out' }] }, show: { log: [[0, true]] }, frames: { eyes: [[0, 'side']], mouth: [[0, 'smirk']] } },
  strike_stoke: { dur: 300, tracks: { upperArmR: [{ t: 0, rot: -0.9 }, { t: 120, rot: -1.4, e: 'out' }], forearmR: [{ t: 0, rot: -0.8 }, { t: 120, rot: -0.1, e: 'out' }], torso: [{ t: 0, rot: 0.12, x: 20 }] }, show: { log: [[0, true], [150, false]] }, frames: { eyes: [[0, 'side']] } },
  recover_stoke: { dur: 2000, tracks: { torso: [{ t: 0, rot: 0.12, x: 20 }, { t: 1800, rot: 0.12, x: 20 }, { t: 2000, e: 'inOut' }], upperArmR: [{ t: 0, rot: -1.4 }, ...wiggle(200, 1800, 200, 0.2, -1.2), { t: 2000, e: 'inOut' }], forearmR: [{ t: 0, rot: -0.1 }, { t: 2000, e: 'inOut' }], head: [{ t: 0, rot: 0.15 }, { t: 2000, e: 'inOut' }] }, frames: { eyes: [[0, 'side']], mouth: [[0, 'smirk']] } },
  windup_silence: { dur: 800, tracks: { head: [{ t: 0 }, { t: 600, y: 4, e: 'inOut' }] }, frames: { mouth: [[0, 'flat']], eyes: [[0, 'open']], brows: [[0, 'neutral']] } },
  strike_silence: { dur: 5000, tracks: { head: [{ t: 0, y: 4 }] }, frames: { mouth: [[0, 'flat']], eyes: [[0, 'open'], [2400, 'side'], [2700, 'open']], brows: [[0, 'neutral']] } },
  recover_silence: { dur: 1000, tracks: { head: [{ t: 0, y: 4 }, { t: 300, y: 14, e: 'out' }, { t: 1000, e: 'inOut' }] }, frames: { mouth: [[0, 'smirk']] } },
};

/** Tell overrides (overlay layer). */
const RING_CHECK: Clip = {
  dur: 1000,
  tracks: { upperArmL: [{ t: 0 }, { t: 200, rot: 0.45, e: 'out' }, { t: 750, rot: 0.45 }, { t: 1000, e: 'inOut' }], forearmL: [{ t: 0 }, { t: 200, rot: -2.15, e: 'out' }, { t: 750, rot: -2.15 }, { t: 1000, e: 'inOut' }], head: [{ t: 0 }, { t: 200, rot: 0.06, y: 10, e: 'out' }, { t: 750, rot: 0.06, y: 10 }, { t: 1000, e: 'inOut' }] },
  frames: { eyes: [[120, 'down']], brows: [[0, 'worried']] },
};

// ---------------------------------------------------------- Sage: incense, monologue, drum circle
const talkHead = (dur: number, a = 0.05): Key[] => wiggle(0, dur, 260, a);
const SAGE: Record<string, Clip> = {
  windup_incense: {
    dur: 1500,
    tracks: { upperArmR: [{ t: 0 }, { t: 400, rot: -1.4, e: 'back' }, ...wiggle(500, 1500, 250, 0.25, -1.4)], forearmR: [{ t: 0 }, { t: 400, rot: -0.9, e: 'out' }], head: [{ t: 0 }, { t: 400, rot: -0.08, e: 'out' }] },
    show: { incense: [[0, true]] },
    frames: { mouth: [[0, 'smirk']], eyes: [[0, 'calm']], brows: [[0, 'raised']] },
  },
  strike_incense: { dur: 1000, tracks: { upperArmR: wiggle(0, 1000, 200, 0.4, -1.4), forearmR: [{ t: 0, rot: -0.9 }] }, show: { incense: [[0, true]] }, frames: { mouth: [[0, 'blow']], eyes: [[0, 'closed']] } },
  recover_incense: lowerR(1700, 'incense'),
  windup_monologue: { dur: 1100, tracks: { head: [{ t: 0 }, { t: 500, rot: -0.1, y: -6, e: 'out' }] }, frames: { eyes: [[0, 'calm']], mouth: [[0, 'smirk']], brows: [[0, 'raised']] } },
  strike_monologue: {
    dur: 4600,
    tracks: { head: talkHead(4600, 0.06), upperArmL: [{ t: 0 }, { t: 600, rot: 0.6, e: 'out' }, ...wiggle(700, 4600, 600, 0.3, 0.6)], forearmL: [{ t: 0 }, { t: 600, rot: -1.0, e: 'out' }] },
    frames: { mouth: [[0, 'talk'], [700, 'hum'], [1100, 'talk'], [2300, 'smirk'], [2600, 'talk']], eyes: [[0, 'calm']] },
  },
  recover_monologue: { dur: 1300, tracks: { upperArmL: [{ t: 0, rot: 0.6 }, { t: 500, e: 'inOut' }], forearmL: [{ t: 0, rot: -1.0 }, { t: 500, e: 'inOut' }] }, frames: { mouth: [[0, 'smirk']], eyes: [[0, 'closed']] } },
  windup_drum: {
    dur: 1300,
    tracks: { upperArmL: wiggle(0, 1300, 160, 0.15, 0.2), upperArmR: wiggle(80, 1300, 160, 0.15, -0.2), head: wiggle(0, 1300, 320, 0.08) },
    frames: { mouth: [[0, 'grin']], eyes: [[0, 'closed']] },
  },
  recover_drum: { dur: 1900, tracks: { head: wiggle(0, 1900, 320, 0.1), torso: wiggle(0, 1900, 320, 0.03) }, frames: { mouth: [[0, 'hum']], eyes: [[0, 'closed']] } },
  // His tell: the serene smile goes and the dreamcatcher comes out as a fan.
  glance: {
    dur: 1400,
    tracks: { upperArmL: [{ t: 0 }, { t: 250, rot: 0.9, e: 'back' }, ...wiggle(300, 1200, 120, 0.25, 0.9), { t: 1400, e: 'inOut' }], forearmL: [{ t: 0 }, { t: 250, rot: -1.9, e: 'out' }, { t: 1400, e: 'inOut' }] },
    show: { dreamcatcher: [[0, true], [1300, false]] },
    frames: { mouth: [[0, 'flat']], eyes: [[0, 'squint']], brows: [[0, 'worried']] },
  },
};

// ---------------------------------------------------------- Estelle: chatter, bad jokes, the oven
const ESTELLE: Record<string, Clip> = {
  windup_chatter: { dur: 900, tracks: { torso: [{ t: 0 }, { t: 400, rot: -0.05, x: -10, e: 'out' }], head: [{ t: 0 }, { t: 400, rot: -0.12, e: 'out' }] }, frames: { mouth: [[0, 'talk']], eyes: [[0, 'wide']], brows: [[0, 'raised']] } },
  strike_chatter: {
    dur: 2800,
    tracks: { head: talkHead(2800, 0.07), upperArmR: wiggle(0, 2800, 300, 0.25, -0.5), forearmR: [{ t: 0, rot: -1.2 }] },
    frames: { mouth: [[0, 'talk'], [300, 'o'], [500, 'talk'], [900, 'grin'], [1100, 'talk'], [1700, 'o'], [1900, 'talk']], eyes: [[0, 'open']] },
  },
  recover_chatter: { dur: 1300, tracks: { torso: [{ t: 0, rot: -0.05, x: -10 }, { t: 600, e: 'inOut' }] }, frames: { mouth: [[0, 'smirk']] } },
  windup_joke: { dur: 1700, tracks: { torso: [{ t: 0 }, { t: 500, x: -14, rot: -0.06, e: 'out' }], head: [{ t: 0 }, { t: 500, rot: -0.1, y: 6, e: 'out' }], upperArmR: [{ t: 0 }, { t: 500, rot: -0.9, e: 'out' }] }, frames: { mouth: [[0, 'smirk']], eyes: [[0, 'squint']], brows: [[0, 'raised']] } },
  strike_joke: { dur: 900, tracks: { head: [{ t: 0, rot: -0.1 }, { t: 150, rot: 0.08, y: -8, e: 'out' }] }, frames: { mouth: [[0, 'grin']], eyes: [[0, 'wide']] } },
  recover_joke: { dur: 1300, tracks: { torso: wiggle(0, 1300, 150, 0.03), head: wiggle(0, 1300, 150, 0.08) }, frames: { mouth: [[0, 'grin']], eyes: [[0, 'closed']] } },
  windup_oven: { dur: 1400, tracks: { torso: [{ t: 0 }, { t: 500, rot: 0.12, x: 20, e: 'out' }], upperArmR: [{ t: 0 }, { t: 500, rot: -0.9, e: 'out' }], forearmR: [{ t: 0 }, { t: 500, rot: -0.8, e: 'out' }] }, frames: { eyes: [[0, 'side']], mouth: [[0, 'flat']] } },
  // Her tell: mid-sentence, she just… stops.
  glance: { dur: 1300, tracks: { head: [{ t: 0 }, { t: 200, rot: 0.06, y: 4, e: 'out' }, { t: 1100, rot: 0.06, y: 4 }, { t: 1300, e: 'inOut' }] }, frames: { mouth: [[0, 'o'], [200, 'flat']], eyes: [[0, 'side'], [600, 'down']], brows: [[0, 'worried']] } },
};

// ---------------------------------------------------------- Rob: zipped in the tent, an arm pokes out when he does anything
const armOut = { upperArmR: [[0, true]] as [number, boolean][], forearmR: [[0, true]] as [number, boolean][] };
const ROB: Record<string, Clip> = {
  idle: {
    dur: 3200,
    loop: true,
    tracks: { torso: [{ t: 0 }, { t: 1600, sy: 1.012, e: 'inOut' }, { t: 3200, e: 'inOut' }], head: [{ t: 0 }, { t: 1600, rot: 0.03, y: -3, e: 'inOut' }, { t: 3200, e: 'inOut' }] },
    frames: { mouth: [[0, 'smirk']], eyes: [[0, 'calm']], brows: [[0, 'raised']] },
  },
  // the fan's pull chain: the arm snakes up out of the tent
  windup_fanOff: { dur: 1300, tracks: { upperArmR: [{ t: 0, rot: -0.3 }, { t: 700, rot: -2.7, e: 'out' }], forearmR: [{ t: 0 }, { t: 700, rot: -0.2, e: 'out' }], head: [{ t: 0 }, { t: 600, rot: -0.12, y: -6, e: 'out' }] }, show: armOut, frames: { eyes: [[0, 'open']], mouth: [[0, 'smirk']] } },
  strike_fanOff: { dur: 300, tracks: { upperArmR: [{ t: 0, rot: -2.7 }, { t: 120, rot: -2.55, y: 14, e: 'out' }], forearmR: [{ t: 0, rot: -0.2 }] }, show: armOut, frames: { mouth: [[0, 'grin']], eyes: [[0, 'squint']] } },
  recover_fanOff: { dur: 1800, tracks: { upperArmR: [{ t: 0, rot: -2.55 }, ...wiggle(200, 1300, 220, 0.08, -2.55), { t: 1800, rot: -0.3, e: 'inOut' }], forearmR: [{ t: 0, rot: -0.2 }, { t: 1800, e: 'inOut' }], head: [{ t: 0, rot: -0.12 }, { t: 1800, e: 'inOut' }] }, show: { upperArmR: [[0, true], [1700, false]], forearmR: [[0, true], [1700, false]] }, frames: { mouth: [[0, 'grin']], eyes: [[0, 'calm']] } },
  // "SAUNA CITY, BABY!" and the tongue comes out: his signature
  windup_hype: { dur: 900, tracks: { torso: [{ t: 0 }, { t: 700, sy: 1.05, sx: 1.03, e: 'out' }], head: [{ t: 0 }, { t: 700, y: -14, rot: -0.05, e: 'out' }] }, frames: { mouth: [[0, 'smirk']], eyes: [[0, 'wide']], brows: [[0, 'raised']] } },
  strike_hype: { dur: 600, tracks: { torso: [{ t: 0, sy: 1.05 }, { t: 100, sy: 0.97, sx: 1.04, e: 'out' }], head: [{ t: 0, y: -14 }, ...wiggle(80, 600, 90, 0.08, 0)] }, frames: { mouth: [[0, 'tongue']], eyes: [[0, 'squint']], brows: [[0, 'raised']] } },
  recover_hype: { dur: 1400, tracks: { torso: wiggle(0, 1400, 220, 0.02, 1, 'sy'), head: [{ t: 0 }, ...wiggle(0, 1000, 250, 0.05), { t: 1400, e: 'inOut' }] }, frames: { mouth: [[0, 'tongue'], [800, 'grin']], eyes: [[0, 'squint'], [800, 'closed']], brows: [[0, 'raised']] } },
  // water break: the jug comes up to his mouth
  windup_jug: { dur: 1100, tracks: { upperArmR: [{ t: 0, rot: -0.3 }, { t: 600, rot: -0.55, e: 'out' }], forearmR: [{ t: 0 }, { t: 900, rot: 2.0, e: 'inOut' }], head: [{ t: 0 }, { t: 600, rot: 0.06, e: 'out' }] }, show: { ...armOut, jug: [[0, true]] }, frames: { eyes: [[0, 'side']], mouth: [[0, 'smirk']] } },
  strike_jug: { dur: 1400, tracks: { upperArmR: [{ t: 0, rot: -0.55 }, { t: 300, rot: -1.25, e: 'out' }], forearmR: [{ t: 0, rot: 2.0 }, { t: 300, rot: 2.6, e: 'out' }], head: [{ t: 0, rot: 0.06 }, { t: 300, rot: -0.2, y: -6, e: 'out' }, ...wiggle(400, 1400, 260, 0.03, -0.2, 'rot')] }, show: { ...armOut, jug: [[0, true]] }, frames: { eyes: [[0, 'closed']], mouth: [[0, 'o']] } },
  recover_jug: { dur: 1500, tracks: { upperArmR: [{ t: 0, rot: -1.25 }, { t: 1200, rot: -0.3, e: 'inOut' }], forearmR: [{ t: 0, rot: 2.6 }, { t: 1200, e: 'inOut' }], head: [{ t: 0, rot: -0.2 }, { t: 900, e: 'inOut' }] }, show: { upperArmR: [[0, true], [1300, false]], forearmR: [[0, true], [1300, false]], jug: [[0, true], [1300, false]] }, frames: { eyes: [[0, 'calm']], mouth: [[0, 'grin']] } },
  // the steamer hose works loose and sprays
  windup_hose: { dur: 1100, tracks: { torso: [{ t: 0 }, ...wiggle(100, 1100, 120, 0.025)], head: [{ t: 0 }, { t: 400, rot: 0.1, e: 'out' }] }, frames: { eyes: [[0, 'down']], mouth: [[0, 'o']], brows: [[0, 'worried']] } },
  strike_hose: { dur: 700, tracks: { torso: wiggle(0, 700, 80, 0.04), head: [{ t: 0, rot: 0.1 }, { t: 100, rot: -0.08, y: -8, e: 'out' }] }, frames: { eyes: [[0, 'wide']], mouth: [[0, 'grin']] } },
  recover_hose: { dur: 1300, tracks: { torso: [{ t: 0 }, { t: 600, e: 'inOut' }], head: [{ t: 0, rot: -0.08 }, { t: 600, e: 'inOut' }] }, frames: { eyes: [[0, 'closed']], mouth: [[0, 'grin']] } },
  // a porch story: settles in, talks forever
  windup_porchStory: { dur: 900, tracks: { head: [{ t: 0 }, { t: 600, rot: -0.08, y: 4, e: 'inOut' }] }, frames: { eyes: [[0, 'calm']], mouth: [[0, 'smirk']], brows: [[0, 'raised']] } },
  strike_porchStory: { dur: 4200, tracks: { head: talkHead(4200, 0.04) }, frames: { mouth: [[0, 'talk'], [500, 'smirk'], [800, 'talk'], [1900, 'grin'], [2300, 'talk'], [3400, 'smirk'], [3700, 'talk']], eyes: [[0, 'calm'], [2000, 'open'], [2600, 'calm']] } },
  recover_porchStory: { dur: 1200, tracks: { head: [{ t: 0 }, { t: 400, y: 6, e: 'out' }, { t: 1200, e: 'inOut' }] }, frames: { mouth: [[0, 'grin']], eyes: [[0, 'closed']] } },
  // You passed out first: tongue out, head wagging, the tent bouncing.
  flex: { dur: 1200, loop: true, tracks: { torso: wiggle(0, 1200, 300, 0.025, 1, 'sy'), head: [{ t: 0, rot: -0.1 }, { t: 600, rot: 0.1, y: -6, e: 'inOut' }, { t: 1200, rot: -0.1, e: 'inOut' }] }, frames: { mouth: [[0, 'tongue']], eyes: [[0, 'squint']], brows: [[0, 'raised']] } },
  // His tell barely moves: the grin flickers and his eyes slide to the fan.
  glance: { dur: 700, tracks: { head: [{ t: 0 }, { t: 150, rot: -0.03, e: 'out' }, { t: 550, rot: -0.03 }, { t: 700, e: 'inOut' }] }, frames: { eyes: [[0, 'side'], [520, 'calm']], mouth: [[0, 'flat'], [520, 'smirk']] } },
};

// ---------------------------------------------------------- per-body adaptation
const ARM_PARTS = ['upperArmL', 'forearmL', 'upperArmR', 'forearmR'];

/**
 * Re-aim a shared clip for a body whose arms don't hang at rest (Kumoyama's hands sit on his
 * knees, Estelle's in her lap). Shared clips are written on Brody, whose arms hang at rest, so an
 * arm key that sets a rotation is a pose ("arm out to the side"): subtract this body's rest so
 * the arm ends up in that same pose. Arm keys with no rotation stay at this body's rest.
 */
export function armsFromHanging(c: Clip, rest: Record<string, number>): Clip {
  const tracks: Clip['tracks'] = {};
  for (const [id, keys] of Object.entries(c.tracks)) {
    const r = ARM_PARTS.includes(id) ? (rest[id] ?? 0) : 0;
    tracks[id] = r ? keys.map((k) => (k.rot === undefined ? k : { ...k, rot: k.rot - r })) : keys;
  }
  return { ...c, tracks };
}

/** Replace some parts' tracks in a clip; null drops a part's track (it stays at rest). */
export function patch(c: Clip, tracks: Record<string, Key[] | null>): Clip {
  const out: Clip['tracks'] = { ...c.tracks };
  for (const [id, keys] of Object.entries(tracks)) {
    if (keys) out[id] = keys;
    else delete out[id];
  }
  return { ...c, tracks: out };
}

const noArms = { upperArmL: null, forearmL: null, upperArmR: null, forearmR: null };

/**
 * Per-body changes on top of the shared clips, given the body's rest rotations (from the
 * manifest, i.e. from his skeleton). Only moves that don't read on his body are touched.
 */
const ADAPT: Partial<Record<OpponentId, (c: Record<string, Clip>, rest: Record<string, number>) => Record<string, Clip>>> = {
  // Hands on his knees: arm poses are re-aimed from there; totonou keeps them there.
  kumoyama: (c, rest) => {
    const out: Record<string, Clip> = {};
    for (const k of ['windup_tsuppari', 'swingL_tsuppari', 'swingR_tsuppari', 'recover_tsuppari', 'windup_stomp', 'strike_stomp', 'flex'])
      out[k] = armsFromHanging(c[k], rest);
    out.windup_totonou = patch(c.windup_totonou, noArms);
    out.recover_totonou = patch(c.recover_totonou, noArms);
    return out;
  },
  // Hands in her lap; her legs stay on the chair when she fidgets.
  estelle: (c, rest) => {
    const out: Record<string, Clip> = {};
    for (const k of ['windup_chatter', 'strike_chatter', 'windup_joke', 'windup_oven', 'flex']) if (c[k]) out[k] = armsFromHanging(c[k], rest);
    out.fidget = patch(c.fidget, { legs: null });
    return out;
  },
};

const OVERRIDES: Partial<Record<OpponentId, Record<string, Clip>>> = {
  devin: { glance: RING_CHECK },
  sage: SAGE,
  estelle: ESTELLE,
  rob: ROB,
};

/** Moves whose clips are authored for aim L and mirrored for aim R. */
export const MIRROR_ON_R = new Set(['curls', 'stomp']);

/** Rest rotations by part, from a manifest character entry. */
export function restOf(entry: { parts: Record<string, { rest?: number }> }): Record<string, number> {
  return Object.fromEntries(Object.entries(entry.parts).filter(([, p]) => p.rest).map(([k, p]) => [k, p.rest!]));
}

export function clipsFor(id: OpponentId, rest: Record<string, number> = {}): Record<string, Clip> {
  if (id === 'brody') return BRODY_CLIPS;
  const base = { ...BRODY_CLIPS, ...SHARED, ...(OVERRIDES[id] ?? {}) };
  return { ...base, ...(ADAPT[id]?.(base, rest) ?? {}) };
}
