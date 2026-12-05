// Overview sheets of the bout and locker screenshots in polish-kit/screenshots:
// 00-contact-menus.jpg, 00-contact-onboarding.jpg, 00-contact-mid.jpg, 00-contact-plates.jpg, 00-contact-lockers.jpg.
//   node tools/shots/contacts.mjs [dir=polish-kit/screenshots]
import { chromium } from './pw.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dir = resolve(process.argv[2] ?? 'polish-kit/screenshots');
const files = readdirSync(dir);
const sheets = [
  ['00-contact-menus.jpg', files.filter((f) => /^0[1-8]-.*\.jpg$/.test(f)), 4],
  ['00-contact-onboarding.jpg', files.filter((f) => /^09.*\.jpg$|-result-.*\.jpg$/.test(f)), 5],
  ['00-contact-mid.jpg', files.filter((f) => /-bout-b-mid\.jpg$/.test(f)), 4],
  ['00-contact-plates.jpg', files.filter((f) => /-bout-clean-plate\.png$/.test(f)), 4],
  ['00-contact-lockers.jpg', files.filter((f) => /-(locker|text-invite)\.jpg$/.test(f)), 5],
];
const browser = await chromium.launch();
try {
  for (const [out, list, cols] of sheets) {
    list.sort();
    const W = 300;
    const html = `<html><body style="margin:0;background:#1a0f0a;font:12px -apple-system,sans-serif;color:#fff4e2">
<div style="display:grid;grid-template-columns:repeat(${cols},${W}px);gap:0">${list
      .map((f) => `<div><div style="padding:3px 4px">${f}</div><img src="data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,${readFileSync(join(dir, f)).toString('base64')}" style="width:${W}px;display:block"></div>`)
      .join('')}</div></body></html>`;
    const page = await browser.newPage({ viewport: { width: cols * W, height: 400 } });
    await page.setContent(html, { waitUntil: 'load' });
    await page.screenshot({ path: join(dir, out), fullPage: true, type: 'jpeg', quality: 82 });
    await page.close();
    console.log('wrote', out, list.length);
  }
} finally {
  await browser.close();
}
