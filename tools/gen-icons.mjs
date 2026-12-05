// Renders app icons and iOS splash screens to public/icons and public/splash.
// The icon is variant A in tools/icon (Brody cooking, from his rig art).
// Run: node tools/gen-icons.mjs
import { mkdirSync } from 'node:fs';
import { chromium } from './shots/pw.mjs';
import { serve } from './shots/serve.mjs';

const INK = '#2b1a14';
const splash = (w, h) => `
<html><body style="margin:0;width:${w}px;height:${h}px;background:#3a2010;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Arial Rounded MT Bold, Arial, sans-serif">
<div style="width:${w * 0.36}px;height:${w * 0.36}px;border-radius:${w * 0.08}px;overflow:hidden;border:${w * 0.012}px solid ${INK};box-shadow:0 ${w * 0.015}px 0 ${INK}"><img src="${ICON}" style="width:100%;height:100%;display:block"></div>
<div style="margin-top:${w * 0.07}px;font-weight:900;font-size:${w * 0.13}px;line-height:0.9;text-align:center;color:#ffd27a;-webkit-text-stroke:${w * 0.012}px ${INK};paint-order:stroke fill;text-shadow:0 ${w * 0.012}px 0 ${INK}">SAUNA<br><span style="color:#ff8a3d">CITY</span></div>
</body></html>`;

const SPLASH = [
  [1125, 2436], [1170, 2532], [1179, 2556], [828, 1792], [1242, 2688], [1284, 2778], [1290, 2796], [750, 1334],
];

mkdirSync('public/icons', { recursive: true });
mkdirSync('public/splash', { recursive: true });
const { url, close } = await serve();
const b = await chromium.launch();
// Render the icon once at 1024 and scale it down for every size.
const src = await b.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 2 });
await src.goto(`${url}tools/icon/index.html?v=a`);
await src.waitForFunction(() => window.__ready, null, { timeout: 60000 });
await src.waitForTimeout(300);
const ICON = 'data:image/png;base64,' + (await (await src.$('#ico-a')).screenshot()).toString('base64');
await src.goto(`${url}tools/icon/index.html?v=a&pad=0.2`);
await src.waitForFunction(() => window.__ready, null, { timeout: 60000 });
await src.waitForTimeout(300);
const MASKABLE = 'data:image/png;base64,' + (await (await src.$('#ico-a')).screenshot()).toString('base64');
const page = await b.newPage();
for (const [name, size, img] of [['icon-192', 192, ICON], ['icon-512', 512, ICON], ['apple-touch-icon', 180, ICON], ['icon-maskable-512', 512, MASKABLE]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0"><img src="${img}" style="width:${size}px;height:${size}px;display:block"></body>`);
  await page.waitForTimeout(100);
  await page.screenshot({ path: `public/icons/${name}.png` });
}
for (const [w, h] of SPLASH) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(splash(w, h));
  await page.waitForTimeout(100);
  await page.screenshot({ path: `public/splash/splash-${w}x${h}.png` });
}
await b.close();
await close();
console.log('icons + splash written');
