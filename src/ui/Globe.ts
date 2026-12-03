import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import land from '../data/land.json';

type LonLat = [number, number];
const INK = '#2b1a14';
const LAND = land as unknown as GeoPermissibleObjects;
const GRID = geoGraticule10();
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

/**
 * A cartoon globe on a 2D canvas: orthographic projection, inked coastlines, a soft
 * highlight for the 3D read. Swipe to spin (with a little inertia); spinTo() animates.
 * Redraws only while something moves, plus the flight arc's marching dots.
 */
export class Globe {
  readonly el = document.createElement('div');
  readonly canvas = document.createElement('canvas');
  /** Called after every redraw so the caller can move its DOM pins. */
  onFrame?: () => void;
  /** Called when the user starts dragging (e.g. to zoom back out). */
  onDragStart?: () => void;
  /** Flight arc, drawn as dotted, lifted great-circle. */
  arc: { from: LonLat; to: LonLat } | null = null;

  private ctx: CanvasRenderingContext2D;
  private proj = geoOrthographic().clipAngle(90).precision(0.7);
  private path = geoPath(this.proj);
  private rot: LonLat = [95, -37];
  private zoom = 1;
  private size = 300;
  private dpr = 1;
  private anim: { r0: LonLat; r1: LonLat; z0: number; z1: number; t: number; dur: number; done: () => void } | null = null;
  private vel: LonLat = [0, 0];
  private drag: { x: number; y: number; moved: boolean; lastT: number } | null = null;
  private justDragged = false;
  private raf = 0;
  private dirty = true;
  private dash = 0;
  private last = performance.now();
  private dead = false;

  constructor() {
    this.el.className = 'globe';
    this.el.append(this.canvas);
    this.ctx = this.canvas.getContext('2d')!;
    this.el.addEventListener('pointerdown', this.down);
    window.addEventListener('pointermove', this.move);
    window.addEventListener('pointerup', this.up);
    window.addEventListener('pointercancel', this.up);
    // A drag that ends over a pin must not count as tapping it.
    this.el.addEventListener('click', (e) => this.justDragged && (e.stopPropagation(), e.preventDefault()), true);
    this.raf = requestAnimationFrame(this.tick);
  }

  resize(size: number) {
    this.size = size;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(size * this.dpr);
    this.canvas.height = Math.round(size * this.dpr);
    this.canvas.style.width = this.canvas.style.height = `${size}px`;
    this.el.style.width = this.el.style.height = `${size}px`;
    this.dirty = true;
  }

  /** Jump so this point faces you. */
  view(at: LonLat, zoom = this.zoom) {
    this.rot = [-at[0], clampLat(-at[1])];
    this.zoom = zoom;
    this.anim = null;
    this.dirty = true;
  }

  /** Spin (and zoom) so this point faces you. */
  spinTo(at: LonLat, zoom = 1, ms = 800): Promise<void> {
    const r1: LonLat = [-at[0], clampLat(-at[1])];
    // shortest way round
    let d = r1[0] - this.rot[0];
    d = ((((d + 180) % 360) + 360) % 360) - 180;
    return new Promise((done) => {
      this.anim = { r0: [...this.rot], r1: [this.rot[0] + d, r1[1]], z0: this.zoom, z1: zoom, t: 0, dur: Math.max(1, ms) / 1000, done };
      this.vel = [0, 0];
    });
  }

  get zoomed() {
    return this.zoom > 1.05;
  }

  /** Screen position (CSS px, relative to the globe box) and whether it's on the near side. */
  project(at: LonLat) {
    const [x, y] = this.proj(at) ?? [0, 0];
    const center: LonLat = [-this.rot[0], -this.rot[1]];
    const d = geoDistance(at, center);
    const inLens = Math.hypot(x - this.size / 2, y - this.size / 2) < this.size / 2 - 10;
    return { x, y, visible: d < Math.PI / 2 - 0.04 && inLens, facing: Math.cos(d) };
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('pointermove', this.move);
    window.removeEventListener('pointerup', this.up);
    window.removeEventListener('pointercancel', this.up);
  }

  // ------------------------------------------------------------ input
  private down = (e: PointerEvent) => {
    this.drag = { x: e.clientX, y: e.clientY, moved: false, lastT: performance.now() };
    this.justDragged = false;
    this.vel = [0, 0];
  };

  private move = (e: PointerEvent) => {
    const g = this.drag;
    if (!g) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.moved && Math.hypot(dx, dy) < 7) return;
    if (!g.moved) {
      g.moved = true;
      this.anim = null;
      this.onDragStart?.();
    }
    const k = 57 / (this.size * 0.5 * this.zoom); // degrees per pixel, about right at the centre
    const now = performance.now();
    const dt = Math.max(1, now - g.lastT) / 1000;
    this.rot = [this.rot[0] + dx * k, clampLat(this.rot[1] - dy * k)];
    this.vel = [(dx * k) / dt, (-dy * k) / dt];
    g.x = e.clientX;
    g.y = e.clientY;
    g.lastT = now;
    this.dirty = true;
  };

  private up = () => {
    if (!this.drag) return;
    this.justDragged = this.drag.moved;
    if (performance.now() - this.drag.lastT > 90) this.vel = [0, 0];
    this.drag = null;
    setTimeout(() => (this.justDragged = false), 0);
  };

  // ------------------------------------------------------------ frame
  private tick = (now: number) => {
    if (this.dead) return;
    if (!this.el.isConnected && this.last > 0 && now - this.last > 2000) {
      // the screen went away without calling destroy()
      this.destroy();
      return;
    }
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const a = this.anim;
    if (a) {
      a.t += dt;
      const u = ease(Math.min(1, a.t / a.dur));
      this.rot = [a.r0[0] + (a.r1[0] - a.r0[0]) * u, a.r0[1] + (a.r1[1] - a.r0[1]) * u];
      this.zoom = a.z0 + (a.z1 - a.z0) * u;
      this.dirty = true;
      if (a.t >= a.dur) {
        this.anim = null;
        a.done();
      }
    } else if (!this.drag && Math.hypot(this.vel[0], this.vel[1]) > 0.5) {
      this.rot = [this.rot[0] + this.vel[0] * dt, clampLat(this.rot[1] + this.vel[1] * dt)];
      const f = Math.exp(-dt * 4);
      this.vel = [this.vel[0] * f, this.vel[1] * f];
      this.dirty = true;
    }
    if (this.arc) {
      this.dash -= dt * 18;
      this.dirty = true;
    }
    if (this.dirty) {
      this.dirty = false;
      this.draw();
      this.onFrame?.();
    }
    this.raf = requestAnimationFrame(this.tick);
  };

  private draw() {
    const { ctx, size, dpr } = this;
    const r = (size / 2 - 5) * this.zoom;
    const c = size / 2;
    this.proj.translate([c, c]).scale(r).rotate([this.rot[0], this.rot[1], 0]);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    // Zoomed in, the globe is seen through a round lens the size of the globe.
    const lens = size / 2 - 5;
    ctx.save();
    ctx.beginPath();
    ctx.arc(c, c, lens + 2, 0, Math.PI * 2);
    ctx.clip();

    // ocean
    const sea = ctx.createRadialGradient(c - r * 0.35, c - r * 0.4, r * 0.1, c, c, r);
    sea.addColorStop(0, '#8fdcf2');
    sea.addColorStop(0.65, '#3d9fcf');
    sea.addColorStop(1, '#22688f');
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.fillStyle = sea;
    ctx.fill();

    // graticule
    ctx.beginPath();
    this.path.context(ctx)(GRID);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // land: a darker offset first (a little thickness), then the sand, then the ink
    ctx.save();
    ctx.translate(1.5, 2.5);
    ctx.beginPath();
    this.path(LAND);
    ctx.fillStyle = 'rgba(20, 50, 70, 0.35)';
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    this.path(LAND);
    ctx.fillStyle = '#f5cf86';
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // flight arc: lifted off the surface, dotted, marching
    if (this.arc) this.drawArc(c, r);

    // light and shade for the 3D read
    const hi = ctx.createRadialGradient(c - r * 0.4, c - r * 0.45, 0, c - r * 0.4, c - r * 0.45, r * 0.9);
    hi.addColorStop(0, 'rgba(255,255,255,0.38)');
    hi.addColorStop(1, 'rgba(255,255,255,0)');
    const sh = ctx.createRadialGradient(c, c, r * 0.6, c, c, r);
    sh.addColorStop(0, 'rgba(10,30,50,0)');
    sh.addColorStop(1, 'rgba(10,30,50,0.42)');
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.fillStyle = sh;
    ctx.fill();
    ctx.fillStyle = hi;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();
    if (r > lens + 1) {
      ctx.beginPath();
      ctx.arc(c, c, lens, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  }

  private drawArc(c: number, r: number) {
    const { ctx } = this;
    const { from, to } = this.arc!;
    const ip = geoInterpolate(from, to);
    const span = geoDistance(from, to);
    const lift = Math.min(0.22, 0.05 + span * 0.12);
    const center: LonLat = [-this.rot[0], -this.rot[1]];
    const pts: Array<[number, number] | null> = [];
    const N = 48;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const p = ip(u);
      if (geoDistance(p, center) > Math.PI / 2 - 0.02) {
        pts.push(null);
        continue;
      }
      const [x, y] = this.proj(p) ?? [c, c];
      const h = 1 + lift * Math.sin(Math.PI * u);
      pts.push([c + (x - c) * h, c + (y - c) * h]);
    }
    const stroke = (w: number, col: string) => {
      ctx.beginPath();
      let pen = false;
      for (const p of pts) {
        if (!p) {
          pen = false;
          continue;
        }
        if (pen) ctx.lineTo(p[0], p[1]);
        else ctx.moveTo(p[0], p[1]);
        pen = true;
      }
      ctx.setLineDash([0.1, 11]);
      ctx.lineDashOffset = this.dash;
      ctx.lineCap = 'round';
      ctx.lineWidth = w;
      ctx.strokeStyle = col;
      ctx.stroke();
      ctx.setLineDash([]);
    };
    stroke(7, INK);
    stroke(3.6, '#fff6e0');
    void r;
  }

  /** True while the user's finger is moving the globe. */
  get dragging() {
    return !!this.drag?.moved;
  }
}

function clampLat(rotLat: number) {
  // rot[1] is minus the latitude facing you: keep the view between 10°S and 72°N
  return Math.max(-72, Math.min(10, rotLat));
}
