import { INK, STROKE, THIN } from './lib.mjs';
import { body } from './body.mjs';
import { planks, floor, benchUpper, benchLower, stones, glow, woodBucket, thermo } from './venues.mjs';

// Sage (hot-springs hippie) and Estelle (Lower East Side schvitz regular), plus their venues.

// ------------------------------------------------------------------ Sage
export function sage(book) {
  const hair = '#8a5a2e';
  const hairBack = `<path d="M206 150 C 190 220, 196 300, 214 360 C 230 330, 236 280, 232 220 Z M394 150 C 410 220, 404 300, 386 360 C 370 330, 364 280, 368 220 Z" fill="${hair}" ${STROKE}/>`;
  // Skeleton: skeletons/sage.json. Lanky, slouched back, head cocked.
  body(book, 'sage', {
    skin: '#eab48c', skinSh: '#cf946c', skinHi: '#ffd8b8',
    towel: '#7a3fb0', stripe: '#ffb21f',
    hairColor: hair, browColor: '#6b4226',
    hair:
      hairBack +
      `<path d="M210 150 C 200 86, 250 56, 300 56 C 350 56, 400 86, 390 150 C 366 120, 336 108, 300 108 C 264 108, 234 120, 210 150 Z" fill="${hair}" ${STROKE}/>` +
      // tie-dye headband
      `<path d="M206 128 C 250 112, 350 112, 394 128 L 392 146 C 350 130, 250 130, 208 146 Z" fill="#ff5ab4" ${STROKE}/><circle cx="250" cy="126" r="5" fill="#ffd23a"/><circle cx="300" cy="121" r="5" fill="#46c3ff"/><circle cx="350" cy="126" r="5" fill="#7ad04a"/>`,
    beard: `<path d="M224 214 C 228 280, 260 330, 300 334 C 340 330, 372 280, 376 214 C 360 248, 336 262, 300 262 C 264 262, 240 248, 224 214 Z" fill="${hair}" ${STROKE}/>`,
    // bead necklace + a peace pendant, hung from the base of his neck
    torsoExtra: (g) => `<g transform="translate(0 ${g.top - 252})">` + (`<path d="M246 262 C 252 320, 348 320, 354 262" fill="none" stroke="#5a3a22" stroke-width="3"/>` +
      Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (0.1 + (i / 8) * 0.8);
        return `<circle cx="${(300 - Math.cos(a) * 54).toFixed(0)}" cy="${(272 + Math.sin(a) * 36).toFixed(0)}" r="6" fill="${['#ff5ab4', '#ffd23a', '#46c3ff', '#7ad04a'][i % 4]}" ${THIN}/>`;
      }).join('') +
      `<circle cx="300" cy="320" r="14" fill="#f4efe6" ${STROKE}/><path d="M300 306 L 300 334 M300 320 L 290 330 M300 320 L 310 330" stroke="${INK}" stroke-width="3"/>`) + '</g>',
    props: [
      // dreamcatcher (his tell: he fans himself with it when he's cooking)
      {
        id: 'dreamcatcher', hand: 'L', z: 6,
        box: [-60, -20, 120, 200],
        body: `<path d="M0 -6 L 0 30" stroke="#8a5a32" stroke-width="4"/><circle cx="0" cy="70" r="42" fill="none" stroke="#8a5a32" stroke-width="7"/><path d="M-30 40 L 30 100 M30 40 L -30 100 M-42 70 L 42 70 M0 28 L 0 112" stroke="#d9c7a8" stroke-width="2"/><path d="M-30 106 L -36 170 M0 112 L 0 186 M30 106 L 36 170" stroke="#8a5a32" stroke-width="3"/><ellipse cx="-36" cy="172" rx="7" ry="16" fill="#e0a030" ${THIN}/><ellipse cx="0" cy="188" rx="7" ry="16" fill="#46c3ff" ${THIN}/><ellipse cx="36" cy="172" rx="7" ry="16" fill="#ff5ab4" ${THIN}/>`,
      },
      // incense bundle, smoking
      {
        id: 'incense', hand: 'R', z: 6,
        box: [-40, -150, 80, 180],
        body: `<path d="M-6 10 L -10 -110 M0 10 L 0 -116 M6 10 L 10 -110" stroke="#7a3a2a" stroke-width="5" stroke-linecap="round"/><circle cx="-10" cy="-112" r="4" fill="#ff7a2a"/><circle cx="0" cy="-118" r="4" fill="#ff7a2a"/><circle cx="10" cy="-112" r="4" fill="#ff7a2a"/><path d="M0 -124 C -20 -134, 20 -140, 0 -150" stroke="#d8c8ff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>`,
      },
    ],
  });
}

// ------------------------------------------------------------------ Estelle
export function estelle(book) {
  const hair = '#f2f0ec';
  const curls = Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI * (1.05 + (i / 12) * 0.9);
    return `<circle cx="${(300 + Math.cos(a) * 96).toFixed(0)}" cy="${(150 + Math.sin(a) * 80).toFixed(0)}" r="${26 + (i % 3) * 4}" fill="${hair}" ${STROKE}/>`;
  }).join('');
  // Skeleton: skeletons/estelle.json. Tiny, in her plastic chair, feet dangling.
  body(book, 'estelle', {
    skin: '#f3cdb2', skinSh: '#dcae92', skinHi: '#ffe6d6',
    towel: '#ffd8e4', stripe: '#e0405a',
    noHipTowel: true,
    hairColor: hair, browColor: '#b0aaa0',
    hair: curls + `<ellipse cx="300" cy="104" rx="88" ry="44" fill="${hair}"/>` + Array.from({ length: 8 }, (_, i) => `<path d="M${236 + i * 18} 96 q 8 -12 16 0" stroke="#c8c2b8" stroke-width="4" fill="none"/>`).join(''),
    // enormous glasses + earrings
    overFace: {
      box: [196, 140, 210, 110],
      body: `<circle cx="262" cy="178" r="34" fill="#cfe8ff" fill-opacity="0.3" stroke="#b0306a" stroke-width="7"/><circle cx="338" cy="178" r="34" fill="#cfe8ff" fill-opacity="0.3" stroke="#b0306a" stroke-width="7"/><path d="M296 176 L 304 176" stroke="#b0306a" stroke-width="6"/><circle cx="206" cy="232" r="9" fill="#ffd23a" ${THIN}/><circle cx="394" cy="232" r="9" fill="#ffd23a" ${THIN}/>`,
    },
    // a towel wrap up to the armpits
    torsoExtra: (g) => {
      const t = g.top + 40, b = g.hip[1] + 14, w0 = g.hwAt(t) + 8, w1 = g.hwAt(b) + 12;
      return `<path d="M${g.CX - w0} ${t} C ${g.CX - w0 * 0.4} ${t - 10}, ${g.CX + w0 * 0.4} ${t - 10}, ${g.CX + w0} ${t} L ${g.CX + w1} ${b} C ${g.CX + w1 * 0.4} ${b + 10}, ${g.CX - w1 * 0.4} ${b + 10}, ${g.CX - w1} ${b} Z" fill="#ffd8e4" ${STROKE}/>` +
        `<path d="M${g.CX - w0 - 1} ${t + 12} C ${g.CX - w0 * 0.4} ${t + 2}, ${g.CX + w0 * 0.4} ${t + 2}, ${g.CX + w0 + 1} ${t + 12} L ${g.CX + w0 + 2} ${t + 24} C ${g.CX + w0 * 0.4} ${t + 14}, ${g.CX - w0 * 0.4} ${t + 14}, ${g.CX - w0 - 2} ${t + 24} Z" fill="#e0405a"/>` +
        `<path d="M${g.CX + w0 * 0.6} ${t + 4} C ${g.CX + w0 * 0.7} ${t + 40}, ${g.CX + w1 * 0.7} ${b - 30}, ${g.CX + w1 * 0.66} ${b + 4}" ${THIN} fill="none" opacity="0.5"/>`;
    },
    // the plastic chair she's sat in since 1974, behind her; its legs reach the bench, hers don't
    chair: (g) => {
      const seat = g.hip[1] + 8, floor = 812;
      const body = `
<path d="M196 ${seat} L 196 432 C 196 404, 404 404, 404 432 L 404 ${seat} Z" fill="#f4f4f0" ${STROKE}/>
<path d="M216 446 L 384 446 M216 486 L 384 486 M216 526 L 384 526 M216 566 L 384 566" stroke="#c8c8c0" stroke-width="6" stroke-linecap="round"/>
<path d="M214 ${seat + 20} L 206 ${floor} M386 ${seat + 20} L 394 ${floor}" stroke="#d8d8d0" stroke-width="14" stroke-linecap="round"/>
<path d="M192 ${seat + 18} L 172 ${floor} M408 ${seat + 18} L 428 ${floor}" stroke="#f4f4f0" stroke-width="18" stroke-linecap="round"/>
<path d="M192 ${seat + 18} L 172 ${floor} M408 ${seat + 18} L 428 ${floor}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
<rect x="180" y="${seat - 8}" width="240" height="30" rx="10" fill="#f4f4f0" ${STROKE}/>
<path d="M192 ${seat + 4} L 408 ${seat + 4}" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.9"/>`;
      return { box: [160, 398, 280, floor - 398 + 14], body };
    },
    props: [
      // the plastic cup of tea she brought in, against all the rules
      { id: 'cup', hand: 'R', z: 6, box: [-30, -40, 60, 70], body: `<path d="M-22 -30 L 22 -30 L 16 26 L -16 26 Z" fill="#f4f4f4" ${STROKE}/><rect x="-20" y="-24" width="40" height="10" fill="#c46a2a" opacity="0.8"/>` },
    ],
  });
}

// ------------------------------------------------------------------ hot-springs barrel sauna
export function barrel(book) {
  // the inside of a barrel: curved staves, a round back window onto redwoods
  const staves = Array.from({ length: 22 }, (_, i) => {
    const x = -100 + i * 44;
    return `<rect x="${x}" y="-160" width="44" height="1180" fill="${i % 2 ? '#c98b52' : '#bd7f48'}"/><path d="M${x} -160 L ${x} 1020" stroke="#8a5a32" stroke-width="3"/>`;
  }).join('');
  const shade = `<rect x="-100" y="-160" width="160" height="1180" fill="#000" opacity="0.18"/><rect x="660" y="-160" width="160" height="1180" fill="#000" opacity="0.18"/><path d="M-100 -160 C 200 40, 520 40, 820 -160 L 820 -160 Z" fill="#000" opacity="0.12"/>`;
  const bg = `<rect x="-100" y="-160" width="920" height="1720" fill="#bd7f48"/>${staves}${shade}${floor('#8a5a32', '#9a6838', '#5a3a1e')}`;
  const window = `<circle cx="360" cy="330" r="128" fill="#5a3a1e" ${STROKE}/><circle cx="360" cy="330" r="110" fill="#bfe6ff"/><path d="M262 360 L 300 260 L 330 360 Z M320 380 L 366 230 L 410 380 Z M396 370 L 430 280 L 462 370 Z" fill="#2f6b3a" ${THIN}/><path d="M250 400 C 300 380, 420 380, 470 400 L 470 440 L 250 440 Z" fill="#6ab0e0"/><circle cx="360" cy="330" r="110" fill="none" stroke="#5a3a1e" stroke-width="10"/><path d="M360 220 L 360 440 M250 330 L 470 330" stroke="#5a3a1e" stroke-width="8"/>`;
  const flagColors = ['#46c3ff', '#f4efe6', '#ff5a4a', '#7ad04a', '#ffd23a'];
  const flags = `<path d="M-60 150 C 140 230, 580 230, 780 150" stroke="#4e3020" stroke-width="3" fill="none"/>${Array.from({ length: 15 }, (_, i) => {
    const t = i / 14, x = -40 + t * 800, y = 150 + Math.sin(t * Math.PI) * 60;
    return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} L ${(x + 40).toFixed(0)} ${(y + 2).toFixed(0)} L ${(x + 38).toFixed(0)} ${(y + 50).toFixed(0)} L ${(x + 2).toFixed(0)} ${(y + 48).toFixed(0)} Z" fill="${flagColors[i % 5]}" ${THIN}/>`;
  }).join('')}`;
  const drum = `<ellipse cx="640" cy="600" rx="50" ry="16" fill="#f2e2c0" ${STROKE}/><path d="M590 600 L 600 690 C 620 700, 660 700, 680 690 L 690 600" fill="#a8452e" ${STROKE}/><path d="M600 620 L 680 680 M680 620 L 600 680" stroke="#f2e2c0" stroke-width="3"/>`;
  const stove = `<rect x="530" y="1030" width="220" height="250" rx="10" fill="#3a3a40" ${STROKE}/><rect x="580" y="1120" width="120" height="90" rx="8" fill="#1d1d22" ${STROKE}/><rect x="596" y="1140" width="88" height="54" fill="#ff7a2a" opacity="0.8"/><path d="M520 1030 C 540 960, 740 960, 760 1030 Z" fill="#55565c" ${STROKE}/>${stones()}`;
  book.venue('barrel', [
    { id: 'bg', box: [-100, -160, 920, 1720], body: bg, layer: 'back', z: 0 },
    { id: 'window', box: [226, 196, 268, 268], body: window, layer: 'back', z: 1 },
    { id: 'flags', box: [-70, 140, 880, 140], body: flags, layer: 'back', z: 2 },
    { id: 'drum', box: [584, 580, 112, 126], body: drum, layer: 'back', z: 2 },
    { id: 'thermo', box: [20, 280, 170, 100], body: thermo('80°C', '#7ad04a', '#2a2a30'), layer: 'back', z: 1 },
    { id: 'benchUpper', box: [-106, 722, 932, 142], body: benchUpper('#d9a066', '#b9783f', '#8a5a32'), layer: 'back', z: 3 },
    { id: 'benchLower', box: [-106, 924, 932, 182], body: benchLower('#d9a066', '#b9783f', '#8a5a32'), layer: 'mid', z: 2 },
    { id: 'stoveGlow', box: [510, 950, 260, 100], body: glow('#ff7a2a'), layer: 'front', z: 0 },
    { id: 'stove', box: [500, 940, 280, 360], body: stove, layer: 'front', z: 1 },
    { id: 'bucket', box: [420, 1104, 100, 116], body: woodBucket('#5a3a1e'), layer: 'front', z: 2 },
  ]);
}

// ------------------------------------------------------------------ Lower East Side schvitz
export function schvitz(book) {
  // cracked white subway tile with a blue band
  const tiles = Array.from({ length: 26 }, (_, r) =>
    Array.from({ length: 12 }, (_, c) => `<rect x="${-100 + c * 80 + (r % 2) * 40}" y="${-160 + r * 40}" width="78" height="38" fill="${r === 14 || r === 15 ? '#3a6fa8' : (r * 7 + c * 3) % 11 ? '#eceae2' : '#dcd8cc'}" stroke="#a8a49a" stroke-width="2"/>`).join(''),
  ).join('');
  const cracks = `<path d="M120 300 L 150 340 L 140 380 L 176 430 M150 340 L 190 352 M520 220 L 500 280 L 530 320 L 512 380 M640 560 L 610 600 L 630 650" stroke="#6b675e" stroke-width="3" fill="none"/>`;
  const bg = `<rect x="-100" y="-160" width="920" height="1720" fill="#eceae2"/>${tiles}${cracks}${floor('#7a7468', '#857f72', '#5a554c')}`;
  // the plastic chair she's sat in since 1974, on the top bench
  const sign = `<rect x="470" y="250" width="220" height="110" rx="6" fill="#fff8e0" ${STROKE}/><text x="580" y="290" font-family="Arial" font-weight="900" font-size="22" text-anchor="middle" fill="#c4271f">NO SPITTING</text><text x="580" y="318" font-family="Arial" font-weight="700" font-size="16" text-anchor="middle" fill="#2b1a14">NO CARD PLAYING</text><text x="580" y="342" font-family="Arial" font-size="14" text-anchor="middle" fill="#6b675e">— Mgmt, 1974</text>`;
  const radiator = `<rect x="20" y="560" width="150" height="120" rx="6" fill="#c8b89a" ${STROKE}/>${Array.from({ length: 7 }, (_, i) => `<rect x="${30 + i * 20}" y="570" width="12" height="100" rx="5" fill="#b0a080" ${THIN}/>`).join('')}`;
  // the radiator-hot rock oven: a brick box heaped with stones
  const stove = `<rect x="510" y="1040" width="260" height="240" fill="#8a3a2a" ${STROKE}/>${Array.from({ length: 8 }, (_, r) => Array.from({ length: 5 }, (_, c) => `<rect x="${512 + c * 52 + (r % 2) * 26}" y="${1042 + r * 30}" width="48" height="26" fill="${(r + c) % 3 ? '#9a4432' : '#7a3424'}"/>`).join('')).join('')}<rect x="590" y="1150" width="100" height="70" fill="#1d1612" ${STROKE}/><rect x="602" y="1166" width="76" height="44" fill="#ff5a1a" opacity="0.85"/><path d="M500 1040 C 530 950, 750 950, 780 1040 Z" fill="#6a6a6a" ${STROKE}/>${stones('#6a6c70', '#a0a2a6')}`;
  book.venue('schvitz', [
    { id: 'bg', box: [-100, -160, 920, 1720], body: bg, layer: 'back', z: 0 },
    { id: 'sign', box: [464, 244, 232, 122], body: sign, layer: 'back', z: 1 },
    { id: 'radiator', box: [14, 554, 162, 132], body: radiator, layer: 'back', z: 1 },
    { id: 'thermo', box: [20, 280, 170, 100], body: thermo('100°C'), layer: 'back', z: 1 },
    { id: 'benchUpper', box: [-106, 722, 932, 142], body: benchUpper('#a89a84', '#8a7c66', '#5a5040'), layer: 'back', z: 3 },
    { id: 'benchLower', box: [-106, 924, 932, 182], body: benchLower('#a89a84', '#8a7c66', '#5a5040'), layer: 'mid', z: 2 },
    { id: 'stoveGlow', box: [510, 950, 260, 100], body: glow('#ff5a1a'), layer: 'front', z: 0 },
    { id: 'stove', box: [490, 930, 300, 360], body: stove, layer: 'front', z: 1 },
    { id: 'bucket', box: [420, 1104, 100, 116], body: woodBucket('#3a6fa8'), layer: 'front', z: 2 },
  ]);
}
