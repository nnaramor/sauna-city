import { INK, STROKE, THIN } from './lib.mjs';

// The four Phase 4 venues. Scene space 720 × 1560 with x overscan −100…820.
// All share the gym's layout (upper bench at y≈730, lower bench at y≈930, stove bottom-right)
// so the bout scene can place the opponent, the stove steam and the bucket the same way.

function planks(x0, x1, y0, y1, w, a, b, line) {
  let s = '';
  for (let x = x0, i = 0; x < x1; x += w, i++) {
    s += `<rect x="${x}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${i % 2 ? a : b}"/><path d="M${x} ${y0} L${x} ${y1}" stroke="${line}" stroke-width="3"/>`;
  }
  return s;
}
function logs(y0, y1, h, a, b, line) {
  let s = '';
  for (let y = y0, i = 0; y < y1; y += h, i++) {
    s += `<rect x="-100" y="${y}" width="920" height="${h}" rx="${h / 2}" fill="${i % 2 ? a : b}" stroke="${line}" stroke-width="4"/><path d="M-100 ${y + h * 0.3} L 820 ${y + h * 0.3}" stroke="#fff" stroke-opacity="0.12" stroke-width="5"/>`;
  }
  return s;
}
const floor = (a, b, line) => `<rect x="-100" y="1000" width="920" height="560" fill="${a}"/>${Array.from({ length: 12 }, (_, i) => `<rect x="-100" y="${1010 + i * 46}" width="920" height="30" fill="${b}"/><path d="M-100 ${1040 + i * 46} L820 ${1040 + i * 46}" stroke="${line}" stroke-width="3"/>`).join('')}<rect x="-100" y="1000" width="920" height="560" fill="#000" opacity="0.25"/>`;
const benchUpper = (top, face, shade) => `<rect x="-100" y="728" width="920" height="46" fill="${top}" ${STROKE}/><path d="M-100 742 L 820 742" stroke="#fff" stroke-opacity="0.3" stroke-width="5"/><rect x="-100" y="774" width="920" height="84" fill="${face}" ${STROKE}/><rect x="-100" y="774" width="920" height="14" fill="${shade}" opacity="0.5"/>`;
const benchLower = (top, face, shade) => `<rect x="-100" y="930" width="920" height="40" fill="${top}" ${STROKE}/><rect x="-100" y="970" width="920" height="70" fill="${face}" ${STROKE}/><rect x="-100" y="970" width="920" height="14" fill="${shade}" opacity="0.5"/><rect x="40" y="1040" width="34" height="60" fill="${shade}" ${STROKE}/><rect x="646" y="1040" width="34" height="60" fill="${shade}" ${STROKE}/>`;
const stones = (fill = '#8d8f94', hi = '#c0c2c6') =>
  [[560, 990, 30], [610, 975, 34], [665, 980, 32], [715, 995, 28], [585, 1012, 26], [640, 1005, 30], [695, 1012, 26]]
    .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.78}" fill="${fill}" ${THIN}/><ellipse cx="${x - r * 0.3}" cy="${y - r * 0.3}" rx="${r * 0.35}" ry="${r * 0.2}" fill="${hi}"/>`)
    .join('');
const glow = (c) => `<ellipse cx="640" cy="1000" rx="120" ry="40" fill="${c}"/>`;
const woodBucket = (band = '#6b6f76', water = '#7fc4e8') => `<path d="M430 1120 L 510 1120 L 500 1210 L 440 1210 Z" fill="#b9783f" ${STROKE}/><path d="M432 1140 L 508 1140 M436 1185 L 504 1185" stroke="${band}" stroke-width="8"/><ellipse cx="470" cy="1120" rx="40" ry="10" fill="${water}" ${THIN}/>`;
const thermo = (label, color = '#ff3a2a', bg = '#2a2a30') => `<rect x="30" y="290" width="150" height="80" rx="12" fill="${bg}" ${STROKE}/><rect x="44" y="304" width="122" height="52" rx="6" fill="#1a0505"/><text x="105" y="346" font-family="'Courier New', monospace" font-weight="700" font-size="${label.length > 5 ? 30 : 40}" text-anchor="middle" fill="${color}">${label}</text>`;

// ------------------------------------------------------------------ biohacking studio
export function biohack(book) {
  const bg = `<rect x="-100" y="-160" width="920" height="1720" fill="#e9eef2"/>
${planks(-100, 820, 120, 1000, 90, '#dfe6ec', '#d4dde4', '#b9c4cd')}
<rect x="-100" y="-160" width="920" height="290" fill="#cfd8df"/><rect x="-100" y="124" width="920" height="10" fill="#9aa8b3"/>
${floor('#5b6670', '#6c7883', '#3d464e')}`;
  const panels = Array.from({ length: 4 }, (_, i) => `<rect x="${-40 + i * 120}" y="190" width="90" height="300" rx="10" fill="#4a1f1f" ${STROKE}/>${Array.from({ length: 6 }, (_, j) => `<rect x="${-30 + i * 120}" y="${205 + j * 46}" width="70" height="30" rx="6" fill="#ff5a3a" opacity="0.5"/>`).join('')}`).join('');
  const irGlow = Array.from({ length: 4 }, (_, i) => `<rect x="${-46 + i * 120}" y="184" width="102" height="312" rx="14" fill="#ff3a1a" opacity="0.65"/>`).join('') + `<rect x="-100" y="140" width="520" height="420" fill="#ff5a2a" opacity="0.18"/>`;
  const pod = `<ellipse cx="660" cy="520" rx="130" ry="200" fill="#f7fbff" ${STROKE}/><ellipse cx="660" cy="500" rx="90" ry="140" fill="#2a3140" ${STROKE}/><ellipse cx="640" cy="460" rx="40" ry="70" fill="#59e1ff" opacity="0.35"/><rect x="600" y="690" width="120" height="30" rx="10" fill="#cfd8df" ${STROKE}/>`;
  const neon = `<rect x="430" y="190" width="160" height="56" rx="10" fill="#18202a" ${STROKE}/><text x="510" y="230" font-family="Arial Black, Arial, sans-serif" font-size="26" text-anchor="middle" fill="#59e1ff">OPTIMIZE</text>`;
  const tablet = `<rect x="430" y="300" width="110" height="80" rx="12" fill="#1d1d24" ${STROKE}/><rect x="440" y="310" width="90" height="60" rx="6" fill="#0d2a33"/><path d="M448 356 L 466 340 L 482 350 L 500 326 L 520 336" stroke="#59e1ff" stroke-width="4" fill="none"/><text x="485" y="324" font-family="Arial" font-size="12" font-weight="700" text-anchor="middle" fill="#bdf4ff">HRV 94</text>`;
  const stove = `<rect x="520" y="1030" width="240" height="250" rx="16" fill="#1d2228" ${STROKE}/><rect x="540" y="1060" width="200" height="190" rx="10" fill="#2b323a"/><circle cx="640" cy="1150" r="40" fill="#0d2a33" ${THIN}/><text x="640" y="1160" font-family="Arial" font-weight="700" font-size="24" text-anchor="middle" fill="#59e1ff">AI</text><path d="M520 1030 C 540 960, 740 960, 760 1030 Z" fill="#3b434c" ${STROKE}/>${stones('#6f7378', '#a8acb2')}`;
  const bucket = `<path d="M436 1120 L 504 1120 L 498 1210 L 442 1210 Z" fill="#cfd8df" ${STROKE}/><ellipse cx="470" cy="1120" rx="34" ry="9" fill="#9fe7ff" ${THIN}/><path d="M446 1160 L 494 1160" stroke="#59e1ff" stroke-width="6"/>`;
  book.venue('biohack', [
    { id: 'bg', box: [-100, -160, 920, 1720], body: bg, layer: 'back', z: 0 },
    { id: 'irPanels', box: [-60, 180, 480, 320], body: panels, layer: 'back', z: 1 },
    { id: 'irGlow', box: [-100, 140, 520, 420], body: irGlow, layer: 'back', z: 2 },
    { id: 'neon', box: [420, 180, 180, 76], body: neon, layer: 'back', z: 1 },
    { id: 'tablet', box: [420, 290, 130, 100], body: tablet, layer: 'back', z: 1 },
    { id: 'pod', box: [520, 310, 280, 420], body: pod, layer: 'back', z: 1 },
    { id: 'benchUpper', box: [-106, 722, 932, 142], body: benchUpper('#eadbc4', '#d4c0a2', '#a8916e'), layer: 'back', z: 3 },
    { id: 'benchLower', box: [-106, 924, 932, 182], body: benchLower('#eadbc4', '#d4c0a2', '#a8916e'), layer: 'mid', z: 2 },
    { id: 'stoveGlow', box: [510, 950, 260, 100], body: glow('#ff4a2a'), layer: 'front', z: 0 },
    { id: 'stove', box: [490, 940, 300, 360], body: stove, layer: 'front', z: 1 },
    { id: 'bucket', box: [420, 1104, 100, 116], body: bucket, layer: 'front', z: 2 },
  ]);
}

// ------------------------------------------------------------------ Russian banya
export function banya(book) {
  const bg = `<rect x="-100" y="-160" width="920" height="1720" fill="#7a4a26"/>${logs(-160, 1000, 58, '#9a6233', '#8a5529', '#4e2c14')}${floor('#5a361d', '#6b4326', '#3a2010')}`;
  const hats = [[60, 220, '#e8dcc0'], [150, 230, '#c9a46a'], [240, 220, '#d8ccb0']]
    .map(([x, y, c]) => `<circle cx="${x}" cy="${y - 36}" r="7" fill="#3a2010"/><path d="M${x - 42} ${y + 40} C ${x - 40} ${y - 10}, ${x - 20} ${y - 40}, ${x} ${y - 30} C ${x + 20} ${y - 40}, ${x + 40} ${y - 10}, ${x + 42} ${y + 40} Z" fill="${c}" ${STROKE}/><path d="M${x - 48} ${y + 40} L ${x + 48} ${y + 40}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`)
    .join('');
  const veniks = [[520, 210], [600, 220], [680, 205]]
    .map(([x, y]) => `<path d="M${x} ${y} L ${x} ${y + 50}" stroke="#a8743f" stroke-width="10"/>${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${x - 30 + (i % 3) * 30}" cy="${y + 70 + Math.floor(i / 3) * 34}" rx="20" ry="13" fill="${i % 2 ? '#5f8a3a' : '#7aa54a'}" ${THIN}/>`).join('')}<circle cx="${x}" cy="${y - 6}" r="6" fill="#3a2010"/>`)
    .join('');
  const window = `<rect x="330" y="250" width="160" height="120" rx="8" fill="#4e2c14" ${STROKE}/><rect x="344" y="264" width="132" height="92" fill="#cfe6ff"/><path d="M410 264 L 410 356 M344 310 L 476 310" stroke="#4e2c14" stroke-width="8"/><path d="M350 350 C 370 330, 390 340, 410 330 C 430 320, 450 336, 476 326 L 476 356 L 350 356 Z" fill="#fff"/>`;
  const stove = `<rect x="520" y="1030" width="240" height="250" fill="#a8452e" ${STROKE}/>${Array.from({ length: 8 }, (_, r) => Array.from({ length: 4 }, (_, c) => `<rect x="${522 + c * 60 + (r % 2) * 30}" y="${1032 + r * 31}" width="56" height="27" fill="${(r + c) % 3 ? '#b8553a' : '#a04432'}"/>`).join('')).join('')}<rect x="580" y="1120" width="120" height="90" rx="8" fill="#2a2a2a" ${STROKE}/><rect x="596" y="1140" width="88" height="54" fill="#ff7a2a" opacity="0.8"/><path d="M520 1030 C 540 960, 740 960, 760 1030 Z" fill="#555" ${STROKE}/>${stones('#7a7c80', '#b0b2b6')}`;
  const bucket = woodBucket('#4e2c14') + `<path d="M470 1120 L 520 1060" stroke="#a8743f" stroke-width="8" stroke-linecap="round"/><ellipse cx="524" cy="1056" rx="16" ry="10" fill="#c98b52" ${THIN}/>`;
  book.venue('banya', [
    { id: 'bg', box: [-100, -160, 920, 1720], body: bg, layer: 'back', z: 0 },
    { id: 'hats', box: [0, 170, 300, 120], body: hats, layer: 'back', z: 1 },
    { id: 'window', box: [320, 240, 180, 140], body: window, layer: 'back', z: 1 },
    { id: 'veniks', box: [470, 190, 260, 190], body: veniks, layer: 'back', z: 1 },
    { id: 'thermo', box: [20, 280, 170, 100], body: thermo('95°C', '#ffb21f', '#3a2418'), layer: 'back', z: 1 },
    { id: 'benchUpper', box: [-106, 722, 932, 142], body: benchUpper('#c98b52', '#a86a38', '#7a4a26'), layer: 'back', z: 3 },
    { id: 'benchLower', box: [-106, 924, 932, 182], body: benchLower('#c98b52', '#a86a38', '#7a4a26'), layer: 'mid', z: 2 },
    { id: 'stoveGlow', box: [510, 950, 260, 100], body: glow('#ff7a2a'), layer: 'front', z: 0 },
    { id: 'stove', box: [490, 940, 300, 360], body: stove, layer: 'front', z: 1 },
    { id: 'bucket', box: [420, 1040, 120, 180], body: bucket, layer: 'front', z: 2 },
  ]);
}

// ------------------------------------------------------------------ sento-style sauna
export function sento(book) {
  const bg = `<rect x="-100" y="-160" width="920" height="1720" fill="#d8a76a"/>${planks(-100, 820, 120, 1000, 46, '#d9a86c', '#cf9c60', '#a8743f')}<rect x="-100" y="-160" width="920" height="290" fill="#b98652"/>${floor('#8a9aa6', '#9aabb8', '#5f6c76')}`;
  // a mountain-and-lake mural seen through the glass, cold bath below it
  const mural = `<rect x="140" y="170" width="440" height="300" rx="10" fill="#3a2418" ${STROKE}/><rect x="156" y="186" width="408" height="268" fill="#9ed2f0"/><path d="M156 400 L 270 290 C 290 270, 300 250, 320 250 C 340 250, 350 270, 370 290 L 470 380 L 564 330 L 564 454 L 156 454 Z" fill="#5e7fb0"/><path d="M290 270 C 300 255, 340 255, 350 270 L 334 286 L 322 276 L 310 290 L 300 280 Z" fill="#fff"/><path d="M156 420 C 260 400, 460 400, 564 420 L 564 454 L 156 454 Z" fill="#3f9ad6"/><circle cx="500" cy="230" r="26" fill="#ff7a5a" opacity="0.8"/>`;
  const coldBath = `<rect x="140" y="480" width="440" height="80" fill="#e7f2f8" ${STROKE}/>${Array.from({ length: 11 }, (_, i) => `<path d="M${140 + i * 40} 480 L ${140 + i * 40} 560" stroke="#b8d4e2" stroke-width="3"/>`).join('')}<rect x="160" y="490" width="400" height="22" fill="#6fc3ea" opacity="0.8"/><text x="360" y="548" font-family="Arial" font-weight="900" font-size="22" text-anchor="middle" fill="#2f6fa8">COLD BATH 16°C</text>`;
  const lantern = `<path d="M60 160 L 60 200" stroke="${INK}" stroke-width="4"/><ellipse cx="60" cy="250" rx="40" ry="54" fill="#f6e4c0" ${STROKE}/><path d="M24 230 L 96 230 M22 254 L 98 254 M26 278 L 94 278" stroke="#c4271f" stroke-width="3"/><rect x="40" y="194" width="40" height="10" fill="#3a2418"/><rect x="40" y="298" width="40" height="10" fill="#3a2418"/>`;
  const buckets = `<path d="M600 650 L 660 650 L 652 720 L 608 720 Z" fill="#ffd23a" ${STROKE}/><ellipse cx="630" cy="650" rx="30" ry="8" fill="#ffe680" ${THIN}/><path d="M660 670 L 720 670 L 712 740 L 668 740 Z" fill="#ffd23a" ${STROKE}/><ellipse cx="690" cy="670" rx="30" ry="8" fill="#ffe680" ${THIN}/>`;
  const stove = `<rect x="520" y="1030" width="240" height="250" rx="6" fill="#5a5f66" ${STROKE}/>${Array.from({ length: 9 }, (_, i) => `<rect x="${528 + i * 26}" y="1036" width="14" height="238" fill="#c98b52" ${THIN}/>`).join('')}<path d="M520 1030 C 540 960, 740 960, 760 1030 Z" fill="#7b7f86" ${STROKE}/>${stones()}`;
  book.venue('sento', [
    { id: 'bg', box: [-100, -160, 920, 1720], body: bg, layer: 'back', z: 0 },
    { id: 'mural', box: [130, 160, 460, 320], body: mural, layer: 'back', z: 1 },
    { id: 'coldBath', box: [130, 470, 460, 100], body: coldBath, layer: 'back', z: 1 },
    { id: 'lantern', box: [10, 150, 100, 170], body: lantern, layer: 'back', z: 1 },
    { id: 'thermo', box: [620, 280, 170, 100], body: thermo('90°C').replace(/x="30"/, 'x="630"').replace(/x="44"/, 'x="644"').replace(/x="105"/, 'x="705"'), layer: 'back', z: 1 },
    { id: 'buckets', box: [590, 636, 140, 114], body: buckets, layer: 'back', z: 2 },
    { id: 'benchUpper', box: [-106, 722, 932, 142], body: benchUpper('#e8bd84', '#cf9c60', '#9a6a3a'), layer: 'back', z: 3 },
    { id: 'benchLower', box: [-106, 924, 932, 182], body: benchLower('#e8bd84', '#cf9c60', '#9a6a3a'), layer: 'mid', z: 2 },
    { id: 'stoveGlow', box: [510, 950, 260, 100], body: glow('#ff7a2a'), layer: 'front', z: 0 },
    { id: 'stove', box: [490, 940, 300, 360], body: stove, layer: 'front', z: 1 },
    { id: 'bucket', box: [420, 1104, 100, 116], body: woodBucket(), layer: 'front', z: 2 },
  ]);
}

// ------------------------------------------------------------------ lakeside smoke sauna
export function smoke(book) {
  const bg = `<rect x="-100" y="-160" width="920" height="1720" fill="#3a2a20"/>${logs(-160, 1000, 62, '#4a3426', '#3f2c20', '#1d140e')}<rect x="-100" y="-160" width="920" height="420" fill="#111" opacity="0.45"/>${floor('#3a2a20', '#46342a', '#1d140e')}`;
  const window = `<rect x="200" y="250" width="300" height="200" rx="8" fill="#1d140e" ${STROKE}/><rect x="216" y="266" width="268" height="168" fill="#bcd8f0"/><rect x="216" y="266" width="268" height="70" fill="#8fb4dc"/><path d="M216 336 C 280 326, 420 326, 484 336 L 484 434 L 216 434 Z" fill="#eef6ff"/><ellipse cx="350" cy="380" rx="50" ry="14" fill="#2f5f8f" ${THIN}/><path d="M410 336 L 484 340 L 484 352 L 410 348 Z" fill="#7a5a3a"/><path d="M216 300 L 250 240 L 290 300 Z M260 316 L 300 250 L 340 316 Z" fill="#2f4f3f"/><path d="M350 266 L 350 434 M216 350 L 484 350" stroke="#1d140e" stroke-width="10"/>`;
  const haze = `<rect x="-100" y="-160" width="920" height="460" fill="#8a8a8a" opacity="0.25"/><ellipse cx="200" cy="120" rx="320" ry="90" fill="#9a9a9a" opacity="0.2"/><ellipse cx="560" cy="80" rx="300" ry="80" fill="#9a9a9a" opacity="0.2"/>`;
  const lantern = `<path d="M600 150 L 600 230" stroke="${INK}" stroke-width="4"/><rect x="570" y="230" width="60" height="80" rx="8" fill="#ffd27a" ${STROKE}/><path d="M570 250 L 630 250 M570 290 L 630 290 M600 230 L 600 310" stroke="${INK}" stroke-width="4"/>`;
  const hat = `<path d="M40 330 C 40 280, 70 260, 100 260 C 130 260, 160 280, 160 330 Z" fill="#e6d6b4" ${STROKE}/><path d="M30 330 L 170 330" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M50 304 C 80 296, 120 296, 150 304" stroke="#2f6fd6" stroke-width="7" fill="none"/>`;
  const stove = `<path d="M500 1290 C 490 1150, 500 1060, 520 1030 L 760 1030 C 780 1060, 790 1150, 780 1290 Z" fill="#6a6a6a" ${STROKE}/>${[[540, 1080], [600, 1070], [670, 1080], [730, 1090], [560, 1150], [720, 1160], [540, 1230], [740, 1230]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="34" ry="26" fill="#7d7d7d" ${THIN}/>`).join('')}<rect x="590" y="1160" width="100" height="80" rx="8" fill="#1d140e" ${STROKE}/><rect x="602" y="1174" width="76" height="54" fill="#ff7a2a"/><path d="M520 1030 C 540 950, 740 950, 760 1030 Z" fill="#5a5a5a" ${STROKE}/>${stones('#6a6a6e', '#9a9a9e')}`;
  book.venue('smoke', [
    { id: 'bg', box: [-100, -160, 920, 1720], body: bg, layer: 'back', z: 0 },
    { id: 'window', box: [190, 240, 320, 220], body: window, layer: 'back', z: 1 },
    { id: 'hat', box: [20, 250, 160, 90], body: hat, layer: 'back', z: 1 },
    { id: 'lantern', box: [560, 140, 80, 180], body: lantern, layer: 'back', z: 1 },
    { id: 'haze', box: [-100, -160, 920, 460], body: haze, layer: 'back', z: 2 },
    { id: 'benchUpper', box: [-106, 722, 932, 142], body: benchUpper('#6b4a32', '#55392a', '#3a2418'), layer: 'back', z: 3 },
    { id: 'benchLower', box: [-106, 924, 932, 182], body: benchLower('#6b4a32', '#55392a', '#3a2418'), layer: 'mid', z: 2 },
    { id: 'stoveGlow', box: [510, 950, 260, 100], body: glow('#ff6a1a'), layer: 'front', z: 0 },
    { id: 'stove', box: [480, 940, 320, 360], body: stove, layer: 'front', z: 1 },
    { id: 'bucket', box: [420, 1104, 100, 116], body: woodBucket('#1d140e'), layer: 'front', z: 2 },
  ]);
}

export { planks, logs, floor, benchUpper, benchLower, stones, glow, woodBucket, thermo };
