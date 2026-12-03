import { INK, drop } from './lib.mjs';

export function fx(book) {
  book.fx(
    'puff',
    [0, 0, 128, 128],
    `<circle cx="64" cy="64" r="62" fill="url(#g)"/>`,
    `<radialGradient id="g"><stop offset="0" stop-color="#fff" stop-opacity="0.9"/><stop offset="0.45" stop-color="#fff" stop-opacity="0.45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`,
  );
  book.fx('drop', [-14, -20, 28, 40], drop(0, 2, 1.2));
  // Big bead that rolls down your view (the sweat-drip hazard).
  book.fx(
    'bead',
    [-60, -90, 120, 170],
    `<path d="M0 -84 C 22 -40, 54 -6, 54 28 A 54 54 0 0 1 -54 28 C -54 -6, -22 -40, 0 -84 Z" fill="#cfeeff" fill-opacity="0.72" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
     <path d="M-30 10 C -34 30, -24 52, -6 60" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.9"/>
     <ellipse cx="22" cy="40" rx="10" ry="6" fill="#fff" opacity="0.7"/>`,
    '',
    [0.5, 0.53],
  );
  book.fx(
    'fungus',
    [0, 0, 260, 110],
    `<path d="M10 80 C 20 40, 60 50, 70 30 C 90 0, 120 40, 140 24 C 170 4, 190 44, 220 34 C 250 30, 256 70, 240 86 C 200 106, 60 106, 10 80 Z" fill="#7be05a" fill-opacity="0.6" stroke="#2f7a1e" stroke-width="5"/>
     <circle cx="60" cy="70" r="9" fill="#c8ff8a"/><circle cx="120" cy="56" r="7" fill="#c8ff8a"/><circle cx="180" cy="72" r="10" fill="#c8ff8a"/><circle cx="214" cy="56" r="6" fill="#c8ff8a"/>
     <path d="M90 40 L 96 22 L 102 40 M160 30 L 166 12 L 172 30" stroke="#2f7a1e" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  );
  // Towel whip: drawn pointing right from its base (anchor at left middle); the scene stretches it.
  book.fx(
    'whip',
    [0, -30, 420, 60],
    `<path d="M0 -24 C 120 -20, 260 -12, 400 -3 L 412 0 L 400 3 C 260 12, 120 20, 0 24 Z" fill="#e9f3f4" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
     ${Array.from({ length: 9 }, (_, i) => { const x = 30 + i * 42; const h = 20 - i * 2; return `<path d="M${x} ${-h} L ${x + 18} ${h}" stroke="#2bb3a3" stroke-width="6" stroke-linecap="round"/>`; }).join('')}`,
    '',
    [0, 0.5],
  );
  // Crack burst where the tip snaps.
  book.fx(
    'crack',
    [-90, -90, 180, 180],
    `<path d="${Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 34 : 84; const a = (i / 16) * Math.PI * 2; return (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }).join(' ')} Z" fill="#fff1a8" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
     <circle r="22" fill="#fff"/>`,
  );
  book.fx(
    'wave',
    [0, 0, 900, 360],
    `<rect width="900" height="360" fill="url(#w)"/>`,
    `<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb36b" stop-opacity="0"/><stop offset="0.5" stop-color="#ffd1a0" stop-opacity="0.75"/><stop offset="1" stop-color="#ffb36b" stop-opacity="0"/></linearGradient>`,
  );
  book.fx(
    'note',
    [0, 0, 60, 70],
    `<path d="M20 54 L 20 10 L 52 4 L 52 46" stroke="${INK}" stroke-width="6" fill="none" stroke-linejoin="round"/><ellipse cx="14" cy="56" rx="12" ry="9" fill="#5fb0ff" stroke="${INK}" stroke-width="4"/><ellipse cx="46" cy="48" rx="12" ry="9" fill="#5fb0ff" stroke="${INK}" stroke-width="4"/>`,
  );
}

// Phase 4 projectiles
export function fx4(book) {
  book.fx('leaf', [-60, -40, 120, 80], `<ellipse cx="0" cy="0" rx="46" ry="24" fill="#79c25a" stroke="#2b1a14" stroke-width="5"/><path d="M-40 0 L 40 0" stroke="#2f7a2c" stroke-width="4"/><path d="M-10 0 L 0 -16 M10 0 L 20 -14 M-10 0 L 0 16 M10 0 L 20 14" stroke="#2f7a2c" stroke-width="3"/>`);
  book.fx('palm', [-70, -80, 140, 160], `<path d="M-40 60 L -44 -10 C -46 -40, -30 -46, -24 -20 L -22 -50 C -20 -74, 0 -74, 0 -50 L 2 -56 C 4 -78, 24 -76, 24 -52 L 26 -40 C 30 -62, 48 -58, 46 -34 L 44 20 C 50 6, 66 10, 60 28 L 40 64 Z" fill="#f3c39a" stroke="#2b1a14" stroke-width="6" stroke-linejoin="round"/>`);
  book.fx('spray', [-50, -50, 100, 100], Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, r = 10 + (i * 7) % 36; return `<circle cx="${(Math.cos(a) * r).toFixed(0)}" cy="${(Math.sin(a) * r).toFixed(0)}" r="${4 + (i % 3) * 2}" fill="#9fe7ff" stroke="#2b1a14" stroke-width="2"/>`; }).join(''));
}

// Room hazards: the door (closed / open), the light switch (off / on) and a fart cloud.
import { doorProps } from './room.mjs';
export function fxRoom(book) {
  for (const p of doorProps('#8a5a32', '#b9783f')) {
    if (p.id === 'lamp' || p.id === 'lampOn') continue;
    book.fx(p.id, p.box, p.body, undefined, [0, 0]);
  }
  const puffs = [[-40, 10, 38], [0, -14, 44], [40, 8, 36], [-10, 26, 30], [62, -10, 24], [-66, -12, 22]];
  book.fx(
    'cloud',
    [-100, -70, 200, 140],
    puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#9fd36a" stroke="#2b1a14" stroke-width="4" opacity="0.92"/>`).join('') +
      puffs.map(([x, y, r]) => `<circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.35}" fill="#d6f2a6" opacity="0.8"/>`).join('') +
      `<path d="M-30 -40 q 6 -10 12 0 q 6 10 12 0 M 30 -50 q 6 -10 12 0 q 6 10 12 0" stroke="#5c8a2e" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  );
}

// The live lizard talisman, seen from above, head to the right.
export function fxLizard(book) {
  const K = 'stroke="#2b1a14" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  book.fx(
    'lizard',
    [-90, -44, 180, 88],
    `<path d="M-84 6 C -60 10, -40 -6, -22 0" fill="none" stroke="#2b1a14" stroke-width="14" stroke-linecap="round"/>
<path d="M-84 6 C -60 10, -40 -6, -22 0" fill="none" stroke="#7cc24a" stroke-width="8" stroke-linecap="round"/>
<path d="M-20 -14 L -34 -34 M-20 14 L -36 32 M30 -12 L 40 -34 M30 12 L 44 30" stroke="#2b1a14" stroke-width="7" stroke-linecap="round"/>
<path d="M-20 -14 L -34 -34 M-20 14 L -36 32 M30 -12 L 40 -34 M30 12 L 44 30" stroke="#7cc24a" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="6" cy="0" rx="40" ry="17" fill="#7cc24a" ${K}/>
<path d="M-24 0 C -6 -4, 14 -4, 34 0" stroke="#4f8f2a" stroke-width="4" fill="none" stroke-dasharray="6 6"/>
<ellipse cx="56" cy="0" rx="22" ry="14" fill="#8ed35a" ${K}/>
<circle cx="64" cy="-8" r="4" fill="#2b1a14"/><circle cx="64" cy="8" r="4" fill="#2b1a14"/>
<circle cx="65" cy="-9" r="1.3" fill="#fff"/><circle cx="65" cy="7" r="1.3" fill="#fff"/>`,
  );
}
