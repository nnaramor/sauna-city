import { INK, STROKE, THIN } from './lib.mjs';

// Gym sauna. Scene space 720 × 1560 (x overscan −100…820 for wider screens).
const PLANK_A = '#cf9157';
const PLANK_B = '#c2854d';
const PLANK_LINE = '#8a5530';
const BENCH_TOP = '#e2ac72';
const BENCH_FACE = '#b9783f';
const BENCH_SH = '#8f5a2e';

function planks(x0, x1, y0, y1, w) {
  let s = '';
  let i = 0;
  for (let x = x0; x < x1; x += w, i++) {
    s += `<rect x="${x}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${i % 2 ? PLANK_A : PLANK_B}"/>`;
    s += `<path d="M${x} ${y0} L${x} ${y1}" stroke="${PLANK_LINE}" stroke-width="3"/>`;
    // knots and grain
    const ky = y0 + ((i * 337) % (y1 - y0 - 80)) + 40;
    s += `<ellipse cx="${x + w * 0.5}" cy="${ky}" rx="6" ry="9" fill="none" stroke="${PLANK_LINE}" stroke-width="2" opacity="0.6"/>`;
    s += `<path d="M${x + w * 0.3} ${y0 + 20} C ${x + w * 0.4} ${ky - 60}, ${x + w * 0.2} ${ky + 60}, ${x + w * 0.35} ${y1 - 20}" stroke="${PLANK_LINE}" stroke-width="1.5" fill="none" opacity="0.35"/>`;
  }
  return s;
}

const bg = `
<defs>
  <radialGradient id="glow" cx="0.5" cy="0.25" r="0.75">
    <stop offset="0" stop-color="#ffd9a0" stop-opacity="0.55"/>
    <stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="floorFade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.45"/>
  </linearGradient>
</defs>
<rect x="-100" y="-160" width="920" height="1720" fill="${PLANK_B}"/>
${planks(-100, 820, 120, 1000, 64)}
<rect x="-100" y="-160" width="920" height="290" fill="#6b4326"/>
${Array.from({ length: 16 }, (_, i) => `<path d="M${-100 + i * 60} -160 L${-100 + i * 60} 130" stroke="#4e2f1a" stroke-width="3"/>`).join('')}
<rect x="-100" y="124" width="920" height="14" fill="#4e2f1a"/>
<rect x="-100" y="0" width="920" height="1000" fill="url(#glow)"/>
<rect x="-100" y="1000" width="920" height="560" fill="#7a4c2c"/>
${Array.from({ length: 12 }, (_, i) => `<rect x="-100" y="${1010 + i * 46}" width="920" height="30" fill="#9a6439"/><path d="M-100 ${1040 + i * 46} L820 ${1040 + i * 46}" stroke="#5a361d" stroke-width="3"/>`).join('')}
<rect x="-100" y="1000" width="920" height="560" fill="url(#floorFade)"/>
`;

const benchUpper = `
<rect x="-100" y="728" width="920" height="46" fill="${BENCH_TOP}" ${STROKE}/>
<path d="M-100 742 L 820 742" stroke="#f4c690" stroke-width="5" opacity="0.8"/>
<rect x="-100" y="774" width="920" height="84" fill="${BENCH_FACE}" ${STROKE}/>
<path d="M-100 816 L 820 816" stroke="${BENCH_SH}" stroke-width="4"/>
<rect x="-100" y="774" width="920" height="14" fill="${BENCH_SH}" opacity="0.5"/>
`;

const benchLower = `
<rect x="-100" y="930" width="920" height="40" fill="${BENCH_TOP}" ${STROKE}/>
<path d="M-100 942 L 820 942" stroke="#f4c690" stroke-width="5" opacity="0.8"/>
<rect x="-100" y="970" width="920" height="70" fill="${BENCH_FACE}" ${STROKE}/>
<rect x="-100" y="970" width="920" height="14" fill="${BENCH_SH}" opacity="0.5"/>
<rect x="40" y="1040" width="34" height="60" fill="${BENCH_SH}" ${STROKE}/>
<rect x="646" y="1040" width="34" height="60" fill="${BENCH_SH}" ${STROKE}/>
`;

const door = `
<rect x="586" y="250" width="200" height="490" rx="6" fill="#b47a44" ${STROKE}/>
<rect x="612" y="282" width="148" height="250" rx="8" fill="#5c7a96" ${STROKE}/>
<rect x="622" y="292" width="128" height="230" rx="4" fill="#7fa3c4"/>
<rect x="636" y="420" width="60" height="70" fill="#3b4d63"/><rect x="706" y="400" width="38" height="90" fill="#3b4d63"/>
<path d="M630 330 L 740 330" stroke="#e8f6ff" stroke-width="6" opacity="0.8"/><path d="M640 360 L 720 360" stroke="#e8f6ff" stroke-width="4" opacity="0.6"/>
<path d="M626 300 L 690 300 L 640 520 L 626 520 Z" fill="#fff" opacity="0.18"/>
<rect x="598" y="560" width="30" height="80" rx="10" fill="#d9c7a8" ${STROKE}/>
`;

const thermo = `
<rect x="30" y="290" width="150" height="80" rx="12" fill="#2a2a30" ${STROKE}/>
<rect x="44" y="304" width="122" height="52" rx="6" fill="#1a0505"/>
<text x="105" y="346" font-family="'Courier New', monospace" font-weight="700" font-size="40" text-anchor="middle" fill="#ff3a2a">82°C</text>
`;

const sign = `<g transform="translate(4,84) scale(0.8)">
<rect x="20" y="420" width="190" height="130" fill="#fbf7ea" ${STROKE} transform="rotate(-3 115 485)"/>
<g transform="rotate(-3 115 485)">
<text x="115" y="462" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="22" text-anchor="middle" fill="#c4271f">NO DEADLIFTS</text>
<text x="115" y="492" font-family="Arial, sans-serif" font-weight="700" font-size="18" text-anchor="middle" fill="${INK}">IN THE SAUNA.</text>
<text x="115" y="522" font-family="Arial, sans-serif" font-style="italic" font-size="14" text-anchor="middle" fill="#555">— Management (again)</text>
<rect x="90" y="410" width="50" height="18" fill="#f0e3a0" opacity="0.8"/>
</g></g>`;

const lamp = `<g transform="translate(160,0)">
<path d="M300 140 L 420 140 L 400 196 L 320 196 Z" fill="#6b4326" ${STROKE}/>
<path d="M318 196 L 402 196 L 392 214 L 328 214 Z" fill="#ffe7b0" ${THIN}/>
</g>`;

const speaker = `<g transform="translate(46,0)">
<rect x="462" y="642" width="96" height="100" rx="26" fill="#22262e" ${STROKE}/>
<circle cx="510" cy="690" r="28" fill="#383e4a" ${THIN}/>
<circle cx="510" cy="690" r="11" fill="#1a1d23"/>
<rect x="476" y="726" width="68" height="8" rx="4" fill="#3d8bff"/>
</g>`;
const speakerLight = `<g transform="translate(46,0)"><rect x="470" y="720" width="80" height="20" rx="10" fill="#5fb0ff"/><rect x="456" y="636" width="108" height="112" rx="30" fill="none" stroke="#5fb0ff" stroke-width="8" opacity="0.7"/></g>`;

const shakerBench = `
<path d="M106 670 L 150 670 L 146 740 C 144 746, 112 746, 110 740 Z" fill="#9ad4ff" fill-opacity="0.75" ${STROKE}/>
<rect x="100" y="652" width="56" height="22" rx="5" fill="#222" ${STROKE}/>
`;

const stove = `
<rect x="520" y="1030" width="240" height="250" rx="10" fill="#5a5f66" ${STROKE}/>
<rect x="536" y="1060" width="208" height="200" fill="#41454b"/>
${Array.from({ length: 6 }, (_, i) => `<rect x="${548 + i * 32}" y="1070" width="14" height="180" rx="5" fill="#2c2f34"/>`).join('')}
<path d="M520 1030 C 540 960, 740 960, 760 1030 Z" fill="#7b7f86" ${STROKE}/>
${[
  [560, 990, 30],
  [610, 975, 34],
  [665, 980, 32],
  [715, 995, 28],
  [585, 1012, 26],
  [640, 1005, 30],
  [695, 1012, 26],
]
  .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.78}" fill="#8d8f94" ${THIN}/><ellipse cx="${x - r * 0.3}" cy="${y - r * 0.3}" rx="${r * 0.35}" ry="${r * 0.2}" fill="#c0c2c6"/>`)
  .join('')}
<path d="M500 1030 L 780 1030 M500 1030 L 500 1290 M780 1030 L 780 1290" stroke="#b9783f" stroke-width="16" stroke-linecap="round"/>
<path d="M500 1030 L 780 1030 M500 1030 L 500 1290 M780 1030 L 780 1290" ${THIN} fill="none"/>
`;
const stoveGlow = `<ellipse cx="640" cy="1000" rx="120" ry="40" fill="#ff7a2a"/>`;

const bucket = `
<path d="M430 1120 L 510 1120 L 500 1210 L 440 1210 Z" fill="#b9783f" ${STROKE}/>
<path d="M432 1140 L 508 1140 M436 1185 L 504 1185" stroke="#6b6f76" stroke-width="8"/>
<ellipse cx="470" cy="1120" rx="40" ry="10" fill="#7fc4e8" ${THIN}/>
`;

export function gym(book) {
  book.venue('gym', [
    { id: 'bg', box: [-100, -160, 920, 1720], body: bg, layer: 'back', z: 0 },
    { id: 'lamp', box: [450, 130, 140, 90], body: lamp, layer: 'back', z: 1 },
    { id: 'thermo', box: [20, 280, 170, 100], body: thermo, layer: 'back', z: 1 },
    { id: 'sign', box: [0, 410, 190, 130], body: sign, layer: 'back', z: 1 },
    { id: 'door', box: [576, 240, 220, 510], body: door, layer: 'back', z: 1 },
    { id: 'benchUpper', box: [-106, 722, 932, 142], body: benchUpper, layer: 'back', z: 2 },
    { id: 'shakerBench', box: [94, 646, 68, 106], body: shakerBench, layer: 'back', z: 3 },
    { id: 'speaker', box: [502, 636, 108, 112], body: speaker, layer: 'back', z: 3 },
    { id: 'speakerLight', box: [496, 630, 120, 124], body: speakerLight, layer: 'back', z: 4 },
    { id: 'benchLower', box: [-106, 924, 932, 182], body: benchLower, layer: 'mid', z: 2 },
    { id: 'stoveGlow', box: [510, 950, 260, 100], body: stoveGlow, layer: 'front', z: 0 },
    { id: 'stove', box: [490, 940, 300, 360], body: stove, layer: 'front', z: 1 },
    { id: 'bucket', box: [420, 1104, 100, 116], body: bucket, layer: 'front', z: 2 },
  ]);
}
