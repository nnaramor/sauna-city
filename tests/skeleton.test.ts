import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs from the art generator
import { loadSkeleton, skeletonIds, PART_JOINT } from '../tools/placeholder-art/skeleton.mjs';
import { clipsFor, restOf } from '../src/render/clips/moves';
import { OPPONENTS } from '../src/data/opponents';

const fs = (globalThis as any).process.getBuiltinModule('node:fs');
const manifest = JSON.parse(fs.readFileSync('public/assets/manifest.json', 'utf8'));

// The manifest is generated from the skeletons; a hand edit or a stale build shows up here.
describe('skeletons', () => {
  for (const id of skeletonIds() as string[]) {
    it(`${id}: manifest pivots, rests and travel scale come from his skeleton`, () => {
      const sk = loadSkeleton(id);
      const c = manifest.characters[id];
      expect(c, `manifest has ${id}`).toBeTruthy();
      expect(c.tScale ?? 1).toBe(sk.tScale);
      for (const [part, joint] of Object.entries(PART_JOINT as Record<string, string>)) {
        if (!c.parts[part]) continue;
        expect(c.parts[part].pivot, `${part} pivot`).toEqual(sk.joints[joint]);
        expect(c.parts[part].rest ?? 0, `${part} rest`).toBeCloseTo(sk.rest[part] ?? 0, 3);
      }
      for (const side of ['L', 'R']) {
        const s = c.sockets[`fist${side}`];
        const e = sk.joints[`elbow${side}`], f = sk.joints[`fist${side}`];
        expect([s.x, s.y]).toEqual([f[0] - e[0], f[1] - e[1]]);
      }
    });
  }
});

describe('clips per body', () => {
  for (const id of Object.keys(OPPONENTS) as Array<keyof typeof OPPONENTS>) {
    it(`${id}: every clip he plays only animates parts he has`, () => {
      const c = manifest.characters[id];
      const clips = clipsFor(id, restOf(c));
      const missing = new Set<string>();
      const used = new Set(['idle', 'hit', 'glance', 'fidget', 'flex']);
      for (const m of OPPONENTS[id]!.moves) for (const pre of ['windup_', 'swingL_', 'swingR_', 'strike_', 'recover_']) used.add(pre + m.id);
      for (const [name, clip] of Object.entries(clips)) {
        if (!used.has(name)) continue;
        for (const part of Object.keys(clip.tracks)) if (!c.parts[part]) missing.add(`${name}:${part}`);
        for (const part of Object.keys(clip.show ?? {})) if (!c.parts[part]) missing.add(`${name}:show ${part}`);
      }
      expect([...missing]).toEqual([]);
    });
  }
});
