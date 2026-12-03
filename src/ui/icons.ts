import type { ItemId } from '../data/types';

const S = 'stroke="#2b1a14" stroke-width="3" stroke-linejoin="round"';
export const ICONS: Record<ItemId | 'feet' | 'lie' | 'loyly' | 'slot' | 'se', string> = {
  towel: `<svg viewBox="0 0 48 48"><path d="M10 8h28v30l-7-4-7 4-7-4-7 4z" fill="#f4efe6" ${S}/><path d="M10 14h28M10 30h28" stroke="#e0a030" stroke-width="4"/></svg>`,
  flipflops: `<svg viewBox="0 0 48 48"><ellipse cx="16" cy="26" rx="8" ry="16" fill="#4da3ff" ${S}/><ellipse cx="33" cy="24" rx="8" ry="16" fill="#4da3ff" ${S}/><path d="M16 16l-5 9M16 16l5 9M33 14l-5 9M33 14l5 9" stroke="#ffc531" stroke-width="3" stroke-linecap="round"/></svg>`,
  ladle: `<svg viewBox="0 0 48 48"><path d="M8 40L32 14" stroke="#8a5a32" stroke-width="6" stroke-linecap="round"/><path d="M30 16c-2-6 4-12 10-10s8 10 2 12-10 2-12-2z" fill="#a8743f" ${S}/><circle cx="38" cy="10" r="3" fill="#7fc4e8"/></svg>`,
  frond: `<svg viewBox="0 0 48 48"><path d="M10 42L26 20" stroke="#7a4c2c" stroke-width="4" stroke-linecap="round"/><path d="M26 20C20 8 30 2 42 6c-2 10-6 16-16 14z" fill="#5fb85a" ${S}/><path d="M28 18l10-9M30 14l-2-6M34 16l6 0" stroke="#2f7a2c" stroke-width="2"/></svg>`,
  yoga: `<svg viewBox="0 0 48 48"><circle cx="24" cy="10" r="5" fill="#f0b48a" ${S}/><path d="M24 16v14M12 22l12 4 12-4M24 30l-10 8h20z" stroke="#2b1a14" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M6 42h36" stroke="#b07cff" stroke-width="5" stroke-linecap="round"/></svg>`,
  hourglass: `<svg viewBox="0 0 48 48"><path d="M12 6h24M12 42h24" stroke="#7a4c2c" stroke-width="5" stroke-linecap="round"/><path d="M15 8c0 10 9 12 9 16s-9 6-9 16h18c0-10-9-12-9-16s9-6 9-16z" fill="#d8f0ff" ${S}/><path d="M18 38c2-4 4-6 6-6s4 2 6 6z" fill="#ffc531"/></svg>`,
  lie: `<svg viewBox="0 0 48 48"><rect x="4" y="30" width="40" height="7" rx="2" fill="#c98a52" ${S}/><path d="M10 37v6M38 37v6" ${S}/><circle cx="11" cy="23" r="5.5" fill="#f0b48a" ${S}/><path d="M17 20h20c4 0 6 3 6 6v4H17z" fill="#f4efe6" ${S}/></svg>`,
  feet: `<svg viewBox="0 0 48 48"><path d="M10 40c-2-8 2-14 4-20 2-6 8-8 10-2 2 7-2 12-4 18-1 4-8 10-10 4z" fill="#f0b48a" ${S}/><path d="M30 40c-2-8 2-14 4-20 2-6 8-8 10-2 2 7-2 12-4 18-1 4-8 10-10 4z" fill="#f0b48a" ${S}/><path d="M6 44h40" stroke="#4da3ff" stroke-width="5" stroke-linecap="round"/></svg>`,
  loyly: `<svg viewBox="0 0 48 48"><path d="M14 40c-6-8 4-12-2-22M24 42c-6-10 6-14-2-28M34 40c-6-8 4-12-2-22" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
  slot: `<svg viewBox="0 0 48 48"><rect x="10" y="20" width="28" height="22" rx="4" fill="#7a4c2c" ${S}/><path d="M16 20v-6a8 8 0 0116 0v6" fill="none" ${S}/></svg>`,
  se: `<svg viewBox="0 0 24 24"><path d="M12 2c4 6 7 9 7 13a7 7 0 01-14 0c0-4 3-7 7-13z" fill="#5fb0ff" stroke="#2b1a14" stroke-width="2"/><path d="M9 15a3 3 0 003 3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
};
