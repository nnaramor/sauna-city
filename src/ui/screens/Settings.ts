import { audio } from '../../audio/AudioEngine';
import { hapticsMode, haptic } from '../../platform/haptics';
import { settings, saveSettings } from '../settings';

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
  $('close').addEventListener('click', () => {
    m.remove();
    onClose?.();
  });
}
