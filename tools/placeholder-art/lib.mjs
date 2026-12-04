// Helpers shared by the placeholder-art generators.
// Each part is drawn in its character's own coordinate space; the generator crops it to a
// bounding box, writes an SVG, and records size + anchor (pivot) in the manifest.

export const INK = '#2b1a14';
export const STROKE = `stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
export const THIN = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;

export function svgDoc([x, y, w, h], body, defs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`;
}

/** Mirror content drawn for the left side across x = cx. */
export const mirror = (cx, body) => `<g transform="translate(${cx * 2},0) scale(-1,1)">${body}</g>`;
export const mirrorBox = (cx, [x, y, w, h]) => [cx * 2 - x - w, y, w, h];
export const mirrorPt = (cx, [x, y]) => [cx * 2 - x, y];

/** Sweat drop centered at (x,y) with size s. */
export function drop(x, y, s = 1, fill = '#bfe8ff') {
  const w = 9 * s,
    h = 15 * s;
  return `<path d="M${x} ${y - h} C ${x + w * 0.4} ${y - h * 0.4}, ${x + w} ${y - h * 0.05}, ${x + w} ${y + h * 0.35} A ${w} ${w} 0 0 1 ${x - w} ${y + h * 0.35} C ${x - w} ${y - h * 0.05}, ${x - w * 0.4} ${y - h * 0.4}, ${x} ${y - h} Z" fill="${fill}" stroke="${INK}" stroke-width="${2.5 * Math.min(s, 1.6)}" stroke-linejoin="round"/><ellipse cx="${x - w * 0.35}" cy="${y + h * 0.2}" rx="${w * 0.22}" ry="${h * 0.18}" fill="#fff" opacity="0.9"/>`;
}

export class Book {
  constructor() {
    this.files = new Map(); // relative path -> svg string
    this.manifest = { version: 1, characters: {}, venues: {}, fx: {} };
  }

  /**
   * Add a rigged character.
   * def: { origin:[x,y], scale, tScale?, sockets?, parts: [{ id, parent, pivot:[x,y], z, rest?, frames: { name: { box:[x,y,w,h], body, defs? } } }] }
   * Build opponents through skeleton.mjs `rigged()`, which fills pivots, rests and sockets from the skeleton.
   */
  character(id, def) {
    const parts = {};
    for (const p of def.parts) {
      const frames = {};
      for (const [fname, f] of Object.entries(p.frames)) {
        const file = `characters/${id}/${p.id}${fname === 'default' ? '' : '_' + fname}.svg`;
        this.files.set(file, svgDoc(f.box, f.body, f.defs));
        const [bx, by, bw, bh] = f.box;
        frames[fname] = {
          src: file,
          w: bw,
          h: bh,
          anchor: [round((p.pivot[0] - bx) / bw), round((p.pivot[1] - by) / bh)],
        };
      }
      parts[p.id] = {
        parent: p.parent ?? null,
        pivot: p.pivot,
        z: p.z,
        ...(p.hidden ? { hidden: true } : {}),
        ...(p.tint ? { tint: p.tint } : {}),
        ...(p.alpha !== undefined ? { alpha: p.alpha } : {}),
        ...(p.rest ? { rest: p.rest } : {}),
        frames,
      };
    }
    this.manifest.characters[id] = {
      origin: def.origin,
      scale: def.scale ?? 1,
      ...(def.tScale !== undefined ? { tScale: def.tScale } : {}),
      ...(def.sockets ? { sockets: def.sockets } : {}),
      parts,
    };
  }

  /** Static venue sprite: placed at pos (scene coords) using its anchor. */
  venue(id, props) {
    const out = {};
    for (const p of props) {
      const file = `venues/${id}/${p.id}.svg`;
      this.files.set(file, svgDoc(p.box, p.body, p.defs));
      const [bx, by, bw, bh] = p.box;
      const anchor = p.anchor ?? [0, 0];
      out[p.id] = {
        src: file,
        w: bw,
        h: bh,
        anchor,
        pos: [round(bx + anchor[0] * bw), round(by + anchor[1] * bh)],
        layer: p.layer,
        z: p.z ?? 0,
      };
    }
    this.manifest.venues[id] = { props: out };
  }

  fx(id, box, body, defs, anchor = [0.5, 0.5]) {
    const file = `fx/${id}.svg`;
    this.files.set(file, svgDoc(box, body, defs));
    this.manifest.fx[id] = { src: file, w: box[2], h: box[3], anchor };
  }
}

const round = (v) => Math.round(v * 1000) / 1000;
