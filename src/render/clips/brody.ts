import type { Clip, Key } from '../rig/Animator';

/** Brody's animation clips. Authored for aim = L where it matters; the scene mirrors as needed. */

const FLEX_L = { up: 1.45, fore: 1.9 };

/** Oscillation keys helper. */
function wiggle(from: number, to: number, step: number, a: number, base = 0, prop: 'rot' | 'y' | 'x' = 'rot'): Key[] {
  const keys: Key[] = [];
  let s = 1;
  for (let t = from; t <= to; t += step, s = -s) keys.push({ t, [prop]: base + a * s, e: 'inOut' });
  return keys;
}

export const BRODY_CLIPS: Record<string, Clip> = {
  idle: {
    dur: 2400,
    loop: true,
    tracks: {
      torso: [{ t: 0 }, { t: 1200, sy: 1.022, y: -2, e: 'inOut' }, { t: 2400, e: 'inOut' }],
      head: [{ t: 0 }, { t: 1200, y: -4, e: 'inOut' }, { t: 2400, e: 'inOut' }],
      upperArmL: [{ t: 0 }, { t: 1200, rot: 0.03, e: 'inOut' }, { t: 2400, e: 'inOut' }],
      upperArmR: [{ t: 0 }, { t: 1200, rot: -0.03, e: 'inOut' }, { t: 2400, e: 'inOut' }],
    },
  },

  // ------------------------------------------------ curls (balance attack)
  windup_curls: {
    dur: 1500,
    tracks: {
      upperArmL: [{ t: 0 }, { t: 380, rot: FLEX_L.up, e: 'back' }, { t: 700, rot: 1.58, e: 'inOut' }, { t: 1000, rot: FLEX_L.up, e: 'inOut' }, { t: 1300, rot: 1.58, e: 'inOut' }, { t: 1500, rot: FLEX_L.up, e: 'inOut' }],
      forearmL: [{ t: 0 }, { t: 380, rot: FLEX_L.fore, e: 'back' }, { t: 700, rot: 2.08, e: 'inOut' }, { t: 1000, rot: FLEX_L.fore, e: 'inOut' }, { t: 1300, rot: 2.08, e: 'inOut' }, { t: 1500, rot: FLEX_L.fore }],
      upperArmR: [{ t: 0 }, { t: 380, rot: -FLEX_L.up, e: 'back' }, { t: 700, rot: -1.58, e: 'inOut' }, { t: 1000, rot: -FLEX_L.up, e: 'inOut' }, { t: 1300, rot: -1.58, e: 'inOut' }, { t: 1500, rot: -FLEX_L.up }],
      forearmR: [{ t: 0 }, { t: 380, rot: -FLEX_L.fore, e: 'back' }, { t: 700, rot: -2.08, e: 'inOut' }, { t: 1000, rot: -FLEX_L.fore, e: 'inOut' }, { t: 1300, rot: -2.08, e: 'inOut' }, { t: 1500, rot: -FLEX_L.fore }],
      torso: [{ t: 0 }, { t: 380, sy: 1.06, sx: 1.03, e: 'out' }, { t: 700, sy: 1.08, sx: 1.04 }, { t: 1000, sy: 1.06, sx: 1.03 }, { t: 1300, sy: 1.08, sx: 1.04 }, { t: 1500, sy: 1.06, sx: 1.03 }],
      head: [{ t: 0 }, { t: 380, y: -8, e: 'out' }],
    },
    frames: { mouth: [[0, 'grunt']], brows: [[0, 'angry']], eyes: [[200, 'squint']] },
  },
  strike_curls: {
    dur: 2100,
    tracks: {
      upperArmL: [{ t: 0, rot: FLEX_L.up }, { t: 160, rot: 0.15, e: 'out' }, { t: 2000, rot: 0.15 }, { t: 2100 }],
      forearmL: [
        { t: 0, rot: FLEX_L.fore },
        { t: 160, rot: 0, e: 'out' },
        { t: 300, rot: -2.3, e: 'out' },
        { t: 620, rot: -0.2, e: 'in' },
        { t: 980, rot: -2.3, e: 'out' },
        { t: 1320, rot: -0.2, e: 'in' },
        { t: 1680, rot: -2.3, e: 'out' },
        { t: 2050, rot: 0, e: 'inOut' },
      ],
      upperArmR: [{ t: 0, rot: -FLEX_L.up }, { t: 200, rot: 0, e: 'out' }],
      forearmR: [{ t: 0, rot: -FLEX_L.fore }, { t: 200, rot: 0, e: 'out' }],
      torso: [{ t: 0, sy: 1.06 }, { t: 250, rot: -0.07, e: 'out' }, { t: 600 }, { t: 950, rot: 0.07, e: 'out' }, { t: 1300 }, { t: 1650, rot: -0.08, e: 'out' }, { t: 2100, e: 'inOut' }],
      head: [{ t: 0, y: -8 }, { t: 300, y: -2 }, { t: 600, y: -6 }, { t: 980, y: -2 }, { t: 1320, y: -6 }, { t: 1680, y: -2 }, { t: 2100 }],
    },
    frames: { mouth: [[0, 'grunt']], brows: [[0, 'angry']], eyes: [[0, 'squint']] },
  },
  recover_curls: {
    dur: 1600,
    tracks: {
      torso: [{ t: 0 }, { t: 300, sy: 0.96, e: 'out' }, { t: 1300, sy: 0.97 }, { t: 1600, e: 'inOut' }],
      head: [{ t: 0 }, { t: 300, rot: 0.12, y: 10, e: 'out' }, { t: 1300, rot: 0.1, y: 8 }, { t: 1600, e: 'inOut' }],
      forearmL: wiggle(200, 1400, 150, 0.12),
      forearmR: wiggle(260, 1400, 150, -0.12),
    },
    frames: { mouth: [[0, 'o']], brows: [[0, 'worried']], eyes: [[0, 'closed']] },
  },

  // ------------------------------------------------ towel snap (dodge attack) – not mirrored
  windup_snap: {
    // Fist pulled across his chest, wrist rolling: twisting the towel tight.
    dur: 1500,
    tracks: {
      upperArmR: [{ t: 0 }, { t: 250, rot: -0.25, e: 'out' }],
      forearmR: [{ t: 0 }, { t: 250, rot: 1.6, e: 'back' }, ...wiggle(330, 1500, 120, 0.2, 1.6)],
      upperArmL: [{ t: 0 }, { t: 250, rot: -0.3, e: 'out' }, ...wiggle(330, 1500, 120, 0.1, -0.3)],
      torso: [{ t: 0 }, { t: 400, rot: 0.03, e: 'inOut' }],
      head: [{ t: 0 }, { t: 250, rot: 0.06, y: 6, e: 'out' }],
    },
    show: { ratTail: [[0, true]] },
    frames: { mouth: [[0, 'grin']], eyes: [[0, 'squint']], brows: [[0, 'angry']] },
  },
  strike_snap: {
    // Arm flings out to the side: the towel cracks.
    dur: 750,
    tracks: {
      upperArmR: [{ t: 0, rot: -0.25 }, { t: 140, rot: -1.0, e: 'out' }],
      forearmR: [{ t: 0, rot: 1.6 }, { t: 140, rot: -0.5, e: 'out' }],
      torso: [{ t: 0, rot: 0.03 }, { t: 140, rot: -0.04, sy: 1.03, e: 'out' }],
    },
    frames: { mouth: [[0, 'talk']], eyes: [[0, 'wide']], brows: [[0, 'angry']] },
  },
  recover_snap: {
    dur: 1400,
    tracks: {
      upperArmR: [{ t: 0, rot: -1.0 }, { t: 350, rot: -0.2, e: 'inOut' }, { t: 1400, e: 'inOut' }],
      forearmR: [{ t: 0, rot: -0.5 }, { t: 350, rot: 0.3, e: 'inOut' }, { t: 600, rot: 0.1 }, { t: 850, rot: 0.3 }, { t: 1100, rot: 0.1 }, { t: 1400, e: 'inOut' }],
      head: [{ t: 0 }, { t: 300, rot: -0.12, y: 6, e: 'out' }, { t: 1150, rot: -0.12, y: 6 }, { t: 1400, e: 'inOut' }],
    },
    show: { ratTail: [[0, true]] },
    frames: { mouth: [[0, 'o']], eyes: [[0, 'side']], brows: [[0, 'worried']] },
  },

  // ------------------------------------------------ aux (buff) – not mirrored
  windup_aux: {
    dur: 1300,
    tracks: {
      upperArmL: [{ t: 0 }, { t: 260, rot: 0.55, e: 'back' }],
      forearmL: [{ t: 0 }, { t: 260, rot: -1.55, e: 'back' }, ...wiggle(320, 1300, 110, 0.05, -1.55)],
      head: [{ t: 0 }, { t: 260, rot: 0.06, y: 8, e: 'out' }],
    },
    show: { phone: [[0, true]] },
    frames: { mouth: [[0, 'smirk']], eyes: [[0, 'squint']], brows: [[0, 'neutral']] },
  },
  strike_aux: {
    dur: 200,
    tracks: {
      upperArmL: [{ t: 0, rot: 0.55 }, { t: 200, rot: 1.2, e: 'out' }],
      forearmL: [{ t: 0, rot: -1.55 }, { t: 200, rot: 0.6, e: 'out' }],
    },
    show: { phone: [[0, true]] },
    frames: { mouth: [[0, 'grin']], eyes: [[0, 'open']] },
  },
  recover_aux: {
    dur: 2000,
    tracks: {
      upperArmL: [{ t: 0, rot: 1.2 }, { t: 350, e: 'inOut' }],
      forearmL: [{ t: 0, rot: 0.6 }, { t: 350, e: 'inOut' }],
      head: wiggle(0, 2000, 235, 0.09),
      torso: wiggle(0, 2000, 470, 0.03),
    },
    show: { phone: [[0, true], [300, false]] },
    frames: { mouth: [[0, 'grin']], eyes: [[0, 'closed']], brows: [[0, 'neutral']] },
  },

  // ------------------------------------------------ reactions & tells (overlay layer)
  hit: {
    dur: 520,
    tracks: {
      head: [{ t: 0 }, { t: 80, rot: 0.2, y: -12, e: 'out' }, { t: 520, e: 'inOut' }],
      torso: [{ t: 0 }, { t: 80, sy: 0.94, sx: 1.05, e: 'out' }, { t: 520, e: 'inOut' }],
    },
    frames: { mouth: [[0, 'o']], eyes: [[0, 'wide']], brows: [[0, 'worried']] },
  },
  glance: {
    dur: 1000,
    tracks: { head: [{ t: 0 }, { t: 200, rot: 0.13, e: 'out' }, { t: 750, rot: 0.13 }, { t: 1000, e: 'inOut' }] },
    frames: { eyes: [[120, 'side']] },
  },
  fidget: {
    dur: 900,
    tracks: {
      torso: [{ t: 0 }, { t: 200, x: -10, rot: -0.03, e: 'inOut' }, { t: 450, x: 8, rot: 0.03, e: 'inOut' }, { t: 900, e: 'inOut' }],
      legs: [{ t: 0 }, { t: 200, x: -6, e: 'inOut' }, { t: 450, x: 5, e: 'inOut' }, { t: 900, e: 'inOut' }],
    },
  },
  flex: {
    dur: 1200,
    loop: true,
    tracks: {
      upperArmL: [{ t: 0, rot: FLEX_L.up }, { t: 600, rot: 1.6, e: 'inOut' }, { t: 1200, rot: FLEX_L.up, e: 'inOut' }],
      forearmL: [{ t: 0, rot: FLEX_L.fore }, { t: 600, rot: 2.1, e: 'inOut' }, { t: 1200, rot: FLEX_L.fore, e: 'inOut' }],
      upperArmR: [{ t: 0, rot: -FLEX_L.up }, { t: 600, rot: -1.6, e: 'inOut' }, { t: 1200, rot: -FLEX_L.up, e: 'inOut' }],
      forearmR: [{ t: 0, rot: -FLEX_L.fore }, { t: 600, rot: -2.1, e: 'inOut' }, { t: 1200, rot: -FLEX_L.fore, e: 'inOut' }],
      torso: [{ t: 0, sy: 1.06 }, { t: 600, sy: 1.08, e: 'inOut' }, { t: 1200, sy: 1.06, e: 'inOut' }],
    },
    frames: { mouth: [[0, 'grin']], eyes: [[0, 'open']], brows: [[0, 'neutral']] },
  },
};
