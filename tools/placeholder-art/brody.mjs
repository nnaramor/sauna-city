import { INK, STROKE, THIN, mirror, mirrorBox, mirrorPt, drop } from './lib.mjs';

// Brody — gym bro. Character space: 600 × 820, seat point (hips on bench) at (300, 600).
const SKIN = '#f0a878';
const SKIN_SH = '#d98a5e';
const SKIN_HI = '#ffd3ad';
const HAIR = '#3a2418';
const BAND = '#e5483b';
const TOWEL = '#f6f2ea';
const TOWEL_SH = '#d8d0c2';
const STRIPE = '#3d7cc9';

const CX = 300;

// ---------------------------------------------------------------- torso
const torso = `
<path d="M266 214 L334 214 L344 268 L256 268 Z" fill="${SKIN}" ${STROKE}/>
<path d="M300 228 L334 222 L340 262 L300 262 Z" fill="${SKIN_SH}" opacity="0.5"/>
<path d="M262 252 C 230 262, 182 268, 150 298 C 124 324, 138 384, 164 424 C 180 470, 198 520, 208 572 L 392 572 C 402 520, 420 470, 436 424 C 462 384, 476 324, 450 298 C 418 268, 370 262, 338 252 Z" fill="${SKIN}" ${STROKE}/>
<path d="M392 572 C 402 520, 420 470, 436 424 C 462 384, 476 324, 450 298 C 440 290, 430 284, 420 280 C 440 330, 430 400, 400 450 C 384 490, 376 530, 372 572 Z" fill="${SKIN_SH}" opacity="0.7"/>
<path d="M198 352 C 222 404, 286 410, 296 362" fill="none" ${STROKE}/>
<path d="M402 352 C 378 404, 314 410, 304 362" fill="none" ${STROKE}/>
<path d="M300 300 L300 560" ${THIN} fill="none" opacity="0.6"/>
<path d="M262 440 C 280 446, 290 446, 296 440 M304 440 C 310 446, 320 446, 338 440 M266 486 C 282 492, 290 492, 296 486 M304 486 C 310 492, 318 492, 334 486 M270 530 C 284 536, 290 536, 296 530 M304 530 C 310 536, 316 536, 330 530" ${THIN} fill="none" opacity="0.75"/>
<ellipse cx="236" cy="330" rx="34" ry="16" fill="${SKIN_HI}" opacity="0.55" transform="rotate(-18 236 330)"/>
<ellipse cx="364" cy="330" rx="30" ry="12" fill="${SKIN_HI}" opacity="0.35" transform="rotate(18 364 330)"/>
<path d="M196 548 C 258 566, 342 566, 404 548 L 424 646 C 342 662, 258 662, 176 646 Z" fill="${TOWEL}" ${STROKE}/>
<path d="M190 600 C 260 614, 340 614, 412 600 L 416 618 C 340 632, 260 632, 186 618 Z" fill="${STRIPE}"/>
<path d="M330 560 C 340 590, 344 620, 340 654" fill="none" ${THIN} opacity="0.5"/>
`;

// ---------------------------------------------------------------- legs
const legs = `
<path d="M214 640 L 200 790 C 200 806, 250 806, 250 790 L 262 640 Z" fill="${SKIN}" ${STROKE}/>
<path d="M386 640 L 400 790 C 400 806, 350 806, 350 790 L 338 640 Z" fill="${SKIN}" ${STROKE}/>
<path d="M248 650 L 240 790 C 246 794, 250 792, 250 790 L 262 650 Z" fill="${SKIN_SH}" opacity="0.6"/>
<path d="M352 650 L 360 790 C 354 794, 350 792, 350 790 L 338 650 Z" fill="${SKIN_SH}" opacity="0.6"/>
<ellipse cx="222" cy="806" rx="40" ry="16" fill="${SKIN}" ${STROKE}/>
<ellipse cx="378" cy="806" rx="40" ry="16" fill="${SKIN}" ${STROKE}/>
<path d="M172 600 L 428 600 L 438 702 C 360 716, 240 716, 162 702 Z" fill="${TOWEL}" ${STROKE}/>
<path d="M168 660 C 240 672, 360 672, 434 660 L 436 676 C 360 690, 240 690, 166 676 Z" fill="${STRIPE}"/>
<path d="M300 610 C 296 640, 298 680, 302 708" fill="none" ${THIN} opacity="0.4"/>
<path d="M176 690 C 240 704, 360 704, 428 690" fill="none" stroke="${TOWEL_SH}" stroke-width="8" opacity="0.8"/>
`;

// ---------------------------------------------------------------- head
const head = `
<ellipse cx="208" cy="184" rx="17" ry="26" fill="${SKIN}" ${STROKE}/>
<ellipse cx="392" cy="184" rx="17" ry="26" fill="${SKIN}" ${STROKE}/>
<path d="M214 122 C 214 80, 258 62, 300 62 C 342 62, 386 80, 386 122 L 392 204 C 392 252, 352 288, 300 288 C 248 288, 208 252, 208 204 Z" fill="${SKIN}" ${STROKE}/>
<path d="M386 122 L 392 204 C 392 252, 352 288, 300 288 C 340 270, 366 240, 368 200 L 366 130 Z" fill="${SKIN_SH}" opacity="0.6"/>
<path d="M240 262 C 270 282, 330 282, 360 262" fill="none" ${THIN} opacity="0.5"/>
<path d="M294 276 C 298 282, 302 282, 306 276" fill="none" ${THIN}/>
<path d="M214 128 C 210 82, 254 56, 300 56 C 346 56, 390 82, 386 128 C 370 106, 340 100, 300 102 C 260 100, 230 106, 214 128 Z" fill="${HAIR}" ${STROKE}/>
<path d="M240 74 L 252 92 M270 64 L 276 86 M330 64 L 324 86 M360 74 L 348 92" stroke="#5c3a26" stroke-width="5" stroke-linecap="round"/>
<path d="M210 116 C 260 100, 340 100, 390 116 L 390 140 C 340 126, 260 126, 210 140 Z" fill="${BAND}" ${STROKE}/>
<path d="M226 118 C 270 110, 330 110, 374 118" stroke="#ff8a7d" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M300 166 C 292 192, 284 204, 296 212 C 304 216, 314 212, 314 204" fill="none" ${STROKE}/>
<ellipse cx="258" cy="196" rx="16" ry="8" fill="${SKIN_HI}" opacity="0.6"/>
`;

// ---------------------------------------------------------------- face parts (frames)
const EYE_BOX = [222, 148, 156, 56];
const eyeWhite = (cx) => `<ellipse cx="${cx}" cy="176" rx="20" ry="15" fill="#fff" ${STROKE}/>`;
const pupil = (cx, dx = 0, dy = 0) =>
  `<circle cx="${cx + dx}" cy="${178 + dy}" r="8" fill="${INK}"/><circle cx="${cx + dx - 3}" cy="${175 + dy}" r="2.6" fill="#fff"/>`;
const eyes = {
  open: eyeWhite(264) + eyeWhite(336) + pupil(264, 2) + pupil(336, -2),
  side: eyeWhite(264) + eyeWhite(336) + pupil(264, 10, -1) + pupil(336, 10, -1),
  closed: `<path d="M244 178 C 254 186, 274 186, 284 178 M316 178 C 326 186, 346 186, 356 178" fill="none" ${STROKE}/>`,
  squint:
    eyeWhite(264) +
    eyeWhite(336) +
    pupil(264, 1, 3) +
    pupil(336, -1, 3) +
    `<path d="M242 176 C 250 160, 278 160, 286 176 L 286 170 C 278 158, 250 158, 242 170 Z M314 176 C 322 160, 350 160, 358 176 L 358 170 C 350 158, 322 158, 314 170 Z" fill="${SKIN}" ${STROKE}/>`,
  wide: `<ellipse cx="264" cy="176" rx="22" ry="19" fill="#fff" ${STROKE}/><ellipse cx="336" cy="176" rx="22" ry="19" fill="#fff" ${STROKE}/>` +
    `<circle cx="264" cy="177" r="6" fill="${INK}"/><circle cx="336" cy="177" r="6" fill="${INK}"/>`,
};

const BROW_BOX = [224, 124, 152, 40];
const brow = (pts) => `<path d="${pts}" fill="${HAIR}" ${THIN}/>`;
const brows = {
  neutral: brow('M242 148 C 252 138, 274 136, 286 142 L 284 150 C 272 146, 254 148, 244 154 Z') + brow('M358 148 C 348 138, 326 136, 314 142 L 316 150 C 328 146, 346 148, 356 154 Z'),
  angry: brow('M242 140 C 254 140, 276 146, 288 154 L 284 160 C 272 154, 254 150, 244 148 Z') + brow('M358 140 C 346 140, 324 146, 312 154 L 316 160 C 328 154, 346 150, 356 148 Z'),
  worried: brow('M242 152 C 254 146, 272 136, 286 130 L 288 138 C 276 144, 256 152, 246 158 Z') + brow('M358 152 C 346 146, 328 136, 314 130 L 312 138 C 324 144, 344 152, 354 158 Z'),
};

const MOUTH_BOX = [246, 208, 108, 56];
const mouths = {
  smirk: `<path d="M262 232 C 280 244, 314 244, 338 226" fill="none" ${STROKE}/><path d="M334 222 L 342 230" ${THIN}/>`,
  talk: `<path d="M262 226 C 280 222, 320 222, 338 226 C 336 250, 316 258, 300 258 C 284 258, 264 250, 262 226 Z" fill="#7a2a22" ${STROKE}/><path d="M276 248 C 290 240, 310 240, 324 248 C 316 256, 284 256, 276 248 Z" fill="#e0646a"/><path d="M268 228 L 332 228 L 330 236 L 270 236 Z" fill="#fff"/>`,
  grunt: `<rect x="260" y="222" width="80" height="24" rx="10" fill="#fff" ${STROKE}/><path d="M280 222 L280 246 M300 222 L300 246 M320 222 L320 246 M262 234 L338 234" ${THIN}/>`,
  o: `<ellipse cx="300" cy="236" rx="14" ry="18" fill="#7a2a22" ${STROKE}/>`,
  flat: `<path d="M270 236 C 285 232, 315 232, 330 236" fill="none" ${STROKE}/>`,
  grin: `<path d="M258 224 C 280 230, 320 230, 342 224 C 338 252, 318 262, 300 262 C 282 262, 262 252, 258 224 Z" fill="#fff" ${STROKE}/><path d="M262 238 L 338 238" ${THIN}/>`,
};

const HEAD_BOX = [184, 50, 232, 244];
const flush = `
<ellipse cx="246" cy="214" rx="28" ry="16" fill="#ff3b3b" opacity="0.55"/>
<ellipse cx="354" cy="214" rx="28" ry="16" fill="#ff3b3b" opacity="0.55"/>
<ellipse cx="300" cy="206" rx="12" ry="9" fill="#ff3b3b" opacity="0.45"/>
<path d="M232 150 C 270 140, 330 140, 368 150 L 370 168 C 330 158, 270 158, 230 168 Z" fill="#ff5a4a" opacity="0.25"/>
<path d="M236 204 L 240 212 M248 202 L 252 212 M346 202 L 350 212 M358 204 L 362 212" stroke="#c22" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
`;
const sweatHeadLight = drop(236, 160, 1.1) + drop(372, 170, 1.0) + drop(320, 150, 0.8);
const sweatHeadHeavy = sweatHeadLight + drop(260, 152, 0.9) + drop(214, 220, 1.2) + drop(388, 230, 1.2) + drop(290, 270, 0.9) + drop(345, 262, 1.0);

const BODY_BOX = [120, 240, 360, 420];
const sweatBodyLight = drop(210, 330, 1.2) + drop(390, 350, 1.1) + drop(300, 420, 1.0);
const sweatBodyHeavy = sweatBodyLight + drop(250, 300, 1.0) + drop(350, 300, 1.0) + drop(180, 420, 1.3) + drop(420, 430, 1.3) + drop(270, 500, 1.0) + drop(330, 520, 1.1) + drop(230, 380, 0.9);

// ---------------------------------------------------------------- arms (drawn left, mirrored right)
const SHOULDER_L = [176, 302];
const ELBOW_L = [128, 446];
const UPPER_L_BOX = [92, 268, 128, 210];
const upperL = `
<path d="M162 278 C 120 286, 96 338, 104 392 C 108 426, 112 448, 126 466 C 150 476, 166 464, 170 444 C 180 404, 210 362, 210 322 C 210 294, 188 276, 162 278 Z" fill="${SKIN}" ${STROKE}/>
<path d="M120 330 C 106 360, 108 410, 124 450 C 132 440, 132 420, 130 400 C 128 370, 128 350, 120 330 Z" fill="${SKIN_SH}" opacity="0.55"/>
<ellipse cx="170" cy="340" rx="18" ry="30" fill="${SKIN_HI}" opacity="0.5" transform="rotate(20 170 340)"/>
<path d="M148 360 C 160 380, 160 400, 150 420" fill="none" ${THIN} opacity="0.5"/>
`;
const FORE_L_BOX = [92, 414, 138, 196];
const foreL = `
<path d="M104 444 C 100 488, 126 534, 140 556 L 194 546 C 184 514, 164 474, 156 444 C 148 424, 110 424, 104 444 Z" fill="${SKIN}" ${STROKE}/>
<path d="M110 460 C 112 500, 130 530, 142 550 L 156 548 C 140 520, 126 490, 122 456 Z" fill="${SKIN_SH}" opacity="0.5"/>
<circle cx="166" cy="568" r="32" fill="${SKIN}" ${STROKE}/>
<path d="M146 556 C 156 550, 176 550, 188 558 M148 572 C 158 566, 178 566, 190 574" fill="none" ${THIN}/>
<ellipse cx="156" cy="556" rx="9" ry="6" fill="${SKIN_HI}" opacity="0.6"/>
`;

// ---------------------------------------------------------------- props held in hands
// Shaker bottle in his right hand (screen right) – rides on forearmR, same pivot as the forearm.
const ELBOW_R = mirrorPt(CX, ELBOW_L);
const SHAKER_BOX = [392, 430, 96, 166];
const shaker = `
<path d="M410 476 L 470 476 L 462 584 C 460 592, 420 592, 418 584 Z" fill="#9ad4ff" fill-opacity="0.75" ${STROKE}/>
<path d="M414 520 L 466 520 L 462 584 C 460 592, 420 592, 418 584 Z" fill="#e9d5b0"/>
<path d="M410 476 L 470 476 L 462 584 C 460 592, 420 592, 418 584 Z" fill="none" ${STROKE}/>
<rect x="404" y="450" width="72" height="30" rx="6" fill="#222" ${STROKE}/>
<rect x="430" y="436" width="22" height="18" rx="4" fill="#222" ${STROKE}/>
<path d="M420 494 L 428 572" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.7"/>
<text x="440" y="556" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="16" text-anchor="middle" fill="${INK}">WHEY</text>
`;
// Phone in his left hand (screen left).
const PHONE_BOX = [120, 474, 92, 110];
const phone = `
<rect x="134" y="486" width="56" height="88" rx="10" fill="#1d1d24" ${STROKE} transform="rotate(-12 162 530)"/>
<rect x="142" y="496" width="40" height="64" rx="5" fill="#59e1ff" transform="rotate(-12 162 530)"/>
<path d="M150 540 L 160 520 L 166 534 L 176 512" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" transform="rotate(-12 162 530)"/>
`;

export function brody(book) {
  const upperR = mirror(CX, upperL);
  const foreR = mirror(CX, foreL);
  book.character('brody', {
    origin: [300, 600],
    scale: 1.0,
    parts: [
      { id: 'legs', parent: null, pivot: [300, 600], z: 0, frames: { default: { box: [150, 590, 300, 236], body: legs } } },
      { id: 'torso', parent: null, pivot: [300, 600], z: 2, frames: { default: { box: [118, 206, 364, 462], body: torso } } },
      { id: 'sweatBody', parent: 'torso', pivot: [300, 600], z: 3, alpha: 0, frames: { light: { box: BODY_BOX, body: sweatBodyLight }, heavy: { box: BODY_BOX, body: sweatBodyHeavy } } },
      { id: 'upperArmL', parent: 'torso', pivot: SHOULDER_L, z: 4, frames: { default: { box: UPPER_L_BOX, body: upperL } } },
      { id: 'forearmL', parent: 'upperArmL', pivot: ELBOW_L, z: 5, frames: { default: { box: FORE_L_BOX, body: foreL } } },
      { id: 'phone', parent: 'forearmL', pivot: ELBOW_L, z: 6, hidden: true, frames: { default: { box: PHONE_BOX, body: phone } } },
      { id: 'upperArmR', parent: 'torso', pivot: mirrorPt(CX, SHOULDER_L), z: 4, frames: { default: { box: mirrorBox(CX, UPPER_L_BOX), body: upperR } } },
      { id: 'forearmR', parent: 'upperArmR', pivot: ELBOW_R, z: 5, frames: { default: { box: mirrorBox(CX, FORE_L_BOX), body: foreR } } },
      { id: 'shaker', parent: 'forearmR', pivot: ELBOW_R, z: 6, hidden: true, frames: { default: { box: SHAKER_BOX, body: shaker } } },
      { id: 'head', parent: 'torso', pivot: [300, 270], z: 7, frames: { default: { box: HEAD_BOX, body: head } } },
      { id: 'flush', parent: 'head', pivot: [300, 270], z: 8, alpha: 0, frames: { default: { box: HEAD_BOX, body: flush } } },
      { id: 'eyes', parent: 'head', pivot: [300, 176], z: 9, frames: Object.fromEntries(Object.entries(eyes).map(([k, b]) => [k, { box: EYE_BOX, body: b }])) },
      { id: 'brows', parent: 'head', pivot: [300, 146], z: 10, frames: Object.fromEntries(Object.entries(brows).map(([k, b]) => [k, { box: BROW_BOX, body: b }])) },
      { id: 'mouth', parent: 'head', pivot: [300, 236], z: 10, frames: Object.fromEntries(Object.entries(mouths).map(([k, b]) => [k, { box: MOUTH_BOX, body: b }])) },
      { id: 'sweatHead', parent: 'head', pivot: [300, 270], z: 11, alpha: 0, frames: { light: { box: HEAD_BOX, body: sweatHeadLight }, heavy: { box: HEAD_BOX, body: sweatHeadHeavy } } },
    ],
  });
}
