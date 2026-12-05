import type { Application } from 'pixi.js';
import { audio } from '../../audio/AudioEngine';
import { tilt } from '../../input/Tilt';
import { settings, saveSettings } from '../settings';
import { showSettings } from './Settings';
import { showMap } from './Map';
import { showCreator } from './Creator';
import { save, commit } from '../../save/store';
import { ICONS } from '../icons';
import { haptic } from '../../platform/haptics';
import { NAMES } from '../../config/names';
import { ROSTER } from '../../save/schema';
import { showLocker } from './Locker';
import { portrait } from '../portrait';
import type { OpponentId } from '../../data/types';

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
  const nextUp: OpponentId | undefined = ROSTER.find((id) => save.progress[id].unlocked && !save.progress[id].beaten);
  const firstRun = save.progress.brody.attempts === 0;
  const el = document.createElement('div');
  el.className = 'screen title';
  el.innerHTML = `
    <div class="steam-bg"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="logo">
      <div class="logo-top">SAUNA</div>
      <div class="logo-bot">CITY</div>
      <div class="logo-sub">First one out loses.</div>
    </div>
    <button class="btn primary big" id="go">${nextUp ? `CHALLENGE ${NAMES.opponents[nextUp].split(' ')[0].toUpperCase()}` : 'THE WORLD'}</button>
    <div class="row">
      ${firstRun ? '' : `<button class="btn" id="map">Map</button>`}
      <button class="btn" id="look">Your look</button>
      <button class="btn" id="settings">Settings</button>
      <button class="btn" id="how">How to play</button>
      ${save.progress.pekka.beaten && !save.secrets.robUnlocked ? `<button class="btn" id="code">Passcode</button>` : ''}
    </div>
    ${isIOS() && !isStandalone() ? `<div class="install-tip">Install: tap <b>Share</b> → <b>Add to Home Screen</b> for full-screen and offline play.</div>` : ''}
    <div class="msg" id="msg"></div>
    ${save.totals.bouts ? `<div class="title-se">${ICONS.se}<b>${save.se}</b> Sweat Equity</div>` : ''}
    <div class="version">Phase 5 · build ${__BUILD__}</div>
  `;
  root.append(el);

  el.querySelector('#settings')!.addEventListener('click', () => showSettings(() => showTitle(app)));
  el.querySelector('#how')!.addEventListener('click', () => showHowTo());
  el.querySelector('#map')?.addEventListener('click', () => showMap(app));
  el.querySelector('#look')!.addEventListener('click', () => showCreator(() => showTitle(app)));
  el.querySelector('#code')?.addEventListener('click', () => showPasscode(() => showTitle(app)));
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
    // First time: Brody lays out the rules, then straight to his locker room (the map comes after the first bout).
    if (firstRun) showChallenge(() => showLocker(app, 'brody'));
    else if (nextUp) showLocker(app, nextUp);
    else showMap(app);
  });
}

/** Brody's two-line challenge on a first run: the objective and how you lose. */
function showChallenge(done: () => void) {
  const lines = ['Sauna rules, bro. <b>First one out loses.</b>', 'Your limit’s <b>100 Heat</b>. Hit it and you’re napping.'];
  const m = document.createElement('div');
  m.className = 'modal challenge';
  m.innerHTML = `<div class="card ch-card"><div class="ch-pic"></div><div class="ch-name">${NAMES.opponents.brody}</div><div class="ch-line"></div><div class="ch-tap">tap to continue</div></div>`;
  ui().append(m);
  void portrait('brody', { frames: { eyes: 'side', brows: 'neutral', mouth: 'smirk' } }).then((pic) => m.querySelector('.ch-pic')?.append(pic));
  const line = m.querySelector('.ch-line') as HTMLElement;
  let i = 0;
  const show = () => {
    line.innerHTML = `“${lines[i]}”`;
    line.classList.remove('in');
    void line.offsetWidth;
    line.classList.add('in');
    audio.auxTap();
  };
  show();
  m.addEventListener('click', () => {
    haptic('tap');
    if (++i < lines.length) return show();
    m.remove();
    done();
  });
}

/** Letters only, so "sauna city, baby!" and "SAUNACITYBABY" both count. */
export const passcodeOk = (s: string) => s.toUpperCase().replace(/[^A-Z]/g, '') === 'SAUNACITYBABY';

export function showPasscode(done: () => void) {
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `
    <form class="card passcode">
      <h2>Passcode</h2>
      <p>${save.progress.pekka.beaten ? 'Somebody in North Carolina sent you a text.' : 'Somebody in North Carolina has a porch, and a passcode.'}</p>
      <input id="pc" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="••••• •••• ••••" aria-label="Passcode">
      <div class="pc-msg" aria-live="polite"></div>
      <div class="row"><button type="button" class="btn" id="pc-x">Cancel</button><button class="btn primary" id="pc-go">Enter</button></div>
    </form>`;
  ui().append(m);
  const input = m.querySelector('#pc') as HTMLInputElement;
  const msg = m.querySelector('.pc-msg') as HTMLElement;
  setTimeout(() => input.focus(), 50);
  m.querySelector('#pc-x')!.addEventListener('click', () => m.remove());
  m.querySelector('form')!.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!passcodeOk(input.value)) {
      haptic('hit');
      msg.textContent = 'Nope. Think porch.';
      input.select();
      return;
    }
    save.secrets.robUnlocked = true;
    save.progress.rob.unlocked = true;
    void commit();
    haptic('success');
    audio.win();
    m.querySelector('.passcode')!.innerHTML = `<h2>Sauna city, baby.</h2><p>A pin just lit up in North Carolina. Rob’s porch is open.</p><button class="btn primary" id="pc-ok">Let’s go</button>`;
    m.querySelector('#pc-ok')!.addEventListener('click', () => {
      m.remove();
      done();
    });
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
