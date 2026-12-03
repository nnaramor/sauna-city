// Generates the vector placeholder art and public/assets/manifest.json.
// Run with: npm run art
// NOTE: this overwrites manifest.json. Once you start swapping in your own PNGs, edit
// manifest.json by hand instead of re-running this (or re-apply your src changes after).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Book } from './lib.mjs';
import { brody } from './brody.mjs';
import { player } from './player.mjs';
import { playerFull } from './playerFull.mjs';
import { gym } from './gym.mjs';
import { fx, fx4, fxRoom, fxLizard } from './fx.mjs';
import { devin, ivan, kumoyama, pekka } from './opponents.mjs';
import { biohack, banya, sento, smoke } from './venues.mjs';
import { sage, estelle, barrel, schvitz } from './cast6.mjs';
import { rob, porch, fxRob } from './rob.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../public/assets');
const book = new Book();
brody(book);
player(book);
playerFull(book);
gym(book);
fx(book);
fx4(book);
fxRoom(book);
fxLizard(book);
devin(book);
ivan(book);
kumoyama(book);
pekka(book);
biohack(book);
banya(book);
sento(book);
smoke(book);
sage(book);
estelle(book);
barrel(book);
schvitz(book);
rob(book);
porch(book);
fxRob(book);

for (const [rel, svg] of book.files) {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, svg);
}
writeFileSync(join(root, 'manifest.json'), JSON.stringify(book.manifest, null, 2) + '\n');
console.log(`wrote ${book.files.size} svgs + manifest.json`);
