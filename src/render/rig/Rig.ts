import { Container, Sprite } from 'pixi.js';
import type { CharacterEntry, FrameEntry } from '../AssetLoader';
import { tex } from '../AssetLoader';
import type { Pose } from './Animator';

interface RigPart {
  id: string;
  node: Container;
  sprite: Sprite;
  baseX: number;
  baseY: number;
  baseAlpha: number;
  frames: Record<string, FrameEntry>;
  frame: string;
  tint?: 'skin' | 'hair';
}

/**
 * A layered character built from manifest parts. Each part is a Container placed at its
 * joint; the sprite inside is anchored so the joint is the rotation pivot.
 */
export class Rig {
  readonly root = new Container();
  readonly parts = new Map<string, RigPart>();

  constructor(entry: CharacterEntry) {
    this.root.scale.set(entry.scale);
    this.root.sortableChildren = true;
    const ids = Object.keys(entry.parts);
    // create
    for (const id of ids) {
      const p = entry.parts[id];
      const node = new Container();
      node.sortableChildren = true;
      node.zIndex = p.z;
      const firstFrame = Object.keys(p.frames)[0];
      const sprite = new Sprite();
      sprite.zIndex = p.z;
      node.addChild(sprite);
      const parentPivot = p.parent ? entry.parts[p.parent].pivot : entry.origin;
      const part: RigPart = {
        id,
        node,
        sprite,
        baseX: p.pivot[0] - parentPivot[0],
        baseY: p.pivot[1] - parentPivot[1],
        baseAlpha: p.alpha ?? 1,
        frames: p.frames,
        frame: '',
        tint: p.tint,
      };
      node.position.set(part.baseX, part.baseY);
      node.alpha = part.baseAlpha;
      node.visible = !p.hidden;
      this.parts.set(id, part);
      this.setFrame(id, firstFrame);
    }
    // parent
    for (const id of ids) {
      const p = entry.parts[id];
      const part = this.parts.get(id)!;
      (p.parent ? this.parts.get(p.parent)!.node : this.root).addChild(part.node);
    }
  }

  setFrame(id: string, frame: string) {
    const part = this.parts.get(id);
    if (!part || part.frame === frame) return;
    const f = part.frames[frame];
    if (!f) return;
    part.frame = frame;
    part.sprite.texture = tex(f);
    part.sprite.anchor.set(f.anchor[0], f.anchor[1]);
    part.sprite.width = f.w;
    part.sprite.height = f.h;
  }

  hasFrame(id: string, frame: string) {
    return !!this.parts.get(id)?.frames[frame];
  }

  /** Tint every part drawn for this role ('skin' | 'hair'). */
  setTint(role: 'skin' | 'hair', color: number | string) {
    for (const p of this.parts.values()) if (p.tint === role) p.sprite.tint = color;
  }

  setVisible(id: string, v: boolean) {
    const p = this.parts.get(id);
    if (p) p.node.visible = v;
  }

  setAlpha(id: string, a: number) {
    const p = this.parts.get(id);
    if (p) p.node.alpha = a;
  }

  node(id: string): Container | undefined {
    return this.parts.get(id)?.node;
  }

  /** Apply an animation pose (offsets from rest). */
  applyPose(pose: Pose) {
    for (const part of this.parts.values()) {
      const o = pose.get(part.id);
      const n = part.node;
      if (!o) {
        n.position.set(part.baseX, part.baseY);
        n.rotation = 0;
        n.scale.set(1, 1);
        continue;
      }
      n.position.set(part.baseX + o.x, part.baseY + o.y);
      n.rotation = o.rot;
      n.scale.set(o.sx, o.sy);
    }
  }
}
