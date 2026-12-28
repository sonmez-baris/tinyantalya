// The clouds over everything that is not drawn, seen from the map's own angle and lit by its sun: heaps of balls, in six flat tones.
import { mkdirSync } from "node:fs";
import { keep } from "./keep.ts";
import sharp from "sharp";

const FIELD = 2048, PUFF = [640, 448], COLS = 4, ROWS = 2;
const TONES = [0x7d97bd, 0x9db3d1, 0xbccde1, 0xd8e4ef, 0xeef4f8, 0xffffff];
const CP = 0.83867, SP = 0.5446;

let seed = 20;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
const between = (a: number, b: number) => a + rnd() * (b - a);
// smooth noise that repeats every 2048 pixels, so that the field has no seam
const lattice = Float32Array.from({ length: 256 * 256 }, rnd);
const noise = (x: number, y: number, size: number) => {
  const n = FIELD / size, u = x / size, v = y / size, i = Math.floor(u), j = Math.floor(v), fx = u - i, fy = v - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const at = (a: number, b: number) => lattice[(((b % n) + n) % n) * 256 + (((a % n) + n) % n)];
  return (at(i, j) * (1 - sx) + at(i + 1, j) * sx) * (1 - sy) + (at(i, j + 1) * (1 - sx) + at(i + 1, j + 1) * sx) * sy;
};

class Heap {
  readonly w: number; readonly h: number; readonly wrap: boolean; readonly deep: Float32Array; readonly light: Float32Array;
  constructor(w: number, h: number, wrap: boolean) { this.w = w; this.h = h; this.wrap = wrap; this.deep = new Float32Array(w * h).fill(-1e9); this.light = new Float32Array(w * h); }

  /** A ball standing at x, y on the picture, z above it; `glow` is how much light its place in the cloud gets. */
  ball(x: number, y: number, z: number, r: number, glow: number) {
    const cy = y - z * SP;
    for (let py = Math.floor(cy - r); py <= cy + r; py++) for (let px = Math.floor(x - r); px <= x + r; px++) {
      if (!this.wrap && (px < 0 || py < 0 || px >= this.w || py >= this.h)) continue;
      const dx = (px - x) / r, dy = (cy - py) / r, q = dx * dx + dy * dy, n = noise(px, py, 16), fine = noise(px + 700, py + 300, 8);
      if (q > 1 - n * 0.24 - fine * 0.16) continue;
      const dz = Math.sqrt(1 - q), deep = ((y - py) / CP) * SP + z * CP + dz * r, i = (((py % this.h) + this.h) % this.h) * this.w + (((px % this.w) + this.w) % this.w);
      if (deep <= this.deep[i]) continue;
      this.deep[i] = deep;
      this.light[i] = dx * 0.16 + dy * 0.36 + dz * 0.2 + glow + (n - 0.5) * 0.22 + (fine - 0.5) * 0.14;
    }
  }

  /** One cloud: a few heads of different height on a wide foot, bright on top and shaded below. */
  cloud(x: number, y: number, size: number, flat: number) {
    const a = between(150, 215) * size, b = between(62, 92) * size, top = between(75, 130) * size * flat;
    const heads = Array.from({ length: 4 }, () => [between(-0.65, 0.65) * a, between(-0.45, 0.45) * b, between(0.45, 1) * top]);
    for (let j = 0; j < 220; j++) {
      const t = rnd() * 6.283, q = Math.sqrt(rnd()), dx = Math.cos(t) * q * a, dy = Math.sin(t) * q * b;
      const lift = Math.max(...heads.map(([hx, hy, hz]) => hz * Math.max(0, 1 - Math.hypot((dx - hx) / (105 * size), (dy - hy) / (70 * size)) ** 1.5)));
      const r = (j % 3 ? between(13, 30) : between(30, 52)) * size * (1.15 - q * 0.45), z = lift * between(0.55, 1);
      this.ball(x + dx, y + dy, z, r, (z / top) * 0.62 - (dy / b) * 0.16 - 0.24);
    }
  }

  /** Six tones, with a darker crease where one ball stands well in front of the next. */
  paint(out: Buffer, stride: number, ox: number, oy: number) {
    const { w, h, deep, light } = this;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, o = ((oy + y) * stride + ox + x) * 4;
      if (deep[i] < -1e8) continue;
      const up = ((y + h - 3) % h) * w + x, gap = deep[up] > -1e8 ? deep[up] - deep[i] : 0;
      const l = light[i] - Math.min(0.3, Math.max(0, gap - 6) * 0.012) + ((x + y) & 1 ? 0.018 : -0.018);
      const t = TONES[l < -0.36 ? 0 : l < -0.1 ? 1 : l < 0.14 ? 2 : l < 0.36 ? 3 : l < 0.6 ? 4 : 5];
      out[o] = t >> 16; out[o + 1] = (t >> 8) & 255; out[o + 2] = t & 255; out[o + 3] = 255;
    }
  }
}

export async function clouds(dir: string) {
  mkdirSync(dir, { recursive: true });
  // the field: cloud behind cloud, repeating without a seam
  const field = new Heap(FIELD, FIELD, true), all = Buffer.alloc(FIELD * FIELD * 4);
  for (let i = 0; i < all.length; i += 4) { all[i] = TONES[1] >> 16; all[i + 1] = (TONES[1] >> 8) & 255; all[i + 2] = TONES[1] & 255; all[i + 3] = 255; }
  for (let y = 0; y < 16; y++) for (let x = 0; x < 7; x++) field.cloud((x + (y % 2) / 2 + between(-0.3, 0.3)) * (FIELD / 7), (y + between(-0.35, 0.35)) * 128, between(0.75, 1.35), between(0.7, 1.15));
  field.paint(all, FIELD, 0, 0);
  await sharp(all, { raw: { width: FIELD, height: FIELD, channels: 4 } }).removeAlpha().webp({ quality: 88 }).toBuffer().then(b => keep(`${dir}/clouds.webp`, b));

  // the puffs that make its ragged edge
  const [w, h] = PUFF, sheet = Buffer.alloc(w * COLS * h * ROWS * 4);
  for (let k = 0; k < COLS * ROWS; k++) {
    const heap = new Heap(w, h, false);
    heap.cloud(w / 2, h * 0.62, between(1, 1.15), 1);
    heap.paint(sheet, w * COLS, (k % COLS) * w, Math.floor(k / COLS) * h);
  }
  await sharp(sheet, { raw: { width: w * COLS, height: h * ROWS, channels: 4 } }).webp({ lossless: true }).toBuffer().then(b => keep(`${dir}/puffs.webp`, b));
}

if (import.meta.main) await clouds(new URL("../public/data", import.meta.url).pathname);
