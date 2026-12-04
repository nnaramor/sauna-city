// LoRA training renders for the opponents: 7 face/heat states each, 2×, transparent background,
// with `saunacity style` captions that describe each body's silhouette.
//   node tools/shots/lora.mjs [outDir=polish-kit/lora-training-set] [ids=...]
// (Player and venue images in the set don't depend on the opponent rigs and are left as they are.)
import { chromium } from './pw.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { serve } from './serve.mjs';

const WHO = {
  brody: 'muscular gym bro with very broad shoulders, a V-shaped torso and a small head, red headband and blue-striped white towel',
  devin: 'slim tech bro with narrow sloping shoulders, slightly hunched with his head forward, glasses and a smart ring, black and cyan towel',
  sage: 'lanky long-haired bearded hippie with a long torso, slouched back with his head cocked, pink headband and purple towel',
  estelle: 'tiny elderly woman half the height of the others, sitting in a white plastic chair with her feet off the floor, white curly hair, big magenta glasses and a pink towel wrap',
  ivan: 'barrel-chested Russian banya master with a thick neck and a wide stance, thick beard, pointed felt hat, red-striped towel',
  kumoyama: 'enormous round sumo wrestler twice as wide as the others, short thick limbs, hands resting on his knees, topknot, purple-striped towel',
  pekka: 'stocky Finnish man with a low centre of gravity and short thick limbs, blond mustache and felt hat, blue-striped towel',
  rob: 'older bald man with grey stubble and a white goatee, sitting zipped into a square quilted silver steam tent, only his head out',
};
const STATE = {
  neutral: 'confident smirk',
  talking: 'talking, glancing sideways',
  warming: 'looking down, flat mouth',
  cooking: 'squinting, worried brows, gritted teeth, sweating, flushed cheeks',
  breaking: 'wide eyes, open mouth, heavily sweating, red flushed cheeks',
  calm: 'eyes closed, serene humming',
  angry: 'squinting, angry brows, wide grin',
};
const TAIL = 'flat vector cartoon, flat colors with one shadow tone, thick dark brown outlines, transparent background';

const outDir = process.argv[2] ?? 'polish-kit/lora-training-set';
const ids = process.argv[3]?.replace(/^ids=/, '').split(',') ?? Object.keys(WHO);
mkdirSync(outDir, { recursive: true });
const { url, close } = await serve();
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('page error:', e.message));
  await page.goto(`${url}tools/rigview/index.html?mode=lora&ids=${ids.join(',')}`);
  await page.waitForFunction(() => window.rigReady, null, { timeout: 180000 });
  const imgs = await page.evaluate(() => window.loraImages);
  for (const [name, dataUrl] of Object.entries(imgs)) {
    const [id, state] = name.split('_');
    writeFileSync(join(outDir, `${name}.png`), Buffer.from(dataUrl.split(',')[1], 'base64'));
    writeFileSync(join(outDir, `${name}.txt`), `saunacity style, ${WHO[id]}, seated front view, full body, ${STATE[state]}, ${TAIL}\n`);
  }
  console.log(`wrote ${Object.keys(imgs).length} images to ${outDir}`);
} finally {
  await browser.close();
  await close();
}
