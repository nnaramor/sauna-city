// Renders app icons and iOS splash screens to public/icons and public/splash.
// Run: node tools/gen-icons.mjs  (uses the preinstalled Playwright)
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const globalRoot = execSync('npm root -g').toString().trim();
const { chromium } = createRequire(globalRoot + '/')('playwright');

const INK = '#2b1a14';
const icon = (pad) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <radialGradient id="bg" cx="0.5" cy="0.35" r="0.8"><stop offset="0" stop-color="#ffb04d"/><stop offset="1" stop-color="#c2461b"/></radialGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <g transform="translate(256 ${270}) scale(${1 - pad})">
    <path d="M-120 -170 C -150 -210, -90 -240, -110 -290 M0 -175 C -30 -215, 30 -245, 0 -300 M120 -170 C 90 -210, 150 -240, 130 -290" stroke="#fff" stroke-width="22" stroke-linecap="round" fill="none" opacity="0.9"/>
    <path d="M0 -170 C 60 -90, 150 -10, 150 70 A 150 150 0 0 1 -150 70 C -150 -10, -60 -90, 0 -170 Z" fill="#cfeeff" stroke="${INK}" stroke-width="16" stroke-linejoin="round"/>
    <path d="M-150 30 C -90 0, 90 0, 150 30 L 150 62 C 90 34, -90 34, -150 62 Z" fill="#e5483b" stroke="${INK}" stroke-width="12"/>
    <ellipse cx="-52" cy="95" rx="24" ry="28" fill="#fff" stroke="${INK}" stroke-width="10"/><circle cx="-46" cy="100" r="11" fill="${INK}"/>
    <ellipse cx="52" cy="95" rx="24" ry="28" fill="#fff" stroke="${INK}" stroke-width="10"/><circle cx="46" cy="100" r="11" fill="${INK}"/>
    <path d="M-50 160 C -20 185, 20 185, 50 160" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M-100 70 C -110 110, -95 150, -70 175" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" opacity="0.8"/>
  </g>
</svg>`;

const splash = (w, h) => `
<html><body style="margin:0;width:${w}px;height:${h}px;background:#3a2010;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Arial Rounded MT Bold, Arial, sans-serif">
<div style="width:${w * 0.36}px;height:${w * 0.36}px;border-radius:${w * 0.08}px;overflow:hidden;border:${w * 0.012}px solid ${INK};box-shadow:0 ${w * 0.015}px 0 ${INK}">${icon(0.05).replace('width="512" height="512"', 'width="100%" height="100%"')}</div>
<div style="margin-top:${w * 0.07}px;font-weight:900;font-size:${w * 0.13}px;line-height:0.9;text-align:center;color:#ffd27a;-webkit-text-stroke:${w * 0.012}px ${INK};paint-order:stroke fill;text-shadow:0 ${w * 0.012}px 0 ${INK}">SAUNA<br><span style="color:#ff8a3d">SURVIVOR</span></div>
</body></html>`;

const SPLASH = [
  [1125, 2436], [1170, 2532], [1179, 2556], [828, 1792], [1242, 2688], [1284, 2778], [1290, 2796], [750, 1334],
];

mkdirSync('public/icons', { recursive: true });
mkdirSync('public/splash', { recursive: true });
const b = await chromium.launch();
const page = await b.newPage();
for (const [name, size, pad] of [['icon-192', 192, 0], ['icon-512', 512, 0], ['apple-touch-icon', 180, 0], ['icon-maskable-512', 512, 0.2]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0">${icon(pad).replace('width="512" height="512"', `width="${size}" height="${size}"`)}</body>`);
  await page.screenshot({ path: `public/icons/${name}.png`, omitBackground: false });
}
for (const [w, h] of SPLASH) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(splash(w, h));
  await page.screenshot({ path: `public/splash/splash-${w}x${h}.png` });
}
await b.close();
console.log('icons + splash written');
