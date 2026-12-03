import { audio } from '../../audio/AudioEngine';
import { hapticsMode, haptic } from '../../platform/haptics';
import { settings, saveSettings } from '../settings';
import { exportJson, parseImport, replaceSave, save } from '../../save/store';
import { NAMES } from '../../config/names';
import type { SaveLatest } from '../../save/schema';

export function showSettings(onClose?: () => void) {
  const m = document.createElement('div');
  m.className = 'modal';
  const s = settings;
  m.innerHTML = `
    <div class="card settings scroll">
      <h2>Settings</h2>
      <label class="set-row"><span>Balance control</span>
        <select id="control"><option value="tilt">Tilt phone</option><option value="drag">Drag pad</option></select></label>
      <label class="set-row"><span>Tilt sensitivity <em id="sensv"></em></span>
        <input type="range" id="sens" min="0.5" max="2" step="0.1"></label>
      <label class="set-row"><span>Sound</span><input type="checkbox" id="sound"></label>
      <label class="set-row"><span>Haptics${hapticsMode === 'ios-switch' ? ' <em>(iPhone: light ticks on your own taps)</em>' : ''}</span><input type="checkbox" id="haptics"></label>
      <label class="set-row"><span>Reduced motion</span><input type="checkbox" id="rm"></label>
      <label class="set-row"><span>Practice mode <em>(shows his Heat)</em></span><input type="checkbox" id="practice"></label>
      <div class="set-sec">Save data <em>(kept on this device)</em></div>
      <div class="row"><button class="btn" id="export">Export</button><button class="btn" id="import">Import</button></div>
      <input type="file" id="file" accept="application/json,.json,.txt" hidden>
      <button class="btn primary" id="close">Done</button>
    </div>`;
  document.getElementById('ui')!.append(m);
  const $ = <T extends HTMLElement>(id: string) => m.querySelector('#' + id) as T;
  const control = $<HTMLSelectElement>('control');
  const sens = $<HTMLInputElement>('sens');
  const sensv = $<HTMLElement>('sensv');
  control.value = s.control;
  sens.value = String(s.tiltSensitivity);
  sensv.textContent = `${s.tiltSensitivity.toFixed(1)}×`;
  $<HTMLInputElement>('sound').checked = s.sound;
  $<HTMLInputElement>('haptics').checked = s.haptics;
  $<HTMLInputElement>('rm').checked = s.reducedMotion;
  $<HTMLInputElement>('practice').checked = s.practice;

  m.addEventListener('change', () => {
    s.control = control.value as 'tilt' | 'drag';
    s.tiltSensitivity = Number(sens.value);
    s.sound = $<HTMLInputElement>('sound').checked;
    s.haptics = $<HTMLInputElement>('haptics').checked;
    s.reducedMotion = $<HTMLInputElement>('rm').checked;
    s.practice = $<HTMLInputElement>('practice').checked;
    saveSettings();
    audio.applyMute();
  });
  sens.addEventListener('input', () => (sensv.textContent = `${Number(sens.value).toFixed(1)}×`));
  $<HTMLInputElement>('haptics').addEventListener('click', () => haptic('tap'));
  $('export').addEventListener('click', () => void doExport());
  const file = $<HTMLInputElement>('file');
  $('import').addEventListener('click', () => showImport(file, () => {
    m.remove();
    onClose?.();
  }));
  $('close').addEventListener('click', () => {
    m.remove();
    onClose?.();
  });
}

const stamp = () => new Date().toISOString().slice(0, 10);

async function doExport() {
  const json = exportJson();
  const name = `sauna-survivor-${stamp()}.json`;
  const f = new File([json], name, { type: 'application/json' });
  try {
    if (navigator.canShare?.({ files: [f] })) {
      await navigator.share({ files: [f], title: 'Sauna Survivor save' });
      return;
    }
  } catch (e) {
    if ((e as Error).name === 'AbortError') return;
  }
  // Home-screen apps on iOS can't always download: show the text to copy as a last resort.
  const standaloneIOS = (navigator as unknown as { standalone?: boolean }).standalone === true;
  if (!standaloneIOS) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    return;
  }
  textModal('Copy your save', 'Copy this text somewhere safe (Notes works). Paste it into Import to restore.', json, true);
}

function textModal(title: string, msg: string, text: string, readOnly: boolean, onOk?: (t: string) => void) {
  const m = document.createElement('div');
  m.className = 'modal top';
  m.innerHTML = `<div class="card settings scroll"><h2>${title}</h2><p class="small">${msg}</p>
    <textarea class="savetext" ${readOnly ? 'readonly' : ''} spellcheck="false"></textarea>
    <div class="row">${readOnly ? '<button class="btn" id="copy">Copy</button>' : '<button class="btn primary" id="ok">Continue</button>'}<button class="btn" id="x">Close</button></div></div>`;
  document.getElementById('ui')!.append(m);
  const ta = m.querySelector('textarea')!;
  ta.value = text;
  m.querySelector('#x')!.addEventListener('click', () => m.remove());
  m.querySelector('#copy')?.addEventListener('click', async () => {
    ta.select();
    try {
      await navigator.clipboard.writeText(text);
      (m.querySelector('#copy') as HTMLElement).textContent = 'Copied';
    } catch {
      document.execCommand?.('copy');
    }
  });
  m.querySelector('#ok')?.addEventListener('click', () => {
    m.remove();
    onOk?.(ta.value);
  });
}

function showImport(file: HTMLInputElement, done: () => void) {
  const m = document.createElement('div');
  m.className = 'modal top';
  m.innerHTML = `<div class="card settings"><h2>Import a save</h2><p class="small">This replaces your current progress on this device.</p>
    <div class="row"><button class="btn primary" id="pick">Choose file</button><button class="btn" id="paste">Paste text</button></div>
    <p class="err" id="err"></p><button class="btn" id="x">Cancel</button></div>`;
  document.getElementById('ui')!.append(m);
  const err = m.querySelector('#err') as HTMLElement;
  const attempt = (text: string) => {
    try {
      const s = parseImport(text);
      m.remove();
      confirmImport(s, done);
    } catch (e) {
      err.textContent = (e as Error).message;
    }
  };
  m.querySelector('#x')!.addEventListener('click', () => m.remove());
  m.querySelector('#pick')!.addEventListener('click', () => {
    file.value = '';
    file.onchange = async () => {
      const f = file.files?.[0];
      if (f) attempt(await f.text());
    };
    file.click();
  });
  m.querySelector('#paste')!.addEventListener('click', () => textModal('Paste save text', 'Paste the text you exported.', '', false, attempt));
}

function summary(s: SaveLatest) {
  const beaten = Object.entries(s.progress).filter(([, p]) => p.beaten).map(([id]) => NAMES.opponents[id as keyof typeof NAMES.opponents]);
  return `<ul class="sum"><li><b>${s.se}</b> Sweat Equity</li><li>${Object.keys(s.inventory).length} items · ${s.slots} slots</li>
    <li>Beaten: ${beaten.length ? beaten.join(', ') : 'nobody yet'}</li><li>${s.totals.bouts} bouts played</li><li>Saved ${new Date(s.updatedAt).toLocaleString()}</li></ul>`;
}

function confirmImport(s: SaveLatest, done: () => void) {
  const m = document.createElement('div');
  m.className = 'modal top';
  m.innerHTML = `<div class="card settings"><h2>Replace your save?</h2>
    <div class="cmp"><div><h3>Importing</h3>${summary(s)}</div><div><h3>Current</h3>${summary(save)}</div></div>
    <div class="row"><button class="btn primary" id="ok">Replace</button><button class="btn" id="x">Cancel</button></div></div>`;
  document.getElementById('ui')!.append(m);
  m.querySelector('#x')!.addEventListener('click', () => m.remove());
  m.querySelector('#ok')!.addEventListener('click', async () => {
    await replaceSave(s);
    m.remove();
    done();
  });
}
