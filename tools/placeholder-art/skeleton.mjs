// Per-character skeletons. Each opponent has one JSON file in ./skeletons/ holding his joint
// positions (as drawn, in his 600 × 820 character space), rest rotations, a translation scale for
// clip x/y offsets, and named sockets. The art generators draw every part around these joints and
// the manifest's pivots, rests and sockets are written from the same numbers, so the art and the
// runtime rig can't drift apart (tests/skeleton.test.ts checks the manifest against these files).
//
// Joint and rest names ending in L are mirrored to R across x = 300 unless an R value is given.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = join(dirname(fileURLToPath(import.meta.url)), 'skeletons');
const CX = 300;

/** Which joint each shared part pivots on. Every character keeps these part names. */
export const PART_JOINT = {
  legs: 'hip',
  torso: 'hip',
  sweatBody: 'hip',
  upperArmL: 'shoulderL',
  forearmL: 'elbowL',
  upperArmR: 'shoulderR',
  forearmR: 'elbowR',
  head: 'neck',
  flush: 'neck',
  sweatHead: 'neck',
  overFace: 'neck',
  headTop: 'neck',
  eyes: 'eyes',
  brows: 'brows',
  mouth: 'mouth',
};

export function skeletonIds() {
  return readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
}

const r3 = (v) => Math.round(v * 1000) / 1000;
const mirrorName = (k) => (k.endsWith('L') ? k.slice(0, -1) + 'R' : null);

/** Load and resolve a skeleton: mirror L to R, solve any reach targets into rest rotations. */
export function loadSkeleton(id) {
  const raw = JSON.parse(readFileSync(join(DIR, `${id}.json`), 'utf8'));
  const joints = { ...raw.joints };
  for (const [k, v] of Object.entries(raw.joints)) {
    const m = mirrorName(k);
    if (m && !(m in raw.joints)) joints[m] = [CX * 2 - v[0], v[1]];
  }
  const rest = { ...(raw.rest ?? {}) };
  // reach: put the drawn fist on a target point at rest (two-bone IK, elbow bending outward)
  for (const [side, target] of Object.entries(raw.reach ?? {})) {
    const [a, b] = solveArm(joints[`shoulder${side}`], joints[`elbow${side}`], joints[`fist${side}`], target, side);
    rest[`upperArm${side}`] = r3(a);
    rest[`forearm${side}`] = r3(b);
  }
  for (const [k, v] of Object.entries({ ...rest })) {
    const m = mirrorName(k);
    if (m && !(m in rest) && !(raw.reach && raw.reach[m.slice(-1)])) rest[m] = -v;
  }
  for (const k of Object.keys(rest)) if (rest[k] === 0) delete rest[k];
  return { ...raw, joints, rest, tScale: raw.tScale ?? 1, scale: raw.scale ?? 1, origin: raw.origin ?? [300, 600] };
}

const ang = ([x, y]) => Math.atan2(y, x);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (v) => Math.hypot(v[0], v[1]);

/** Rest rotations (upper, fore) that move the drawn fist onto `target`. */
export function solveArm(S, E, F, target, side) {
  const l1 = len(sub(E, S));
  const l2 = len(sub(F, E));
  const toT = sub(target, S);
  const d = Math.min(l1 + l2 - 1e-3, Math.max(Math.abs(l1 - l2) + 1e-3, len(toT)));
  const alpha = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  // elbow out: for the screen-left arm that is the smaller-x solution
  let best = null;
  for (const s of [1, -1]) {
    const ua = ang(toT) + s * alpha;
    const e = [S[0] + l1 * Math.cos(ua), S[1] + l1 * Math.sin(ua)];
    if (!best || (side === 'L' ? e[0] < best.e[0] : e[0] > best.e[0])) best = { ua, e };
  }
  const a = best.ua - ang(sub(E, S));
  const b = ang(sub(target, best.e)) - ang(sub(F, E)) - a;
  const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
  return [wrap(a), wrap(b)];
}

/** Rotate p about c by angle a. */
export const rot = (p, c, a) => {
  const dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};

/**
 * Finish a character definition for Book.character: fill each part's pivot from its joint,
 * attach rest rotations, and turn sockets into part-local offsets. Parts may set `pivot`
 * themselves (props ride on the forearm at the elbow) or `joint` to pick a skeleton joint.
 */
export function rigged(sk, parts) {
  const byId = new Map(parts.map((p) => [p.id, p]));
  for (const p of parts) {
    if (!p.pivot) {
      const j = p.joint ?? PART_JOINT[p.id];
      if (!j || !sk.joints[j]) throw new Error(`${sk.id}: no joint for part ${p.id}`);
      p.pivot = sk.joints[j];
    }
    delete p.joint;
    if (sk.rest[p.id]) p.rest = sk.rest[p.id];
  }
  const sockets = {};
  const add = (name, part, at, size) => {
    const pv = part ? byId.get(part)?.pivot : sk.origin;
    if (!pv) throw new Error(`${sk.id}: socket ${name} on missing part ${part}`);
    sockets[name] = { part: part ?? null, x: r3(at[0] - pv[0]), y: r3(at[1] - pv[1]), ...(size ? { w: size[0], h: size[1] } : {}) };
  };
  for (const side of ['L', 'R']) if (sk.joints[`fist${side}`] && byId.has(`forearm${side}`)) add(`fist${side}`, `forearm${side}`, sk.joints[`fist${side}`]);
  for (const [name, s] of Object.entries(sk.sockets ?? {})) add(name, s.part, s.at, s.size);
  return { origin: sk.origin, scale: sk.scale, tScale: sk.tScale, sockets, parts };
}
