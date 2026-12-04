import { INK, STROKE, THIN } from './lib.mjs';
import { humanoid, PROPS } from './humanoid.mjs';
import { body } from './body.mjs';

// The Phase 4 cast. Same rig as Brody; looks and props differ.

export function devin(book) {
  const hair = '#6b4a2e';
  humanoid(book, 'devin', {
    skin: '#f2c19a', skinSh: '#dba27a', skinHi: '#ffe0c4',
    wide: 0.9, armScale: 0.95,
    towel: '#2a2f3a', stripe: '#59e1ff',
    hairColor: hair,
    hair: `<path d="M214 130 C 206 70, 270 44, 320 52 C 370 58, 398 90, 386 132 C 370 100, 330 84, 290 96 C 270 102, 250 98, 236 88 C 228 104, 222 116, 214 130 Z" fill="${hair}" ${STROKE}/><path d="M290 96 C 320 70, 360 72, 380 96" stroke="#8a6440" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    // thin glasses + an earbud
    overFace: {
      box: [196, 150, 210, 60],
      body: `<rect x="236" y="158" width="58" height="40" rx="12" fill="#bde9ff" fill-opacity="0.25" ${THIN}/><rect x="306" y="158" width="58" height="40" rx="12" fill="#bde9ff" fill-opacity="0.25" ${THIN}/><path d="M294 172 L 306 172 M236 170 L 212 166 M364 170 L 388 166" ${THIN}/><rect x="384" y="186" width="14" height="20" rx="6" fill="#fff" ${THIN}/>`,
    },
    ring: '#1d1d24',
    props: [
      { id: 'phone', hand: 'L', ...PROPS.phone },
      { id: 'mister', hand: 'R', ...PROPS.mister },
    ],
  });
}

export function ivan(book) {
  const hair = '#8a5a32';
  humanoid(book, 'ivan', {
    skin: '#f0b08a', skinSh: '#d8906a', skinHi: '#ffd4b4',
    wide: 1.12, armScale: 1.05, belly: false, chestHair: '#7a4a28',
    towel: '#f2ece0', stripe: '#c4271f',
    hairColor: hair,
    beard: `<path d="M212 196 C 214 260, 250 312, 300 314 C 350 312, 386 260, 388 196 C 372 240, 340 258, 300 258 C 260 258, 228 240, 212 196 Z" fill="${hair}" ${STROKE}/><path d="M250 270 C 270 300, 330 300, 350 270" stroke="#6b4226" stroke-width="4" fill="none"/>`,
    // pointed felt banya hat
    hat: `<path d="M198 136 C 196 112, 232 100, 300 100 C 368 100, 404 112, 402 136 C 380 128, 340 124, 300 124 C 260 124, 220 128, 198 136 Z" fill="#e8dcc0" ${STROKE}/><path d="M222 112 C 236 60, 270 20, 300 -2 C 330 20, 364 60, 378 112 C 350 104, 250 104, 222 112 Z" fill="#efe4cc" ${STROKE}/><path d="M300 0 L 300 104" stroke="#cbbd9c" stroke-width="4"/><path d="M240 92 C 270 84, 330 84, 360 92" stroke="#b5a37e" stroke-width="5" fill="none"/>`,
    props: [{ id: 'venik', hand: 'R', ...PROPS.venik, z: 6 }],
  });
}

export function kumoyama(book) {
  const hair = '#1d1a22';
  // Skeleton: skeletons/kumoyama.json. His tell is very subtle sweat, so drops stay small.
  body(book, 'kumoyama', {
    skin: '#f3c39a', skinSh: '#dba47c', skinHi: '#ffe2c8',
    sweatSize: 0.8,
    towel: '#e8e4f0', stripe: '#4b3a8a',
    hairColor: hair,
    hair: `<path d="M210 140 C 200 80, 250 60, 300 60 C 350 60, 400 80, 390 140 C 370 112, 340 104, 300 104 C 260 104, 230 112, 210 140 Z" fill="${hair}" ${STROKE}/><path d="M270 62 C 270 30, 330 30, 330 62 C 324 50, 276 50, 270 62 Z" fill="${hair}" ${STROKE}/><path d="M282 34 C 290 14, 310 14, 318 34 Z" fill="${hair}" ${STROKE}/><path d="M240 80 C 270 70, 330 70, 360 80" stroke="#3a3444" stroke-width="5" fill="none"/>`,
  });
}

export function pekka(book) {
  const hair = '#e8c35a';
  humanoid(book, 'pekka', {
    skin: '#f7c8b0', skinSh: '#e3a48a', skinHi: '#ffe8dc',
    wide: 1.08, armScale: 1.05, belly: true,
    towel: '#ffffff', stripe: '#2f6fd6',
    hairColor: hair, browColor: '#c79a2e',
    hair: `<path d="M212 150 C 204 110, 220 92, 240 96 M388 150 C 396 110, 380 92, 360 96" stroke="${hair}" stroke-width="14" fill="none" stroke-linecap="round"/>`,
    // round felt saunahattu
    hat: `<path d="M196 140 C 190 116, 230 100, 300 100 C 370 100, 410 116, 404 140 C 380 130, 340 126, 300 126 C 260 126, 220 130, 196 140 Z" fill="#d9c9a6" ${STROKE}/><path d="M224 112 C 226 50, 262 30, 300 30 C 338 30, 374 50, 376 112 C 340 102, 260 102, 224 112 Z" fill="#e6d6b4" ${STROKE}/><path d="M232 88 C 270 78, 330 78, 368 88" stroke="#2f6fd6" stroke-width="8" fill="none"/>`,
    // big blond mustache over the mouth
    overFace: {
      box: [226, 194, 148, 54],
      body: `<path d="M300 206 C 280 198, 248 200, 236 220 C 248 236, 274 236, 300 222 C 326 236, 352 236, 364 220 C 352 200, 320 198, 300 206 Z" fill="${hair}" ${STROKE}/>`,
    },
    torsoExtra: `<ellipse cx="222" cy="300" rx="22" ry="12" fill="#ff8a7a" opacity="0.35"/><ellipse cx="378" cy="300" rx="22" ry="12" fill="#ff8a7a" opacity="0.35"/>`,
    props: [
      { id: 'venik', hand: 'R', ...PROPS.venik, z: 6 },
      { id: 'bucket', hand: 'R', ...PROPS.bucket, z: 6 },
      { id: 'log', hand: 'R', ...PROPS.log, z: 6 },
    ],
  });
}
