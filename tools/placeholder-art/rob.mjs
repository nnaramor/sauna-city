import { INK, STROKE, THIN } from './lib.mjs';
import { body } from './body.mjs';

// Rob, sitting zipped into a square quilted silver steam tent with only his head out, and his screened back
// porch in North Carolina. Drawn from scratch in the game's style.

const SILVER = '#c9ced6', SILVER_SH = '#9ea5b0', SILVER_HI = '#eef1f5', ZIP = '#2f6fd6';

/** Diamond quilting stitched inside the rectangle x0..x1, y0..y1. */
function quilt(x0, x1, y0, y1, step = 52) {
  let s = '';
  const h = step / 2;
  for (let y = y0 + h; y + h <= y1; y += step)
    for (let x = x0; x + step <= x1; x += step) {
      s += `<path d="M${x} ${y} L ${x + h} ${y - h} L ${x + step} ${y} L ${x + h} ${y + h} Z" fill="none" stroke="${SILVER_SH}" stroke-width="2.5" stroke-dasharray="5 5"/>`;
    }
  return s;
}
const zipper = (x, y0, y1) => `<path d="M${x} ${y0} L ${x} ${y1}" stroke="${ZIP}" stroke-width="9"/>${Array.from({ length: Math.floor((y1 - y0) / 12) }, (_, i) => `<path d="M${x - 6} ${y0 + 6 + i * 12} L ${x + 6} ${y0 + 6 + i * 12}" stroke="#1d4a96" stroke-width="2.5"/>`).join('')}`;
/** A big blue WATER label with a drop, so his jug never reads as anything else. */
const waterLabel = (cx, cy, k) => `<g transform="translate(${cx} ${cy}) scale(${k})"><rect x="-32" y="-20" width="64" height="40" rx="6" fill="#2f6fd6" stroke="${INK}" stroke-width="3"/><path d="M-20 -12 C -14 -4, -10 2, -10 6 A 10 10 0 0 1 -30 6 C -30 2, -26 -4, -20 -12 Z" fill="#bfe8ff"/><text x="9" y="7" font-family="Arial" font-weight="900" font-size="15" text-anchor="middle" fill="#fff">H₂O</text></g>`;
const pull = (x, y) => `<rect x="${x - 7}" y="${y}" width="14" height="26" rx="4" fill="#d8dce2" ${THIN}/><circle cx="${x}" cy="${y + 18}" r="3" fill="${INK}"/>`;

/** Stubble: a grey shadow over the jaw and upper lip, flecked, heaviest on the chin (head space). */
function stubble() {
  const jaw = 'M212 198 C 214 252, 252 288, 300 290 C 348 288, 386 252, 388 198 C 372 214, 352 216, 334 208 C 318 218, 282 218, 266 208 C 248 216, 228 214, 212 198 Z';
  let flecks = '';
  // deterministic scatter: a golden-angle spiral clipped to the jaw band
  for (let i = 0; i < 420; i++) {
    const r = Math.sqrt(i / 420), t = i * 2.39996;
    const x = 300 + 96 * r * Math.cos(t), y = 236 + 62 * r * Math.sin(t);
    const inJaw = y > 208 && ((x - 300) / 88) ** 2 + ((y - 214) / 76) ** 2 < 1;
    if (inJaw) flecks += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.6 + (i % 3) * 0.5).toFixed(1)}" fill="#8f8a84" opacity="0.75"/>`;
  }
  const goatee = 'M262 248 C 270 282, 286 290, 300 290 C 314 290, 330 282, 338 248 C 326 262, 314 268, 300 268 C 286 268, 274 262, 262 248 Z';
  return `<path d="${jaw}" fill="#b8b2ab" opacity="0.38"/>${flecks}<path d="${goatee}" fill="#e4e0da" opacity="0.85"/>` +
    `<path d="M270 216 C 284 210, 316 210, 330 216 L 332 224 C 316 218, 284 218, 268 224 Z" fill="#d6d1ca" opacity="0.9"/>`;
}
/** Age lines: forehead, crow's feet, under-eye bags, the folds from nose to mouth (head space). */
const AGE = `<g fill="none" stroke="#b07c5a" stroke-width="3" stroke-linecap="round" opacity="0.75">
<path d="M256 104 C 280 98, 320 98, 344 104 M264 120 C 284 115, 316 115, 336 120"/>
<path d="M236 168 L 226 164 M236 178 L 224 178 M236 188 L 226 192 M364 168 L 374 164 M364 178 L 376 178 M364 188 L 374 192"/>
<path d="M250 198 C 260 204, 272 204, 280 199 M320 199 C 328 204, 340 204, 350 198"/>
<path d="M282 204 C 268 214, 262 228, 264 244 M318 204 C 332 214, 338 228, 336 244"/></g>`;

export function rob(book) {
  // ---- tent, upper half (moves with the torso): a square box, the top sloping up to a collar
  // cinched round his neck. He's sitting inside, so the box is about as tall as it is wide.
  const top = `
<path d="M110 504 C 110 482, 124 474, 150 470 L 246 452 L 354 452 L 450 470 C 476 474, 490 482, 490 504 L 492 640 L 108 640 Z" fill="${SILVER}"/>
<path d="M108 640 L 110 504 C 110 482, 124 474, 150 470 L 246 452 L 354 452 L 450 470 C 476 474, 490 482, 490 504 L 492 640" fill="none" ${STROKE}/>
<path d="M444 476 C 474 482, 490 490, 490 510 L 492 640 L 440 640 C 448 590, 452 530, 444 476 Z" fill="${SILVER_SH}" opacity="0.7"/>
${quilt(124, 476, 488, 640)}
<path d="M140 492 C 170 478, 210 470, 244 466" stroke="${SILVER_HI}" stroke-width="12" fill="none" stroke-linecap="round" opacity="0.9"/>
<path d="M132 520 L 132 620" stroke="${SILVER_HI}" stroke-width="8" stroke-linecap="round" opacity="0.6"/>
<path d="M110 504 C 110 482, 124 474, 150 470 L 246 452 L 354 452 L 450 470 C 476 474, 490 482, 490 504" fill="none" stroke="${ZIP}" stroke-width="10"/>
<path d="M112 504 L 108 640 M488 504 L 492 640" stroke="${ZIP}" stroke-width="8"/>
<path d="M300 470 C 350 486, 380 520, 372 600" fill="none" stroke="${ZIP}" stroke-width="5"/>
<ellipse cx="300" cy="456" rx="60" ry="15" fill="${ZIP}" ${STROKE}/>
<path d="M252 454 C 272 463, 328 463, 348 454" stroke="#1d4a96" stroke-width="4" fill="none"/>
${zipper(300, 470, 640)}${pull(300, 482)}`;
  // ---- tent, lower half (stays put): the box down to the deck, the hose out the side
  const bottom = `
<path d="M108 600 L 492 600 L 498 808 L 102 808 Z" fill="${SILVER}" ${STROKE}/>
<path d="M440 600 L 492 600 L 498 808 L 448 808 Z" fill="${SILVER_SH}" opacity="0.7"/>
${quilt(122, 478, 600, 800)}
<path d="M102 808 L 498 808" stroke="${ZIP}" stroke-width="12"/>
<path d="M108 600 L 102 808 M492 600 L 498 808" stroke="${ZIP}" stroke-width="8"/>
${zipper(300, 600, 800)}
<path d="M492 700 C 546 700, 566 740, 566 800" stroke="#5c6066" stroke-width="22" fill="none" stroke-linecap="round"/>
${Array.from({ length: 7 }, (_, i) => { const t = i / 6; const x = 498 + 60 * Math.sin(t * 1.5), y = 700 + 100 * (1 - Math.cos(t * 1.5)); return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="11" fill="none" stroke="#8a8f96" stroke-width="3"/>`; }).join('')}
<rect x="478" y="684" width="28" height="34" rx="6" fill="#d8dce2" ${THIN}/>`;

  const skin = '#f0c2a0';
  // Skeleton: skeletons/rob.json. The tent is his body; one arm comes out of it.
  body(book, 'rob', {
    skin, skinSh: '#d49e7c', skinHi: '#fff0e0',
    towel: SILVER, stripe: ZIP,
    browColor: '#b5aca2',
    // bald, with a good shine and a grey fringe of stubble over the ears
    hair:
      `<ellipse cx="262" cy="86" rx="32" ry="14" fill="#fff" opacity="0.7" transform="rotate(-20 262 86)"/><ellipse cx="318" cy="74" rx="10" ry="6" fill="#fff" opacity="0.55"/>` +
      `<path d="M212 140 C 210 170, 214 194, 222 208 M388 140 C 390 170, 386 194, 378 208" stroke="#b9b3ac" stroke-width="12" stroke-linecap="round" opacity="0.85" fill="none"/>` + AGE,
    beard: stubble(),
    torsoBody: () => top,
    torsoBox: [96, 434, 408, 220],
    legsBody: () => bottom,
    legsBox: [92, 586, 498, 236],
    armsHidden: ['L', 'R'],
    mouthBox: [240, 206, 120, 124],
    // He never stops grinning: the "neutral" mouths are all smiles. The tongue is his signature.
    mouths: {
      smirk: `<path d="M256 224 C 280 232, 320 232, 344 224 C 340 252, 318 262, 300 262 C 282 262, 260 252, 256 224 Z" fill="#fff" ${STROKE}/><path d="M262 238 C 286 244, 314 244, 338 238" ${THIN} fill="none"/>`,
      flat: `<path d="M262 228 C 282 246, 318 246, 338 228" fill="none" ${STROKE}/>`,
      tongue: `<path d="M254 220 C 280 214, 320 214, 346 220 C 344 250, 324 264, 300 264 C 276 264, 256 250, 254 220 Z" fill="#7a2a22" ${STROKE}/>` +
        `<path d="M262 222 L 338 222 L 334 234 L 266 234 Z" fill="#fff"/><path d="M286 222 L 286 233 M300 222 L 300 234 M314 222 L 314 233" stroke="#d8d0c8" stroke-width="2"/>` +
        `<path d="M272 240 C 268 284, 278 322, 300 324 C 322 322, 332 284, 328 240 C 318 246, 282 246, 272 240 Z" fill="#e8737c" ${STROKE}/>` +
        `<path d="M300 252 L 300 300" stroke="#b8454f" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="286" cy="272" rx="6" ry="12" fill="#fff" opacity="0.45"/>`,
    },
    props: [
      {
        id: 'jug', hand: 'R', z: 6,
        box: [-46, -40, 92, 150],
        body: `<path d="M-34 -6 L 34 -6 L 38 100 C 38 108, -38 108, -38 100 Z" fill="#dff1ff" fill-opacity="0.85" ${STROKE}/><rect x="-36" y="30" width="72" height="70" fill="#7fc4e8" opacity="0.55"/><path d="M-30 10 L 30 10 M-32 60 L 32 60" ${THIN} opacity="0.4"/><rect x="-14" y="-30" width="22" height="26" rx="4" fill="#2f6fd6" ${STROKE}/><path d="M14 -4 C 34 -4, 34 30, 20 34" stroke="${INK}" stroke-width="6" fill="none"/><path d="M-26 24 L -26 90" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>${waterLabel(0, 62, 1)}`,
      },
    ],
  });
}

// ------------------------------------------------------------------ the back porch
const sidingRows = (x0, x1, y0, y1) => Array.from({ length: Math.ceil((y1 - y0) / 34) }, (_, i) => `<rect x="${x0}" y="${y0 + i * 34}" width="${x1 - x0}" height="34" fill="${i % 2 ? '#cfd4d8' : '#c8cdd2'}"/><path d="M${x0} ${y0 + i * 34 + 33} L ${x1} ${y0 + i * 34 + 33}" stroke="#a9b0b6" stroke-width="3"/>`).join('');
const porchWindow = (x, y, w, h) => `<rect x="${x - 12}" y="${y - 12}" width="${w + 24}" height="${h + 24}" fill="#fbfbf8" ${STROKE}/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#3e4a52"/><path d="M${x} ${y + h * 0.55} C ${x + w * 0.3} ${y + h * 0.45}, ${x + w * 0.7} ${y + h * 0.6}, ${x + w} ${y + h * 0.5} L ${x + w} ${y + h} L ${x} ${y + h} Z" fill="#56636b"/><path d="M${x + w / 2} ${y} L ${x + w / 2} ${y + h} M${x} ${y + h / 2} L ${x + w} ${y + h / 2}" stroke="#fbfbf8" stroke-width="9"/><path d="M${x + 10} ${y + 10} L ${x + w * 0.3} ${y + 10} L ${x + 10} ${y + h * 0.3} Z" fill="#fff" opacity="0.25"/><rect x="${x - 20}" y="${y + h + 10}" width="${w + 40}" height="14" fill="#fbfbf8" ${THIN}/>`;

export function porch(book) {
  const bg = `<rect x="-100" y="-160" width="920" height="1720" fill="#c8cdd2"/>
${sidingRows(-100, 820, 100, 740)}
<rect x="-100" y="-160" width="920" height="260" fill="#efe9dc"/>${Array.from({ length: 24 }, (_, i) => `<path d="M${-100 + i * 40} -160 L ${-100 + i * 40} 100" stroke="#ddd5c4" stroke-width="3"/>`).join('')}
<rect x="-100" y="92" width="920" height="22" fill="#fbfbf8" ${STROKE}/>
${porchWindow(-60, 250, 110, 200)}${porchWindow(110, 250, 110, 200)}
<rect x="-100" y="730" width="920" height="830" fill="#a4784e"/>${Array.from({ length: 22 }, (_, i) => `<rect x="-100" y="${740 + i * 38}" width="920" height="30" fill="${i % 2 ? '#b0855a' : '#a97e53'}"/><path d="M-100 ${770 + i * 38} L 820 ${770 + i * 38}" stroke="#6e4c2e" stroke-width="3"/>`).join('')}
<rect x="-100" y="720" width="920" height="20" fill="#fbfbf8" ${THIN}/>`;
  // screen door on the right, white trim, a glimpse of the dark house inside
  const door = `<rect x="560" y="214" width="196" height="520" fill="#fbfbf8" ${STROKE}/><rect x="580" y="234" width="156" height="480" fill="#4a5560"/><rect x="580" y="234" width="156" height="480" fill="url(#mesh)"/><path d="M580 450 L 736 450" stroke="#fbfbf8" stroke-width="16"/><rect x="580" y="560" width="156" height="154" fill="#fbfbf8" opacity="0.92"/><path d="M596 580 L 720 580 L 720 694 L 596 694 Z" fill="none" ${THIN}/><circle cx="596" cy="470" r="7" fill="#c9a24a" ${THIN}/>`;
  const doorDefs = `<pattern id="mesh" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0 L 8 0 M0 0 L 0 8" stroke="#6a7682" stroke-width="1.5"/></pattern>`;
  // towels on hooks between the windows and the door
  const towels = [[468, '#fbfbf8'], [516, '#7fb3e0']].map(([x, c]) => `<circle cx="${x}" cy="300" r="7" fill="#5a5f66" ${THIN}/><path d="M${x - 24} 306 C ${x - 10} 296, ${x + 10} 296, ${x + 24} 306 L ${x + 28} 450 C ${x + 10} 440, ${x - 10} 460, ${x - 28} 450 Z" fill="${c}" ${STROKE}/><path d="M${x - 26} 420 L ${x + 26} 420" stroke="#2f6fd6" stroke-width="5" opacity="0.6"/>`).join('');
  // a hanging moon chime on the left
  const chime = `<path d="M40 114 L 40 160" stroke="${INK}" stroke-width="3"/><path d="M14 160 C 14 210, 66 230, 90 200 C 60 210, 34 190, 42 158 Z" fill="#e8c860" ${STROKE}/><circle cx="40" cy="186" r="4" fill="${INK}"/>${[-8, 10, 28, 46].map((dx, i) => `<path d="M${30 + dx} 205 L ${30 + dx} 226" stroke="${INK}" stroke-width="2"/><rect x="${25 + dx}" y="226" width="10" height="${60 + i * 14}" rx="4" fill="#d0d4da" ${THIN}/>`).join('')}`;
  // string lights swagging along the ceiling
  const bulbs = (on) => Array.from({ length: 13 }, (_, i) => {
    const x = -80 + i * 75, y = 30 + 26 * Math.sin((i / 12) * Math.PI * 3) ** 2;
    return on ? `<circle cx="${x}" cy="${y + 18}" r="18" fill="#ffe9a0" opacity="0.55"/>` : `<rect x="${x - 4}" y="${y}" width="8" height="8" fill="${INK}"/><ellipse cx="${x}" cy="${y + 18}" rx="8" ry="11" fill="#fff3c4" ${THIN}/>`;
  }).join('');
  const wire = `<path d="M-100 34 ${Array.from({ length: 37 }, (_, i) => { const x = -100 + i * 25; const y = 30 + 26 * Math.sin(((x + 80) / 900) * Math.PI * 3) ** 2; return `L ${x} ${y.toFixed(0)}`; }).join(' ')}" fill="none" stroke="${INK}" stroke-width="3"/>`;
  // ceiling fan: rod, motor and light; the blades are their own sprite so they can spin
  const fan = `<path d="M360 100 L 360 150" stroke="#5a3a22" stroke-width="10"/><ellipse cx="360" cy="160" rx="54" ry="20" fill="#6b4a32" ${STROKE}/><path d="M318 168 L 402 168 L 392 190 L 328 190 Z" fill="#7a5a3a" ${STROKE}/><path d="M334 190 C 334 222, 386 222, 386 190 Z" fill="#fff6d8" ${STROKE}/><path d="M360 222 L 360 260" stroke="#c9a24a" stroke-width="3"/><circle cx="360" cy="264" r="5" fill="#c9a24a"/>`;
  const blade = (a) => `<g transform="rotate(${a} 230 230)"><path d="M230 216 C 300 200, 400 196, 450 210 C 456 222, 456 238, 450 250 C 400 264, 300 260, 230 244 Z" fill="#9a6a3e" ${STROKE}/><path d="M250 230 L 440 230" stroke="#b98652" stroke-width="5"/></g>`;
  const blades = `${[0, 90, 180, 270].map(blade).join('')}<circle cx="230" cy="230" r="30" fill="#6b4a32" ${STROKE}/>`;
  // black rocking chair with a paisley cushion, off to the left on the deck
  const paisley = Array.from({ length: 6 }, (_, i) => `<path d="M${-28 + (i % 3) * 52} ${590 + Math.floor(i / 3) * 40} c 10 -14, 26 -6, 20 8 c -4 10, -16 12, -22 4" fill="${['#e0a030', '#c04a6a', '#3a8a7a'][i % 3]}" stroke="${INK}" stroke-width="2"/>`).join('');
  const rocker = `<path d="M-40 500 L -30 760 M130 500 L 120 760" stroke="#1d1d22" stroke-width="16" stroke-linecap="round"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${-30 + i * 30} 510 L ${-26 + i * 30} 640" stroke="#1d1d22" stroke-width="9"/>`).join('')}<path d="M-46 500 C 0 486, 90 486, 136 500" stroke="#1d1d22" stroke-width="18" stroke-linecap="round" fill="none"/>
<path d="M-50 640 L 140 640 L 136 690 L -46 690 Z" fill="#d86a3a" ${STROKE}/>${paisley.replace(/590/g, '650').replace(/630/g, '668')}
<path d="M-70 780 C -20 800, 100 800, 160 772" stroke="#1d1d22" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-40 690 L -40 780 M120 690 L 120 776" stroke="#1d1d22" stroke-width="12"/>`;
  // the deck the tent sits on, and a white porch bench you sit on
  const benchUpper = `<rect x="-106" y="836" width="932" height="20" fill="#8a6440" opacity="0.35"/>`;
  const benchLower = `<rect x="-100" y="930" width="920" height="40" fill="#fbfbf8" ${STROKE}/><path d="M-100 944 L 820 944" stroke="#dfe3e6" stroke-width="5"/><rect x="-100" y="970" width="920" height="60" fill="#e4e7ea" ${STROKE}/><rect x="40" y="1030" width="34" height="70" fill="#cfd4d8" ${STROKE}/><rect x="646" y="1030" width="34" height="70" fill="#cfd4d8" ${STROKE}/>`;
  // the "stove": a blue bucket steamer, hose snaking off toward the tent
  const steamer = `<path d="M560 1040 L 740 1040 L 724 1250 L 576 1250 Z" fill="#2f7fd6" ${STROKE}/><path d="M566 1080 L 734 1080 M572 1200 L 728 1200" stroke="#1d5aa6" stroke-width="8"/><ellipse cx="650" cy="1040" rx="90" ry="22" fill="#5aa0e8" ${STROKE}/><rect x="610" y="1010" width="80" height="34" rx="8" fill="#e6e8ea" ${STROKE}/><circle cx="676" cy="1027" r="6" fill="#ff4a3a"/><path d="M620 1020 C 560 980, 520 1000, 500 940" stroke="#5c6066" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M620 1020 C 560 980, 520 1000, 500 940" stroke="#8a8f96" stroke-width="6" stroke-dasharray="4 10" fill="none"/><text x="650" y="1150" font-family="Arial" font-weight="900" font-size="26" text-anchor="middle" fill="#fff">STEAM</text>`;
  const steamGlow = `<ellipse cx="640" cy="1000" rx="120" ry="40" fill="#e6f4ff"/>`;
  // gallon of water and a stack of folded towels at your feet
  const jug = `<path d="M440 1120 L 500 1120 L 504 1214 C 504 1222, 436 1222, 436 1214 Z" fill="#dff1ff" fill-opacity="0.9" ${STROKE}/><rect x="438" y="1150" width="64" height="64" fill="#7fc4e8" opacity="0.5"/><rect x="460" y="1098" width="18" height="24" rx="4" fill="#2f6fd6" ${STROKE}/><path d="M480 1122 C 500 1122, 500 1152, 488 1156" stroke="${INK}" stroke-width="5" fill="none"/>${waterLabel(470, 1176, 0.9)}`;
  const towelStack = `${[0, 1, 2].map((i) => `<rect x="-40" y="${1170 - i * 26}" width="150" height="28" rx="12" fill="${i === 1 ? '#f0f2f4' : '#fbfbf8'}" ${STROKE}/>`).join('')}`;

  book.venue('porch', [
    { id: 'bg', box: [-100, -160, 920, 1720], body: bg, layer: 'back', z: 0 },
    { id: 'door', box: [550, 204, 216, 540], body: door, defs: doorDefs, layer: 'back', z: 1 },
    { id: 'towels', box: [430, 286, 120, 180], body: towels, layer: 'back', z: 1 },
    { id: 'chime', box: [0, 108, 100, 290], body: chime, layer: 'back', z: 1 },
    { id: 'wire', box: [-104, 20, 928, 70], body: wire + bulbs(false), layer: 'back', z: 2 },
    { id: 'bulbGlow', box: [-104, 26, 928, 70], body: bulbs(true), layer: 'back', z: 2 },
    { id: 'fan', box: [300, 94, 120, 176], body: fan, layer: 'back', z: 3 },
    { id: 'fanBlades', box: [0, 0, 460, 460], body: blades, layer: 'back', z: 4, anchor: [0.5, 0.5] },
    { id: 'rocker', box: [-80, 476, 250, 330], body: rocker, layer: 'back', z: 3 },
    { id: 'benchUpper', box: [-106, 830, 932, 30], body: benchUpper, layer: 'back', z: 3 },
    { id: 'benchLower', box: [-106, 924, 932, 182], body: benchLower, layer: 'mid', z: 2 },
    { id: 'stoveGlow', box: [510, 950, 260, 100], body: steamGlow, layer: 'front', z: 0 },
    { id: 'stove', box: [480, 920, 280, 340], body: steamer, layer: 'front', z: 1 },
    { id: 'bucket', box: [426, 1090, 90, 140], body: jug, layer: 'front', z: 2 },
    { id: 'towelStack', box: [-50, 1110, 170, 100], body: towelStack, layer: 'front', z: 2 },
  ]);
}

// ------------------------------------------------------------------ fx: mosquito, bbq smoke, the text-message photo
export function fxRob(book) {
  book.fx('mosquito', [0, 0, 120, 100], `<ellipse cx="38" cy="30" rx="30" ry="14" fill="#dff1ff" fill-opacity="0.7" ${THIN} transform="rotate(-25 38 30)"/><ellipse cx="82" cy="30" rx="30" ry="14" fill="#dff1ff" fill-opacity="0.7" ${THIN} transform="rotate(25 82 30)"/><ellipse cx="60" cy="56" rx="12" ry="24" fill="#3a3a40" ${STROKE}/><circle cx="60" cy="30" r="10" fill="#2a2a30" ${STROKE}/><path d="M60 22 L 60 4" stroke="${INK}" stroke-width="3"/><path d="M50 62 L 30 90 M70 62 L 90 90 M52 50 L 26 68 M68 50 L 94 68" stroke="${INK}" stroke-width="3" fill="none"/><circle cx="56" cy="28" r="3" fill="#ff4a3a"/><circle cx="64" cy="28" r="3" fill="#ff4a3a"/>`);
  book.fx('bbqSmoke', [0, 0, 260, 200], `<ellipse cx="80" cy="140" rx="70" ry="44" fill="#d9d2c6" opacity="0.85"/><ellipse cx="150" cy="100" rx="80" ry="54" fill="#e6dfd2" opacity="0.85"/><ellipse cx="200" cy="60" rx="54" ry="40" fill="#efe9de" opacity="0.8"/><path d="M60 120 C 90 100, 110 130, 140 110 M150 80 C 170 70, 190 90, 210 70" stroke="#b8a890" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  book.fx('robPhoto', [0, 0, 400, 300], robPhoto());
}

/** The "Sauna city baby." photo for the text-message intro: a little cartoon of the porch. */
function robPhoto() {
  return `<rect width="400" height="300" fill="#c8cdd2"/>${sidingRows(0, 400, 40, 230)}<rect width="400" height="40" fill="#efe9dc"/><path d="M0 40 L 400 40" stroke="#fbfbf8" stroke-width="8"/>
<path d="M0 16 C 60 34, 120 34, 200 18 C 280 34, 340 34, 400 16" stroke="${INK}" stroke-width="2" fill="none"/>${[30, 90, 150, 250, 310, 370].map((x) => `<ellipse cx="${x}" cy="${x < 200 ? 30 : 30}" rx="5" ry="7" fill="#fff3c4" stroke="${INK}" stroke-width="2"/>`).join('')}
<rect x="10" y="80" width="60" height="90" fill="#fbfbf8" stroke="${INK}" stroke-width="3"/><rect x="18" y="88" width="44" height="74" fill="#3e4a52"/><rect x="300" y="70" width="90" height="170" fill="#fbfbf8" stroke="${INK}" stroke-width="3"/><rect x="310" y="80" width="70" height="150" fill="#4a5560"/>
<rect x="0" y="230" width="400" height="70" fill="#a97e53"/>${[0, 1].map((i) => `<path d="M0 ${248 + i * 22} L 400 ${248 + i * 22}" stroke="#6e4c2e" stroke-width="2"/>`).join('')}
<path d="M200 44 L 200 56" stroke="#5a3a22" stroke-width="4"/><ellipse cx="200" cy="58" rx="70" ry="8" fill="#9a6a3e" stroke="${INK}" stroke-width="2"/>
<g transform="translate(200 175) scale(0.36) translate(-300 -560)">
<path d="M110 504 C 110 482, 124 474, 150 470 L 246 452 L 354 452 L 450 470 C 476 474, 490 482, 490 504 L 498 808 L 102 808 Z" fill="${SILVER}" ${STROKE}/>${quilt(124, 476, 488, 800)}<path d="M300 470 L 300 800" stroke="${ZIP}" stroke-width="9"/><path d="M102 808 L 498 808" stroke="${ZIP}" stroke-width="12"/><ellipse cx="300" cy="456" rx="60" ry="15" fill="${ZIP}" ${STROKE}/>
<g transform="translate(0 185)">
<ellipse cx="208" cy="184" rx="17" ry="26" fill="#f0c2a0" ${STROKE}/><ellipse cx="392" cy="184" rx="17" ry="26" fill="#f0c2a0" ${STROKE}/>
<path d="M214 122 C 214 80, 258 62, 300 62 C 342 62, 386 80, 386 122 L 392 204 C 392 252, 352 288, 300 288 C 248 288, 208 252, 208 204 Z" fill="#f0c2a0" ${STROKE}/><ellipse cx="262" cy="92" rx="34" ry="16" fill="#fff" opacity="0.75" transform="rotate(-20 262 92)"/>${stubble()}
<path d="M244 182 C 254 172, 274 172, 284 182 M316 182 C 326 172, 346 172, 356 182" fill="none" ${STROKE}/>
<path d="M256 224 C 280 232, 320 232, 344 224 C 340 252, 318 262, 300 262 C 282 262, 260 252, 256 224 Z" fill="#fff" ${STROKE}/><path d="M300 166 C 292 192, 284 204, 296 212 C 304 216, 314 212, 314 204" fill="none" ${STROKE}/>
</g>
</g>
<rect x="20" y="236" width="40" height="44" rx="6" fill="#2f7fd6" stroke="${INK}" stroke-width="3"/><path d="M60 250 C 90 240, 100 260, 120 250" stroke="#5c6066" stroke-width="6" fill="none"/><path d="M340 250 L 366 250 L 368 290 L 338 290 Z" fill="#dff1ff" stroke="${INK}" stroke-width="3"/>${waterLabel(353, 274, 0.35)}`;
}
