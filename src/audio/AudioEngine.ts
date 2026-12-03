import { settings } from '../ui/settings';

/**
 * All sound is synthesized with Web Audio: no audio files.
 * iOS: the context must be created/resumed inside a user gesture (unlock()).
 */
class AudioEngine {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfx!: GainNode;
  private noise!: AudioBuffer;
  private brown!: AudioBuffer;
  private ambient: { src: AudioBufferSourceNode; gain: GainNode; crackleT: number } | null = null;
  private heartT = 0;
  private music: { stop: () => void } | null = null;

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC({ latencyHint: 'interactive' });
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.sfx = this.ctx.createGain();
      this.sfx.gain.value = 0.9;
      this.sfx.connect(this.master);
      this.noise = this.makeNoise(false);
      this.brown = this.makeNoise(true);
      // iOS needs a sound started inside the gesture to fully unlock
      const s = this.ctx.createBufferSource();
      s.buffer = this.ctx.createBuffer(1, 1, 22050);
      s.connect(this.ctx.destination);
      s.start();
    }
    if (this.ctx.state !== 'running') void this.ctx.resume();
    this.applyMute();
  }

  applyMute() {
    if (!this.ctx) return;
    this.master.gain.setTargetAtTime(settings.sound ? 1 : 0, this.ctx.currentTime, 0.02);
  }

  private makeNoise(brown: boolean) {
    const ctx = this.ctx!;
    const len = ctx.sampleRate * 2;
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.5;
      } else d[i] = w;
    }
    return b;
  }

  private get t() {
    return this.ctx!.currentTime;
  }
  private ok() {
    return !!this.ctx && this.ctx.state === 'running';
  }

  private env(g: GainNode, at: number, peak: number, a: number, d: number) {
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + a);
    g.gain.exponentialRampToValueAtTime(0.0001, at + a + d);
  }

  private noiseHit(opts: { at?: number; dur: number; type: BiquadFilterType; f: number; f2?: number; q?: number; gain: number; a?: number; brown?: boolean }) {
    const ctx = this.ctx!;
    const at = opts.at ?? this.t;
    const src = ctx.createBufferSource();
    src.buffer = opts.brown ? this.brown : this.noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = opts.type;
    f.frequency.setValueAtTime(opts.f, at);
    if (opts.f2) f.frequency.exponentialRampToValueAtTime(opts.f2, at + opts.dur);
    f.Q.value = opts.q ?? 1;
    const g = ctx.createGain();
    this.env(g, at, opts.gain, opts.a ?? 0.01, opts.dur);
    src.connect(f).connect(g).connect(this.sfx);
    src.start(at, Math.random() * 1.5);
    src.stop(at + (opts.a ?? 0.01) + opts.dur + 0.05);
  }

  private tone(opts: { at?: number; type: OscillatorType; f: number; f2?: number; dur: number; gain: number; a?: number; filter?: number; q?: number }) {
    const ctx = this.ctx!;
    const at = opts.at ?? this.t;
    const o = ctx.createOscillator();
    o.type = opts.type;
    o.frequency.setValueAtTime(opts.f, at);
    if (opts.f2) o.frequency.exponentialRampToValueAtTime(opts.f2, at + opts.dur);
    const g = ctx.createGain();
    this.env(g, at, opts.gain, opts.a ?? 0.005, opts.dur);
    let node: AudioNode = o;
    if (opts.filter) {
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = opts.filter;
      f.Q.value = opts.q ?? 4;
      node = o.connect(f);
    }
    node.connect(g).connect(this.sfx);
    o.start(at);
    o.stop(at + (opts.a ?? 0.005) + opts.dur + 0.05);
  }

  // ------------------------------------------------------------------ phase 4 cues
  /** Low hum (Ivan when he's hurting). */
  hum(dur = 1.2) {
    if (!this.ok()) return;
    for (const [f, g] of [[130, 0.12], [196, 0.06]] as const) this.tone({ type: 'triangle', f, f2: f * 0.97, dur, gain: g, a: 0.15 });
  }
  /** A mosquito whine past your ear. */
  buzz(dur = 0.8) {
    if (!this.ok()) return;
    this.tone({ type: 'sawtooth', f: 620, f2: 700, dur, gain: 0.035, a: 0.1 });
    this.tone({ type: 'square', f: 1240, f2: 1180, dur: dur * 0.8, gain: 0.012, a: 0.1 });
  }
  /** Glug glug: a big drink from the jug. */
  glug(n = 3) {
    if (!this.ok()) return;
    for (let i = 0; i < n; i++) setTimeout(() => this.tone({ type: 'sine', f: 180, f2: 90, dur: 0.16, gain: 0.35 }), i * 280);
  }
  /** A long breath in (rising) or out (falling). */
  breath(inhale: boolean, dur = 1.8) {
    if (!this.ok()) return;
    this.noiseHit({ type: 'bandpass', f: inhale ? 500 : 1400, f2: inhale ? 1400 : 400, dur, gain: 0.22, a: dur * 0.5, q: 0.8 });
  }
  /** Heavy stomp on the bench. */
  stomp() {
    if (!this.ok()) return;
    this.tone({ type: 'sine', f: 90, f2: 38, dur: 0.4, gain: 0.7 });
    this.noiseHit({ type: 'lowpass', f: 400, dur: 0.25, gain: 0.4, brown: true });
    setTimeout(() => this.creak(0.8), 120);
  }
  /** Small temple bell (totonou). */
  bell() {
    if (!this.ok()) return;
    this.tone({ type: 'sine', f: 880, dur: 2.2, gain: 0.18, a: 0.005 });
    this.tone({ type: 'sine', f: 2210, dur: 1.2, gain: 0.06 });
  }
  /** Mister spray. */
  spray() {
    if (!this.ok()) return;
    for (let i = 0; i < 3; i++) this.noiseHit({ at: this.t + i * 0.09, type: 'highpass', f: 4000, dur: 0.07, gain: 0.3 });
  }
  /** Phone taps / ring chime. */
  chime() {
    if (!this.ok()) return;
    this.tone({ type: 'sine', f: 1320, dur: 0.25, gain: 0.12 });
    this.tone({ at: this.t + 0.12, type: 'sine', f: 1760, dur: 0.35, gain: 0.1 });
  }
  /** Stove door, log, crackle. */
  stoke() {
    if (!this.ok()) return;
    this.thud();
    for (let i = 0; i < 14; i++) this.noiseHit({ at: this.t + 0.1 + Math.random() * 1.2, type: 'bandpass', f: 1500 + Math.random() * 2500, dur: 0.02, gain: 0.3, q: 5 });
  }
  /** Leafy swish (venik) or palm slap. */
  swat(leafy = true) {
    if (!this.ok()) return;
    this.noiseHit({ type: 'bandpass', f: leafy ? 2200 : 900, f2: leafy ? 900 : 400, dur: leafy ? 0.18 : 0.1, gain: 0.45, q: leafy ? 0.8 : 2 });
  }

  // ------------------------------------------------------------------ cues
  /** Water on the stones. */
  hiss(big = false) {
    if (!this.ok()) return;
    const dur = big ? 2.2 : 1.3;
    this.noiseHit({ type: 'highpass', f: 1800, f2: 5000, dur, gain: big ? 0.55 : 0.38, a: 0.02, q: 0.7 });
    this.noiseHit({ type: 'bandpass', f: 900, f2: 300, dur: dur * 0.6, gain: big ? 0.35 : 0.2, a: 0.01, q: 1.5 });
    for (let i = 0; i < (big ? 16 : 9); i++) this.noiseHit({ at: this.t + Math.random() * dur * 0.8, type: 'bandpass', f: 2500 + Math.random() * 3000, dur: 0.02, gain: 0.25, q: 6 });
  }
  /** Sweat bead forming. */
  drip() {
    if (!this.ok()) return;
    this.tone({ type: 'sine', f: 1400, f2: 500, dur: 0.07, gain: 0.25 });
    this.tone({ at: this.t + 0.05, type: 'sine', f: 900, f2: 1300, dur: 0.08, gain: 0.12 });
  }
  /** Bench creak. */
  creak(pitch = 1) {
    if (!this.ok()) return;
    const ctx = this.ctx!;
    const at = this.t;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(70 * pitch, at);
    o.frequency.linearRampToValueAtTime(110 * pitch, at + 0.18);
    o.frequency.linearRampToValueAtTime(80 * pitch, at + 0.35);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 38;
    const lg = ctx.createGain();
    lg.gain.value = 25;
    lfo.connect(lg).connect(o.frequency);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 700;
    f.Q.value = 6;
    const g = ctx.createGain();
    this.env(g, at, 0.3, 0.03, 0.35);
    o.connect(f).connect(g).connect(this.sfx);
    o.start(at);
    lfo.start(at);
    o.stop(at + 0.45);
    lfo.stop(at + 0.45);
  }
  /** Brody's flex grunt: "HNNNG". */
  grunt() {
    if (!this.ok()) return;
    this.tone({ type: 'sawtooth', f: 130, f2: 95, dur: 0.55, gain: 0.45, a: 0.04, filter: 650, q: 3 });
    this.tone({ type: 'sawtooth', f: 132, f2: 96, dur: 0.55, gain: 0.25, a: 0.04, filter: 1200, q: 5 });
    this.noiseHit({ type: 'bandpass', f: 1500, dur: 0.4, gain: 0.08, a: 0.04, q: 1 });
  }
  /** Shaker bottle rattle during the windup. */
  rattle(ms: number) {
    if (!this.ok()) return;
    const n = Math.floor(ms / 75);
    for (let i = 0; i < n; i++) this.noiseHit({ at: this.t + i * 0.075, type: 'bandpass', f: 2800 + (i % 2) * 900, dur: 0.05, gain: 0.32, q: 3 });
  }
  /** Towel being twisted into a rat-tail: rubbery squeaks. */
  twist(ms: number) {
    if (!this.ok()) return;
    const n = Math.floor(ms / 160);
    for (let i = 0; i < n; i++) {
      const at = this.t + i * 0.16;
      this.tone({ at, type: 'sawtooth', f: 320 + (i % 2) * 80, f2: 520 + (i % 2) * 90, dur: 0.09, gain: 0.16, filter: 1400, q: 6 });
      this.noiseHit({ at, type: 'bandpass', f: 1800, dur: 0.08, gain: 0.06, q: 2 });
    }
  }
  /** Towel snap: whoosh then a sharp crack. */
  crack(delayS = 0) {
    if (!this.ok()) return;
    const at = this.t + delayS;
    this.noiseHit({ at, type: 'highpass', f: 1500, dur: 0.035, gain: 0.9, a: 0.001 });
    this.tone({ at, type: 'square', f: 2400, f2: 900, dur: 0.03, gain: 0.25 });
  }
  /** Phone taps then a speaker click. */
  auxTap() {
    if (!this.ok()) return;
    for (let i = 0; i < 4; i++) this.tone({ at: this.t + i * 0.22, type: 'sine', f: 1900, dur: 0.03, gain: 0.15 });
  }
  /** Loud gym-pump track for the hazard rush. */
  startMusic(seconds: number) {
    if (!this.ok()) return;
    this.music?.stop();
    const ctx = this.ctx!;
    const bus = ctx.createGain();
    bus.gain.value = 0.55;
    bus.connect(this.sfx);
    const beat = 60 / 128;
    const start = this.t + 0.05;
    const bars = Math.ceil(seconds / beat);
    const bass = [55, 55, 65.4, 49];
    for (let i = 0; i < bars; i++) {
      const at = start + i * beat;
      // kick
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(150, at);
      o.frequency.exponentialRampToValueAtTime(45, at + 0.12);
      const g = ctx.createGain();
      this.env(g, at, 0.9, 0.002, 0.2);
      o.connect(g).connect(bus);
      o.start(at);
      o.stop(at + 0.25);
      // hat
      const hs = ctx.createBufferSource();
      hs.buffer = this.noise;
      const hf = ctx.createBiquadFilter();
      hf.type = 'highpass';
      hf.frequency.value = 7000;
      const hg = ctx.createGain();
      this.env(hg, at + beat / 2, 0.25, 0.002, 0.05);
      hs.connect(hf).connect(hg).connect(bus);
      hs.start(at + beat / 2, Math.random());
      hs.stop(at + beat / 2 + 0.08);
      // bass
      const b = ctx.createOscillator();
      b.type = 'square';
      b.frequency.value = bass[Math.floor(i / 4) % 4];
      const bf = ctx.createBiquadFilter();
      bf.type = 'lowpass';
      bf.frequency.value = 400;
      const bg = ctx.createGain();
      this.env(bg, at + beat * 0.5, 0.22, 0.01, beat * 0.4);
      b.connect(bf).connect(bg).connect(bus);
      b.start(at + beat * 0.5);
      b.stop(at + beat);
    }
    const stopAt = start + bars * beat;
    bus.gain.setValueAtTime(0.55, stopAt - 0.3);
    bus.gain.linearRampToValueAtTime(0, stopAt);
    this.music = {
      stop: () => {
        bus.gain.cancelScheduledValues(this.t);
        bus.gain.setTargetAtTime(0, this.t, 0.05);
        this.music = null;
      },
    };
  }
  stopMusic() {
    this.music?.stop();
  }
  whoosh() {
    if (!this.ok()) return;
    this.noiseHit({ type: 'bandpass', f: 400, f2: 2200, dur: 0.22, gain: 0.35, a: 0.03, q: 1.2 });
  }
  swish() {
    if (!this.ok()) return;
    this.noiseHit({ type: 'highpass', f: 2500, f2: 6000, dur: 0.14, gain: 0.3, a: 0.02 });
  }
  splat() {
    if (!this.ok()) return;
    this.noiseHit({ type: 'lowpass', f: 900, f2: 200, dur: 0.25, gain: 0.7, a: 0.005 });
    this.tone({ type: 'sine', f: 180, f2: 60, dur: 0.2, gain: 0.5 });
  }
  thud() {
    if (!this.ok()) return;
    this.tone({ type: 'sine', f: 110, f2: 50, dur: 0.18, gain: 0.5 });
    this.noiseHit({ type: 'lowpass', f: 500, dur: 0.1, gain: 0.25 });
  }
  oof() {
    if (!this.ok()) return;
    this.tone({ type: 'sawtooth', f: 220, f2: 140, dur: 0.25, gain: 0.35, a: 0.01, filter: 800, q: 3 });
  }
  perfect() {
    if (!this.ok()) return;
    this.tone({ type: 'triangle', f: 988, dur: 0.18, gain: 0.25 });
    this.tone({ at: this.t + 0.07, type: 'triangle', f: 1480, dur: 0.25, gain: 0.22 });
  }
  ready() {
    if (!this.ok()) return;
    [660, 880, 1320].forEach((f, i) => this.tone({ at: this.t + i * 0.08, type: 'triangle', f, dur: 0.2, gain: 0.2 }));
  }
  fail() {
    if (!this.ok()) return;
    this.tone({ type: 'square', f: 200, f2: 140, dur: 0.2, gain: 0.12, filter: 600 });
  }
  dizzy() {
    if (!this.ok()) return;
    this.creak(0.8);
    this.tone({ type: 'sine', f: 900, f2: 300, dur: 0.6, gain: 0.15 });
  }
  door() {
    if (!this.ok()) return;
    this.creak(1.3);
    this.tone({ at: this.t + 0.5, type: 'sine', f: 1568, dur: 0.6, gain: 0.15 });
  }
  passOut() {
    if (!this.ok()) return;
    this.tone({ type: 'sine', f: 600, f2: 90, dur: 1.6, gain: 0.3, a: 0.05 });
  }
  win() {
    if (!this.ok()) return;
    [523, 659, 784, 1046].forEach((f, i) => this.tone({ at: this.t + 0.3 + i * 0.12, type: 'triangle', f, dur: 0.35, gain: 0.22 }));
  }

  // ------------------------------------------------------------------ continuous
  startAmbient() {
    if (!this.ok() || this.ambient) return;
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.brown;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 260;
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    gain.gain.exponentialRampToValueAtTime(0.25, this.t + 1.5);
    src.connect(f).connect(gain).connect(this.sfx);
    src.start();
    this.ambient = { src, gain, crackleT: 0 };
  }
  stopAmbient() {
    if (!this.ambient || !this.ctx) return;
    const a = this.ambient;
    a.gain.gain.setTargetAtTime(0.0001, this.t, 0.3);
    a.src.stop(this.t + 1.2);
    this.ambient = null;
    this.heartT = 0;
  }

  /** Per-frame: heartbeat speeds up with Heat; stove crackles. */
  update(dt: number, heat: number, roomHeat: number) {
    if (!this.ok() || !this.ambient) return;
    // heartbeat: audible from 35% Heat, 70 → 160 bpm
    if (heat > 35) {
      this.heartT -= dt;
      if (this.heartT <= 0) {
        const bpm = 70 + (heat - 35) * 1.4;
        this.heartT = 60 / bpm;
        const vol = Math.min(0.7, 0.15 + (heat - 35) / 80);
        this.tone({ type: 'sine', f: 62, f2: 40, dur: 0.13, gain: vol });
        this.tone({ at: this.t + 0.16, type: 'sine', f: 55, f2: 38, dur: 0.11, gain: vol * 0.7 });
      }
    }
    this.ambient.crackleT -= dt;
    if (this.ambient.crackleT <= 0) {
      this.ambient.crackleT = 0.4 + Math.random() * (2.5 - roomHeat * 1.5);
      this.noiseHit({ type: 'bandpass', f: 2000 + Math.random() * 2000, dur: 0.015, gain: 0.08 + roomHeat * 0.06, q: 4 });
    }
  }
}

export const audio = new AudioEngine();
