// Contact sheet of every opponent: rest, full heat, the most extreme frame of each move, the tell,
// a hit and the pass-out flex, plus an automatic check for joint gaps and floating sweat/flush.
//   node tools/shots/contact-sheet.mjs [out.png] [ids=brody,devin] [cols=rest,hot,...] [cell=210]
import { chromium } from './pw.mjs';
import { writeFileSync } from 'node:fs';
import { serve } from './serve.mjs';

const out = process.argv[2] ?? 'polish-kit/screenshots/00-contact-skeletons.png';
const params = new URLSearchParams(process.argv.slice(3).join('&'));
const { url, close } = await serve(process.env.RIG_ROOT);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ deviceScaleFactor: Number(process.env.DSF ?? 1), viewport: { width: 2400, height: 1200 } });
  page.on('pageerror', (e) => console.error('page error:', e.message));
  await page.goto(`${url}tools/rigview/index.html?${params}`);
  await page.waitForFunction(() => window.rigReady, null, { timeout: 120000 });
  const canvas = await page.$('canvas');
  await canvas.screenshot({ path: out });
  const report = await page.evaluate(() => window.rigReport);
  writeFileSync(out.replace(/\.png$/, '.json'), JSON.stringify(report, null, 1));
  const issues = report.filter((r) => r.findings?.length);
  console.log(`wrote ${out}`);
  console.log(issues.length ? issues.map((r) => `  ${r.id} · ${r.cell}: ${r.findings.join('; ')}`).join('\n') : '  no joint gaps, no floating overlays');
} finally {
  await browser.close();
  await close();
}
