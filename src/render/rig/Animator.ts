/**
 * Keyframed clips over rig parts. Values are OFFSETS from the rest pose
 * (x, y, rot add; sx, sy multiply). Layers stack: base (idle loop) + action + overlay.
 */

export type Ease = 'lin' | 'in' | 'out' | 'inOut' | 'back' | 'step';

export interface Key {
  t: number; // ms
  x?: number;
  y?: number;
  rot?: number;
  sx?: number;
  sy?: number;
  /** Easing used to arrive at this key. */
  e?: Ease;
}

export interface Clip {
  dur: number; // ms
  loop?: boolean;
  tracks: Record<string, Key[]>;
  /** Frame swaps: [timeMs, frameName][] per part. */
  frames?: Record<string, Array<[number, string]>>;
  /** Visibility: [timeMs, visible][] per part. */
  show?: Record<string, Array<[number, boolean]>>;
}

export interface PartOffset {
  x: number;
  y: number;
  rot: number;
  sx: number;
  sy: number;
}
export type Pose = Map<string, PartOffset>;

const ease = (e: Ease | undefined, t: number) => {
  switch (e) {
    case 'in':
      return t * t;
    case 'out':
      return 1 - (1 - t) * (1 - t);
    case 'inOut':
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    case 'back': {
      const c = 1.70158 + 1;
      return 1 + c * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);
    }
    case 'step':
      return t < 1 ? 0 : 1;
    default:
      return t;
  }
};

const PROPS = ['x', 'y', 'rot', 'sx', 'sy'] as const;
const DEF: Record<(typeof PROPS)[number], number> = { x: 0, y: 0, rot: 0, sx: 1, sy: 1 };

function evalTrack(keys: Key[], time: number, out: PartOffset) {
  if (keys.length === 0) return;
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1].t <= time) i++;
  const k0 = keys[i];
  const k1 = keys[Math.min(i + 1, keys.length - 1)];
  const span = k1.t - k0.t;
  const u = span > 0 ? ease(k1.e, Math.min(1, Math.max(0, (time - k0.t) / span))) : 1;
  const useK1 = time >= k1.t;
  for (const p of PROPS) {
    const a = k0[p] ?? DEF[p];
    const b = k1[p] ?? DEF[p];
    const v = useK1 ? b : a + (b - a) * u;
    if (p === 'sx' || p === 'sy') out[p] *= v;
    else out[p] += v;
  }
}

function lastAt<T>(list: Array<[number, T]> | undefined, time: number): T | undefined {
  if (!list) return undefined;
  let v: T | undefined;
  for (const [t, val] of list) if (t <= time) v = val;
  return v;
}

/** Mirror a clip authored for the left side: swaps L/R part names, flips x and rotation. */
export function mirrorClip(c: Clip): Clip {
  const swap = (id: string) => (id.endsWith('L') ? id.slice(0, -1) + 'R' : id.endsWith('R') ? id.slice(0, -1) + 'L' : id);
  const tracks: Clip['tracks'] = {};
  for (const [id, keys] of Object.entries(c.tracks))
    tracks[swap(id)] = keys.map((k) => ({ ...k, x: k.x !== undefined ? -k.x : undefined, rot: k.rot !== undefined ? -k.rot : undefined }));
  const remap = <T>(m?: Record<string, T>) => (m ? Object.fromEntries(Object.entries(m).map(([k, v]) => [swap(k), v])) : undefined);
  return { ...c, tracks, frames: remap(c.frames), show: remap(c.show) };
}

interface Layer {
  clip: Clip;
  t: number;
  speed: number;
  /** Hold the last key after finishing (instead of clearing). */
  hold: boolean;
  onEnd?: () => void;
  done: boolean;
}

export type LayerName = 'base' | 'action' | 'overlay';
const ORDER: LayerName[] = ['base', 'action', 'overlay'];

export class Animator {
  private layers = new Map<LayerName, Layer>();
  readonly pose: Pose = new Map();
  readonly frames = new Map<string, string>();
  readonly show = new Map<string, boolean>();

  play(layer: LayerName, clip: Clip, opts: { speed?: number; hold?: boolean; onEnd?: () => void } = {}) {
    this.layers.set(layer, { clip, t: 0, speed: opts.speed ?? 1, hold: opts.hold ?? false, onEnd: opts.onEnd, done: false });
  }

  stop(layer: LayerName) {
    this.layers.delete(layer);
  }

  isPlaying(layer: LayerName) {
    const l = this.layers.get(layer);
    return !!l && !l.done;
  }

  setSpeed(layer: LayerName, speed: number) {
    const l = this.layers.get(layer);
    if (l) l.speed = speed;
  }

  update(dtMs: number) {
    this.pose.clear();
    this.frames.clear();
    this.show.clear();
    for (const name of ORDER) {
      const l = this.layers.get(name);
      if (!l) continue;
      if (!l.done) l.t += dtMs * l.speed;
      const c = l.clip;
      if (l.t >= c.dur) {
        if (c.loop) l.t %= c.dur;
        else if (!l.done) {
          l.t = c.dur;
          l.done = true;
          l.onEnd?.();
          if (!l.hold) {
            if (this.layers.get(name) === l) this.layers.delete(name);
            continue;
          }
        }
      }
      for (const [id, keys] of Object.entries(c.tracks)) {
        let o = this.pose.get(id);
        if (!o) {
          o = { x: 0, y: 0, rot: 0, sx: 1, sy: 1 };
          this.pose.set(id, o);
        }
        evalTrack(keys, l.t, o);
      }
      if (c.frames) for (const [id, list] of Object.entries(c.frames)) {
        const f = lastAt(list, l.t);
        if (f) this.frames.set(id, f);
      }
      if (c.show) for (const [id, list] of Object.entries(c.show)) {
        const v = lastAt(list, l.t);
        if (v !== undefined) this.show.set(id, v);
      }
    }
  }

  /** Add a procedural offset on top of the clip pose (call after update). */
  add(id: string, o: Partial<PartOffset>) {
    let p = this.pose.get(id);
    if (!p) {
      p = { x: 0, y: 0, rot: 0, sx: 1, sy: 1 };
      this.pose.set(id, p);
    }
    p.x += o.x ?? 0;
    p.y += o.y ?? 0;
    p.rot += o.rot ?? 0;
    p.sx *= o.sx ?? 1;
    p.sy *= o.sy ?? 1;
  }
}
