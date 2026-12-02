import { STROKE, THIN, drop } from './lib.mjs';

// The player, seen from behind and below. Space: 720 × 580, placed at the bottom of the scene.
const SKIN = '#e9b08a';
const SKIN_SH = '#c98a66';
const HAIR = '#4a2c1c';
const HAIR_HI = '#6e4630';
const TOWEL = '#f4efe6';
const STRIPE = '#e0a030';

const back = `
<path d="M-60 600 L -60 380 C 20 318, 170 290, 262 284 L 458 284 C 550 290, 700 318, 780 380 L 780 600 Z" fill="${SKIN}" ${STROKE}/>
<path d="M458 284 C 550 290, 700 318, 780 380 L 780 600 L 600 600 C 640 520, 620 420, 520 340 Z" fill="${SKIN_SH}" opacity="0.6"/>
<path d="M360 330 L 360 600" ${THIN} opacity="0.35" fill="none"/>
<path d="M250 420 C 280 470, 300 520, 310 600 M470 420 C 440 470, 420 520, 410 600" ${THIN} opacity="0.3" fill="none"/>
<path d="M60 360 C 120 320, 200 300, 262 296 L 250 400 C 190 410, 110 430, 40 470 Z" fill="${TOWEL}" ${STROKE}/>
<path d="M54 384 C 120 346, 196 326, 258 322 L 256 340 C 196 344, 122 364, 50 402 Z" fill="${STRIPE}"/>
<path d="M40 470 L 30 600 L 140 600 L 160 432 Z" fill="${TOWEL}" ${STROKE}/>
`;

const head = `
<path d="M318 318 L 402 318 L 410 380 L 310 380 Z" fill="${SKIN}" ${STROKE}/>
<path d="M330 330 L 392 330 L 396 366 L 326 366 Z" fill="#e48c74" opacity="0.5"/>
<ellipse cx="258" cy="214" rx="20" ry="32" fill="${SKIN}" ${STROKE}/>
<ellipse cx="462" cy="214" rx="20" ry="32" fill="${SKIN}" ${STROKE}/>
<path d="M260 214 C 256 214, 254 200, 262 196" ${THIN} fill="none"/>
<path d="M460 214 C 464 214, 466 200, 458 196" ${THIN} fill="none"/>
<path d="M360 70 C 430 70, 470 120, 470 196 C 470 270, 430 330, 360 330 C 290 330, 250 270, 250 196 C 250 120, 290 70, 360 70 Z" fill="${HAIR}" ${STROKE}/>
<path d="M300 110 C 330 92, 390 92, 420 110 C 400 104, 330 104, 300 120 Z" fill="${HAIR_HI}"/>
<path d="M290 160 C 300 140, 320 130, 340 128 M380 128 C 400 130, 420 140, 430 160 M300 240 C 320 260, 400 260, 420 240" stroke="${HAIR_HI}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>
<path d="M290 300 C 320 322, 400 322, 430 300 L 430 330 L 290 330 Z" fill="${SKIN}"/>
<path d="M290 300 C 320 322, 400 322, 430 300" ${STROKE} fill="none"/>
`;

const sweat = drop(300, 350, 1.3) + drop(430, 380, 1.1) + drop(200, 420, 1.4) + drop(540, 430, 1.2) + drop(360, 470, 1.0);

// Towel arm: from below the frame (pivot) up to a hand holding a towel.
const armL = `
<path d="M40 620 C 60 520, 120 420, 190 330 L 250 360 C 190 450, 140 540, 120 640 Z" fill="${SKIN}" ${STROKE}/>
<path d="M60 610 C 80 520, 130 440, 190 360 L 205 368 C 150 450, 110 530, 100 630 Z" fill="${SKIN_SH}" opacity="0.5"/>
<path d="M170 300 C 210 270, 270 270, 290 300 C 310 330, 290 380, 250 390 C 210 400, 160 370, 160 340 Z" fill="${TOWEL}" ${STROKE}/>
<path d="M176 318 C 210 300, 260 300, 284 318 M172 346 C 210 330, 260 332, 280 350" ${THIN} fill="none" opacity="0.5"/>
<path d="M190 300 L 280 290 L 284 302 L 192 312 Z" fill="${STRIPE}"/>
`;

// Ladle arm: from below the frame up to a hand gripping a long wooden ladle.
const armR = `
<path d="M560 230 L 690 70" stroke="#8a5a32" stroke-width="16" stroke-linecap="round"/>
<path d="M560 230 L 690 70" stroke="#b98450" stroke-width="8" stroke-linecap="round"/>
<path d="M690 70 C 690 40, 740 30, 750 56 C 760 84, 720 100, 700 90 Z" fill="#a8743f" ${STROKE}/>
<path d="M698 62 C 712 50, 734 50, 742 60" stroke="#6b4422" stroke-width="5" fill="none"/>
<path d="M680 620 C 660 520, 600 420, 540 300 L 480 330 C 540 440, 590 540, 600 640 Z" fill="${SKIN}" ${STROKE}/>
<path d="M660 610 C 640 520, 600 440, 548 330 L 534 338 C 580 440, 620 530, 620 630 Z" fill="${SKIN_SH}" opacity="0.5"/>
<ellipse cx="530" cy="290" rx="44" ry="38" fill="${SKIN}" ${STROKE}/>
<path d="M500 280 C 520 268, 548 268, 566 280 M500 298 C 520 288, 548 288, 566 300" ${THIN} fill="none"/>
`;

export function player(book) {
  book.character('player', {
    origin: [0, 0],
    scale: 1,
    parts: [
      { id: 'back', parent: null, pivot: [360, 420], z: 0, frames: { default: { box: [-66, 276, 852, 330], body: back } } },
      { id: 'sweat', parent: 'back', pivot: [360, 420], z: 1, alpha: 0, frames: { default: { box: [170, 320, 400, 180], body: sweat } } },
      { id: 'head', parent: 'back', pivot: [360, 340], z: 2, frames: { default: { box: [232, 62, 256, 324], body: head } } },
      { id: 'armL', parent: null, pivot: [80, 630], z: 3, frames: { default: { box: [30, 262, 270, 390], body: armL } } },
      { id: 'armR', parent: null, pivot: [640, 630], z: 3, frames: { default: { box: [470, 24, 296, 626], body: armR } } },
    ],
  });
}
