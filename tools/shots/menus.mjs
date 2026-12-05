// Menu, first-run, coaching and result screenshots (390×844 @2×).
//   node tools/shots/menus.mjs [outDir=polish-kit/screenshots]
import { chromium } from './pw.mjs';
import { join } from 'node:path';
import { serve } from './serve.mjs';

const outDir = process.argv[2] ?? 'polish-kit/screenshots';
const { url, close } = await serve(process.env.RIG_ROOT);
const browser = await chromium.launch();

/** Open a harness screen in a fresh phone context (fresh save), run steps, close. */
async function screen(query, steps) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.error(query, 'page error:', e.message));
  await page.goto(`${url}tools/shots/bout.html?${query}`);
  await page.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  // headless Chromium has no motion sensor, so the title would say motion access was declined
  await page.addStyleTag({ content: '.title .msg { display: none !important; }' });
  await page.waitForTimeout(900);
  const shot = async (name) => {
    await page.screenshot({ path: join(outDir, name), type: 'jpeg', quality: 85 });
    console.log('wrote', name);
  };
  try {
    await steps(page, shot);
  } finally {
    await ctx.close();
  }
}

try {
  await screen('screen=title', async (page, shot) => {
    await shot('01-title-fresh.jpg');
    await page.click('#how');
    await page.waitForTimeout(400);
    await shot('02-how-to-play.jpg');
  });
  await screen('screen=creator', async (_p, shot) => shot('03-creator.jpg'));
  await screen('screen=title-veteran', async (_p, shot) => shot('04-title-veteran.jpg'));
  await screen('screen=map', async (page, shot) => {
    await page.waitForTimeout(800);
    await shot('05-map-globe.jpg');
    await page.click('.circ[data-c="world"]');
    await page.waitForTimeout(2600);
    await shot('06-map-world-circuit.jpg');
  });
  await screen('screen=map-fresh', async (page, shot) => {
    await page.waitForSelector('.world-banner.on');
    await page.waitForTimeout(500);
    await shot('07-map-first-visit.jpg');
  });
  await screen('screen=locker&opp=ivan', async (page, shot) => {
    await page.click('#shop');
    await page.waitForTimeout(500);
    await shot('08-shop.jpg');
  });
  // first run: title → Brody's two lines → his locker room
  await screen('screen=title', async (page, shot) => {
    await page.click('#go');
    await page.waitForSelector('.challenge .portrait img');
    await page.waitForTimeout(700);
    await shot('09a-first-run-challenge-1.jpg');
    await page.click('.challenge');
    await page.waitForTimeout(500);
    await shot('09b-first-run-challenge-2.jpg');
    await page.click('.challenge');
    await page.waitForSelector('.locker .intro-pic .portrait img');
    await page.waitForTimeout(900);
    await shot('09c-first-run-locker.jpg');
  });
  // Brody's first meeting: the coaching cards
  await screen('opp=brody&coach=1', async (page, shot) => {
    await page.waitForSelector('.coach.show', { timeout: 30000 });
    await page.waitForTimeout(500);
    await shot('09d-coach-your-heat.jpg');
    await page.mouse.click(195, 500);
    await page.waitForTimeout(500);
    await shot('09e-coach-his-heat.jpg');
    await page.mouse.click(195, 500);
    await page.waitForFunction(() => document.querySelector('.coach.show .coach-card')?.textContent.includes('Sweat'), null, { timeout: 40000 });
    await page.waitForTimeout(700);
    await shot('09f-coach-sweat.jpg');
  });
  // results: real bouts from the balance bot
  const result = (q, name) =>
    screen(`screen=result&${q}`, async (page, shot) => {
      await page.waitForSelector('.result-card', { timeout: 30000 });
      await page.waitForTimeout(2200);
      await shot(name);
    });
  await result('opp=brody&first=1&outcome=passout', '10-brody-result-passout.jpg');
  await result('opp=brody&first=1&outcome=win', '10-brody-result-first-win.jpg');
  await result('opp=pekka&outcome=passout', '16-pekka-result-passout.jpg');
} finally {
  await browser.close();
  await close();
}
