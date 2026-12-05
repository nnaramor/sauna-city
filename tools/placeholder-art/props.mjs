import { STROKE, THIN } from './lib.mjs';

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
