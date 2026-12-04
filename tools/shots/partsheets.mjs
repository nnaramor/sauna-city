// Part sheets: every rig part and frame per character (and every venue prop and fx) with its
// design size and anchor, from public/assets/manifest.json. Writes polish-kit/part-sheets/*.png.
//   node tools/shots/partsheets.mjs [outDir=polish-kit/part-sheets]
import { chromium } from './pw.mjs';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { serve, ROOT } from './serve.mjs';

const outDir = process.argv[2] ?? 'polish-kit/part-sheets';
mkdirSync(outDir, { recursive: true });
const m = JSON.parse(readFileSync(join(ROOT, 'public/assets/manifest.json'), 'utf8'));
const MAX = 300;
const anchor = (a) => (a ? `${+a[0].toFixed(2)},${+a[1].toFixed(2)}` : '');
const cell = (url, label, f) => {
  const k = Math.min(1, MAX / Math.max(f.w, f.h));
  return `<div class="c"><div class="img" style="width:${Math.round(f.w * k)}px;height:${Math.round(f.h * k)}px"><img src="${url}${f.src}"></div><div class="l">${label}<br><span>${f.w}×${f.h}${f.anchor ? ' · anchor ' + anchor(f.anchor) : ''}${f.pos ? ' · pos ' + f.pos.join(',') : ''}</span></div></div>`;
};
const page = (title, cells) => `<html><head><style>
body{margin:0;padding:14px;background:#ece4d8;font:12px -apple-system,Helvetica,sans-serif;color:#2b1a14;width:1372px}
h1{font-size:20px;margin:0 0 12px}
.g{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start}
.c{background:#fff;border:1px solid #cfc4b2;padding:8px;display:flex;flex-direction:column;align-items:center}
.img{background:repeating-conic-gradient(#e6e6e6 0 25%,#fff 0 50%) 0 0/16px 16px;position:relative}
.img img{width:100%;height:100%;display:block}
.l{text-align:center;margin-top:4px;font-size:12px}.l span{font-size:11px;color:#6b5a48}
</style></head><body><h1>${title}</h1><div class="g">${cells.join('')}</div></body></html>`;

const { url, close } = await serve();
const browser = await chromium.launch();
try {
  const p = await browser.newPage({ viewport: { width: 1400, height: 800 } });
  await p.goto(url + 'assets/manifest.json');
  const shoot = async (name, title, cells) => {
    await p.setContent(page(title, cells), { waitUntil: 'networkidle' });
    await p.screenshot({ path: join(outDir, `${name}.png`), fullPage: true });
    console.log('wrote', name);
  };
  const base = url + 'assets/';
  for (const [id, c] of Object.entries(m.characters)) {
    const cells = [];
    for (const [pid, part] of Object.entries(c.parts))
      for (const [fname, f] of Object.entries(part.frames)) cells.push(cell(base, fname === 'default' ? pid : `${pid}:${fname}`, f));
    await shoot(`character-${id}`, `character-${id} — ${cells.length} frames (w×h = design units in manifest)`, cells);
  }
  for (const [id, v] of Object.entries(m.venues)) {
    const cells = Object.entries(v.props).map(([pid, f]) => cell(base, `${pid} (${f.layer}, z${f.z})`, f));
    await shoot(`venue-${id}`, `venue-${id} — ${cells.length} props (pos = scene position of the anchor)`, cells);
  }
  await shoot('fx', `fx — ${Object.keys(m.fx).length} sprites`, Object.entries(m.fx).map(([id, f]) => cell(base, id, f)));
} finally {
  await browser.close();
  await close();
}
