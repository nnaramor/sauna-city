import { Assets, Texture } from 'pixi.js';

/**
 * Everything visual is loaded through public/assets/manifest.json.
 * Swap any `src` for a PNG (same framing) and nothing else needs to change. See ASSETS.md.
 */

export interface FrameEntry {
  src: string;
  w: number;
  h: number;
  /** Pivot inside the image, 0..1. */
  anchor: [number, number];
}
export interface PartEntry {
  parent: string | null;
  /** Joint position in the character's own coordinate space. */
  pivot: [number, number];
  z: number;
  hidden?: boolean;
  /** Tinted at runtime: 'skin' or 'hair' (draw these parts in neutral light tones). */
  tint?: 'skin' | 'hair';
  alpha?: number;
  /** Rest rotation (radians) applied on top of the drawing; clip rotations add to it. */
  rest?: number;
  frames: Record<string, FrameEntry>;
}
/** A named point on a character, in its part's local (unrotated) space; part null = the root. */
export interface SocketEntry {
  part: string | null;
  x: number;
  y: number;
  /** Optional spread around the point (e.g. where drips may start). */
  w?: number;
  h?: number;
}
export interface CharacterEntry {
  origin: [number, number];
  scale: number;
  /** Multiplier for clip x/y offsets, so a move's travel matches this body's size. Default 1. */
  tScale?: number;
  sockets?: Record<string, SocketEntry>;
  parts: Record<string, PartEntry>;
}
export interface PropEntry extends FrameEntry {
  pos: [number, number];
  layer: 'back' | 'mid' | 'front';
  z: number;
}
export interface AssetManifest {
  version: number;
  characters: Record<string, CharacterEntry>;
  venues: Record<string, { props: Record<string, PropEntry> }>;
  fx: Record<string, FrameEntry>;
}

export const ASSET_BASE = import.meta.env.BASE_URL + 'assets/';
const BASE = ASSET_BASE;
let manifest: AssetManifest | null = null;
const textures = new Map<string, Texture>();

/** Rasterization scale for SVG placeholders (PNGs load at native size). */
/** Capped at 1.5×: every SVG becomes a canvas, and iOS Safari has a hard total-canvas-memory budget. */
const SVG_RES = Math.min(1.5, Math.max(1.25, (globalThis.devicePixelRatio || 1) * 0.6));

export async function loadManifest(): Promise<AssetManifest> {
  if (manifest) return manifest;
  // The manifest's filename isn't hashed, so never trust a stale HTTP-cached copy: a new build
  // with an old manifest can't find its new characters. (Offline, the service worker answers.)
  const res = await fetch(BASE + 'manifest.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error(`manifest.json: HTTP ${res.status}`);
  manifest = (await res.json()) as AssetManifest;
  return manifest;
}

async function loadFrame(f: FrameEntry) {
  if (textures.has(f.src)) return;
  const url = BASE + f.src;
  const isSvg = f.src.toLowerCase().endsWith('.svg');
  try {
    const tex = (await Assets.load({ src: url, data: isSvg ? { resolution: SVG_RES } : undefined })) as Texture;
    textures.set(f.src, tex);
  } catch (err) {
    throw new Error(`Couldn’t load ${f.src}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

/**
 * Free textures that the next bout doesn't need (the last opponent and venue). Canvases are
 * shrunk to 0×0 because Safari only returns canvas memory promptly that way.
 */
async function releaseExcept(keep: Set<string>) {
  for (const [src, t] of [...textures]) {
    if (keep.has(src)) continue;
    textures.delete(src);
    const res = t.source?.resource as unknown;
    try {
      await Assets.unload(BASE + src);
    } catch {
      /* already gone */
    }
    if (typeof HTMLCanvasElement !== 'undefined' && res instanceof HTMLCanvasElement) res.width = res.height = 0;
  }
}

/** Load the textures for the given characters, venue and all fx. */
export async function loadBundle(opts: { characters: string[]; venue: string }, onProgress?: (p: number) => void) {
  let m = await loadManifest();
  if (opts.characters.some((id) => !m.characters[id]) || !m.venues[opts.venue]) {
    // In-memory manifest predates this build's content: fetch it fresh once.
    manifest = null;
    m = await loadManifest();
  }
  const frames: FrameEntry[] = [];
  for (const id of opts.characters) {
    const c = m.characters[id];
    if (!c) throw new Error(`manifest: no character "${id}"`);
    for (const p of Object.values(c.parts)) frames.push(...Object.values(p.frames));
  }
  const v = m.venues[opts.venue];
  if (!v) throw new Error(`manifest: no venue "${opts.venue}"`);
  frames.push(...Object.values(v.props));
  frames.push(...Object.values(m.fx));
  await releaseExcept(new Set(frames.map((f) => f.src)));
  let done = 0;
  await Promise.all(
    frames.map(async (f) => {
      await loadFrame(f);
      onProgress?.(++done / frames.length);
    }),
  );
  return m;
}

/**
 * Texture for a frame, sized to the manifest's w×h in design units. A PNG replacement
 * drawn at 2× (or any scale) still lands at the right size.
 */
export function tex(f: FrameEntry): Texture {
  const t = textures.get(f.src);
  if (!t) throw new Error(`texture not loaded: ${f.src}`);
  return t;
}

export function getManifest(): AssetManifest {
  if (!manifest) throw new Error('manifest not loaded');
  return manifest;
}
