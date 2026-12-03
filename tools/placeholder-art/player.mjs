import { STROKE, THIN, drop } from './lib.mjs';

// The player, seen from behind and below (over the shoulder). Space: 720 × 580 at the bottom of the scene.
//
// Skin and hair are drawn in neutral light tones and TINTED at runtime (manifest `tint`), so the
// creator's skin tones and hair colours need no extra art. Cloth and props are not tinted.
const S = '#ffffff'; // skin (tinted)
const SS = '#d4d4d4'; // skin shade (tinted)
const H = '#ffffff'; // hair (tinted)
const HS = '#c2c2c2'; // hair shade (tinted)
const TOWEL = '#f4efe6';
const TOWEL_SH = '#ddd3c2';
const STRIPE = '#e0a030';

const back = `
<path d="M-60 600 L -60 380 C 20 318, 170 290, 262 284 L 458 284 C 550 290, 700 318, 780 380 L 780 600 Z" fill="${S}" ${STROKE}/>
<path d="M458 284 C 550 290, 700 318, 780 380 L 780 600 L 600 600 C 640 520, 620 420, 520 340 Z" fill="${SS}" opacity="0.8"/>
<path d="M360 330 L 360 600" ${THIN} opacity="0.35" fill="none"/>
<path d="M250 420 C 280 470, 300 520, 310 600 M470 420 C 440 470, 420 520, 410 600" ${THIN} opacity="0.3" fill="none"/>`;

// Hand towel draped over the left shoulder (it's your Towel item).
const drape = `
<path d="M60 360 C 120 320, 200 300, 262 296 L 250 400 C 190 410, 110 430, 40 470 Z" fill="${TOWEL}" ${STROKE}/>
<path d="M54 384 C 120 346, 196 326, 258 322 L 256 340 C 196 344, 122 364, 50 402 Z" fill="${STRIPE}"/>
<path d="M40 470 L 30 600 L 140 600 L 160 432 Z" fill="${TOWEL}" ${STROKE}/>`;

// Towel wrap (creator: "towel wrap"): its top edge runs across the shoulder blades.
const wrap = `
<path d="M-60 470 C 100 452, 260 446, 360 446 C 460 446, 620 452, 780 470 L 780 600 L -60 600 Z" fill="${TOWEL}" ${STROKE}/>
<path d="M-60 492 C 100 474, 260 468, 360 468 C 460 468, 620 474, 780 492 L 780 510 C 620 492, 460 486, 360 486 C 260 486, 100 492, -60 510 Z" fill="${STRIPE}"/>
<path d="M520 452 C 540 500, 546 550, 540 600" ${THIN} fill="none" opacity="0.45"/>
<path d="M520 452 L 560 456 L 552 520 Z" fill="${TOWEL_SH}"/>`;

const head = `
<path d="M318 300 L 402 300 L 410 380 L 310 380 Z" fill="${S}" ${STROKE}/>
<path d="M330 320 L 392 320 L 396 366 L 326 366 Z" fill="${SS}" opacity="0.6"/>
<ellipse cx="258" cy="214" rx="20" ry="32" fill="${S}" ${STROKE}/>
<ellipse cx="462" cy="214" rx="20" ry="32" fill="${S}" ${STROKE}/>
<path d="M260 214 C 256 214, 254 200, 262 196" ${THIN} fill="none"/>
<path d="M460 214 C 464 214, 466 200, 458 196" ${THIN} fill="none"/>
<path d="M360 70 C 430 70, 470 120, 470 196 C 470 270, 430 330, 360 330 C 290 330, 250 270, 250 196 C 250 120, 290 70, 360 70 Z" fill="${S}" ${STROKE}/>
<path d="M440 110 C 466 150, 470 230, 440 290 C 420 316, 392 328, 360 330 C 420 300, 446 240, 446 190 C 446 160, 444 130, 440 110 Z" fill="${SS}" opacity="0.8"/>`;

// Bald heads get a little shine (untinted, only shown when bald).
const shine = `<ellipse cx="320" cy="118" rx="34" ry="18" fill="#fff" opacity="0.45" transform="rotate(-20 320 118)"/>`;

// Hair styles, seen from behind (tinted). Box covers long styles that fall past the shoulders.
const HAIR_BOX = [200, 16, 320, 476];
const skull = 'M360 70 C 430 70, 470 120, 470 196 C 470 270, 430 330, 360 330 C 290 330, 250 270, 250 196 C 250 120, 290 70, 360 70 Z';
const hairFrames = {
  buzz: `<path d="M360 74 C 428 74, 466 122, 466 196 C 466 250, 446 290, 420 306 C 400 296, 380 292, 360 292 C 340 292, 320 296, 300 306 C 274 290, 254 250, 254 196 C 254 122, 292 74, 360 74 Z" fill="${H}" opacity="0.8" ${THIN}/>${Array.from({ length: 26 }, (_, i) => `<circle cx="${280 + ((i * 47) % 160)}" cy="${100 + ((i * 71) % 190)}" r="2.5" fill="${HS}"/>`).join('')}`,
  short: `<path d="${skull}" fill="${H}" ${STROKE}/><path d="M300 110 C 330 92, 390 92, 420 110 C 400 104, 330 104, 300 120 Z" fill="${HS}"/><path d="M290 160 C 300 140, 320 130, 340 128 M380 128 C 400 130, 420 140, 430 160 M300 240 C 320 260, 400 260, 420 240" stroke="${HS}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  long: `<path d="M360 62 C 440 62, 482 120, 482 200 C 482 290, 500 380, 510 470 C 440 488, 280 488, 210 470 C 220 380, 238 290, 238 200 C 238 120, 280 62, 360 62 Z" fill="${H}" ${STROKE}/><path d="M300 100 C 280 200, 280 340, 290 470 M360 80 C 356 200, 356 340, 360 480 M420 100 C 440 200, 440 340, 430 470" stroke="${HS}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  bun: `<path d="${skull}" fill="${H}" ${STROKE}/><circle cx="360" cy="74" r="52" fill="${H}" ${STROKE}/><path d="M330 64 C 346 48, 376 48, 392 64 M326 88 C 346 100, 376 100, 394 88" stroke="${HS}" stroke-width="5" fill="none"/><path d="M290 170 C 320 140, 400 140, 430 170 M300 260 C 330 280, 390 280, 420 260" stroke="${HS}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  curly:
    Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2;
      const x = 360 + Math.cos(a) * 112, y = 190 + Math.sin(a) * 128;
      return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${38 + (i % 3) * 5}" fill="${H}" ${THIN}/>`;
    }).join('') +
    `<ellipse cx="360" cy="190" rx="116" ry="132" fill="${H}"/>` +
    Array.from({ length: 14 }, (_, i) => `<path d="M${290 + (i % 4) * 46} ${100 + Math.floor(i / 4) * 56} q 12 -14 24 0" stroke="${HS}" stroke-width="5" fill="none"/>`).join(''),
  ponytail: `<path d="${skull}" fill="${H}" ${STROKE}/><path d="M336 280 C 320 340, 322 410, 344 470 C 352 486, 372 486, 378 470 C 398 410, 400 340, 384 280 Z" fill="${H}" ${STROKE}/><rect x="334" y="270" width="52" height="26" rx="10" fill="#e0405a" ${THIN}/><path d="M290 160 C 320 120, 400 120, 430 160 M352 320 C 350 380, 352 430, 360 466" stroke="${HS}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
};

const sweat = drop(300, 350, 1.3) + drop(430, 380, 1.1) + drop(200, 420, 1.4) + drop(540, 430, 1.2) + drop(360, 470, 1.0);

// Towel arm: skin (tinted) with the hand towel as an untinted child.
const armL = `
<path d="M40 620 C 60 520, 120 420, 190 330 L 250 360 C 190 450, 140 540, 120 640 Z" fill="${S}" ${STROKE}/>
<path d="M60 610 C 80 520, 130 440, 190 360 L 205 368 C 150 450, 110 530, 100 630 Z" fill="${SS}" opacity="0.7"/>`;
const towelHand = `
<path d="M170 300 C 210 270, 270 270, 290 300 C 310 330, 290 380, 250 390 C 210 400, 160 370, 160 340 Z" fill="${TOWEL}" ${STROKE}/>
<path d="M176 318 C 210 300, 260 300, 284 318 M172 346 C 210 330, 260 332, 280 350" ${THIN} fill="none" opacity="0.5"/>
<path d="M190 300 L 280 290 L 284 302 L 192 312 Z" fill="${STRIPE}"/>`;

// Ladle arm: skin (tinted) + an untinted ladle.
const armR = `
<path d="M680 620 C 660 520, 600 420, 540 300 L 480 330 C 540 440, 590 540, 600 640 Z" fill="${S}" ${STROKE}/>
<path d="M660 610 C 640 520, 600 440, 548 330 L 534 338 C 580 440, 620 530, 620 630 Z" fill="${SS}" opacity="0.7"/>
<ellipse cx="530" cy="290" rx="44" ry="38" fill="${S}" ${STROKE}/>
<path d="M500 280 C 520 268, 548 268, 566 280 M500 298 C 520 288, 548 288, 566 300" ${THIN} fill="none"/>`;
const ladle = `
<path d="M560 230 L 690 70" stroke="#8a5a32" stroke-width="16" stroke-linecap="round"/>
<path d="M560 230 L 690 70" stroke="#b98450" stroke-width="8" stroke-linecap="round"/>
<path d="M690 70 C 690 40, 740 30, 750 56 C 760 84, 720 100, 700 90 Z" fill="#a8743f" ${STROKE}/>
<path d="M698 62 C 712 50, 734 50, 742 60" stroke="#6b4422" stroke-width="5" fill="none"/>`;

export function player(book) {
  book.character('player', {
    origin: [0, 0],
    scale: 1,
    parts: [
      { id: 'back', parent: null, pivot: [360, 420], z: 0, tint: 'skin', frames: { default: { box: [-66, 276, 852, 330], body: back } } },
      { id: 'sweat', parent: 'back', pivot: [360, 420], z: 1, alpha: 0, frames: { default: { box: [170, 320, 400, 180], body: sweat } } },
      { id: 'wrap', parent: 'back', pivot: [360, 420], z: 2, hidden: true, frames: { default: { box: [-66, 440, 852, 166], body: wrap } } },
      { id: 'drape', parent: 'back', pivot: [360, 420], z: 3, frames: { default: { box: [24, 290, 244, 316], body: drape } } },
      { id: 'head', parent: 'back', pivot: [360, 340], z: 4, tint: 'skin', frames: { default: { box: [232, 62, 256, 324], body: head } } },
      { id: 'shine', parent: 'head', pivot: [360, 340], z: 5, hidden: true, frames: { default: { box: [276, 90, 90, 56], body: shine } } },
      { id: 'hair', parent: 'head', pivot: [360, 340], z: 6, tint: 'hair', frames: Object.fromEntries(Object.entries(hairFrames).map(([k, b]) => [k, { box: HAIR_BOX, body: b }])) },
      { id: 'armL', parent: null, pivot: [80, 630], z: 7, tint: 'skin', frames: { default: { box: [30, 318, 230, 334], body: armL } } },
      { id: 'towelHand', parent: 'armL', pivot: [80, 630], z: 8, frames: { default: { box: [150, 262, 152, 140], body: towelHand } } },
      { id: 'armR', parent: null, pivot: [640, 630], z: 7, tint: 'skin', frames: { default: { box: [470, 240, 216, 410], body: armR } } },
      { id: 'ladle', parent: 'armR', pivot: [640, 630], z: 6, frames: { default: { box: [546, 24, 220, 220], body: ladle } } },
    ],
  });
}
