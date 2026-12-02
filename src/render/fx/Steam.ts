import { Particle, ParticleContainer, Texture } from 'pixi.js';

interface P {
  p: Particle;
  vx: number;
  vy: number;
  life: number;
  max: number;
  s0: number;
  s1: number;
  a: number;
  alive: boolean;
}

const COOL = [0xdf, 0xea, 0xff];
const HOT = [0xff, 0xc2, 0x8f];
function mix(t: number) {
  const c = COOL.map((v, i) => Math.round(v + (HOT[i] - v) * t));
  return (c[0] << 16) | (c[1] << 8) | c[2];
}

/**
 * Steam: ambient room steam whose density, speed and colour temperature follow the heat,
 * plus bursts from the stove and rolling hot-air waves.
 */
export class Steam {
  readonly view: ParticleContainer;
  private pool: P[] = [];
  private spawnAcc = 0;
  heat = 0; // 0..1 room heat
  density = 0.5;
  maxCount: number;

  constructor(texture: Texture, maxCount = 320) {
    this.maxCount = maxCount;
    this.view = new ParticleContainer({ dynamicProperties: { position: true, vertex: true, color: true, rotation: false, uvs: false } });
    for (let i = 0; i < maxCount; i++) {
      const p = new Particle({ texture, anchorX: 0.5, anchorY: 0.5, alpha: 0 });
      this.view.addParticle(p);
      this.pool.push({ p, vx: 0, vy: 0, life: 0, max: 1, s0: 1, s1: 1, a: 0, alive: false });
    }
  }

  private spawn(x: number, y: number, vx: number, vy: number, life: number, s0: number, s1: number, a: number) {
    const q = this.pool.find((q) => !q.alive);
    if (!q) return;
    q.alive = true;
    q.p.x = x;
    q.p.y = y;
    q.vx = vx;
    q.vy = vy;
    q.life = 0;
    q.max = life;
    q.s0 = s0;
    q.s1 = s1;
    q.a = a;
    q.p.tint = mix(Math.min(1, this.heat + Math.random() * 0.15));
  }

  /** Big puff from the stove (ladle). */
  burst(x: number, y: number, n: number, power = 1) {
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
      const sp = (90 + Math.random() * 220) * power;
      this.spawn(x + (Math.random() - 0.5) * 120, y, Math.cos(ang) * sp, Math.sin(ang) * sp, 1.6 + Math.random() * 1.6, 0.8, 3.2 + Math.random() * 2, 0.55);
    }
  }

  /** A band of hot air rolling from y0 to y1 (down toward the camera, or up toward him). */
  wave(y0: number, y1: number, n: number, dur = 1.3) {
    const vy = (y1 - y0) / dur;
    for (let i = 0; i < n; i++) {
      const x = -60 + Math.random() * 840;
      this.spawn(x, y0 + (Math.random() - 0.5) * 120, (Math.random() - 0.5) * 60, vy * (0.8 + Math.random() * 0.4), dur * (0.9 + Math.random() * 0.4), 1.6, 4.5 + Math.random() * 2.5, 0.45);
    }
  }

  update(dt: number) {
    // ambient emission: rate scales with density and heat
    const rate = (9 + 26 * this.heat) * this.density;
    this.spawnAcc += rate * dt;
    while (this.spawnAcc >= 1) {
      this.spawnAcc -= 1;
      const fromStove = Math.random() < 0.35;
      const speed = 25 + 55 * this.heat;
      if (fromStove) this.spawn(560 + Math.random() * 160, 980, (Math.random() - 0.5) * 30, -speed * 1.4, 4 + Math.random() * 3, 0.6, 2.6, 0.35);
      else this.spawn(-80 + Math.random() * 880, 300 + Math.random() * 1000, (Math.random() - 0.5) * 18, -speed * 0.5, 5 + Math.random() * 4, 1.4, 3.8, 0.22 + this.heat * 0.2);
    }
    for (const q of this.pool) {
      if (!q.alive) continue;
      q.life += dt;
      const t = q.life / q.max;
      if (t >= 1) {
        q.alive = false;
        q.p.alpha = 0;
        continue;
      }
      q.vx *= 1 - 0.6 * dt;
      q.vy *= 1 - 0.35 * dt;
      q.p.x += q.vx * dt;
      q.p.y += q.vy * dt;
      const s = q.s0 + (q.s1 - q.s0) * t;
      q.p.scaleX = s;
      q.p.scaleY = s;
      // fade in fast, out slow
      q.p.alpha = q.a * Math.min(1, t * 6) * (1 - t) * (1 - t);
    }
  }
}

/** Smooth tiling noise for the heat-shimmer displacement map. */
export function makeNoiseTexture(size = 256): Texture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const img = g.createImageData(size, size);
  const TAU = Math.PI * 2;
  const waves = Array.from({ length: 5 }, () => ({ fx: 1 + Math.floor(Math.random() * 4), fy: 1 + Math.floor(Math.random() * 4), ph: Math.random() * TAU, ph2: Math.random() * TAU }));
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let r = 0,
        gg = 0;
      for (const w of waves) {
        r += Math.sin((x / size) * TAU * w.fx + (y / size) * TAU * w.fy + w.ph);
        gg += Math.cos((x / size) * TAU * w.fy - (y / size) * TAU * w.fx + w.ph2);
      }
      const i = (y * size + x) * 4;
      img.data[i] = 128 + (r / waves.length) * 127;
      img.data[i + 1] = 128 + (gg / waves.length) * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  const t = Texture.from(c);
  t.source.addressMode = 'repeat';
  return t;
}
