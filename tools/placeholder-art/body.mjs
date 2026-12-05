import { INK, STROKE, THIN, mirror, drop } from './lib.mjs';
import { loadSkeleton, headSpace, rigged } from './skeleton.mjs';

// A body drawn from a skeleton (skeletons/<id>.json). Every part is built around the skeleton's
// joints, so moving a joint moves the art with it and the manifest pivots come from the same
// numbers. Limbs are drawn hanging straight along their bone; posture (hands on knees, a slouch)
// is carried by rest rotations. Limbs are capsules centred on their joints, so a joint stays
// covered at any rotation. The head and face frames are the shared head, placed by headSpace().
const CX = 300;
const f1 = (v) => Math.round(v * 10) / 10;
const P = (p) => `${f1(p[0])} ${f1(p[1])}`;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const lerp = (a, b, t) => a + (b - a) * t;

/** Smooth closed path through points (Catmull-Rom as cubic Béziers). */
export function spline(pts, closed = true) {
  const n = pts.length;
  const at = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${P(pts[0])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${P(c1)}, ${P(c2)}, ${P(p2)}`;
  }
  return d + (closed ? ' Z' : '');
}

/** A limb from a to b: round caps of radius ra and rb centred on the joints, sides bulging out. */
export function capsule(a, b, ra, rb, bulge = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  const d = [dx / L, dy / L], n = [-d[1], d[0]];
  const A1 = add(a, n, ra), B1 = add(b, n, rb), B2 = add(b, n, -rb), A2 = add(a, n, -ra);
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const rm = ((ra + rb) / 2) * (1 + 2 * bulge);
  const C1 = add(m, n, rm), C2 = add(m, n, -rm);
  return `M${P(A1)} Q ${P(C1)} ${P(B1)} A ${f1(rb)} ${f1(rb)} 0 0 0 ${P(B2)} Q ${P(C2)} ${P(A2)} A ${f1(ra)} ${f1(ra)} 0 0 0 ${P(A1)} Z`;
}

/** Box around points, padded. */
function bbox(pts, pad) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x = Math.floor(Math.min(...xs) - pad), y = Math.floor(Math.min(...ys) - pad);
  return [x, y, Math.ceil(Math.max(...xs) + pad) - x, Math.ceil(Math.max(...ys) + pad) - y];
}
const mirrorBox = ([x, y, w, h]) => [CX * 2 - x - w, y, w, h];

// ------------------------------------------------------------------ the shared head (head space)
const HEAD_SHAPE = (skin, sh) => `
<ellipse cx="208" cy="184" rx="17" ry="26" fill="${skin}" ${STROKE}/>
<ellipse cx="392" cy="184" rx="17" ry="26" fill="${skin}" ${STROKE}/>
<path d="M214 122 C 214 80, 258 62, 300 62 C 342 62, 386 80, 386 122 L 392 204 C 392 252, 352 288, 300 288 C 248 288, 208 252, 208 204 Z" fill="${skin}" ${STROKE}/>
<path d="M386 122 L 392 204 C 392 252, 352 288, 300 288 C 340 270, 366 240, 368 200 L 366 130 Z" fill="${sh}" opacity="0.6"/>
<path d="M240 262 C 270 282, 330 282, 360 262" fill="none" ${THIN} opacity="0.5"/>`;
const NOSE = (hi) => `<path d="M300 166 C 292 192, 284 204, 296 212 C 304 216, 314 212, 314 204" fill="none" ${STROKE}/><ellipse cx="258" cy="196" rx="16" ry="8" fill="${hi}" opacity="0.6"/>`;

function faceFrames(L) {
  const skin = L.skin;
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
  const bc = L.browColor ?? L.hairColor ?? '#3a2418';
  const brow = (pts) => `<path d="${pts}" fill="${bc}" ${THIN}/>`;
  const brows = {
    neutral: brow('M242 148 C 252 138, 274 136, 286 142 L 284 150 C 272 146, 254 148, 244 154 Z') + brow('M358 148 C 348 138, 326 136, 314 142 L 316 150 C 328 146, 346 148, 356 154 Z'),
    angry: brow('M242 140 C 254 140, 276 146, 288 154 L 284 160 C 272 154, 254 150, 244 148 Z') + brow('M358 140 C 346 140, 324 146, 312 154 L 316 160 C 328 154, 346 150, 356 148 Z'),
    worried: brow('M242 152 C 254 146, 272 136, 286 130 L 288 138 C 276 144, 256 152, 246 158 Z') + brow('M358 152 C 346 146, 328 136, 314 130 L 312 138 C 324 144, 344 152, 354 158 Z'),
    raised: brow('M242 140 C 252 128, 274 126, 286 132 L 284 140 C 272 136, 254 138, 244 146 Z') + brow('M358 140 C 348 128, 326 126, 314 132 L 316 140 C 328 136, 346 138, 356 146 Z'),
  };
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
  return { eyes, brows, mouths };
}

// ------------------------------------------------------------------ props (fist space, pointing down)
function propPart(p, fist, elbow, k, side) {
  const sx = side === 'L' ? 1 : -1;
  const body = `<g transform="translate(${f1(fist[0])} ${f1(fist[1])}) scale(${sx * k} ${k})">${p.body}</g>`;
  const [bx, by, bw, bh] = p.box;
  const x0 = sx > 0 ? fist[0] + bx * k : fist[0] - (bx + bw) * k;
  const box = [Math.floor(x0 - 6), Math.floor(fist[1] + by * k - 6), Math.ceil(bw * k + 12), Math.ceil(bh * k + 12)];
  return { id: p.id, parent: `forearm${side}`, pivot: elbow, z: p.z ?? 6, hidden: true, frames: { default: { box, body } } };
}

/**
 * Draw a character from its skeleton.
 * L (look): skin, skinSh, skinHi, towel, stripe, hairColor, browColor, hair, beard, hat (head
 * space), overFace/headTop {box, body} (head space), mouths, props [{id, hand, box, body, z}],
 * torsoExtra(g), legsExtra(g), chair(g) (a layer behind him), armsHidden, chestHair, mouthBox
 * (head space, for a mouth frame that reaches past the usual box).
 */
export function body(book, id, L) {
  const sk = loadSkeleton(id);
  const B = sk.body;
  const J = sk.joints;
  const skin = L.skin, sh = L.skinSh, hi = L.skinHi;
  const hip = J.hip, neck = J.neck;

  // ---------------------------------------------------------- torso
  const T = B.torso;
  const outline = T.outline; // [halfWidth, y] down the left side, starting at the trapezius
  const hwAt = (y) => {
    if (y <= outline[0][1]) return outline[0][0];
    for (let i = 1; i < outline.length; i++) if (y <= outline[i][1]) {
      const [w0, y0] = outline[i - 1], [w1, y1] = outline[i];
      return lerp(w0, w1, (y - y0) / (y1 - y0));
    }
    return outline[outline.length - 1][0];
  };
  const top = outline[0][1], bot = outline[outline.length - 1][1];
  const left = outline.map(([w, y]) => [CX - w, y]);
  const right = outline.map(([w, y]) => [CX + w, y]).reverse();
  const neckW = T.neckW;
  const neckTop = neck[1] - 56;
  const neckShape = `<path d="M${CX - neckW / 2} ${neckTop} L ${CX + neckW / 2} ${neckTop} L ${CX + neckW / 2 + 8} ${top + 16} L ${CX - neckW / 2 - 8} ${top + 16} Z" fill="${skin}" ${STROKE}/>`;
  const trunk = [[CX - neckW / 2 - 4, top - 8], ...left, ...right, [CX + neckW / 2 + 4, top - 8]];
  const shadeRight = [
    ...outline.slice(1).map(([w, y]) => [CX + w, y]),
    ...outline.slice(1).reverse().map(([w, y]) => [CX + w * 0.72, y]),
  ];
  const chestY = lerp(top, bot, 0.3);
  const g = { CX, hip, neck, top, bot, hwAt, chestY, skin, sh, hi, J };
  let details = '';
  const pecY = lerp(top, bot, T.pecs ?? 0.32);
  const pw = hwAt(pecY);
  if (T.style === 'muscle' || T.style === 'barrel') {
    details += `<path d="M${CX - pw * 0.72} ${pecY - 20} C ${CX - pw * 0.6} ${pecY + 26}, ${CX - 12} ${pecY + 30}, ${CX - 4} ${pecY - 4} M${CX + pw * 0.72} ${pecY - 20} C ${CX + pw * 0.6} ${pecY + 26}, ${CX + 12} ${pecY + 30}, ${CX + 4} ${pecY - 4}" fill="none" ${STROKE}/>`;
  } else if (T.style === 'belly') {
    details += `<path d="M${CX - pw * 0.66} ${pecY - 10} C ${CX - pw * 0.5} ${pecY + 26}, ${CX - 20} ${pecY + 26}, ${CX - 8} ${pecY + 4} M${CX + pw * 0.66} ${pecY - 10} C ${CX + pw * 0.5} ${pecY + 26}, ${CX + 20} ${pecY + 26}, ${CX + 8} ${pecY + 4}" fill="none" ${THIN} opacity="0.6"/>`;
    const by = lerp(top, bot, T.bellyFold ?? 0.72), bw = hwAt(by) * 0.86;
    details += `<path d="M${CX - bw} ${by - 40} C ${CX - bw * 0.7} ${by + 30}, ${CX + bw * 0.7} ${by + 30}, ${CX + bw} ${by - 40}" fill="none" ${THIN} opacity="0.55"/>`;
    details += `<ellipse cx="${CX}" cy="${by - 28}" rx="9" ry="6" fill="${sh}" ${THIN}/>`;
  } else {
    details += `<path d="M${CX - pw * 0.62} ${pecY - 6} C ${CX - pw * 0.5} ${pecY + 20}, ${CX - 18} ${pecY + 22}, ${CX - 6} ${pecY + 4} M${CX + pw * 0.62} ${pecY - 6} C ${CX + pw * 0.5} ${pecY + 20}, ${CX + 18} ${pecY + 22}, ${CX + 6} ${pecY + 4}" fill="none" ${THIN} opacity="0.5"/>`;
    details += `<path d="M${CX} ${pecY + 40} L ${CX} ${lerp(top, bot, 0.85)}" ${THIN} opacity="0.3"/>`;
  }
  if (L.chestHair) {
    details += Array.from({ length: 26 }, (_, i) => {
      const x = CX - pw * 0.5 + ((i * 37) % Math.round(pw)), y = pecY - 10 + ((i * 53) % Math.round((bot - pecY) * 0.7));
      return `<path d="M${x} ${y} q 4 -6 8 0" stroke="${L.chestHair}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    }).join('');
  }
  // the towel round his hips
  const tT = hip[1] - 50, tB = hip[1] + 46;
  const tw0 = hwAt(tT) + 8, tw1 = tw0 + 20;
  const hipTowel = `
<path d="M${CX - tw0} ${tT} C ${CX - tw0 * 0.4} ${tT + 18}, ${CX + tw0 * 0.4} ${tT + 18}, ${CX + tw0} ${tT} L ${CX + tw1} ${tB} C ${CX + tw1 * 0.4} ${tB + 16}, ${CX - tw1 * 0.4} ${tB + 16}, ${CX - tw1} ${tB} Z" fill="${L.towel}" ${STROKE}/>
<path d="M${CX - tw0 - 6} ${hip[1]} C ${CX - tw0 * 0.4} ${hip[1] + 14}, ${CX + tw0 * 0.4} ${hip[1] + 14}, ${CX + tw0 + 6} ${hip[1]} L ${CX + tw0 + 7} ${hip[1] + 18} C ${CX + tw0 * 0.4} ${hip[1] + 32}, ${CX - tw0 * 0.4} ${hip[1] + 32}, ${CX - tw0 - 7} ${hip[1] + 18} Z" fill="${L.stripe}"/>
<path d="M${CX + tw0 * 0.3} ${tT + 12} C ${CX + tw0 * 0.36} ${tT + 42}, ${CX + tw0 * 0.38} ${tT + 72}, ${CX + tw0 * 0.34} ${tB + 8}" fill="none" ${THIN} opacity="0.5"/>`;
  const torsoBody = L.torsoBody ? L.torsoBody(g) : `
${neckShape}
<path d="${spline(trunk)}" fill="${skin}" ${STROKE}/>
<path d="${spline(shadeRight)}" fill="${sh}" opacity="0.55"/>
${details}
<ellipse cx="${CX - pw * 0.5}" cy="${pecY - 8}" rx="${f1(pw * 0.22)}" ry="${f1(pw * 0.09)}" fill="${hi}" opacity="0.5" transform="rotate(-18 ${CX - pw * 0.5} ${pecY - 8})"/>
${L.torsoExtra ? L.torsoExtra(g) : ''}
${L.noHipTowel ? '' : hipTowel}`;
  const torsoBox = L.torsoBox ?? bbox([...trunk, [CX - tw1, tB + 16], [CX + tw1, tB + 16], [CX, neckTop]], 10);

  // ---------------------------------------------------------- legs (lap towel, shins, feet)
  const G = B.legs;
  const knee = J.kneeL, foot = J.footL;
  const lapT = hip[1], lapB = G.lapBottom ?? knee[1];
  const lw0 = G.lapW, lw1 = G.lapW + 10;
  const shin = (k, f, s) => `<path d="${capsule(k, [f[0], f[1] - G.footH * 0.4], G.shinW, G.shinW * 0.72)}" fill="${skin}" ${STROKE}/>` +
    `<path d="${capsule([k[0] + s * G.shinW * 0.35, k[1] + 14], [f[0] + s * G.shinW * 0.28, f[1] - G.footH * 0.4 - 4], G.shinW * 0.3, G.shinW * 0.22)}" fill="${sh}" opacity="0.55"/>`;
  const footShape = (f) => `<ellipse cx="${f[0]}" cy="${f[1]}" rx="${G.footW}" ry="${G.footH}" fill="${skin}" ${STROKE}/>`;
  const kneeTop = (k) => [k[0], lapT + 30];
  const legsBody = L.legsBody ? L.legsBody(g) : `
${shin(kneeTop(knee), foot, 1)}${shin(kneeTop([600 - knee[0], knee[1]]), [600 - foot[0], foot[1]], -1)}
${footShape(foot)}${footShape([600 - foot[0], foot[1]])}
${G.kneeCap ? [knee, [600 - knee[0], knee[1]]].map((k) => `<ellipse cx="${k[0]}" cy="${k[1]}" rx="${f1(G.shinW * 1.12)}" ry="${f1(G.shinW * 0.78)}" fill="${skin}" ${STROKE}/><ellipse cx="${k[0] - G.shinW * 0.3}" cy="${k[1] - G.shinW * 0.25}" rx="${f1(G.shinW * 0.35)}" ry="${f1(G.shinW * 0.18)}" fill="${hi}" opacity="0.55"/>`).join('') : ''}
<path d="M${CX - lw0} ${lapT} L ${CX + lw0} ${lapT} L ${CX + lw1} ${lapB} C ${CX + lw1 * 0.5} ${lapB + 14}, ${CX - lw1 * 0.5} ${lapB + 14}, ${CX - lw1} ${lapB} Z" fill="${L.towel}" ${STROKE}/>
<path d="M${CX - lw1 + 4} ${lapB - 40} C ${CX - lw1 * 0.5} ${lapB - 28}, ${CX + lw1 * 0.5} ${lapB - 28}, ${CX + lw1 - 4} ${lapB - 40} L ${CX + lw1 - 2} ${lapB - 24} C ${CX + lw1 * 0.5} ${lapB - 12}, ${CX - lw1 * 0.5} ${lapB - 12}, ${CX - lw1 + 2} ${lapB - 24} Z" fill="${L.stripe}"/>
<path d="M${CX} ${lapT + 10} C ${CX - 4} ${lapT + 40}, ${CX - 2} ${lapB - 30}, ${CX + 2} ${lapB + 6}" fill="none" ${THIN} opacity="0.4"/>
${L.legsExtra ? L.legsExtra(g) : ''}`;
  const legsBox = L.legsBox ?? bbox([[CX - lw1, lapT], [CX + lw1, lapB + 14], [foot[0] - G.footW, foot[1] + G.footH], [600 - foot[0] + G.footW, foot[1] + G.footH], [knee[0] - G.shinW, knee[1]], [600 - knee[0] + G.shinW, knee[1]]], 8);

  // ---------------------------------------------------------- arms (left drawn, mirrored right)
  const A = B.arms;
  const S = J.shoulderL, E = J.elbowL, F = J.fistL;
  const [ra, rb] = A.upper, [rc, rd] = A.fore;
  const upperL = `<path d="${capsule(S, E, ra, rb, A.bulge ?? 0.12)}" fill="${skin}" ${STROKE}/>` +
    `<path d="${capsule(add(S, [-ra * 0.45, ra * 0.4]), add(E, [-rb * 0.45, -rb * 0.2]), ra * 0.35, rb * 0.3)}" fill="${sh}" opacity="0.5"/>` +
    `<ellipse cx="${f1(S[0] + ra * 0.2)}" cy="${f1(S[1] + (E[1] - S[1]) * 0.3)}" rx="${f1(ra * 0.3)}" ry="${f1((E[1] - S[1]) * 0.18)}" fill="${hi}" opacity="0.45"/>`;
  const wrist = [F[0], F[1] - A.fist * 0.5];
  const foreBody = (ring) => `<path d="${capsule(E, wrist, rc, rd, 0.06)}" fill="${skin}" ${STROKE}/>` +
    `<path d="${capsule(add(E, [-rc * 0.5, rc * 0.4]), add(wrist, [-rd * 0.45, -4]), rc * 0.3, rd * 0.25)}" fill="${sh}" opacity="0.5"/>` +
    `<circle cx="${F[0]}" cy="${F[1]}" r="${A.fist}" fill="${skin}" ${STROKE}/>` +
    `<path d="M${F[0] - A.fist * 0.6} ${F[1] - A.fist * 0.2} C ${F[0] - A.fist * 0.2} ${F[1] - A.fist * 0.4}, ${F[0] + A.fist * 0.3} ${F[1] - A.fist * 0.4}, ${F[0] + A.fist * 0.7} ${F[1] - A.fist * 0.1} M${F[0] - A.fist * 0.55} ${F[1] + A.fist * 0.25} C ${F[0] - A.fist * 0.15} ${F[1] + A.fist * 0.05}, ${F[0] + A.fist * 0.3} ${F[1] + A.fist * 0.05}, ${F[0] + A.fist * 0.7} ${F[1] + A.fist * 0.3}" fill="none" ${THIN}/>` +
    (ring ? `<path d="M${F[0] + A.fist * 0.3} ${F[1] + A.fist * 0.2} l ${A.fist * 0.5} ${A.fist * 0.25}" stroke="${ring}" stroke-width="7" stroke-linecap="round"/>` : '');
  const UPPER_L_BOX = bbox([add(S, [-ra, -ra]), add(S, [ra, ra]), add(E, [-rb, -rb]), add(E, [rb, rb])], 8 + ra * 0.3);
  const FORE_L_BOX = bbox([add(E, [-rc, -rc]), add(E, [rc, rc]), add(F, [-A.fist, -A.fist]), add(F, [A.fist, A.fist])], 8);

  // ---------------------------------------------------------- head and face (head space)
  const HS = headSpace(sk);
  const head = HS.g(HEAD_SHAPE(skin, sh) + (L.beard ?? '') + NOSE(hi) + (L.hair ?? '') + (L.hat ?? ''));
  const HEAD_BOX = HS.box(L.headBox ?? [150, -10, 300, 340]);
  const { eyes, brows, mouths } = faceFrames(L);
  const frames = (set, box) => Object.fromEntries(Object.entries(set).map(([k, b]) => [k, { box: HS.box(box), body: HS.g(b) }]));
  const flush = `
<ellipse cx="246" cy="214" rx="30" ry="17" fill="#ff3b3b" opacity="0.6"/>
<ellipse cx="354" cy="214" rx="30" ry="17" fill="#ff3b3b" opacity="0.6"/>
<ellipse cx="300" cy="206" rx="12" ry="9" fill="#ff3b3b" opacity="0.45"/>
<path d="M232 150 C 270 140, 330 140, 368 150 L 370 168 C 330 158, 270 158, 230 168 Z" fill="#ff5a4a" opacity="0.25"/>`;
  // drops grow a little on small heads so they still read at phone size
  const dz = (L.sweatSize ?? 1) / Math.min(1, HS.sy);
  const sweatHeadLight = drop(236, 160, 1.1 * dz) + drop(372, 170, 1.0 * dz) + drop(320, 150, 0.8 * dz);
  const sweatHeadHeavy = sweatHeadLight + drop(260, 152, 0.9 * dz) + drop(214, 220, 1.2 * dz) + drop(388, 230, 1.2 * dz) + drop(290, 270, 0.9 * dz) + drop(345, 262, 1.0 * dz);
  const FACE_BOX = [196, 120, 208, 176];

  // ---------------------------------------------------------- sweat on the body, placed by the torso
  const at = (u, v) => { const y = lerp(top, bot, v); return [CX + u * hwAt(y), y]; };
  const bs = (B.sweatScale ?? 1) * (L.sweatSize ?? 1);
  const light = [[-0.55, 0.22, 1.2], [0.6, 0.27, 1.1], [0.02, 0.45, 1.0]];
  const heavy = [...light, [-0.3, 0.12, 1.0], [0.3, 0.12, 1.0], [-0.75, 0.48, 1.3], [0.75, 0.5, 1.3], [-0.2, 0.68, 1.0], [0.25, 0.72, 1.1]];
  const dropsAt = (list) => list.map(([u, v, s]) => drop(...at(u, v), s * bs)).join('');
  const BODY_BOX = bbox(heavy.map(([u, v, s]) => at(u, v)), 26 * bs);

  // ---------------------------------------------------------- assemble
  const parts = [];
  if (L.chair) parts.push({ id: 'chair', parent: null, joint: 'hip', z: -1, frames: { default: L.chair(g) } });
  parts.push(
    { id: 'legs', parent: null, z: 0, frames: { default: { box: legsBox, body: legsBody } } },
    { id: 'torso', parent: null, z: 2, frames: { default: { box: torsoBox, body: torsoBody } } },
    { id: 'sweatBody', parent: 'torso', z: 3, alpha: 0, frames: { light: { box: BODY_BOX, body: dropsAt(light) }, heavy: { box: BODY_BOX, body: dropsAt(heavy) } } },
    { id: 'upperArmL', parent: 'torso', z: 4, frames: { default: { box: UPPER_L_BOX, body: upperL } } },
    { id: 'forearmL', parent: 'upperArmL', z: 5, frames: { default: { box: FORE_L_BOX, body: foreBody(L.ring) } } },
    { id: 'upperArmR', parent: 'torso', z: 4, frames: { default: { box: mirrorBox(UPPER_L_BOX), body: mirror(CX, upperL) } } },
    { id: 'forearmR', parent: 'upperArmR', z: 5, frames: { default: { box: mirrorBox(FORE_L_BOX), body: mirror(CX, foreBody(null)) } } },
    { id: 'head', parent: 'torso', z: 7, frames: { default: { box: HEAD_BOX, body: head } } },
    { id: 'flush', parent: 'head', z: 8, alpha: 0, frames: { default: { box: HS.box(FACE_BOX), body: HS.g(flush) } } },
    { id: 'eyes', parent: 'head', z: 9, frames: frames(eyes, [222, 148, 156, 56]) },
    { id: 'brows', parent: 'head', z: 10, frames: frames(brows, [224, 120, 152, 44]) },
    { id: 'mouth', parent: 'head', z: 10, frames: frames(mouths, L.mouthBox ?? [246, 208, 108, 56]) },
    { id: 'sweatHead', parent: 'head', z: 12, alpha: 0, frames: { light: { box: HS.box([184, 116, 232, 182]), body: HS.g(sweatHeadLight) }, heavy: { box: HS.box([184, 116, 232, 182]), body: HS.g(sweatHeadHeavy) } } },
  );
  if (L.armsHidden) for (const p of parts) if (/^(upper|fore)arm/i.test(p.id) && L.armsHidden.includes(p.id.slice(-1))) p.hidden = true;
  if (L.overFace) parts.push({ id: 'overFace', parent: 'head', z: 11, frames: { default: { box: HS.box(L.overFace.box), body: HS.g(L.overFace.body) } } });
  if (L.headTop) parts.push({ id: 'headTop', parent: 'head', z: 11, frames: { default: { box: HS.box(L.headTop.box), body: HS.g(L.headTop.body) } } });
  const k = A.prop ?? 1;
  for (const p of L.props ?? []) parts.push(propPart(p, p.hand === 'L' ? F : J.fistR, p.hand === 'L' ? E : J.elbowR, k, p.hand));
  book.character(id, rigged(sk, parts));
  return { sk, g };
}
