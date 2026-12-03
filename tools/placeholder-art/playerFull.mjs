import { INK, STROKE, THIN, drop } from './lib.mjs';
// Full-body three-quarter view of the player: used for the creator preview and locker room, not in bouts.

// The player: seated on the lower bench, seen from behind and to the right at a three-quarter
// angle, looking up and to the right at the opponent. Character space 520 × 720, seat at (250, 430).
//
// Skin and hair are drawn in neutral light tones and TINTED at runtime (manifest `tint: "skin"`
// or `"hair"`), so one set of art covers every skin tone and hair colour from the player creator.
// Cloth, props and the face are not tinted.

const S = '#ffffff'; // skin base (tinted)
const SS = '#d6d6d6'; // skin shade (tinted)
const SSS = '#b8b8b8'; // deep shade (tinted)
const H = '#ffffff'; // hair base (tinted)
const HS = '#c4c4c4'; // hair shade (tinted)
const TOWEL = '#f4efe6';
const TOWEL_SH = '#d9d0c0';
const STRIPE = '#e0a030';

// ------------------------------------------------------------------ body
// Far (left) leg sits behind, a little higher; near (right) leg in front.
const leg = (dx, dy, shade) => `
<path d="M${200 + dx} ${398 + dy} C ${260 + dx} ${380 + dy}, ${340 + dx} ${370 + dy}, ${392 + dx} ${378 + dy} C ${426 + dx} ${384 + dy}, ${432 + dx} ${420 + dy}, ${418 + dx} ${446 + dy}
  L ${430 + dx} ${628 + dy} L ${380 + dx} ${636 + dy} L ${368 + dx} ${448 + dy} C ${320 + dx} ${450 + dy}, ${250 + dx} ${458 + dy}, ${210 + dx} ${462 + dy} Z" fill="${shade}" ${STROKE}/>
<path d="M${370 + dx} ${628 + dy} C ${372 + dx} ${616 + dy}, ${430 + dx} ${612 + dy}, ${440 + dx} ${622 + dy} C ${486 + dx} ${632 + dy}, ${500 + dx} ${650 + dy}, ${494 + dx} ${664 + dy} L ${372 + dx} ${664 + dy} C ${364 + dx} ${652 + dy}, ${364 + dx} ${640 + dy}, ${370 + dx} ${628 + dy} Z" fill="${shade}" ${STROKE}/>
<path d="M${386 + dx} ${470 + dy} C ${392 + dx} ${520 + dy}, ${396 + dx} ${570 + dy}, ${400 + dx} ${616 + dy}" ${THIN} fill="none" opacity="0.35"/>`;
const legs = leg(-34, -22, SS) + leg(0, 0, S) + `<path d="M418 446 L 430 628 L 412 630 L 404 452 Z" fill="${SS}" opacity="0.8"/>`;

const flipflops = [
  [-34, -22],
  [0, 0],
]
  .map(([dx, dy]) => `<path d="M${364 + dx} ${662 + dy} L ${502 + dx} ${662 + dy} C ${510 + dx} ${662 + dy}, ${512 + dx} ${676 + dy}, ${502 + dx} ${678 + dy} L ${364 + dx} ${678 + dy} C ${356 + dx} ${676 + dy}, ${356 + dx} ${662 + dy}, ${364 + dx} ${662 + dy} Z" fill="#2f7fd6" ${THIN}/><path d="M${408 + dx} ${662 + dy} L ${420 + dx} ${636 + dy} L ${444 + dx} ${660 + dy}" stroke="#ffd23a" stroke-width="6" fill="none" stroke-linecap="round"/>`)
  .join('');

const torsoBody = (f) => {
  // back three-quarter: near (right) shoulder at screen right, spine left of centre
  const sh = f ? [168, 330] : [150, 342];
  const waist = f ? [184, 318] : [180, 316];
  const hip = f ? [170, 338] : [176, 322];
  return `
<path d="M${sh[0]} 218 C ${sh[0] + 30} 196, ${sh[1] - 40} 192, ${sh[1]} 214 C ${sh[1] + 18} 236, ${sh[1] + 8} 290, ${waist[1] + 2} 340
  C ${waist[1] - 6} 380, ${hip[1]} 410, ${hip[1]} 438 L ${hip[0]} 438 C ${hip[0] + 2} 404, ${waist[0] - 8} 376, ${waist[0] - 10} 340 C ${sh[0] - 14} 290, ${sh[0] - 20} 240, ${sh[0]} 218 Z" fill="${S}" ${STROKE}/>
<path d="M${sh[1]} 214 C ${sh[1] + 18} 236, ${sh[1] + 8} 290, ${waist[1] + 2} 340 C ${waist[1] - 6} 380, ${hip[1]} 410, ${hip[1]} 438 L ${hip[1] - 30} 438 C ${hip[1] - 26} 400, ${waist[1] - 24} 360, ${waist[1] - 14} 320 C ${sh[1] - 14} 280, ${sh[1] - 16} 250, ${sh[1]} 214 Z" fill="${SS}" opacity="0.9"/>
<path d="M228 226 C 224 280, 226 340, 236 420" ${THIN} fill="none" opacity="0.4"/>
<path d="M182 248 C 196 278, 212 290, 220 292 M300 246 C 286 276, 268 288, 258 290" ${THIN} fill="none" opacity="0.35"/>
${f ? '' : `<path d="M196 372 C 210 380, 250 382, 276 374" ${THIN} fill="none" opacity="0.25"/>`}`;
};

const towelWaist = `
<path d="M166 384 C 220 400, 300 398, 336 380 L 358 404 C 380 400, 410 392, 424 396 L 430 460 C 380 470, 300 478, 236 476 C 200 476, 172 468, 160 456 Z" fill="${TOWEL}" ${STROKE}/>
<path d="M164 412 C 220 424, 300 424, 344 406 L 348 424 C 300 444, 220 444, 162 432 Z" fill="${STRIPE}"/>
<path d="M300 400 C 306 420, 310 446, 306 474" ${THIN} fill="none" opacity="0.45"/>
<path d="M160 456 C 172 468, 200 476, 236 476 L 236 466 C 204 464, 180 458, 166 446 Z" fill="${TOWEL_SH}"/>`;
const towelWrap = `
<path d="M160 268 C 210 282, 300 282, 344 264 C 350 300, 346 350, 336 380 L 358 404 C 380 400, 410 392, 424 396 L 430 468 C 380 478, 300 486, 236 484 C 196 484, 166 474, 156 462 C 150 400, 152 320, 160 268 Z" fill="${TOWEL}" ${STROKE}/>
<path d="M160 296 C 210 310, 300 310, 346 292 L 346 310 C 300 326, 210 326, 160 314 Z" fill="${STRIPE}"/>
<path d="M300 288 C 312 340, 314 410, 306 482" ${THIN} fill="none" opacity="0.45"/>
<path d="M330 270 C 340 276, 344 284, 340 292 L 320 286 Z" fill="${TOWEL_SH}" ${THIN}/>`;

// ------------------------------------------------------------------ head (lost profile, facing up-right)
const head = `
<path d="M216 200 L 286 200 L 290 238 L 212 238 Z" fill="${S}"/><path d="M216 200 L 212 238 M286 200 L 290 238" ${STROKE} fill="none"/>
<path d="M256 20 C 316 18, 352 56, 356 100 C 358 112, 366 120, 370 130 C 372 138, 362 142, 356 144 C 354 156, 350 170, 340 182 C 324 202, 294 216, 262 216 C 206 216, 168 178, 168 118 C 168 60, 204 22, 256 20 Z" fill="${S}" ${STROKE}/>
<path d="M168 118 C 168 178, 206 216, 262 216 C 236 206, 196 182, 186 120 C 182 90, 190 56, 214 34 C 186 50, 168 82, 168 118 Z" fill="${SS}" opacity="0.9"/>
<path d="M330 110 C 340 104, 352 104, 356 100" ${THIN} fill="none"/>
<path d="M284 112 C 270 112, 266 134, 272 148 C 276 158, 290 160, 296 150 C 300 140, 300 116, 284 112 Z" fill="${S}" ${STROKE}/>
<path d="M282 124 C 276 128, 276 140, 284 146" ${THIN} fill="none"/>
<path d="M318 178 C 330 172, 340 166, 346 158" ${THIN} fill="none" opacity="0.6"/>`;

// Face sliver on the right edge (not tinted): eye, brow.
const FACE_BOX = [316, 70, 60, 70];
const faceFrames = {
  open: `<path d="M334 112 C 340 100, 354 100, 360 110 C 356 122, 340 122, 334 112 Z" fill="#fff" ${THIN}/><circle cx="352" cy="111" r="5" fill="${INK}"/><path d="M332 104 C 340 96, 354 96, 362 104" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M332 88 C 340 82, 352 82, 360 88" stroke="#3a2418" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  squint: `<path d="M336 108 C 344 104, 352 104, 358 108" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M332 92 C 340 92, 352 96, 360 100" stroke="#3a2418" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  closed: `<path d="M336 110 C 344 116, 352 116, 358 110" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M332 90 C 340 86, 352 86, 360 90" stroke="#3a2418" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  wince: `<path d="M334 104 L 354 112 M334 116 L 354 108" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M330 96 C 340 88, 352 94, 360 100" stroke="#3a2418" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  ko: `<path d="M338 102 L 354 118 M354 102 L 338 118" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
};

// Hair styles (tinted). Seen from behind: hair covers the back of the head.
const HAIR_BOX = [150, 0, 240, 330];
const hairFrames = {
  buzz: `<path d="M256 22 C 312 20, 348 54, 352 98 C 336 84, 322 72, 300 64 C 270 58, 230 66, 200 100 C 190 120, 182 150, 178 160 C 170 140, 168 128, 168 118 C 168 60, 204 24, 256 22 Z" fill="${H}" ${THIN}/><path d="M200 60 C 230 40, 280 36, 320 52" stroke="${HS}" stroke-width="5" fill="none" opacity="0.7"/>`,
  short: `<path d="M258 10 C 320 8, 362 50, 358 104 C 344 84, 332 80, 318 78 C 300 76, 296 92, 280 96 C 250 100, 220 110, 206 140 C 196 162, 190 180, 184 186 C 166 160, 160 130, 162 108 C 166 46, 206 12, 258 10 Z" fill="${H}" ${STROKE}/><path d="M196 70 C 220 40, 270 30, 320 44 M186 120 C 196 96, 214 84, 240 78" stroke="${HS}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  long: `<path d="M258 8 C 322 6, 366 52, 360 106 C 346 88, 332 82, 318 80 C 300 78, 290 96, 276 104 C 268 150, 280 220, 300 300 C 260 316, 200 318, 160 300 C 166 250, 156 190, 158 120 C 160 48, 206 10, 258 8 Z" fill="${H}" ${STROKE}/><path d="M196 60 C 224 34, 276 26, 318 42 M190 150 C 196 210, 196 260, 190 300 M230 120 C 234 190, 240 250, 236 306" stroke="${HS}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  bun: `<circle cx="214" cy="40" r="44" fill="${H}" ${STROKE}/><path d="M190 30 C 206 18, 226 20, 236 34" stroke="${HS}" stroke-width="5" fill="none"/><path d="M258 18 C 318 16, 356 54, 356 100 C 342 84, 330 78, 316 76 C 300 74, 292 90, 276 94 C 246 100, 216 112, 202 140 C 194 158, 188 174, 182 180 C 168 156, 164 128, 166 110 C 170 52, 208 20, 258 18 Z" fill="${H}" ${STROKE}/><path d="M200 90 C 220 70, 260 58, 300 60" stroke="${HS}" stroke-width="5" fill="none"/>`,
  curly: Array.from({ length: 20 }, (_, i) => {
    const a = -2.6 + (i / 19) * 3.4;
    const x = 254 + Math.cos(a) * 104, y = 108 + Math.sin(a) * 104;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${34 + (i % 3) * 4}" fill="${H}" ${THIN}/>`;
  }).join('') + `<ellipse cx="250" cy="100" rx="96" ry="90" fill="${H}"/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${200 + (i % 3) * 40} ${50 + Math.floor(i / 3) * 44} q 10 -12 20 0" stroke="${HS}" stroke-width="5" fill="none"/>`).join(''),
  ponytail: `<path d="M190 120 C 150 150, 140 220, 160 290 C 170 310, 196 312, 200 290 C 204 240, 200 180, 214 140 Z" fill="${H}" ${STROKE}/><path d="M258 12 C 320 10, 360 52, 358 104 C 344 86, 332 80, 318 78 C 300 76, 292 92, 278 96 C 248 102, 220 114, 206 142 C 196 160, 190 178, 184 184 C 166 158, 162 128, 164 108 C 168 48, 206 14, 258 12 Z" fill="${H}" ${STROKE}/><rect x="186" y="124" width="30" height="20" rx="8" fill="#e0405a" ${THIN} transform="rotate(30 200 134)"/>`,
};

// ------------------------------------------------------------------ arms
// Near (right) arm: shoulder (322, 226). Rest: hangs, hand on the knee.
const SHOULDER_R = [322, 226];
const ELBOW_R = [346, 330];
const HAND_R = [372, 410];
const upperR = `<path d="M300 210 C 330 196, 358 214, 360 246 C 364 280, 364 310, 362 334 C 356 352, 332 352, 326 336 C 316 304, 302 270, 298 240 C 296 226, 296 216, 300 210 Z" fill="${S}" ${STROKE}/><path d="M346 226 C 356 250, 358 290, 356 330 L 344 336 C 346 300, 344 260, 334 230 Z" fill="${SS}" opacity="0.8"/>`;
const foreR = `<path d="M330 322 C 344 312, 366 318, 368 334 C 374 360, 380 380, 384 398 L 356 408 C 348 382, 336 358, 330 340 Z" fill="${S}" ${STROKE}/><ellipse cx="372" cy="414" rx="24" ry="20" fill="${S}" ${STROKE}/><path d="M356 408 C 364 402, 380 402, 390 410" ${THIN} fill="none"/>`;
// Far (left) arm: shoulder (176, 222), mostly behind the torso. Rest: hand on the bench.
const SHOULDER_L = [176, 222];
const ELBOW_L = [150, 324];
const HAND_L = [146, 420];
const upperL = `<path d="M196 206 C 166 196, 142 214, 140 244 C 136 276, 136 306, 140 330 C 146 346, 166 346, 170 332 C 178 302, 190 270, 198 240 C 202 226, 202 214, 196 206 Z" fill="${SS}" ${STROKE}/>`;
const foreL = `<path d="M136 318 C 132 350, 134 380, 138 408 L 162 410 C 164 380, 166 350, 166 324 C 160 310, 140 308, 136 318 Z" fill="${SS}" ${STROKE}/><ellipse cx="150" cy="422" rx="22" ry="17" fill="${SS}" ${STROKE}/>`;

// Hand props, drawn around the hand point.
const ladle = (x, y) => `<path d="M${x} ${y} L ${x + 150} ${y - 120}" stroke="#8a5a32" stroke-width="16" stroke-linecap="round"/><path d="M${x} ${y} L ${x + 150} ${y - 120}" stroke="#b98450" stroke-width="7" stroke-linecap="round"/><path d="M${x + 146} ${y - 128} C ${x + 150} ${y - 160}, ${x + 200} ${y - 160}, ${x + 204} ${y - 132} C ${x + 206} ${y - 108}, ${x + 170} ${y - 100}, ${x + 152} ${y - 112} Z" fill="#a8743f" ${STROKE}/>`;
const handTowel = (x, y) => `<path d="M${x - 40} ${y - 30} C ${x - 10} ${y - 54}, ${x + 40} ${y - 50}, ${x + 50} ${y - 20} C ${x + 60} ${y + 20}, ${x + 30} ${y + 50}, ${x - 6} ${y + 46} C ${x - 44} ${y + 40}, ${x - 60} ${y}, ${x - 40} ${y - 30} Z" fill="${TOWEL}" ${STROKE}/><path d="M${x - 34} ${y - 14} C ${x - 4} ${y - 30}, ${x + 30} ${y - 26}, ${x + 44} ${y - 8}" ${THIN} fill="none" opacity="0.5"/><path d="M${x - 40} ${y + 6} L ${x + 46} ${y - 2}" stroke="${STRIPE}" stroke-width="8"/>`;
const frond = (x, y) => `<path d="M${x} ${y} L ${x + 20} ${y - 140}" stroke="#7a5a2a" stroke-width="8" stroke-linecap="round"/>${Array.from({ length: 11 }, (_, i) => {
  const a = -1.4 + (i / 10) * 1.6;
  const ex = x + 20 + Math.cos(a) * 110, ey = y - 140 + Math.sin(a) * 110;
  return `<path d="M${x + 20} ${y - 140} Q ${(x + 20 + ex) / 2 + 10} ${(y - 140 + ey) / 2 - 16}, ${ex.toFixed(0)} ${ey.toFixed(0)}" stroke="${i % 2 ? '#4f9a3a' : '#69b84a'}" stroke-width="20" stroke-linecap="round" fill="none"/>`;
}).join('')}`;

const sweat = drop(212, 270, 1.2) + drop(292, 300, 1.1) + drop(250, 350, 1.0) + drop(316, 380, 1.1) + drop(196, 336, 1.0);

export function playerFull(book) {
  book.character('playerFull', {
    origin: [250, 430],
    scale: 1,
    parts: [
      { id: 'upperArmL', parent: 'torso', pivot: SHOULDER_L, z: -1, tint: 'skin', frames: { default: { box: [128, 196, 80, 160], body: upperL } } },
      { id: 'forearmL', parent: 'upperArmL', pivot: ELBOW_L, z: -1, tint: 'skin', frames: { default: { box: [122, 300, 54, 146], body: foreL } } },
      { id: 'legs', parent: null, pivot: [250, 430], z: 0, tint: 'skin', frames: { default: { box: [150, 340, 360, 340], body: legs } } },
      { id: 'flipflops', parent: 'legs', pivot: [250, 430], z: 1, hidden: true, frames: { default: { box: [320, 630, 196, 54], body: flipflops } } },
      { id: 'torso', parent: null, pivot: [250, 430], z: 2, tint: 'skin', frames: { m: { box: [130, 186, 240, 260], body: torsoBody(false) }, f: { box: [130, 186, 240, 260], body: torsoBody(true) } } },
      { id: 'sweat', parent: 'torso', pivot: [250, 430], z: 3, alpha: 0, frames: { default: { box: [176, 248, 160, 150], body: sweat } } },
      { id: 'towel', parent: 'torso', pivot: [250, 430], z: 4, frames: { waist: { box: [150, 370, 290, 116], body: towelWaist }, wrap: { box: [146, 256, 294, 238], body: towelWrap } } },
      { id: 'head', parent: 'torso', pivot: [250, 220], z: 6, tint: 'skin', frames: { default: { box: [160, 12, 218, 232], body: head } } },
      { id: 'face', parent: 'head', pivot: [250, 220], z: 7, frames: Object.fromEntries(Object.entries(faceFrames).map(([k, b]) => [k, { box: FACE_BOX, body: b }])) },
      { id: 'hair', parent: 'head', pivot: [250, 220], z: 8, tint: 'hair', frames: Object.fromEntries(Object.entries(hairFrames).map(([k, b]) => [k, { box: HAIR_BOX, body: b }])) },
      { id: 'upperArmR', parent: 'torso', pivot: SHOULDER_R, z: 9, tint: 'skin', frames: { default: { box: [290, 196, 82, 160], body: upperR } } },
      { id: 'forearmR', parent: 'upperArmR', pivot: ELBOW_R, z: 10, tint: 'skin', frames: { default: { box: [322, 306, 78, 134], body: foreR } } },
      { id: 'ladle', parent: 'forearmR', pivot: ELBOW_R, z: 9, hidden: true, frames: { default: { box: [HAND_R[0] - 14, HAND_R[1] - 170, 230, 186], body: ladle(HAND_R[0], HAND_R[1]) } } },
      { id: 'towelHand', parent: 'forearmR', pivot: ELBOW_R, z: 11, hidden: true, frames: { default: { box: [HAND_R[0] - 66, HAND_R[1] - 60, 124, 112], body: handTowel(HAND_R[0], HAND_R[1]) } } },
      { id: 'frond', parent: 'forearmR', pivot: ELBOW_R, z: 9, hidden: true, frames: { default: { box: [HAND_R[0] - 100, HAND_R[1] - 270, 250, 290], body: frond(HAND_R[0], HAND_R[1]) } } },
    ],
  });
}

/** Hand and brow positions (character space) used by the scene for effects. */
export const PLAYER_POINTS = { handR: HAND_R, handL: HAND_L, brow: [344, 92], eye: [348, 112], feet: [430, 664] };
