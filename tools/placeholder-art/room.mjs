import { INK, STROKE, THIN } from './lib.mjs';

/**
 * The shared diagonal two-shot layout (scene space 720 × 1560, x overscan −100…820).
 *
 *   - Opponent: top bench, upper right. Seat (500, 690). His feet rest on the step at y≈900.
 *   - Player:   lower bench, lower left.  Seat (215, 1040). Feet on the floor at y≈1275.
 *   - Stove:    bottom right, between you (stones at ≈ (640, 990)).
 *   - Door + light switch: upper-left wall (door hazard / lights hazard).
 *
 * Keep these in sync with SCENE in src/render/layout.ts.
 */
export const ROOM = {
  floorY: 1180,
  upper: { x0: 236, y: 690 },
  step: { x0: 300, y: 900 },
  lower: { x1: 560, y: 1040 },
  door: [6, 196, 208, 512],
  switch: [228, 470, 44, 64],
  lamp: [330, 96, 180, 120],
};

export function benches(top, face, shade) {
  const U = ROOM.upper, St = ROOM.step, Lo = ROOM.lower;
  const upper = `
<rect x="${U.x0}" y="${U.y}" width="${820 - U.x0}" height="40" fill="${top}" ${STROKE}/>
<path d="M${U.x0} ${U.y + 12} L 820 ${U.y + 12}" stroke="#fff" stroke-opacity="0.3" stroke-width="5"/>
<rect x="${U.x0}" y="${U.y + 40}" width="${820 - U.x0}" height="70" fill="${face}" ${STROKE}/>
<rect x="${U.x0}" y="${U.y + 40}" width="${820 - U.x0}" height="12" fill="${shade}" opacity="0.5"/>
<rect x="${U.x0 + 20}" y="${U.y + 110}" width="30" height="${St.y - U.y - 110}" fill="${shade}" ${STROKE}/>
<rect x="${St.x0}" y="${St.y}" width="${820 - St.x0}" height="30" fill="${top}" ${STROKE}/>
<rect x="${St.x0}" y="${St.y + 30}" width="${820 - St.x0}" height="46" fill="${face}" ${STROKE}/>
<rect x="${St.x0}" y="${St.y + 30}" width="${820 - St.x0}" height="10" fill="${shade}" opacity="0.5"/>`;
  const lower = `
<rect x="-100" y="${Lo.y}" width="${Lo.x1 + 100}" height="36" fill="${top}" ${STROKE}/>
<path d="M-100 ${Lo.y + 11} L ${Lo.x1} ${Lo.y + 11}" stroke="#fff" stroke-opacity="0.3" stroke-width="5"/>
<rect x="-100" y="${Lo.y + 36}" width="${Lo.x1 + 100}" height="62" fill="${face}" ${STROKE}/>
<rect x="-100" y="${Lo.y + 36}" width="${Lo.x1 + 100}" height="12" fill="${shade}" opacity="0.5"/>
<rect x="30" y="${Lo.y + 98}" width="30" height="${ROOM.floorY - Lo.y - 70}" fill="${shade}" ${STROKE}/>
<rect x="${Lo.x1 - 70}" y="${Lo.y + 98}" width="30" height="${ROOM.floorY - Lo.y - 70}" fill="${shade}" ${STROKE}/>`;
  return {
    upper: { id: 'benchUpper', box: [U.x0 - 6, U.y - 6, 832 - U.x0, St.y + 82 - U.y], body: upper, layer: 'back', z: 3 },
    lower: { id: 'benchLower', box: [-106, Lo.y - 6, Lo.x1 + 112, ROOM.floorY + 40 - Lo.y], body: lower, layer: 'mid', z: 2 },
  };
}

/** Floor boards from floorY down. */
export const floor = (a, b, line) =>
  `<rect x="-100" y="${ROOM.floorY}" width="920" height="${1560 - ROOM.floorY}" fill="${a}"/>${Array.from({ length: 9 }, (_, i) => `<rect x="-100" y="${ROOM.floorY + 10 + i * 46}" width="920" height="30" fill="${b}"/><path d="M-100 ${ROOM.floorY + 40 + i * 46} L820 ${ROOM.floorY + 40 + i * 46}" stroke="${line}" stroke-width="3"/>`).join('')}<rect x="-100" y="${ROOM.floorY}" width="920" height="${1560 - ROOM.floorY}" fill="#000" opacity="0.22"/>`;

/**
 * The door (closed) and its open state, plus the light switch and an overhead lamp.
 * Open door = the panel swung toward you with cold blue light behind it.
 */
export function doorProps(frame, panel, glass = '#7fa3c4') {
  const [x, y, w, h] = ROOM.door;
  const closed = `
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${frame}" ${STROKE}/>
<rect x="${x + 18}" y="${y + 18}" width="${w - 36}" height="${h - 30}" rx="4" fill="${panel}" ${STROKE}/>
<rect x="${x + 40}" y="${y + 44}" width="${w - 80}" height="${h * 0.38}" rx="8" fill="${glass}" ${STROKE}/>
<path d="M${x + 48} ${y + 60} L ${x + 100} ${y + 60} L ${x + 60} ${y + 44 + h * 0.36} L ${x + 48} ${y + 44 + h * 0.36} Z" fill="#fff" opacity="0.22"/>
<rect x="${x + w - 44}" y="${y + h * 0.56}" width="18" height="60" rx="8" fill="#d9c7a8" ${STROKE}/>`;
  const open = `
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${frame}" ${STROKE}/>
<rect x="${x + 18}" y="${y + 18}" width="${w - 36}" height="${h - 30}" fill="#cfeaff"/>
<rect x="${x + 18}" y="${y + 18}" width="${w - 36}" height="${h - 30}" fill="#9fd0ff" opacity="0.5"/>
<path d="M${x + 18} ${y + h - 12} L ${x + w - 18} ${y + h - 12} L ${x + w + 40} ${y + h + 40} L ${x - 30} ${y + h + 40} Z" fill="#bfe4ff" opacity="0.45"/>
<path d="M${x + w - 18} ${y + 18} L ${x + w + 60} ${y + 4} L ${x + w + 60} ${y + h + 10} L ${x + w - 18} ${y + h - 12} Z" fill="${panel}" ${STROKE}/>
<rect x="${x + w + 4}" y="${y + 44}" width="44" height="${h * 0.38}" rx="6" fill="${glass}" ${THIN}/>`;
  const [sx, sy, sw, sh] = ROOM.switch;
  const sw0 = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="8" fill="#f4f0e6" ${STROKE}/><rect x="${sx + 14}" y="${sy + 14}" width="${sw - 28}" height="${sh - 28}" rx="4" fill="#cfc6b4" ${THIN}/>`;
  const swOn = `<rect x="${sx + 14}" y="${sy + 14}" width="${sw - 28}" height="${(sh - 28) / 2}" rx="4" fill="#ffd23a" ${THIN}/>`;
  const [lx, ly, lw, lh] = ROOM.lamp;
  const lamp = `<path d="M${lx + lw / 2} ${ly} L ${lx + lw / 2} ${ly + 30}" stroke="${INK}" stroke-width="5"/><path d="M${lx + 30} ${ly + 70} C ${lx + 40} ${ly + 30}, ${lx + lw - 40} ${ly + 30}, ${lx + lw - 30} ${ly + 70} Z" fill="#555a60" ${STROKE}/><ellipse cx="${lx + lw / 2}" cy="${ly + 74}" rx="30" ry="12" fill="#fff6d0" ${THIN}/>`;
  const lampOn = `<path d="M${lx + 40} ${ly + 74} L ${lx - 260} ${ly + 1300} L ${lx + lw + 260} ${ly + 1300} L ${lx + lw - 40} ${ly + 74} Z" fill="#fffbe6" opacity="0.55"/><ellipse cx="${lx + lw / 2}" cy="${ly + 74}" rx="60" ry="26" fill="#fff" opacity="0.9"/>`;
  return [
    { id: 'door', box: [x - 6, y - 6, w + 12, h + 12], body: closed, layer: 'back', z: 2 },
    { id: 'doorOpen', box: [x - 36, y - 6, w + 102, h + 52], body: open, layer: 'back', z: 2 },
    { id: 'switch', box: [sx - 6, sy - 6, sw + 12, sh + 12], body: sw0, layer: 'back', z: 2 },
    { id: 'switchOn', box: [sx + 10, sy + 10, sw - 20, sh / 2], body: swOn, layer: 'back', z: 3 },
    { id: 'lamp', box: [lx - 6, ly - 6, lw + 12, lh], body: lamp, layer: 'back', z: 2 },
    { id: 'lampOn', box: [lx - 270, ly + 60, lw + 540, 1250], body: lampOn, layer: 'front', z: 5 },
  ];
}

/**
 * Move a decor piece drawn at srcBox to a new place (top-left at [x, y], uniform scale s).
 * Returns { box, body } ready for book.venue().
 */
export function place(srcBox, body, x, y, s = 1) {
  const [bx, by, bw, bh] = srcBox;
  return {
    box: [x, y, Math.ceil(bw * s), Math.ceil(bh * s)],
    body: `<g transform="translate(${x} ${y}) scale(${s}) translate(${-bx} ${-by})">${body}</g>`,
  };
}
