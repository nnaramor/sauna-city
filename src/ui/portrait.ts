import { ASSET_BASE, loadManifest } from '../render/AssetLoader';

/**
 * A static DOM portrait assembled from the same manifest parts the bout rig uses,
 * so swapping art in the manifest updates the locker-room card too.
 */
export async function portrait(
  character: string,
  opts: {
    frames?: Record<string, string>;
    crop?: [number, number, number, number];
    /** Show/hide parts regardless of the manifest's `hidden` flag. */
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
    .filter(([name, p]) => (opts.visible?.[name] ?? !p.hidden) && (p.alpha ?? 1) > 0)
    .sort((a, b) => a[1].z - b[1].z);
  for (const [name, p] of parts) {
    const want = opts.frames?.[name];
    const f = (want && p.frames[want]) || p.frames.default || Object.values(p.frames)[0];
    const img = document.createElement('img');
    img.src = ASSET_BASE + f.src;
    img.alt = '';
    img.draggable = false;
    const box = `position:absolute;left:${p.pivot[0] - f.anchor[0] * f.w - cx}px;top:${p.pivot[1] - f.anchor[1] * f.h - cy}px;width:${f.w}px;height:${f.h}px`;
    img.style.cssText = box;
    inner.append(img);
    const tint = p.tint && opts.tint?.[p.tint];
    if (tint) {
      // Multiply a colour layer, masked to this part's own shape, over it.
      const t = document.createElement('div');
      const url = `url("${ASSET_BASE + f.src}")`;
      t.style.cssText = `${box};background:${tint};mix-blend-mode:multiply;-webkit-mask:${url} center/100% 100% no-repeat;mask:${url} center/100% 100% no-repeat`;
      inner.append(t);
    }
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
