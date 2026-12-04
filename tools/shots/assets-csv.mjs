// Regenerate polish-kit/assets.csv from public/assets/manifest.json: one row per frame, with the
// rig's pivot (character space) and rest rotation added. The hand-written purpose and priority
// columns and the `new` wishlist rows are carried over from the existing file.
//   node tools/shots/assets-csv.mjs [csv=polish-kit/assets.csv]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './serve.mjs';

const path = process.argv[2] ?? join(ROOT, 'polish-kit/assets.csv');
const m = JSON.parse(readFileSync(join(ROOT, 'public/assets/manifest.json'), 'utf8'));

function parse(text) {
  const rows = [];
  let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') (cur += '"'), i++;
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') row.push(cur), (cur = '');
    else if (ch === '\n') row.push(cur), rows.push(row), (row = []), (cur = '');
    else if (ch !== '\r') cur += ch;
  }
  if (cur || row.length) row.push(cur), rows.push(row);
  return rows;
}
const esc = (v) => (v === undefined || v === null ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const fx3 = (v) => (+v).toFixed(3);

const old = parse(readFileSync(path, 'utf8'));
const head = old[0];
const col = (r, name) => r[head.indexOf(name)];
const known = new Map(), bySlot = new Map(), byOwner = new Map();
const wishlist = [];
for (const r of old.slice(1)) {
  if (col(r, 'group') === 'new') { wishlist.push(r.slice(0, 13)); continue; }
  const v = { purpose: col(r, 'purpose'), priority: col(r, 'priority') };
  known.set(`${col(r, 'group')}|${col(r, 'owner')}|${col(r, 'slot')}`, v);
  bySlot.set(`${col(r, 'group')}|${col(r, 'slot')}`, v);
  if (col(r, 'slot') === 'torso') byOwner.set(col(r, 'owner'), v.priority);
}
const NEW_PURPOSE = { chair: 'Her white plastic chair: a static layer behind her body; its legs reach the bench, hers do not' };
const meta = (group, owner, slot) =>
  known.get(`${group}|${owner}|${slot}`) ?? { purpose: NEW_PURPOSE[slot] ?? bySlot.get(`${group}|${slot}`)?.purpose ?? 'Rig part', priority: byOwner.get(owner) ?? 'P2' };

const COLS = [...head.slice(0, 13), 'pivot', 'rest_rad'];
const out = [COLS];
for (const [owner, c] of Object.entries(m.characters))
  for (const [slot, p] of Object.entries(c.parts))
    for (const [frame, f] of Object.entries(p.frames)) {
      const { purpose, priority } = meta('character', owner, slot);
      out.push(['character', owner, slot, frame, f.src, f.w, f.h, `${fx3(f.anchor[0])},${fx3(f.anchor[1])}`, p.parent ?? 'root', p.z, p.tint ?? '', purpose, priority, p.pivot.join(','), p.rest ?? '']);
    }
for (const [owner, v] of Object.entries(m.venues))
  for (const [slot, f] of Object.entries(v.props)) {
    const { purpose, priority } = meta('venue', owner, slot);
    out.push(['venue', owner, slot, 'default', f.src, f.w, f.h, `${fx3(f.anchor[0])},${fx3(f.anchor[1])}`, f.layer, f.z, '', purpose, priority, '', '']);
  }
for (const [slot, f] of Object.entries(m.fx)) {
  const { purpose, priority } = meta('fx', 'fx', slot);
  out.push(['fx', 'fx', slot, 'default', f.src, f.w, f.h, `${fx3(f.anchor[0])},${fx3(f.anchor[1])}`, '', '', '', purpose, priority, '', '']);
}
for (const r of wishlist) out.push([...r, '', '']);
writeFileSync(path, out.map((r) => r.map(esc).join(',')).join('\n') + '\n');
console.log(`wrote ${path}: ${out.length - 1} rows`);
