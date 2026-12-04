/**
 * Rig viewer for checking opponent skeletons (served by Vite at /sauna-city/tools/rigview/).
 * Draws a contact sheet: one row per opponent, columns = rest, rest at full heat (sweat + flush),
 * then the most extreme frame of each of his moves, his tell (glance), a hit and the pass-out flex.
 * It also measures every cell for gaps at the shoulders and elbows and for sweat/flush overlays
 * that float off the body, and puts the findings in window.rigReport.
 *
 * Query: ?ids=brody,devin  (default: all eight)  &cols=rest,hot,moves,glance,hit,flex
 *        &cell=210  (cell width in px)  &only=1 (single cell per id at full size, for diffs)
 */
import { Application, Container, Graphics, RenderTexture, Sprite, Text } from 'pixi.js';
import { loadBundle } from '../../src/render/AssetLoader';
import { Rig } from '../../src/render/rig/Rig';
import { Animator, type Clip } from '../../src/render/rig/Animator';
import * as moves from '../../src/render/clips/moves';
import { OPPONENTS } from '../../src/data/opponents';
import type { OpponentId } from '../../src/data/types';
import { NAMES } from '../../src/config/names';

const q = new URLSearchParams(location.search);
const ALL: OpponentId[] = ['brody', 'devin', 'sage', 'estelle', 'ivan', 'kumoyama', 'pekka', 'rob'];
const ids = (q.get('ids')?.split(',') ?? ALL) as OpponentId[];
const CELL_W = Number(q.get('cell') ?? 210);
// Render box in character space: wide enough for Kumoyama with his arms up.
const BOX = { x: -220, y: -160, w: 1040, h: 1040 };
const SCALE = CELL_W / BOX.w;
const CELL_H = Math.round(BOX.h * SCALE) + 22;

interface Cell {
  label: string;
  clip: Clip | null;
  t: number;
  hot?: boolean;
}

/** How far a pose is from rest: rotations, travel and squash summed over every part. */
function extremity(anim: Animator) {
  let s = 0;
  for (const o of anim.pose.values()) s += Math.abs(o.rot) + (Math.abs(o.x) + Math.abs(o.y)) / 40 + 3 * (Math.abs(o.sx - 1) + Math.abs(o.sy - 1));
  return s;
}

function poseAt(clip: Clip, t: number) {
  const a = new Animator();
  a.play('action', clip, { hold: true });
  a.update(t);
  return a;
}

/** The most extreme frame across a move's clips. */
function extremeOf(clips: Record<string, Clip>, move: string): Cell | null {
  let best: Cell | null = null;
  let bestS = -1;
  for (const pre of ['windup_', 'swingL_', 'swingR_', 'strike_', 'recover_']) {
    const c = clips[pre + move];
    if (!c) continue;
    for (let t = 0; t <= c.dur; t += 20) {
      const s = extremity(poseAt(c, t));
      if (s > bestS) {
        bestS = s;
        best = { label: `${move} ${pre.slice(0, -1)} ${t}ms`, clip: c, t };
      }
    }
  }
  return best;
}

function extremeClip(c: Clip | undefined, label: string): Cell | null {
  if (!c) return null;
  let best: Cell | null = null;
  let bestS = -1;
  for (let t = 0; t <= c.dur; t += 20) {
    const s = extremity(poseAt(c, t));
    if (s > bestS) [bestS, best] = [s, { label: `${label} ${t}ms`, clip: c, t }];
  }
  return best;
}

function cellsFor(id: OpponentId, m: Awaited<ReturnType<typeof loadBundle>>): Cell[] {
  // works on builds before restOf existed too (for before/after diffs)
  const clips = 'restOf' in moves ? moves.clipsFor(id, (moves as any).restOf(m.characters[id])) : moves.clipsFor(id);
  const cols = q.get('cols')?.split(',') ?? ['rest', 'hot', 'moves', 'glance', 'hit', 'flex'];
  const out: Cell[] = [];
  for (const col of cols) {
    if (col === 'rest') out.push({ label: 'rest', clip: null, t: 0 });
    else if (col === 'hot') out.push({ label: 'rest, full heat', clip: null, t: 0, hot: true });
    else if (col === 'moves') for (const m of OPPONENTS[id]!.moves) {
      const c = extremeOf(clips, m.id);
      if (c) out.push(c);
    }
    else {
      const c = extremeClip(clips[col], col);
      if (c) out.push(c);
    }
  }
  return out;
}

/** Build the posed rig for one cell, inside an unparented wrapper at BOX offset. */
function build(id: OpponentId, m: Awaited<ReturnType<typeof loadBundle>>, cell: Cell) {
  const entry = m.characters[id];
  const rig = new Rig(entry);
  const wrap = new Container();
  wrap.addChild(rig.root);
  rig.root.position.set(entry.origin[0] - BOX.x, entry.origin[1] - BOX.y);
  const anim = new Animator();
  if (cell.clip) anim.play('action', cell.clip, { hold: true });
  anim.update(cell.t);
  const hidden = Object.entries(entry.parts).filter(([, p]) => p.hidden).map(([pid]) => pid);
  for (const pid of hidden) rig.setVisible(pid, false);
  for (const [pid, v] of anim.show) rig.setVisible(pid, v);
  rig.setFrame('mouth', anim.frames.get('mouth') ?? (cell.hot ? 'o' : 'smirk'));
  rig.setFrame('eyes', anim.frames.get('eyes') ?? (cell.hot ? 'squint' : 'open'));
  rig.setFrame('brows', anim.frames.get('brows') ?? (cell.hot ? 'worried' : 'neutral'));
  if (cell.hot) {
    rig.setFrame('sweatHead', 'heavy');
    rig.setFrame('sweatBody', 'heavy');
    for (const o of ['sweatHead', 'sweatBody', 'flush']) rig.setAlpha(o, 1);
  }
  rig.applyPose(anim.pose);
  return { rig, wrap, entry };
}

const OVERLAYS = ['sweatHead', 'sweatBody', 'flush'];

async function main() {
  const app = new Application();
  await app.init({ width: 100, height: 100, background: '#efe8dc', antialias: true, resolution: 1, preference: 'webgl' });
  const rowsH = ids.length * (CELL_H + 30);
  const m = await loadBundle({ characters: ids, venue: 'gym' });
  const rows = ids.map((id) => ({ id, cells: cellsFor(id, m) }));
  const maxCols = Math.max(...rows.map((r) => r.cells.length));
  app.renderer.resize(130 + maxCols * CELL_W, rowsH + 10);
  document.getElementById('stage')!.appendChild(app.canvas);

  const report: Record<string, unknown>[] = [];
  const rt = RenderTexture.create({ width: BOX.w, height: BOX.h, resolution: 1 });
  const px = (wrap: Container) => {
    app.renderer.render({ container: wrap, target: rt, clear: true });
    return app.renderer.extract.pixels(rt);
  };

  rows.forEach(({ id, cells }, r) => {
    const y0 = r * (CELL_H + 30) + 6;
    const name = new Text({ text: `${id}\n${NAMES.opponents[id]}`, style: { fontSize: 15, fontWeight: '700', fill: '#2b1a14' } });
    name.position.set(8, y0 + CELL_H / 2 - 20);
    app.stage.addChild(name);
    cells.forEach((cell, c) => {
      const x0 = 130 + c * CELL_W;
      const { rig, wrap } = build(id, m, cell);

      // ---- measurements, at 1 unit = 1 px
      const findings: string[] = [];
      // silhouette of the body (no overlays, no props): every visible sprite black
      const tints: Array<[Sprite, number]> = [];
      const hiddenNow: Container[] = [];
      for (const p of rig.parts.values()) {
        if (OVERLAYS.includes(p.id) && p.node.visible) {
          p.node.visible = false;
          hiddenNow.push(p.node);
        }
        tints.push([p.sprite, p.sprite.tint as number]);
        p.sprite.tint = 0x000000;
      }
      const body = px(wrap);
      const solid = (gx: number, gy: number) => {
        const ix = Math.round(gx), iy = Math.round(gy);
        if (ix < 0 || iy < 0 || ix >= body.width || iy >= body.height) return false;
        return body.pixels[(iy * body.width + ix) * 4 + 3] > 128;
      };
      // joints: a disc around each visible shoulder/elbow pivot must be solid
      for (const j of ['upperArmL', 'forearmL', 'upperArmR', 'forearmR']) {
        const part = rig.parts.get(j);
        if (!part || !part.node.visible || !part.node.parent?.visible) continue;
        let vis = true;
        for (let n: Container | null = part.node; n; n = n.parent) if (!n.visible) vis = false;
        if (!vis) continue;
        const g = part.node.toGlobal({ x: 0, y: 0 });
        const R = 14;
        let holes = 0;
        for (let a = 0; a < 24; a++) for (const rr of [R * 0.5, R]) if (!solid(g.x + Math.cos((a / 24) * 2 * Math.PI) * rr, g.y + Math.sin((a / 24) * 2 * Math.PI) * rr)) holes++;
        if (holes) findings.push(`GAP ${j} (${holes}/48 samples open)`);
      }
      // overlays: share of each overlay's pixels that land off the body
      for (const n of hiddenNow) n.visible = true;
      for (const [s, t] of tints) s.tint = t;
      if (cell.hot) {
        for (const o of OVERLAYS) {
          // render only this overlay: hide every other sprite (keep containers for transforms)
          const alphas: Array<[Sprite, number]> = [];
          for (const p of rig.parts.values()) {
            alphas.push([p.sprite, p.sprite.alpha]);
            if (p.id !== o) p.sprite.alpha = 0;
          }
          const ov = px(wrap);
          for (const [s, a] of alphas) s.alpha = a;
          let on = 0, off = 0;
          for (let i = 0; i < ov.pixels.length; i += 4) {
            if (ov.pixels[i + 3] < 80) continue;
            const k = i / 4;
            if (solid(k % ov.width, Math.floor(k / ov.width))) on++;
            else off++;
          }
          const frac = on + off ? off / (on + off) : 0;
          if (frac > 0.15) findings.push(`FLOAT ${o} ${(frac * 100).toFixed(0)}% off body`);
          report.push({ id, cell: cell.label, overlay: o, offBody: Math.round(frac * 1000) / 1000, pixels: on + off });
        }
      }
      report.push({ id, cell: cell.label, findings });

      // ---- draw the cell
      const tex = RenderTexture.create({ width: BOX.w, height: BOX.h, resolution: SCALE * 2 });
      app.renderer.render({ container: wrap, target: tex, clear: true });
      const spr = new Sprite(tex);
      spr.scale.set(SCALE);
      spr.position.set(x0, y0);
      const frame = new Graphics().rect(x0 + 2, y0, CELL_W - 4, CELL_H - 22).stroke({ color: findings.length ? 0xe03020 : 0xc9b9a0, width: findings.length ? 3 : 1 });
      // floor line: where the bench is (character y = 806 + a little)
      const fy = y0 + (812 - BOX.y) * SCALE;
      const floor = new Graphics().moveTo(x0 + 4, fy).lineTo(x0 + CELL_W - 4, fy).stroke({ color: 0xb8a68a, width: 1 });
      const label = new Text({ text: cell.label, style: { fontSize: 11, fill: findings.length ? '#c02010' : '#5a4a3a' } });
      label.position.set(x0 + 4, y0 + CELL_H - 20);
      app.stage.addChild(floor, spr, frame, label);
    });
  });
  (window as unknown as { rigReport: unknown }).rigReport = report;
  const issues = report.filter((r) => Array.isArray(r.findings) && (r.findings as string[]).length);
  document.getElementById('report')!.textContent = issues.length ? issues.map((r) => `${r.id} · ${r.cell}: ${(r.findings as string[]).join('; ')}`).join('\n') : 'no joint gaps, no floating overlays';
  (window as unknown as { rigReady: boolean }).rigReady = true;
}

/**
 * LoRA renders (?mode=lora): each opponent at rest in seven face / heat states, 2×, transparent,
 * cropped to the body with a margin. Results land in window.loraImages as PNG data URLs.
 */
const STATES: Record<string, { eyes: string; brows: string; mouth: string; sweat?: 'light' | 'heavy'; flush?: number }> = {
  neutral: { eyes: 'open', brows: 'neutral', mouth: 'smirk' },
  talking: { eyes: 'side', brows: 'neutral', mouth: 'talk' },
  warming: { eyes: 'down', brows: 'neutral', mouth: 'flat' },
  cooking: { eyes: 'squint', brows: 'worried', mouth: 'grunt', sweat: 'light', flush: 0.6 },
  breaking: { eyes: 'wide', brows: 'worried', mouth: 'o', sweat: 'heavy', flush: 1 },
  calm: { eyes: 'closed', brows: 'neutral', mouth: 'hum' },
  angry: { eyes: 'squint', brows: 'angry', mouth: 'grin' },
};

async function lora() {
  const app = new Application();
  await app.init({ width: 10, height: 10, backgroundAlpha: 0, antialias: true, resolution: 1, preference: 'webgl' });
  const m = await loadBundle({ characters: ids, venue: 'gym' });
  const out: Record<string, string> = {};
  const RES = 2;
  for (const id of ids) {
    const entry = m.characters[id];
    for (const [state, st] of Object.entries(STATES)) {
      const { rig, wrap } = build(id, m, { label: state, clip: null, t: 0 });
      if (!rig.hasFrame('mouth', st.mouth)) st.mouth = 'flat';
      rig.setFrame('eyes', st.eyes);
      rig.setFrame('brows', st.brows);
      rig.setFrame('mouth', st.mouth);
      if (st.sweat) {
        rig.setFrame('sweatHead', st.sweat);
        rig.setFrame('sweatBody', st.sweat);
        rig.setAlpha('sweatHead', st.sweat === 'heavy' ? 1 : 0.7);
        rig.setAlpha('sweatBody', st.sweat === 'heavy' ? 1 : 0.6);
      }
      rig.setAlpha('flush', st.flush ?? 0);
      void entry;
      const rt = RenderTexture.create({ width: BOX.w, height: BOX.h, resolution: RES });
      app.renderer.render({ container: wrap, target: rt, clear: true });
      const canvas = app.renderer.extract.canvas(rt) as HTMLCanvasElement;
      // crop to the opaque pixels + a margin
      const ctx = canvas.getContext('2d')!;
      const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let x0 = width, y0 = height, x1 = 0, y1 = 0;
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
      const pad = 50;
      const cw = x1 - x0 + 1 + pad * 2, ch = y1 - y0 + 1 + pad * 2;
      const c2 = document.createElement('canvas');
      c2.width = cw;
      c2.height = ch;
      c2.getContext('2d')!.drawImage(canvas, x0 - pad, y0 - pad, cw, ch, 0, 0, cw, ch);
      out[`${id}_${state}`] = c2.toDataURL('image/png');
      rt.destroy(true);
    }
  }
  (window as unknown as { loraImages: unknown }).loraImages = out;
  (window as unknown as { rigReady: boolean }).rigReady = true;
}

(q.get('mode') === 'lora' ? lora() : main()).catch((e) => {
  document.body.textContent = String(e?.stack ?? e);
  (window as unknown as { rigReady: boolean }).rigReady = true;
});
