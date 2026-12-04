// Bout screenshots at iPhone 390×844 @2×, for every opponent (or the ids given):
//   a-start (just past the entrance card, first coaching banner up), b-mid (during his first move's strike),
//   c-hot (him at full heat: sweat and flush up), clean-plate (no HUD, rest pose).
//   node tools/shots/bouts.mjs [outDir=polish-kit/screenshots] [ids=estelle,kumoyama]
import { chromium } from './pw.mjs';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { serve } from './serve.mjs';

const ORDER = ['brody', 'devin', 'sage', 'estelle', 'ivan', 'kumoyama', 'pekka', 'rob'];
const outDir = process.argv[2] ?? 'polish-kit/screenshots';
const ids = (process.argv[3]?.replace(/^ids=/, '').split(',') ?? ORDER).filter(Boolean);
mkdirSync(outDir, { recursive: true });
const { url, close } = await serve(process.env.RIG_ROOT);
const browser = await chromium.launch();
const shot = (page, name) => page.screenshot({ path: join(outDir, name), ...(name.endsWith('.jpg') ? { type: 'jpeg', quality: 85 } : {}) });
try {
  for (const id of ids) {
    const n = 10 + ORDER.indexOf(id);
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.error(id, 'page error:', e.message));
    await page.goto(`${url}tools/shots/bout.html?opp=${id}`);
    await page.waitForFunction(() => window.__ready, null, { timeout: 60000 });
    // nothing hurts the player while we watch
    await page.evaluate(() => setInterval(() => { const s = window.__bout?.sim; if (s) { s.heat = Math.min(s.heat, 30); s.hazards.length = 0; s.blurS = 0; s.hazeS = 0; } }, 50));
    await page.waitForTimeout(5500); // past the entrance card
    await shot(page, `${n}-${id}-bout-a-start.jpg`);
    // mid: during the strike of his first move
    await page.waitForFunction(() => window.__bout?.sim.move?.phase === 'strike', null, { timeout: 90000, polling: 50 }).catch(() => console.warn(id, 'no strike seen'));
    await page.waitForTimeout(250);
    await shot(page, `${n}-${id}-bout-b-mid.jpg`);
    // hot: he's cooking (sweat, flush, breathing)
    await page.evaluate(() => setInterval(() => { const s = window.__bout?.sim; if (s) s.roundGameT = 0.95 * s.effectiveExitGameS; }, 30));
    await page.waitForTimeout(2500);
    await shot(page, `${n}-${id}-bout-c-hot.jpg`);
    await ctx.close();
    // clean plate: no HUD, him at rest
    const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const p2 = await ctx2.newPage();
    await p2.goto(`${url}tools/shots/bout.html?opp=${id}`);
    await p2.waitForFunction(() => window.__ready, null, { timeout: 60000 });
    await p2.waitForTimeout(5500);
    await p2.addStyleTag({ content: '#ui { display: none !important; }' });
    await p2.evaluate(() => { const b = window.__bout; b.sim.update = () => []; });
    await p2.waitForTimeout(300);
    await shot(p2, `${n}-${id}-bout-clean-plate.png`);
    await ctx2.close();
    console.log('shot', id);
  }
} finally {
  await browser.close();
  await close();
}
