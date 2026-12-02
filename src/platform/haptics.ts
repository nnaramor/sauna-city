import { settings } from '../ui/settings';

/**
 * Haptics.
 * - Android / browsers with the Vibration API: navigator.vibrate.
 * - iOS 18+ Safari: no Vibration API. Toggling an <input type="checkbox" switch> produces one
 *   light system tick, and only inside a user gesture. So on iPhone we can tick on the
 *   player's own taps and swipes, not on things that happen to them.
 */
let label: HTMLLabelElement | null = null;

function iosSwitch() {
  if (!label) {
    label = document.createElement('label');
    label.setAttribute('aria-hidden', 'true');
    label.style.cssText = 'position:fixed;left:-100px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    label.appendChild(input);
    document.body.appendChild(label);
  }
  label.click();
}

const canVibrate = typeof navigator !== 'undefined' && 'vibrate' in navigator;

export type HapticKind = 'tap' | 'success' | 'hit' | 'heavy';
const PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 10,
  success: [12, 40, 18],
  hit: 40,
  heavy: [60, 40, 80],
};

/** Call from inside a touch/pointer handler where possible (required on iOS). */
export function haptic(kind: HapticKind = 'tap') {
  if (!settings.haptics) return;
  if (canVibrate) {
    try {
      navigator.vibrate(PATTERNS[kind]);
    } catch {
      /* ignore */
    }
    return;
  }
  try {
    iosSwitch();
    if (kind === 'success' || kind === 'heavy') setTimeout(iosSwitch, 90); // second tick only fires if still in gesture window
  } catch {
    /* ignore */
  }
}

export const hapticsMode = canVibrate ? 'vibration' : 'ios-switch';
