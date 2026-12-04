import { ASSET_BASE, loadManifest } from '../render/AssetLoader';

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
  // Default crop: head and shoulders, in character space [x, y, w, h].
  const [cx, cy, cw, ch] = opts.crop ?? [40, 60, 520, 520];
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
    img.style.cssText = `position:absolute;left:${p.pivot[0] - f.anchor[0] * f.w - cx}px;top:${p.pivot[1] - f.anchor[1] * f.h - cy}px;width:${f.w}px;height:${f.h}px`;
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
