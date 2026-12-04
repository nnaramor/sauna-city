import { INK, STROKE, THIN, mirror, drop } from './lib.mjs';

// A parameterised version of Brody's body: same part names, pivots and proportions, so
// every opponent can share animation clips. Character space 600 × 820, seat at (300, 600).
const CX = 300;

/** Affine helper: translate by (dx,0), then scale by (sx,sy) about point o. */
function xf(o, sx, sy, dx = 0) {
  return {
    pt: ([x, y]) => [o[0] + (x + dx - o[0]) * sx, o[1] + (y - o[1]) * sy],
    g: (body) => `<g transform="translate(${o[0]} ${o[1]}) scale(${sx} ${sy}) translate(${-o[0] + dx} ${-o[1]})">${body}</g>`,
    box: ([x, y, w, h]) => {
      const a = [o[0] + (x + dx - o[0]) * sx, o[1] + (y - o[1]) * sy];
      return [Math.floor(a[0] - 6), Math.floor(a[1] - 6), Math.ceil(w * sx + 12), Math.ceil(h * sy + 12)];
    },
  };
}
const mirrorBox = ([x, y, w, h]) => [CX * 2 - x - w, y, w, h];
const mirrorPt = ([x, y]) => [CX * 2 - x, y];

export function humanoid(book, id, L) {
  const W = L.wide ?? 1;
  const skin = L.skin, sh = L.skinSh, hi = L.skinHi;
  const body = xf([CX, 600], W, 1);

  // ---------------------------------------------------------- torso
  const chest = L.belly
    ? `<path d="M262 252 C 220 262, 170 270, 146 304 C 116 350, 124 420, 140 470 C 150 510, 170 560, 196 586 L 404 586 C 430 560, 450 510, 460 470 C 476 420, 484 350, 454 304 C 430 270, 380 262, 338 252 Z" fill="${skin}" ${STROKE}/>
       <path d="M460 470 C 476 420, 484 350, 454 304 C 444 296, 432 290, 420 284 C 446 340, 446 420, 420 480 C 404 520, 390 560, 384 586 L 404 586 C 430 560, 450 510, 460 470 Z" fill="${sh}" opacity="0.6"/>
       <path d="M170 430 C 200 560, 400 560, 430 430" fill="none" ${THIN} opacity="0.55"/>
       <ellipse cx="300" cy="500" rx="9" ry="6" fill="${sh}" ${THIN}/>
       <path d="M210 352 C 236 384, 280 384, 292 360 M390 352 C 364 384, 320 384, 308 360" fill="none" ${THIN} opacity="0.6"/>`
    : `<path d="M262 252 C 230 262, 182 268, 150 298 C 124 324, 138 384, 164 424 C 180 470, 198 520, 208 572 L 392 572 C 402 520, 420 470, 436 424 C 462 384, 476 324, 450 298 C 418 268, 370 262, 338 252 Z" fill="${skin}" ${STROKE}/>
       <path d="M392 572 C 402 520, 420 470, 436 424 C 462 384, 476 324, 450 298 C 440 290, 430 284, 420 280 C 440 330, 430 400, 400 450 C 384 490, 376 530, 372 572 Z" fill="${sh}" opacity="0.7"/>`;
  const muscles = L.muscles
    ? `<path d="M198 352 C 222 404, 286 410, 296 362" fill="none" ${STROKE}/><path d="M402 352 C 378 404, 314 410, 304 362" fill="none" ${STROKE}/>`
    : L.belly
      ? ''
      : `<path d="M214 360 C 236 390, 280 392, 294 368 M386 360 C 364 390, 320 392, 306 368" fill="none" ${THIN} opacity="0.5"/><path d="M300 420 L 300 520" ${THIN} opacity="0.3"/>`;
  const hair = L.chestHair
    ? Array.from({ length: 22 }, (_, i) => {
        const x = 250 + ((i * 37) % 100), y = 320 + ((i * 53) % 180);
        return `<path d="M${x} ${y} q 4 -6 8 0" stroke="${L.chestHair}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      }).join('')
    : '';
  const towelTorso = `
<path d="M196 548 C 258 566, 342 566, 404 548 L 424 646 C 342 662, 258 662, 176 646 Z" fill="${L.towel}" ${STROKE}/>
<path d="M190 600 C 260 614, 340 614, 412 600 L 416 618 C 340 632, 260 632, 186 618 Z" fill="${L.stripe}"/>
<path d="M330 560 C 340 590, 344 620, 340 654" fill="none" ${THIN} opacity="0.5"/>`;
  const torso = L.torsoBody ? `<path d="M266 214 L334 214 L344 268 L256 268 Z" fill="${skin}" ${STROKE}/>${L.torsoBody}` : `
<path d="M266 214 L334 214 L344 268 L256 268 Z" fill="${skin}" ${STROKE}/>
${body.g(chest + muscles + hair + towelTorso + `<ellipse cx="236" cy="330" rx="30" ry="12" fill="${hi}" opacity="0.4" transform="rotate(-18 236 330)"/>`)}
${L.torsoExtra ?? ''}`;

  // ---------------------------------------------------------- legs
  const legs = L.legsBody ?? body.g(`
<path d="M214 640 L 200 790 C 200 806, 250 806, 250 790 L 262 640 Z" fill="${skin}" ${STROKE}/>
<path d="M386 640 L 400 790 C 400 806, 350 806, 350 790 L 338 640 Z" fill="${skin}" ${STROKE}/>
<ellipse cx="222" cy="806" rx="40" ry="16" fill="${skin}" ${STROKE}/>
<ellipse cx="378" cy="806" rx="40" ry="16" fill="${skin}" ${STROKE}/>
<path d="M172 600 L 428 600 L 438 702 C 360 716, 240 716, 162 702 Z" fill="${L.towel}" ${STROKE}/>
<path d="M168 660 C 240 672, 360 672, 434 660 L 436 676 C 360 690, 240 690, 166 676 Z" fill="${L.stripe}"/>
<path d="M300 610 C 296 640, 298 680, 302 708" fill="none" ${THIN} opacity="0.4"/>`);

  // ---------------------------------------------------------- head
  const HW = L.headWide ?? 1;
  const headX = xf([CX, 270], HW, 1);
  const headShape = `
<ellipse cx="208" cy="184" rx="17" ry="26" fill="${skin}" ${STROKE}/>
<ellipse cx="392" cy="184" rx="17" ry="26" fill="${skin}" ${STROKE}/>
<path d="M214 122 C 214 80, 258 62, 300 62 C 342 62, 386 80, 386 122 L 392 204 C 392 252, 352 288, 300 288 C 248 288, 208 252, 208 204 Z" fill="${skin}" ${STROKE}/>
<path d="M386 122 L 392 204 C 392 252, 352 288, 300 288 C 340 270, 366 240, 368 200 L 366 130 Z" fill="${sh}" opacity="0.6"/>
<path d="M240 262 C 270 282, 330 282, 360 262" fill="none" ${THIN} opacity="0.5"/>`;
  const nose = `<path d="M300 166 C 292 192, 284 204, 296 212 C 304 216, 314 212, 314 204" fill="none" ${STROKE}/><ellipse cx="258" cy="196" rx="16" ry="8" fill="${hi}" opacity="0.6"/>`;
  const head = headX.g(headShape) + (L.beard ?? '') + nose + headX.g(L.hair ?? '') + (L.hat ?? '');
  const HEAD_BOX = headX.box([150, -10, 300, 340]);

  // face frames (same as Brody, brows tinted)
  const EYE_BOX = [222, 148, 156, 56];
  const eyeWhite = (cx) => `<ellipse cx="${cx}" cy="176" rx="20" ry="15" fill="#fff" ${STROKE}/>`;
  const pupil = (cx, dx = 0, dy = 0) => `<circle cx="${cx + dx}" cy="${178 + dy}" r="8" fill="${INK}"/><circle cx="${cx + dx - 3}" cy="${175 + dy}" r="2.6" fill="#fff"/>`;
  const eyes = {
    open: eyeWhite(264) + eyeWhite(336) + pupil(264, 2) + pupil(336, -2),
    side: eyeWhite(264) + eyeWhite(336) + pupil(264, 10, -1) + pupil(336, 10, -1),
    down: eyeWhite(264) + eyeWhite(336) + pupil(264, -6, 6) + pupil(336, -6, 6),
    closed: `<path d="M244 178 C 254 186, 274 186, 284 178 M316 178 C 326 186, 346 186, 356 178" fill="none" ${STROKE}/>`,
    calm: `<path d="M244 182 C 254 174, 274 174, 284 182 M316 182 C 326 174, 346 174, 356 182" fill="none" ${STROKE}/>`,
    squint: eyeWhite(264) + eyeWhite(336) + pupil(264, 1, 3) + pupil(336, -1, 3) +
      `<path d="M242 176 C 250 160, 278 160, 286 176 L 286 170 C 278 158, 250 158, 242 170 Z M314 176 C 322 160, 350 160, 358 176 L 358 170 C 350 158, 322 158, 314 170 Z" fill="${skin}" ${STROKE}/>`,
    wide: `<ellipse cx="264" cy="176" rx="22" ry="19" fill="#fff" ${STROKE}/><ellipse cx="336" cy="176" rx="22" ry="19" fill="#fff" ${STROKE}/><circle cx="264" cy="177" r="6" fill="${INK}"/><circle cx="336" cy="177" r="6" fill="${INK}"/>`,
  };
  const BROW_BOX = [224, 124, 152, 40];
  const bc = L.browColor ?? L.hairColor ?? '#3a2418';
  const brow = (pts) => `<path d="${pts}" fill="${bc}" ${THIN}/>`;
  const brows = {
    neutral: brow('M242 148 C 252 138, 274 136, 286 142 L 284 150 C 272 146, 254 148, 244 154 Z') + brow('M358 148 C 348 138, 326 136, 314 142 L 316 150 C 328 146, 346 148, 356 154 Z'),
    angry: brow('M242 140 C 254 140, 276 146, 288 154 L 284 160 C 272 154, 254 150, 244 148 Z') + brow('M358 140 C 346 140, 324 146, 312 154 L 316 160 C 328 154, 346 150, 356 148 Z'),
    worried: brow('M242 152 C 254 146, 272 136, 286 130 L 288 138 C 276 144, 256 152, 246 158 Z') + brow('M358 152 C 346 146, 328 136, 314 130 L 312 138 C 324 144, 344 152, 354 158 Z'),
    raised: brow('M242 140 C 252 128, 274 126, 286 132 L 284 140 C 272 136, 254 138, 244 146 Z') + brow('M358 140 C 348 128, 326 126, 314 132 L 316 140 C 328 136, 346 138, 356 146 Z'),
  };
  const MOUTH_BOX = [246, 208, 108, 56];
  const mouths = {
    smirk: `<path d="M262 232 C 280 244, 314 244, 338 226" fill="none" ${STROKE}/><path d="M334 222 L 342 230" ${THIN}/>`,
    talk: `<path d="M262 226 C 280 222, 320 222, 338 226 C 336 250, 316 258, 300 258 C 284 258, 264 250, 262 226 Z" fill="#7a2a22" ${STROKE}/><path d="M276 248 C 290 240, 310 240, 324 248 C 316 256, 284 256, 276 248 Z" fill="#e0646a"/><path d="M268 228 L 332 228 L 330 236 L 270 236 Z" fill="#fff"/>`,
    grunt: `<rect x="260" y="222" width="80" height="24" rx="10" fill="#fff" ${STROKE}/><path d="M280 222 L280 246 M300 222 L300 246 M320 222 L320 246 M262 234 L338 234" ${THIN}/>`,
    o: `<ellipse cx="300" cy="236" rx="14" ry="18" fill="#7a2a22" ${STROKE}/>`,
    hum: `<ellipse cx="300" cy="234" rx="10" ry="6" fill="#7a2a22" ${STROKE}/>`,
    flat: `<path d="M270 236 C 285 232, 315 232, 330 236" fill="none" ${STROKE}/>`,
    grin: `<path d="M258 224 C 280 230, 320 230, 342 224 C 338 252, 318 262, 300 262 C 282 262, 262 252, 258 224 Z" fill="#fff" ${STROKE}/><path d="M262 238 L 338 238" ${THIN}/>`,
    blow: `<ellipse cx="300" cy="236" rx="9" ry="9" fill="#7a2a22" ${STROKE}/>`,
    ...(L.mouths ?? {}),
  };
  const flush = `
<ellipse cx="246" cy="214" rx="28" ry="16" fill="#ff3b3b" opacity="0.55"/>
<ellipse cx="354" cy="214" rx="28" ry="16" fill="#ff3b3b" opacity="0.55"/>
<ellipse cx="300" cy="206" rx="12" ry="9" fill="#ff3b3b" opacity="0.45"/>
<path d="M232 150 C 270 140, 330 140, 368 150 L 370 168 C 330 158, 270 158, 230 168 Z" fill="#ff5a4a" opacity="0.25"/>`;
  const sz = L.sweatSize ?? 1;
  const sweatHeadLight = drop(236, 160, 1.1 * sz) + drop(372, 170, 1.0 * sz) + drop(320, 150, 0.8 * sz);
  const sweatHeadHeavy = sweatHeadLight + drop(260, 152, 0.9 * sz) + drop(214, 220, 1.2 * sz) + drop(388, 230, 1.2 * sz) + drop(290, 270, 0.9 * sz) + drop(345, 262, 1.0 * sz);
  const BODY_BOX = body.box([120, 240, 360, 420]);
  const sb = (x, y, s) => drop(CX + (x - CX) * W, y, s * sz);
  const sweatBodyLight = sb(210, 330, 1.2) + sb(390, 350, 1.1) + sb(300, 420, 1.0);
  const sweatBodyHeavy = sweatBodyLight + sb(250, 300, 1.0) + sb(350, 300, 1.0) + sb(180, 420, 1.3) + sb(420, 430, 1.3) + sb(270, 500, 1.0) + sb(330, 520, 1.1);

  // ---------------------------------------------------------- arms (left, mirrored to right)
  const S0 = [176, 302];
  const AS = L.armScale ?? 1;
  const shoulderL = [CX - (CX - S0[0]) * W, S0[1]];
  const arm = xf(shoulderL, AS, AS, shoulderL[0] - S0[0]);
  const ELBOW_L = arm.pt([128, 446]);
  const FIST_L = arm.pt([166, 568]);
  const upperL = arm.g(`
<path d="M162 278 C 120 286, 96 338, 104 392 C 108 426, 112 448, 126 466 C 150 476, 166 464, 170 444 C 180 404, 210 362, 210 322 C 210 294, 188 276, 162 278 Z" fill="${skin}" ${STROKE}/>
<path d="M120 330 C 106 360, 108 410, 124 450 C 132 440, 132 420, 130 400 C 128 370, 128 350, 120 330 Z" fill="${sh}" opacity="0.55"/>
${L.muscles ? `<ellipse cx="170" cy="340" rx="18" ry="30" fill="${hi}" opacity="0.5" transform="rotate(20 170 340)"/>` : ''}`);
  const foreBody = (ring) => `
<path d="M104 444 C 100 488, 126 534, 140 556 L 194 546 C 184 514, 164 474, 156 444 C 148 424, 110 424, 104 444 Z" fill="${skin}" ${STROKE}/>
<path d="M110 460 C 112 500, 130 530, 142 550 L 156 548 C 140 520, 126 490, 122 456 Z" fill="${sh}" opacity="0.5"/>
<circle cx="166" cy="568" r="32" fill="${skin}" ${STROKE}/>
<path d="M146 556 C 156 550, 176 550, 188 558 M148 572 C 158 566, 178 566, 190 574" fill="none" ${THIN}/>
${ring ? `<path d="M176 574 C 182 576, 190 578, 194 582" stroke="${ring}" stroke-width="7" stroke-linecap="round"/>` : ''}`;
  const foreL = arm.g(foreBody(L.ring));
  const foreR = mirror(CX, arm.g(foreBody(null)));
  const upperR = mirror(CX, upperL);
  const UPPER_L_BOX = arm.box([92, 268, 128, 210]);
  const FORE_L_BOX = arm.box([92, 414, 138, 196]);

  const parts = [
    { id: 'legs', parent: null, pivot: [300, 600], z: 0, frames: { default: { box: L.legsBox ?? body.box([150, 590, 300, 236]), body: legs } } },
    { id: 'torso', parent: null, pivot: [300, 600], z: 2, frames: { default: { box: L.torsoBox ?? body.box([118, 206, 364, 470]), body: torso } } },
    { id: 'sweatBody', parent: 'torso', pivot: [300, 600], z: 3, alpha: 0, frames: { light: { box: BODY_BOX, body: sweatBodyLight }, heavy: { box: BODY_BOX, body: sweatBodyHeavy } } },
    { id: 'upperArmL', parent: 'torso', pivot: shoulderL, z: 4, frames: { default: { box: UPPER_L_BOX, body: upperL } } },
    { id: 'forearmL', parent: 'upperArmL', pivot: ELBOW_L, z: 5, frames: { default: { box: FORE_L_BOX, body: foreL } } },
    { id: 'upperArmR', parent: 'torso', pivot: mirrorPt(shoulderL), z: 4, frames: { default: { box: mirrorBox(UPPER_L_BOX), body: upperR } } },
    { id: 'forearmR', parent: 'upperArmR', pivot: mirrorPt(ELBOW_L), z: 5, frames: { default: { box: mirrorBox(FORE_L_BOX), body: foreR } } },
    { id: 'head', parent: 'torso', pivot: [300, 270], z: 7, frames: { default: { box: HEAD_BOX, body: head } } },
    { id: 'flush', parent: 'head', pivot: [300, 270], z: 8, alpha: 0, frames: { default: { box: [184, 50, 232, 244], body: flush } } },
    { id: 'eyes', parent: 'head', pivot: [300, 176], z: 9, frames: Object.fromEntries(Object.entries(eyes).map(([k, b]) => [k, { box: EYE_BOX, body: b }])) },
    { id: 'brows', parent: 'head', pivot: [300, 146], z: 10, frames: Object.fromEntries(Object.entries(brows).map(([k, b]) => [k, { box: BROW_BOX, body: b }])) },
    { id: 'mouth', parent: 'head', pivot: [300, 236], z: 10, frames: Object.fromEntries(Object.entries(mouths).map(([k, b]) => [k, { box: MOUTH_BOX, body: b }])) },
    { id: 'sweatHead', parent: 'head', pivot: [300, 270], z: 12, alpha: 0, frames: { light: { box: [184, 50, 232, 244], body: sweatHeadLight }, heavy: { box: [184, 50, 232, 244], body: sweatHeadHeavy } } },
  ];
  if (L.armsHidden) for (const p of parts) if (/^(upper|fore)arm/.test(p.id)) p.hidden = true;
  if (L.overFace) parts.push({ id: 'overFace', parent: 'head', pivot: [300, 270], z: 11, frames: { default: { box: L.overFace.box, body: L.overFace.body } } });
  if (L.headTop) parts.push({ id: 'headTop', parent: 'head', pivot: [300, 270], z: 11, frames: { default: { box: L.headTop.box, body: L.headTop.body } } });

  // Hand props: drawn around a fist at the origin, pointing down; placed on the chosen hand.
  for (const p of L.props ?? []) {
    const fist = p.hand === 'L' ? FIST_L : mirrorPt(FIST_L);
    const sx = p.hand === 'L' ? 1 : -1;
    const g = `<g transform="translate(${fist[0]} ${fist[1]}) scale(${sx * AS} ${AS})">${p.body}</g>`;
    const [bx, by, bw, bh] = p.box; // in fist space
    const x0 = sx > 0 ? fist[0] + bx * AS : fist[0] - (bx + bw) * AS;
    const box = [Math.floor(x0 - 6), Math.floor(fist[1] + by * AS - 6), Math.ceil(bw * AS + 12), Math.ceil(bh * AS + 12)];
    parts.push({ id: p.id, parent: p.hand === 'L' ? 'forearmL' : 'forearmR', pivot: p.hand === 'L' ? ELBOW_L : mirrorPt(ELBOW_L), z: p.z ?? 6, hidden: true, frames: { default: { box, body: g } } });
  }
  const fl = [FIST_L[0] - ELBOW_L[0], FIST_L[1] - ELBOW_L[1]];
  const sockets = {
    fistL: { part: 'forearmL', x: fl[0], y: fl[1] },
    fistR: { part: 'forearmR', x: -fl[0], y: fl[1] },
    bubble: { part: 'head', x: 0, y: -205 },
    callout: { part: 'head', x: 0, y: 80 },
    drip: { part: 'head', x: 0, y: -20, w: 140, h: 40 },
    aura: { part: null, x: 0, y: -240 },
  };
  book.character(id, { origin: [300, 600], scale: L.scale ?? 1, sockets, parts });
  return { fistL: FIST_L, fistR: mirrorPt(FIST_L) };
}

// ------------------------------------------------------------------ shared props (fist space, pointing down)
export const PROPS = {
  phone: { box: [-34, -50, 68, 90], body: `<rect x="-26" y="-46" width="52" height="80" rx="9" fill="#1d1d24" ${STROKE} transform="rotate(-12)"/><rect x="-18" y="-36" width="36" height="58" rx="5" fill="#ff6a3d" transform="rotate(-12)"/><path d="M-10 4 L -2 -14 L 4 -2 L 12 -20" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" transform="rotate(-12)"/>` },
  mister: { box: [-26, -96, 60, 130], body: `<rect x="-20" y="-40" width="40" height="70" rx="10" fill="#9fe7ff" fill-opacity="0.85" ${STROKE}/><rect x="-10" y="-70" width="20" height="32" fill="#eee" ${THIN}/><path d="M-6 -70 L -6 -88 L 26 -88 L 26 -78 L 6 -78" fill="#f4f4f4" ${THIN}/><path d="M-12 -6 L 12 -6" stroke="#2bb3a3" stroke-width="6"/>` },
  venik: {
    box: [-70, -20, 140, 250],
    body: `<path d="M-6 -10 L 6 -10 L 8 60 L -8 60 Z" fill="#a8743f" ${THIN}/>
${Array.from({ length: 14 }, (_, i) => {
  const a = -0.55 + (i / 13) * 1.1, len = 150 + ((i * 29) % 40);
  const x = Math.sin(a) * len, y = 60 + Math.cos(a) * len;
  return `<path d="M0 60 L ${x.toFixed(0)} ${y.toFixed(0)}" stroke="#6b4a2a" stroke-width="3"/><ellipse cx="${(x * 0.8).toFixed(0)}" cy="${(60 + (y - 60) * 0.8).toFixed(0)}" rx="16" ry="10" fill="${i % 2 ? '#5fa84a' : '#79c25a'}" ${THIN} transform="rotate(${(a * -57).toFixed(0)} ${(x * 0.8).toFixed(0)} ${(60 + (y - 60) * 0.8).toFixed(0)})"/><ellipse cx="${(x * 0.55).toFixed(0)}" cy="${(60 + (y - 60) * 0.55).toFixed(0)}" rx="14" ry="9" fill="${i % 2 ? '#79c25a' : '#5fa84a'}" ${THIN}/>`;
}).join('')}
<path d="M-10 50 L 10 50" stroke="#e0c080" stroke-width="6"/>`,
  },
  bucket: { box: [-70, -20, 140, 170], body: `<path d="M-6 -10 C -40 0, -48 40, -50 50 M6 -10 C 40 0, 48 40, 50 50" stroke="#4e3020" stroke-width="5" fill="none"/><path d="M-58 50 L 58 50 L 48 140 L -48 140 Z" fill="#c98b52" ${STROKE}/><path d="M-56 70 L 56 70 M-50 120 L 50 120" stroke="#6b6f76" stroke-width="7"/><ellipse cx="0" cy="50" rx="58" ry="12" fill="#7fc4e8" ${THIN}/>` },
  log: { box: [-80, -40, 160, 80], body: `<rect x="-70" y="-26" width="140" height="52" rx="22" fill="#8a5a32" ${STROKE} transform="rotate(-20)"/><ellipse cx="62" cy="-22" rx="14" ry="24" fill="#e0b080" ${THIN} transform="rotate(-20 62 -22)"/>` },
};
