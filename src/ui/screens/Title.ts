import type { Application } from 'pixi.js';
import { audio } from '../../audio/AudioEngine';
import { tilt } from '../../input/Tilt';
import { NAMES } from '../../config/names';
import { settings, saveSettings } from '../settings';
import { showSettings } from './Settings';
import { showMap } from './Map';
import { showCreator } from './Creator';
import { save } from '../../save/store';
import { ICONS } from '../icons';
import { haptic } from '../../platform/haptics';

const ui = () => document.getElementById('ui')!;

function isIOS() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
}

export function showTitle(app: Application) {
  const root = ui();
  root.innerHTML = '';
  document.getElementById('stage')!.classList.add('dim');
  const el = document.createElement('div');
  el.className = 'screen title';
  el.innerHTML = `
    <div class="steam-bg"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="logo">
      <div class="logo-top">SAUNA</div>
      <div class="logo-bot">CITY</div>
      <div class="logo-sub">Outlast them. Don’t pass out.</div>
    </div>
    <div class="card opponent-card">
      <div class="oc-label">TONIGHT’S OPPONENT</div>
      <div class="oc-name">${NAMES.opponents.brody}</div>
      <div class="oc-home">${NAMES.venues.gym}</div>
      <div class="oc-taunt">“I do sauna for the gains. What do YOU do it for?”</div>
    </div>
    <button class="btn primary big" id="go">TAKE YOUR SEAT</button>
    <div class="row">
      <button class="btn" id="settings">Settings</button>
      <button class="btn" id="how">How to play</button>
    </div>
    ${isIOS() && !isStandalone() ? `<div class="install-tip">Install: tap <b>Share</b> → <b>Add to Home Screen</b> for full-screen and offline play.</div>` : ''}
    <div class="msg" id="msg"></div>
    ${save.totals.bouts ? `<div class="title-se">${ICONS.se}<b>${save.se}</b> Sweat Equity</div>` : ''}
    <div class="version">Phase 5 · build ${__BUILD__}</div>
  `;
  root.append(el);

  el.querySelector('#settings')!.addEventListener('click', () => showSettings(() => showTitle(app)));
  el.querySelector('#how')!.addEventListener('click', () => showHowTo());
  el.querySelector('#go')!.addEventListener('click', async () => {
    haptic('tap');
    audio.unlock();
    const msg = el.querySelector('#msg') as HTMLElement;
    if (settings.control === 'tilt') {
      const p = await tilt.request();
      if (p !== 'granted') {
        settings.control = 'drag';
        saveSettings();
        msg.textContent = p === 'denied' ? 'Motion access was declined — using the drag pad. You can switch back in Settings.' : 'No tilt sensor here — using the drag pad.';
      } else {
        // Desktop browsers "grant" but never send data; fall back after a beat.
        setTimeout(() => {
          if (!tilt.hasData && settings.control === 'tilt') msg.textContent = 'No tilt data — use the drag pad or A/D keys.';
        }, 600);
      }
    }
    if (!save.created) showCreator(() => showMap(app), { first: true });
    else showMap(app);
  });
}

function showHowTo() {
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `
    <div class="card how scroll">
      <h2>How to survive</h2>
      <ul>
        <li><b>Outlast him.</b> He has a secret time limit. When he hits it, he leaves and you win.</li>
        <li><b>Watch your HEAT.</b> At 100% you pass out.</li>
        <li><b>Stay centered.</b> Tilt the phone (or drag the pad) to keep your head level. Off-center heats you faster.</li>
        <li><b>Sweat drip:</b> swipe <b>UP</b> to wipe before it hits your eye.</li>
        <li><b>Foot fungus:</b> tap <b>FEET</b> when it reaches you.</li>
        <li><b>Attacks aimed at you</b> (like a towel snap): swipe <b>← or →</b> to dodge.</li>
        <li><b>LADLE</b> throws water on the stones. Hotter for both of you, so use it when he’s open (the button glows gold).</li>
        <li>Perfect counters charge <b>LÖYLY</b>, a steam blast that only hits him.</li>
        <li>Read his tells: sweat, red face, heavy breathing, glancing at the door, and what he talks about.</li>
      </ul>
      <p class="keys">Desktop: A/D balance · ↑ wipe · ←/→ dodge · F feet · L ladle · Space löyly</p>
      <button class="btn primary" id="close">Got it</button>
    </div>`;
  document.getElementById('ui')!.append(m);
  m.querySelector('#close')!.addEventListener('click', () => m.remove());
}
