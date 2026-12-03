import type { Side } from '../data/types';

export interface GestureHandlers {
  swipeUp(): void;
  swipe(side: Side): void;
  /** A short tap that didn't turn into a swipe (client coords). */
  tap?(x: number, y: number): void;
}

/**
 * Swipe recognizer on the play area. Fires as soon as the finger crosses the threshold
 * (not on release) so responses feel immediate. One gesture per touch.
 * Thresholds follow common mobile-game practice: ~24–32 CSS px, within ~350 ms,
 * dominant axis at least 1.3× the other.
 */
export function attachGestures(el: HTMLElement, h: GestureHandlers) {
  const active = new Map<number, { x: number; y: number; t: number; fired: boolean }>();
  const DIST = 26;
  const TIME = 380;
  const RATIO = 1.3;

  el.addEventListener('pointerdown', (e) => {
    active.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), fired: false });
  });
  el.addEventListener('pointermove', (e) => {
    const s = active.get(e.pointerId);
    if (!s || s.fired) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (performance.now() - s.t > TIME) {
      // slow drag: restart the window from here
      s.x = e.clientX;
      s.y = e.clientY;
      s.t = performance.now();
      return;
    }
    if (Math.hypot(dx, dy) < DIST) return;
    if (-dy > Math.abs(dx) * RATIO) {
      s.fired = true;
      h.swipeUp();
    } else if (Math.abs(dx) > Math.abs(dy) * RATIO) {
      s.fired = true;
      h.swipe(dx < 0 ? 'L' : 'R');
    }
  });
  const end = (e: PointerEvent) => active.delete(e.pointerId);
  el.addEventListener('pointerup', (e) => {
    const s = active.get(e.pointerId);
    if (s && !s.fired && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 14 && performance.now() - s.t < 450) h.tap?.(e.clientX, e.clientY);
    end(e);
  });
  el.addEventListener('pointercancel', end);
}

/** Drag pad fallback for balance: returns a reader for the current -1..1 vector. */
export function attachDragPad(pad: HTMLElement, knob: HTMLElement) {
  let id: number | null = null;
  const v = { x: 0, y: 0 };
  const set = (e: PointerEvent) => {
    const r = pad.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const rad = r.width / 2;
    let x = (e.clientX - cx) / rad;
    let y = (e.clientY - cy) / rad;
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    v.x = x;
    v.y = y;
    knob.style.transform = `translate(${x * rad * 0.6}px, ${y * rad * 0.6}px)`;
  };
  pad.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    id = e.pointerId;
    pad.setPointerCapture(e.pointerId);
    set(e);
  });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId === id) set(e);
  });
  const release = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = null;
    v.x = v.y = 0;
    knob.style.transform = '';
  };
  pad.addEventListener('pointerup', release);
  pad.addEventListener('pointercancel', release);
  return () => v;
}
