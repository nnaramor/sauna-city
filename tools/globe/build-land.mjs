// Builds src/data/land.json: Natural Earth land outlines (via world-atlas, public domain),
// 110m scale, coordinates rounded to 0.1°, Antarctica dropped. Run: node tools/globe/build-land.mjs
import { readFileSync, writeFileSync } from 'fs';
import { createRequire } from 'module';
import { feature } from 'topojson-client';
const require = createRequire(import.meta.url);
const topo = JSON.parse(readFileSync(require.resolve('world-atlas/land-110m.json'), 'utf8'));
const land = feature(topo, topo.objects.land);
const r = (v) => Math.round(v * 10) / 10;
const polys = [];
for (const f of land.features ?? [land]) {
  const g = f.geometry;
  const list = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  for (const p of list) {
    // drop Antarctica (and anything else that far south)
    if (p[0].every(([, lat]) => lat < -55)) continue;
    polys.push(p.map((ring) => ring.map(([lo, la]) => [r(lo), r(la)])));
  }
}
const out = { type: 'MultiPolygon', coordinates: polys };
writeFileSync(new URL('../../src/data/land.json', import.meta.url), JSON.stringify(out));
console.log('polygons', polys.length, 'bytes', JSON.stringify(out).length);
