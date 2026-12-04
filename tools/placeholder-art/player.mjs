import { STROKE, THIN, drop, mirror } from './lib.mjs';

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

// Your back from behind: traps sloping off the neck into rounded shoulders, the upper arms hanging
// at the sides, shoulder blades and spine. The neck is its own part so it can bend with the head.
const back = `
<path d="M0 600 C -6 540, 6 488, 40 462 C 80 434, 130 424, 180 418 C 240 410, 290 392, 306 364 L 414 364 C 430 392, 480 410, 540 418 C 590 424, 640 434, 680 462 C 714 488, 726 540, 720 600 Z" fill="${S}" ${STROKE}/>
<path d="M540 418 C 590 424, 640 434, 680 462 C 714 488, 726 540, 720 600 L 650 600 C 656 540, 640 488, 590 452 C 566 436, 540 428, 500 420 Z" fill="${SS}" opacity="0.8"/>
<path d="M414 364 C 430 392, 480 410, 540 418 L 500 424 C 460 412, 430 396, 414 380 Z" fill="${SS}" opacity="0.6"/>
<path d="M360 420 C 358 470, 362 530, 360 600" ${THIN} opacity="0.3" fill="none"/>
<path d="M266 456 C 244 494, 240 540, 254 590 M454 456 C 476 494, 480 540, 466 590" ${THIN} opacity="0.3" fill="none"/>
<path d="M262 468 C 220 456, 180 452, 146 462 M458 468 C 500 456, 540 452, 574 462" ${THIN} opacity="0.22" fill="none"/>
<path d="M58 516 C 92 538, 108 568, 112 600 M662 516 C 628 538, 612 568, 608 600" ${THIN} opacity="0.4" fill="none"/>`;

// Neck: drawn from under the skull down into the traps. Its pivot sits where it meets the traps, and
// the bout shears it so its top stays under the head as the head sways.
const neck = `
<path d="M316 262 L 404 262 L 405 340 C 406 366, 414 380, 428 394 L 434 450 L 286 450 L 292 394 C 306 380, 314 366, 315 340 Z" fill="${S}"/>
<path d="M380 300 L 404 300 L 405 340 C 406 360, 410 374, 418 386 C 404 380, 392 360, 380 300 Z" fill="${SS}" opacity="0.7"/>
<path d="M322 318 C 340 332, 380 332, 398 318 L 398 338 C 380 348, 340 348, 322 338 Z" fill="${SS}" opacity="0.55"/>
<path d="M316 270 C 316 320, 315 360, 300 386 M404 270 C 404 320, 405 360, 420 386" ${STROKE} fill="none"/>`;

// Wrap (creator: "towel wrap"): tucked under the arms, its top edge across the shoulder blades.
const wrap = `
<path d="M100 520 C 200 500, 300 494, 360 494 C 420 494, 520 500, 620 520 L 626 600 L 94 600 Z" fill="${TOWEL}" ${STROKE}/>
<path d="M98 540 C 200 520, 300 514, 360 514 C 420 514, 520 520, 622 540 L 623 556 C 520 536, 420 530, 360 530 C 300 530, 200 536, 99 556 Z" fill="${STRIPE}"/>
<path d="M500 500 C 516 530, 520 566, 516 600" ${THIN} fill="none" opacity="0.45"/>
<path d="M500 500 L 534 504 L 528 552 Z" fill="${TOWEL_SH}"/>`;

// Hand towel over the left shoulder (it's your Towel item): a fold on top, the rest hanging down your back.
const drape = `
<path d="M164 436 L 286 404 L 274 600 L 158 600 Z" fill="${TOWEL}" ${STROKE}/>
<path d="M165 470 L 283 440 L 282 458 L 165 488 Z" fill="${STRIPE}"/>
<path d="M226 420 C 230 480, 232 540, 228 600" ${THIN} fill="none" opacity="0.35"/>
<path d="M300 352 C 268 382, 200 404, 124 416 C 116 426, 116 440, 124 446 C 200 438, 270 420, 314 384 C 316 372, 310 358, 300 352 Z" fill="${TOWEL}" ${STROKE}/>
<path d="M136 432 C 200 424, 260 408, 300 378" ${THIN} fill="none" opacity="0.4"/>`;

// Back of the head (skull and ears; the neck is a separate part). The outline stops where the neck
// comes out, so the head reads as sitting on the neck rather than as a ball.
const head = `
<ellipse cx="258" cy="214" rx="20" ry="32" fill="${S}" ${STROKE}/>
<ellipse cx="462" cy="214" rx="20" ry="32" fill="${S}" ${STROKE}/>
<path d="M260 214 C 256 214, 254 200, 262 196" ${THIN} fill="none"/>
<path d="M460 214 C 464 214, 466 200, 458 196" ${THIN} fill="none"/>
<path d="M360 70 C 430 70, 470 120, 470 196 C 470 260, 440 304, 404 322 C 390 328, 376 330, 360 330 C 344 330, 330 328, 316 322 C 280 304, 250 260, 250 196 C 250 120, 290 70, 360 70 Z" fill="${S}"/>
<path d="M316 322 C 280 304, 250 260, 250 196 C 250 120, 290 70, 360 70 C 430 70, 470 120, 470 196 C 470 260, 440 304, 404 322" ${STROKE} fill="none"/>
<path d="M440 110 C 466 150, 470 230, 440 290 C 428 306, 416 316, 404 322 C 432 296, 446 240, 446 190 C 446 160, 444 130, 440 110 Z" fill="${SS}" opacity="0.8"/>`;

// Below the back (hidden in the bout, where it's out of frame): the rest of you from behind, for the
// ice hole. Torso tapering to the waist, butt, legs; then forearms and hands; a towel for the wrap look.
// Each fill starts a little above y 600 so it covers the back's flat bottom edge.
const legL = `<path d="M164 1000 C 172 1150, 200 1300, 212 1460 L 330 1460 C 334 1300, 350 1150, 358 1030 Z" fill="${S}" ${STROKE}/>`;
const lower = `
${legL}${mirror(360, legL)}
<path d="M560 1000 C 552 1150, 524 1300, 512 1460 L 470 1460 C 480 1300, 500 1160, 512 1040 Z" fill="${SS}" opacity="0.7"/>
<path d="M112 586 L 608 586 L 608 596 C 590 680, 550 760, 540 800 C 552 840, 570 880, 570 920 C 570 990, 530 1040, 460 1046 C 410 1050, 370 1040, 360 1030 C 350 1040, 310 1050, 260 1046 C 190 1040, 150 990, 150 920 C 150 880, 168 840, 180 800 C 170 760, 130 680, 112 596 Z" fill="${S}"/>
<path d="M112 596 C 130 680, 170 760, 180 800 C 168 840, 150 880, 150 920 C 150 990, 190 1040, 260 1046 C 310 1050, 350 1040, 360 1030 C 370 1040, 410 1050, 460 1046 C 530 1040, 570 990, 570 920 C 570 880, 552 840, 540 800 C 550 760, 590 680, 608 596" ${STROKE} fill="none"/>
<path d="M560 600 C 548 680, 510 760, 500 800 C 520 860, 540 900, 540 950 C 540 1000, 516 1030, 480 1040 C 530 1020, 556 980, 556 930 C 556 880, 536 840, 524 800 C 534 760, 570 680, 582 600 Z" fill="${SS}" opacity="0.7"/>
<path d="M360 600 C 358 680, 362 760, 360 860" ${THIN} opacity="0.3" fill="none"/>
<path d="M360 880 L 360 1030 M210 1034 C 250 1052, 320 1054, 354 1032 M510 1034 C 470 1052, 400 1054, 366 1032" ${THIN} opacity="0.55" fill="none"/>
<path d="M318 846 C 326 852, 336 852, 342 846 M378 846 C 384 852, 394 852, 402 846" ${THIN} opacity="0.3" fill="none"/>`;

const armDown = `<path d="M0 586 L 112 586 L 112 600 C 118 680, 118 740, 112 780 C 118 840, 128 900, 140 950 L 76 966 C 60 900, 40 840, 24 780 C 10 740, -4 680, 0 600 Z" fill="${S}"/>
<path d="M0 600 C -4 680, 10 740, 24 780 C 40 840, 60 900, 76 966 M112 600 C 118 680, 118 740, 112 780 C 118 840, 128 900, 140 950" ${STROKE} fill="none"/>
<path d="M24 780 C 50 772, 90 772, 112 780" ${THIN} opacity="0.35" fill="none"/>
<ellipse cx="108" cy="986" rx="38" ry="46" fill="${S}" ${STROKE}/>
<path d="M92 1010 C 96 1022, 104 1028, 114 1028" ${THIN} fill="none" opacity="0.5"/>`;
const lowerArms = armDown + mirror(360, armDown) + `<path d="M720 600 C 724 680, 710 740, 696 780 C 680 840, 660 900, 644 966 L 620 960 C 632 900, 650 840, 664 780 C 680 740, 700 680, 704 600 Z" fill="${SS}" opacity="0.7"/>`;

// Towel wrap below the shoulder blades (continues 'wrap'), hem at mid-thigh.
const lowerWrap = `
<path d="M96 586 L 624 586 L 624 600 C 604 700, 556 790, 552 830 C 572 880, 590 960, 592 1110 L 128 1110 C 130 960, 148 880, 168 830 C 164 790, 116 700, 96 600 Z" fill="${TOWEL}"/>
<path d="M624 600 C 604 700, 556 790, 552 830 C 572 880, 590 960, 592 1110 L 128 1110 C 130 960, 148 880, 168 830 C 164 790, 116 700, 96 600" ${STROKE} fill="none"/>
<path d="M130 1070 L 590 1070 L 591 1088 L 129 1088 Z" fill="${STRIPE}"/>
<path d="M516 600 C 530 760, 540 900, 536 1110" ${THIN} fill="none" opacity="0.45"/>
<path d="M552 830 C 572 880, 590 960, 592 1110 L 548 1110 C 552 980, 546 900, 530 840 Z" fill="${TOWEL_SH}"/>`;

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

const sweat = drop(300, 470, 1.3) + drop(440, 446, 1.1) + drop(110, 480, 1.4) + drop(590, 470, 1.2) + drop(380, 520, 1.0) + drop(348, 384, 0.9);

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
      { id: 'back', parent: null, pivot: [360, 420], z: 0, tint: 'skin', frames: { default: { box: [-12, 372, 744, 234], body: `<g transform="translate(0,22)">${back}</g>` } } },
      { id: 'neck', parent: 'back', pivot: [360, 394], z: 1, tint: 'skin', frames: { default: { box: [280, 256, 160, 200], body: neck } } },
      { id: 'sweat', parent: 'back', pivot: [360, 420], z: 2, alpha: 0, frames: { default: { box: [90, 360, 520, 180], body: sweat } } },
      { id: 'wrap', parent: 'back', pivot: [360, 420], z: 3, hidden: true, frames: { default: { box: [88, 488, 544, 118], body: wrap } } },
      { id: 'drape', parent: 'back', pivot: [360, 420], z: 4, frames: { default: { box: [110, 366, 212, 240], body: `<g transform="translate(0,22)">${drape}</g>` } } },
      { id: 'head', parent: 'back', pivot: [360, 380], z: 5, tint: 'skin', frames: { default: { box: [232, 62, 256, 274], body: head } } },
      { id: 'shine', parent: 'head', pivot: [360, 380], z: 6, hidden: true, frames: { default: { box: [276, 90, 90, 56], body: shine } } },
      { id: 'hair', parent: 'head', pivot: [360, 380], z: 7, tint: 'hair', frames: Object.fromEntries(Object.entries(hairFrames).map(([k, b]) => [k, { box: HAIR_BOX, body: b }])) },
      { id: 'lower', parent: 'back', pivot: [360, 420], z: 1, hidden: true, tint: 'skin', frames: { default: { box: [-12, 580, 744, 886], body: lower } } },
      { id: 'lowerWrap', parent: 'back', pivot: [360, 420], z: 3, hidden: true, frames: { default: { box: [90, 580, 540, 536], body: lowerWrap } } },
      { id: 'lowerArms', parent: 'back', pivot: [360, 420], z: 3, hidden: true, tint: 'skin', frames: { default: { box: [-12, 580, 744, 456], body: lowerArms } } },
      { id: 'armL', parent: null, pivot: [80, 630], z: 8, tint: 'skin', frames: { default: { box: [30, 318, 230, 334], body: armL } } },
      { id: 'towelHand', parent: 'armL', pivot: [80, 630], z: 9, frames: { default: { box: [150, 262, 152, 140], body: towelHand } } },
      { id: 'armR', parent: null, pivot: [640, 630], z: 8, tint: 'skin', frames: { default: { box: [470, 240, 216, 410], body: armR } } },
      { id: 'ladle', parent: 'armR', pivot: [640, 630], z: 7, frames: { default: { box: [546, 24, 220, 220], body: ladle } } },
    ],
  });
}
