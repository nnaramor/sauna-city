// Locker-room screenshots (390×844 @2×): the opponent card uses his portrait, built from his rig.
//   node tools/shots/lockers.mjs [outDir=polish-kit/screenshots] [ids=...]
import { chromium } from './pw.mjs';
import { join } from 'node:path';
import { serve } from './serve.mjs';

const ORDER = ['brody', 'devin', 'sage', 'estelle', 'ivan', 'kumoyama', 'pekka', 'rob'];
const outDir = process.argv[2] ?? 'polish-kit/screenshots';
const ids = process.argv[3]?.replace(/^ids=/, '').split(',') ?? ORDER;
const { url, close } = await serve(process.env.RIG_ROOT);
const browser = await chromium.launch();
try {
  for (const id of ids) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.error(id, 'page error:', e.message));
    await page.goto(`${url}tools/shots/bout.html?opp=${id}&screen=locker`);
    await page.waitForFunction(() => window.__ready && document.querySelector('.intro-pic .portrait img'), null, { timeout: 60000 });
    await page.waitForTimeout(1200);
    const n = 10 + ORDER.indexOf(id);
    // Rob's first visit opens with his text message: keep that shot, then tap it away
    const invite = await page.$('text=Tap to head over');
    if (invite) {
      await page.screenshot({ path: join(outDir, `${n}-${id}-text-invite.jpg`), type: 'jpeg', quality: 85 });
      await invite.click();
      await page.waitForTimeout(900);
    }
    await page.screenshot({ path: join(outDir, `${n}-${id}-locker.jpg`), type: 'jpeg', quality: 85 });
    await ctx.close();
    console.log('locker', id);
  }
} finally {
  await browser.close();
  await close();
}
