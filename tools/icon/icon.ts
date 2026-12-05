/**
 * App icon candidates, drawn from the game's own rig art (so the icon matches the game).
 *   /sauna-city/tools/icon/index.html?v=a,b,c   one 512×512 .ico per variant, id="ico-<v>"
 *   &pad=0.2  shrinks the art (not the background) into the centre: Android's maskable safe zone
 * window.__ready flips once every image has loaded.
 */
import { portrait } from '../../src/ui/portrait';

const INK = '#2b1a14';
const steam = (y: number, op = 0.9) => `<svg viewBox="0 0 512 512" width="512" height="512" style="position:absolute;inset:0">
  <g stroke="#fff" stroke-width="20" stroke-linecap="round" fill="none" opacity="${op}">
    <path d="M150 ${y} C 120 ${y - 40}, 180 ${y - 70}, 150 ${y - 115}"/>
    <path d="M256 ${y - 10} C 226 ${y - 50}, 286 ${y - 80}, 256 ${y - 125}"/>
    <path d="M362 ${y} C 332 ${y - 40}, 392 ${y - 70}, 362 ${y - 115}"/></g></svg>`;
const bg = (a: string, b: string) => `<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 30%, ${a}, ${b})"></div>`;

const VARIANTS: Record<string, () => Promise<HTMLElement>> = {
  // a: Brody cooking. Sweat, flush, wide eyes: the game's whole idea in one face.
  async a() {
    const el = box(bg('#ffb04d', '#b83d16'));
    const pic = await portrait('brody', {
      crop: [90, 40, 420, 420],
      frames: { eyes: 'wide', brows: 'worried', mouth: 'o', sweatHead: 'heavy', sweatBody: 'heavy' },
      visible: { flush: true, sweatHead: true, sweatBody: true },
    });
    pic.style.cssText = 'position:absolute;left:36px;top:70px;width:440px';
    el.append(pic);
    el.insertAdjacentHTML('beforeend', steam(120, 0.85));
    return el;
  },
  // b: two of them face to face on the bench: the duel. Brody vs Urho, heads only.
  async b() {
    const el = box(bg('#ffb04d', '#b83d16'));
    const l = await portrait('brody', { crop: [130, 60, 340, 340], frames: { eyes: 'side', brows: 'angry', mouth: 'grunt', sweatHead: 'heavy' }, visible: { flush: true, sweatHead: true } });
    const r = await portrait('pekka', { crop: [130, 60, 340, 340], frames: { eyes: 'squint', brows: 'angry', mouth: 'smirk', sweatHead: 'light' }, visible: { sweatHead: true } });
    l.style.cssText = 'position:absolute;left:-14px;top:150px;width:300px';
    r.style.cssText = 'position:absolute;right:-14px;top:150px;width:300px;transform:scaleX(-1)';
    el.append(l, r);
    el.insertAdjacentHTML('beforeend', steam(150, 0.85));
    return el;
  },
  // c: the logotype, as on the title screen, over steam.
  async c() {
    const el = box(bg('#a4622f', '#2a160c'));
    el.insertAdjacentHTML('beforeend', steam(170, 0.55) + `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font:900 150px/0.86 ui-rounded,'Arial Rounded MT Bold',Arial,sans-serif;padding-top:70px">
      <div style="color:#ffd27a;-webkit-text-stroke:14px ${INK};paint-order:stroke fill;text-shadow:0 14px 0 ${INK}">SAUNA</div>
      <div style="color:#ff8a3d;-webkit-text-stroke:14px ${INK};paint-order:stroke fill;text-shadow:0 14px 0 ${INK};transform:rotate(-4deg)">CITY</div></div>`);
    return el;
  },
};

function box(inner: string) {
  const el = document.createElement('div');
  el.className = 'ico';
  el.innerHTML = inner;
  return el;
}

const want = (new URLSearchParams(location.search).get('v') ?? Object.keys(VARIANTS).join(',')).split(',');
const out = document.getElementById('out')!;
const pad = Number(new URLSearchParams(location.search).get('pad') ?? 0);
for (const v of want) {
  const el = await VARIANTS[v]();
  if (pad) {
    const art = document.createElement('div');
    art.style.cssText = `position:absolute;inset:0;transform:scale(${1 - pad})`;
    art.append(...[...el.children].slice(1));
    el.append(art);
  }
  el.id = 'ico-' + v;
  out.append(el);
}
await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => (i.onload = i.onerror = r)))));
(window as unknown as { __ready: boolean }).__ready = true;
