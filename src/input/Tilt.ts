import { TUNING } from '../config/tuning';
import { settings } from '../ui/settings';

type Perm = 'unknown' | 'granted' | 'denied' | 'unsupported';

interface DOEWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

/**
 * DeviceOrientation tilt with calibration. On iOS the permission prompt must be triggered
 * from a tap, over HTTPS.
 */
class TiltInput {
  permission: Perm = 'unknown';
  hasData = false;
  private gamma = 0;
  private beta = 0;
  private g0 = 0;
  private b0 = 0;
  private sx = 0;
  private sy = 0;
  private calib: { n: number; g: number; b: number } | null = null;
  private listening = false;

  get needsPermissionPrompt() {
    const D = (globalThis as unknown as { DeviceOrientationEvent?: DOEWithPermission }).DeviceOrientationEvent;
    return !!D && typeof D.requestPermission === 'function' && this.permission === 'unknown';
  }

  /** Call from a user gesture. */
  async request(): Promise<Perm> {
    const D = (globalThis as unknown as { DeviceOrientationEvent?: DOEWithPermission }).DeviceOrientationEvent;
    if (!D) {
      this.permission = 'unsupported';
      return this.permission;
    }
    if (typeof D.requestPermission === 'function') {
      try {
        this.permission = (await D.requestPermission()) === 'granted' ? 'granted' : 'denied';
      } catch {
        this.permission = 'denied';
      }
    } else {
      this.permission = 'granted';
    }
    if (this.permission === 'granted') this.listen();
    return this.permission;
  }

  private listen() {
    if (this.listening) return;
    this.listening = true;
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma === null || e.beta === null) return;
      this.hasData = true;
      this.gamma = e.gamma;
      this.beta = e.beta;
      if (this.calib) {
        this.calib.n++;
        this.calib.g += e.gamma;
        this.calib.b += e.beta;
        if (this.calib.n >= 12) {
          this.g0 = this.calib.g / this.calib.n;
          this.b0 = this.calib.b / this.calib.n;
          this.calib = null;
        }
      }
    });
  }

  /** Capture the way the player is holding the phone right now as "level". */
  calibrate() {
    this.g0 = this.gamma;
    this.b0 = this.beta;
    this.calib = { n: 0, g: 0, b: 0 };
    this.sx = this.sy = 0;
  }

  /** -1..1 per axis. Head moves the way you tilt (like rolling a marble). */
  read(dt: number) {
    const B = TUNING.balance;
    const full = B.tiltFullDeg / Math.max(0.3, settings.tiltSensitivity);
    let dg = this.gamma - this.g0;
    let db = this.beta - this.b0;
    // dead zone
    const dz = 1.2;
    dg = Math.abs(dg) < dz ? 0 : dg - Math.sign(dg) * dz;
    db = Math.abs(db) < dz ? 0 : db - Math.sign(db) * dz;
    const tx = Math.max(-1, Math.min(1, dg / full));
    const ty = Math.max(-1, Math.min(1, (-db / full) * B.tiltYWeight));
    const k = 1 - Math.exp(-dt * 18);
    this.sx += (tx - this.sx) * k;
    this.sy += (ty - this.sy) * k;
    return { x: this.sx, y: this.sy };
  }
}

export const tilt = new TiltInput();
