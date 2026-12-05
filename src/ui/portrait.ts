import { ASSET_BASE, loadManifest, type CharacterEntry } from '../render/AssetLoader';

/** 2D affine [a, b, c, d, e, f] as in CSS matrix(). */
type Mat = [number, number, number, number, number, number];
const IDENT: Mat = [1, 0, 0, 1, 0, 0];
const mul = (m: Mat, n: Mat): Mat => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
const rotAbout = (a: number, x: number, y: number): Mat => {
  const c = Math.cos(a), s = Math.sin(a);
  return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y];
};

/** Head-and-shoulders crop, scaled by his head size (neck to crown, from his skeleton's bubble socket). */
function defaultCrop(c: CharacterEntry): [number, number, number, number] {
  const head = c.parts.head;
  const crown = c.sockets?.bubble?.y ?? -205;
  if (!head) return [40, 60, 520, 520];
  const size = Math.round((520 / 205) * Math.abs(crown));
  return [Math.round(head.pivot[0] - size / 2), Math.round(head.pivot[1] - size * 0.404), size, size];
}

/**
 * A static DOM portrait assembled from the same manifest parts the bout rig uses,
 * so swapping art in the manifest updates the locker-room card too.
 */
/**
 * An SVG filter that multiplies an image's colour by `hex` (alpha untouched): the same tint the bout
 * applies to sprites. One per colour, shared by every portrait.
 */
function tintFilter(hex: string) {
  const id = `tint-${hex.replace('#', '')}`;
  if (document.getElementById(id)) return id;
  let defs: Element | null = document.getElementById('tint-filters');
  if (!defs) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.position = 'absolute';
    svg.setAttribute('aria-hidden', 'true');
    const d = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    d.id = 'tint-filters';
    svg.append(d);
    defs = d;
    document.body.append(svg);
  }
  const c = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4));
  const f = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
  f.id = id;
  f.setAttribute('color-interpolation-filters', 'sRGB');
  const m = document.createElementNS('http://www.w3.org/2000/svg', 'feColorMatrix');
  m.setAttribute('type', 'matrix');
  m.setAttribute('values', `${c[0]} 0 0 0 0  0 ${c[1]} 0 0 0  0 0 ${c[2]} 0 0  0 0 0 1 0`);
  f.append(m);
  defs.append(f);
  return id;
}

export async function portrait(
  character: string,
  opts: {
    frames?: Record<string, string>;
    crop?: [number, number, number, number];
    /** Show/hide parts regardless of the manifest's `hidden` flag or a resting alpha of 0. */
    visible?: Record<string, boolean>;
    /** Tints for parts marked `tint: 'skin' | 'hair'` (same multiply the bout uses). */
    tint?: { skin?: string; hair?: string };
  } = {},
): Promise<HTMLElement> {
  const m = await loadManifest();
  const c = m.characters[character];
  const wrap = document.createElement('div');
  wrap.className = 'portrait';
  if (!c) return wrap;
  // Default crop: head and shoulders, in character space [x, y, w, h], sized by his head.
  const [cx, cy, cw, ch] = opts.crop ?? defaultCrop(c);
  // Rest rotations (from his skeleton): each part turns about its pivot, children with it.
  const world = new Map<string, Mat>();
  const matOf = (name: string): Mat => {
    const hit = world.get(name);
    if (hit) return hit;
    const p = c.parts[name];
    const local = p.rest ? rotAbout(p.rest, p.pivot[0], p.pivot[1]) : IDENT;
    const m = p.parent ? mul(matOf(p.parent), local) : local;
    world.set(name, m);
    return m;
  };
  const inner = document.createElement('div');
  inner.className = 'portrait-inner';
  inner.style.width = `${cw}px`;
  inner.style.height = `${ch}px`;
  wrap.style.aspectRatio = `${cw} / ${ch}`;
  const parts = Object.entries(c.parts)
    .filter(([name, p]) => opts.visible?.[name] ?? (!p.hidden && (p.alpha ?? 1) > 0))
    .sort((a, b) => a[1].z - b[1].z);
  for (const [name, p] of parts) {
    const want = opts.frames?.[name];
    const f = (want && p.frames[want]) || p.frames.default || Object.values(p.frames)[0];
    const img = document.createElement('img');
    img.src = ASSET_BASE + f.src;
    img.alt = '';
    img.draggable = false;
    // the image's top-left in character space, then his rest pose, then the crop offset
    const m = mul(mul([1, 0, 0, 1, -cx, -cy], matOf(name)), [1, 0, 0, 1, p.pivot[0] - f.anchor[0] * f.w, p.pivot[1] - f.anchor[1] * f.h]);
    img.style.cssText = `position:absolute;left:0;top:0;transform-origin:0 0;transform:matrix(${m.map((v) => +v.toFixed(4)).join(',')});width:${f.w}px;height:${f.h}px`;
    const tint = p.tint && opts.tint?.[p.tint];
    if (tint) img.style.filter = `url(#${tintFilter(tint)})`;
    inner.append(img);
  }
  wrap.append(inner);
  // Scale the fixed-size inner box to the wrapper's width.
  const fit = () => {
    const w = wrap.clientWidth;
    if (w) inner.style.transform = `scale(${w / cw})`;
  };
  new ResizeObserver(fit).observe(wrap);
  return wrap;
}
