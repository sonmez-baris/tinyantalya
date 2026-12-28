// The posters of the games (src/banners): pieces of the finished map with the games' own planes and cars over them, larger than in the games, in the
// same light and from the same side. 16 by 5, twice as many pixels as they are shown with. And the site's name, built of houses: on its own for the
// page, and standing in the sea off the old harbour for the picture that goes with a shared link.
import { existsSync } from "node:fs";
import sharp, { type OverlayOptions } from "sharp";
import { BLUE, ORANGE, RED } from "../src/chooser.ts";
import { build } from "../src/cars.ts";
import { PLANES } from "../src/hangar.ts";
import { JETS } from "../src/hardstand.ts";
import { jet } from "../src/jets.ts";
import { DISC, LAMP, type Made, STOP, type V } from "../src/pieces.ts";
import { plane } from "../src/planes.ts";
import { DUST, FIRE, FLARE, SPARK, TRAIL } from "../src/puffs.ts";
import { axes } from "../src/solid.ts";
import { CP, SP, SUN, SUN_RISE, TILE } from "./geo.ts";

const W = 544, H = 170;
const NEAR: V = [0, -CP, SP], long = Math.hypot(...SUN, SUN_RISE), SUNWARDS: V = [SUN[0] / long, SUN[1] / long, SUN_RISE / long];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], limit = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
let seed = 1;
const any = (a: number, b: number) => { seed = (seed * 48271) % 2147483647; return a + (seed / 2147483647) * (b - a); };
const rgb = (c: number) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];

/** A picture being painted, on nothing at first. */
class Poster {
  readonly w: number; readonly h: number;
  at: Float32Array;
  /** How much of the ground each pixel hides, from 0 to 1. */
  cover: Float32Array;
  constructor(w = W, h = H) { this.w = w; this.h = h; this.at = new Float32Array(w * h * 3); this.cover = new Float32Array(w * h); }
  /** `by`: colour under what it is painted with, `much` of it from 0 to 1. */
  dot(x: number, y: number, by: number[], much = 1) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x, all = much + this.cover[i] * (1 - much), k = all && much / all; this.cover[i] = all;
    for (let j = 0; j < 3; j++) this.at[i * 3 + j] += (by[j] - this.at[i * 3 + j]) * k;
  }
  each(change: (c: number[], x: number, y: number) => number[]) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const i = (y * this.w + x) * 3; this.at.set(change([...this.at.subarray(i, i + 3)], x, y), i); } }

  /** The map round one of its pixels; `level`: how many times it is halved; `large`: screen pixels to each pixel then. */
  async map(cx: number, cy: number, level: number, large = 1) {
    const k = 2 ** level, w = Math.ceil(this.w / large), h = Math.ceil(this.h / large), x0 = Math.round(cx / k - w / 2), y0 = Math.round(cy / k - h / 2), parts: OverlayOptions[] = [];
    for (let ty = Math.floor(y0 / TILE); ty * TILE < y0 + h; ty++) for (let tx = Math.floor(x0 / TILE); tx * TILE < x0 + w; tx++) {
      const own = `public/data/day/${level}/${tx}_${ty}.webp`, file = existsSync(own) ? own : `public/data/day/${level}/sea.webp`, left = Math.max(0, x0 - tx * TILE), top = Math.max(0, y0 - ty * TILE);
      parts.push({ input: await sharp(file).extract({ left, top, width: Math.min(TILE, x0 + w - tx * TILE) - left, height: Math.min(TILE, y0 + h - ty * TILE) - top }).png().toBuffer(), left: tx * TILE + left - x0, top: ty * TILE + top - y0 });
    }
    const flat = await sharp({ create: { width: w, height: h, channels: 3, background: "#000" } }).composite(parts).removeAlpha().raw().toBuffer();
    this.each((_, x, y) => { const i = (Math.floor(y / large) * w + Math.floor(x / large)) * 3; return [flat[i], flat[i + 1], flat[i + 2]]; }); this.cover.fill(1);
  }
  /** Drawn out along a direction, as by something that goes past; `far`: pixels, by where on the picture. */
  rush(angle: number, far: (x: number, y: number) => number) {
    const was = this.at.slice(), c = Math.cos(angle), s = Math.sin(angle);
    this.each((_, x, y) => {
      const n = Math.max(1, Math.round(far(x, y))), sum = [0, 0, 0];
      for (let k = 0; k < n; k++) { const t = k - (n - 1) / 2, i = (limit(Math.round(y + s * t), 0, H - 1) * W + limit(Math.round(x + c * t), 0, W - 1)) * 3; for (let j = 0; j < 3; j++) sum[j] += was[i + j]; }
      return sum.map(v => v / n);
    });
  }
  /** One of the games' round clouds, `size` pixels wide (blob() in src/puffs.ts). */
  puff(x: number, y: number, size: number, c: number, much = 1) {
    const r = size / 2, of = rgb(c);
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const dx = (i + 0.5 - r) / r, dy = (j + 0.5 - r) / r;
      if (Math.hypot(dx, dy) + Math.sin(Math.atan2(dy, dx) * 5) * 0.06 > 0.95) continue;
      const l = -dx * 0.5 - dy, k = l > 0.35 ? 1 : l > -0.4 ? 0.886 : 0.737;
      this.dot(Math.round(x - r + i), Math.round(y - r + j), of.map(v => v * k), much);
    }
  }
  /** A straight stroke, fading towards where it began. */
  stroke([x0, y0]: number[], [x1, y1]: number[], wide: number, c: number, from = 1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2); for (let k = 0; k <= n; k++) for (let j = 0; j < wide; j++) this.dot(Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n) + j, rgb(c), from + (1 - from) * (k / n)); }

  /** Something of the games: its middle on the picture, pixels to the metre, how it stands (heading, pitch, bank), how many metres it is over what its shadow falls on, and what is painted between the two. */
  put({ geometry }: Made, x0: number, y0: number, scale: number, stand: V, high: number, light = [1, 1, 1], between = () => {}) {
    const { w: W, h: H } = this;
    const [p, n, c, kind] = ["aPosition", "aNormal", "aPaint", "aKind"].map(a => geometry.getBuffer(a).data as Float32Array), [f, l, t] = axes(...stand);
    const turned = (a: Float32Array, i: number) => [0, 1, 2].map(j => f[j] * a[i] + l[j] * a[i + 1] + t[j] * a[i + 2]) as V;
    const deep = new Float32Array(W * H), seen = new Map<number, number[]>(), shade = new Set<number>();
    /** Every pixel in a triangle, with how much of each corner there is in it. */
    const fill = (q: number[][], found: (i: number, a: number, b: number, c: number) => void) => {
      const [[ax, ay], [bx, by], [cx, cy]] = q, area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(area) < 1e-6) return;
      for (let y = Math.max(0, Math.floor(Math.min(ay, by, cy))); y <= Math.min(H - 1, Math.max(ay, by, cy)); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(W - 1, Math.max(ax, bx, cx)); x++) {
        const u = ((bx - x - 0.5) * (cy - y - 0.5) - (cx - x - 0.5) * (by - y - 0.5)) / area, v = ((cx - x - 0.5) * (ay - y - 0.5) - (ax - x - 0.5) * (cy - y - 0.5)) / area;
        if (u >= 0 && v >= 0 && u + v <= 1) found(y * W + x, u, v, 1 - u - v);
      }
    };
    for (let i = 0; i < p.length; i += 9) {
      const w = [0, 3, 6].map(k => turned(p, i + k)), what = kind[i / 3], bright = dot(turned(n, i), SUNWARDS);
      if (what === DISC) continue;
      const k = what === LAMP || what === STOP ? [1, 1, 1] : (bright > 0.8 ? [1.06, 1.06, 1.06] : bright > 0.5 ? [0.97, 0.97, 0.97] : bright > 0.1 ? [0.8, 0.82, 0.86] : [0.52, 0.58, 0.7]).map((v, j) => v * light[j]), paint = [0, 1, 2].map(j => Math.min(255, c[i + j] * 255 * k[j]));
      fill(w.map(v => [x0 + v[0] * scale, y0 - (v[1] * SP + v[2] * CP) * scale]), (at, a, b, d) => { const z = a * dot(w[0], NEAR) + b * dot(w[1], NEAR) + d * dot(w[2], NEAR) + 1000; if (z > deep[at]) { deep[at] = z; seen.set(at, paint); } });
      fill(w.map(v => { const fall = (v[2] + high) / SUNWARDS[2]; return [x0 + (v[0] - SUNWARDS[0] * fall) * scale, y0 - ((v[1] - SUNWARDS[1] * fall) * SP - high * CP) * scale]; }), at => shade.add(at));
    }
    for (const at of shade) if (this.cover[at]) for (let j = 0; j < 3; j++) this.at[at * 3 + j] *= [0.42, 0.5, 0.62][j];
    between();
    for (const [at, paint] of seen) { this.at.set(paint, at * 3); this.cover[at] = 1; for (const [i, x, y] of [[at - 1, -1, 0], [at + 1, 1, 0], [at - W, 0, -1], [at + W, 0, 1]]) if (!seen.has(i)) this.dot((at % W) + x, Math.floor(at / W) + y, [5, 18, 33], 0.3); }
  }
  /** Darker towards the edges, as posters are. */
  frame(much: number) { this.each((c, x, y) => { const d = Math.max(0, Math.hypot((x / this.w - 0.5) * 1.7, (y / this.h - 0.5) * 1.5) - 0.45); return c.map(v => v * (1 - d * much)); }); }
  /** `jpeg`: for those who would not take the other kind. */
  save(name: string, jpeg = false) {
    const clear = this.cover.some(v => v < 1), n = clear ? 4 : 3, out = Buffer.alloc(this.w * this.h * n);
    this.cover.forEach((v, i) => { for (let j = 0; j < 3; j++) out[i * n + j] = limit(Math.round(this.at[i * 3 + j]), 0, 255); if (clear) out[i * n + 3] = Math.round(v * 255); });
    const art = sharp(out, { raw: { width: this.w, height: this.h, channels: n } });
    return jpeg ? art.jpeg({ quality: 86, mozjpeg: true }).toFile(`src/banners/${name}.jpg`) : art.webp(clear ? { lossless: true, effort: 6 } : { quality: 92, smartSubsample: true, effort: 6 }).toFile(`src/banners/${name}.webp`);
  }
}
/** Along a curve given by a few of its points, every `step` pixels. */
function along(points: number[][], step: number): number[][] {
  const out: number[][] = []; let left = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]], on = (t: number) => [0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3));
    let was = on(0); for (let k = 1; k <= 200; k++) { const now = on(k / 200); left -= Math.hypot(now[0] - was[0], now[1] - was[1]); if (left <= 0) { out.push(now); left += step; } was = now; }
  }
  return out;
}

/** Over the old harbour, out of a loop. */
async function fly() {
  const p = new Poster(); await p.map(177230, 89240, 2);
  const trail = along([[-20, 112], [60, 142], [150, 132], [204, 82], [172, 30], [122, 46], [128, 104], [204, 128], [326, 104]], 5.5);
  p.put(plane("seaplane", PLANES.seaplane.own), 372, 87, 11, [0.3, 0.1, 0.5], 7, [1, 1, 1], () => trail.forEach(([x, y], i) => { const t = i / trail.length; for (let k = 0; k < 2; k++) p.puff(x + any(-2, 2), y + any(-2, 2), Math.round(17 - t * 10 + any(-2, 2)), TRAIL[t > 0.5 ? 0 : 1], 0.4 + t * 0.55); }));
  p.frame(0.55); return p.save("fly");
}
/** Down the avenue behind the beach, sideways. */
async function race() {
  const p = new Poster(), way = (21.9 * Math.PI) / 180, c = Math.cos(way), s = Math.sin(way); await p.map(152520, 114522, 0, 2);
  p.rush(way, (x, y) => 9 + Math.hypot(x - 330, (y - 90) * 1.5) * 0.09);
  p.each((c, x, y) => { const warm = limit(0.25 + (1 - y / H) * 0.35 + (x / W) * 0.3, 0, 1); return [c[0] * (1 + warm * 0.26) + 12 * warm, c[1] * (1 + warm * 0.02) + 4 * warm, c[2] * (1 - warm * 0.26)]; });
  for (let i = 0; i < 20; i++) { const x = any(-60, W), y = any(-30, H), l = any(30, 90); p.stroke([x, y], [x + c * l, y + s * l], 1, 0xfff2d0, 0); }
  p.put(build("clio", BLUE), 150, 46, 23, [-0.46, 0, 0], 0);
  const dust = (n: number, x: number, y: number, far: number, wide: number) => { for (let i = 0; i < n; i++) { const t = (i / n) * any(0.7, 1), q = 1 - t; p.puff(x - c * far * q + any(-1, 1) * (4 + q * wide), y - s * far * q + any(-1, 1) * (4 + q * wide), Math.round(8 + q * 20 + any(-3, 3)), DUST[i % 3], 0.2 + t * 0.5); } };
  dust(70, 304, 128, 170, 11); dust(40, 318, 60, 90, 6);
  p.put(build("t10x", ORANGE), 372, 92, 32, [-0.8, 0, 0], 0);
  dust(16, 312, 122, 34, 4);
  p.frame(0.6); return p.save("race");
}
/** A Kaan after a red F-16, off the cliffs in the evening. */
async function duel() {
  const p = new Poster(); await p.map(178980, 91300, 2);
  p.each((c, x, y) => { const k = limit(x / W + (0.5 - y / H) * 0.35, 0, 1); return [c[0] * (0.66 + k * 0.5) + 14 + k * 34, c[1] * (0.64 + k * 0.18) + k * 16, c[2] * (0.8 - k * 0.12) + 14]; });
  const light = [1.06, 0.93, 0.88], rocket = along([[190, 122], [246, 146], [298, 138], [334, 112]], 4.5);
  p.put(jet("f16", RED), 446, 64, 10.4, [0.42, 0.08, 0.55], 14, light, () => {
    for (const [x, y] of [[330, 40], [362, 22], [398, 134], [436, 146]]) { for (let k = 6; k >= 0; k--) p.puff(x + k * 6, y + (y < 80 ? 1 : -1) * k * 4, Math.round(6 + k * 1.4), TRAIL[Math.min(3, k >> 1)], 0.75 - k * 0.09); p.puff(x, y, 19, FLARE[2], 0.5); p.puff(x, y, 11, FLARE[0]); }
    for (let i = 0; i < 26; i++) { const t = i / 26; p.puff(378 - (1 - t) * 26 + any(-3, 3), 90 + (1 - t) * 10 + any(-3, 3), Math.round(12 - (1 - t) * 6), FIRE[Math.floor((1 - t) * 4.9)], 0.5 + t * 0.5); }
  });
  rocket.forEach(([x, y], i) => { const t = 1 - i / rocket.length; p.puff(x + any(-1, 1), y + any(-1, 1), Math.round(6 + t * 9), TRAIL[Math.min(3, Math.floor(t * 4))], 0.92 - t * 0.35); });
  p.stroke([332, 113], [339, 107], 4, 0xffb02e); p.stroke([339, 107], [354, 95], 4, 0xf4f4f0); p.stroke([351, 97], [355, 94], 4, 0x3d7de0);
  for (const [a, b] of [[0, 0.16], [0.27, 0.43], [0.54, 0.7], [0.8, 0.96]]) for (const d of [0, 11]) { const on = (t: number) => [240 + t * 150, 66 - t * 12 + d]; p.stroke(on(a), on(b), 2, 0xfff0a0, 0.2); }
  for (let i = 0; i < 26; i++) { const a = any(0, 6.3), r = any(2, 20); p.puff(396 + Math.cos(a) * r, 56 + Math.sin(a) * r * 0.8, i % 4 ? 3 : 7, SPARK[i % 3]); }
  p.put(jet("kaan", JETS.kaan.own), 132, 86, 11, [0.2, 0.05, 0.6], 9, light);
  p.frame(0.7); return p.save("duel");
}
const LETTERS: Record<string, string[]> = {   // from the top of a tall one down to the foot of a deep one
  t: [".#..", ".#..", "####", ".#..", ".#..", ".#..", ".###"], i: ["#", ".", "#", "#", "#", "#", "#"], n: ["", "", "####.", "#...#", "#...#", "#...#", "#...#"], l: ["#.", "#.", "#.", "#.", "#.", "#.", "##"],
  y: ["", "", "#...#", "#...#", "#...#", "#...#", ".####", "....#", "####."], a: ["", "", "####.", "....#", ".####", "#...#", ".####"],
};
/** Where the houses of the site's name stand, seen on a plan: rows go south, and are drawn nearer to each other than they are (SP). */
interface Plan { wide: number; deep: number; left: number; cell: number; letter: Int8Array; far: Uint8Array; stands(x: number, y: number): boolean }
/** `cell`: pixels to a stroke of a letter; `left`: of the first; `wide`: of the picture. */
function plan(cell: number, left: number, wide: number, edge: number): Plan {
  const deep = 18 * cell + edge, letter = new Int8Array(wide * deep).fill(-1), far = new Uint8Array(wide * deep);   // which letter stands there, and how far it is to its edge
  let n = 0;
  for (const [word, x0, y0] of [["tiny", 4, 0], ["antalya", 0, 9]] as [string, number, number][]) {
    let x = x0;
    for (const c of word) {
      const rows = LETTERS[c]; rows.forEach((row, j) => [...row].forEach((v, i) => { if (v === "#") for (let b = 0; b < cell; b++) for (let a = 0; a < cell; a++) letter[((y0 + j) * cell + b) * wide + left + (x + i) * cell + a] = n; }));
      x += Math.max(...rows.map(r => r.length)) + 1; n++;
    }
  }
  const stands = (x: number, y: number) => x >= 0 && y >= 0 && x < wide && y < deep && letter[y * wide + x] >= 0;
  for (let y = 0; y < deep; y++) for (let x = 0; x < wide; x++) if (stands(x, y)) { let d = 1; while (d < cell && [-d, 0, d].every(a => [-d, 0, d].every(b => stands(x + a, y + b)))) d++; far[y * wide + x] = d; }
  return { wide, deep, left, cell, letter, far, stands };
}
/** The site's name: every letter a house of the old town under a hipped roof of tiles, seen as the map is. `top`: the picture's row the plan begins on. */
function houses(p: Poster, { wide, deep, left, cell, letter, far, stands }: Plan, top: number) {
  const u = cell / 14, wall = Math.round(19 * u), steep = 0.62, line = Math.round(3 * u);   // u: against the first of them, whose rooms had fourteen pixels
  const high = (x: number, y: number) => (stands(x, y) ? wall + far[y * wide + x] * steep : 0), row = (y: number, z: number) => Math.round(top + y * SP - z * CP);
  /** Whether something keeps the sun off a spot; on the plan y goes south. */
  const dark = (x: number, y: number, z: number) => { for (let t = 2; t < 60 * u; t++) if (high(Math.round(x + SUNWARDS[0] * t), Math.round(y - SUNWARDS[1] * t)) > z + SUNWARDS[2] * t + 0.5) return true; return false; };
  const fallen = new Uint8Array(p.cover.length);
  for (let y = 0; y < deep; y++) for (let x = 0; x < wide; x++) if (!stands(x, y) && dark(x, y, 0)) { const i = row(y, 0) * wide + x; if (i < p.cover.length && !fallen[i]) { fallen[i] = 1; p.dot(x, row(y, 0), [18, 34, 58], 0.4); } }
  const ROOFS = [0xe0602f, 0xd4552b, 0xe56c35, 0xcc4f2d], WALLS = [0xf6ead2, 0xf2c65c, 0xfaf6ec, 0xbfd9e4, 0xf0b48c], solid = new Uint8Array(p.cover.length);
  const paint = (x: number, y: number, c: number, k: number[]) => { p.dot(x, y, rgb(c).map((v, j) => Math.min(255, v * k[j]))); if (y >= 0 && y < p.h) solid[y * wide + x] = 1; };
  for (let y = 0; y < deep; y++) for (let x = 0; x < wide; x++) {   // from the back to the front
    if (!stands(x, y)) continue;
    const at = letter[y * wide + x], d = far[y * wide + x], z = high(x, y), gx = (far[y * wide + Math.min(wide - 1, x + 1)] || 0) - (far[y * wide + x - 1] || 0), gy = (far[(y + 1) * wide + x] || 0) - (y ? far[(y - 1) * wide + x] : 0), l = Math.hypot(gx * steep, gy * steep, 2);
    const light = (-gx * steep * SUNWARDS[0] + gy * steep * SUNWARDS[1] + 2 * SUNWARDS[2]) / l, shaded = dark(x, y, z), k = (shaded ? 0.62 : light > 0.88 ? 1.14 : light > 0.72 ? 1 : light > 0.5 ? 0.84 : 0.72) * (d <= u ? 0.8 : d % line === 0 ? 0.92 : 1);
    for (const more of [0, 1]) paint(x, row(y, z) + more, ROOFS[at % 4], [k, k, shaded ? k * 1.15 : k]);   // a slope towards one skips a pixel now and then
    if (stands(x, y + 1)) continue;
    // the front, with a window or two to a room
    const c = WALLS[(at * 2 + (at >> 2)) % 5], from = row(y, 0), under = row(y, wall), a = Math.floor(((x - left) % cell) / u);
    for (let q = under + 1; q <= from; q++) { const h = Math.floor((from - q) / u), w = [2, 3, 4, 9, 10, 11].includes(a), pane = w && h >= 3 && h <= 7, shade = dark(x, y + 1, ((from - q) / CP) * 0.9) ? 0.62 : q <= under + u ? 0.76 : 0.97; paint(x, q, pane ? (h === 7 ? 0x6fa3c4 : 0x34526e) : w && h === 2 ? 0xffffff : c, [shade, shade, shade < 0.7 ? 0.74 : shade]); }
  }
  for (let i = 0; i < solid.length; i++) if (!solid[i]) { const x = i % wide, y = Math.floor(i / wide); if ((x && solid[i - 1]) || (x < wide - 1 && solid[i + 1]) || solid[i - wide] || solid[i + wide]) p.dot(x, y, [28, 24, 34], 0.75); }
}
async function logo() {
  const wide = 37 * 14 + 14, p = new Poster(wide, 236); houses(p, plan(14, 9, wide, 8), 16);
  const tree = (x: number, y: number, r: number) => { p.puff(x, y, r * 2 + 2, 0x173a22, 0.9); for (const [a, b, q, c] of [[-0.35, 0.3, 1.2, 0x2f7d2c], [0.4, 0.35, 1.2, 0x2a7029], [-0.3, -0.25, 1.25, 0x4aa534], [0.3, -0.3, 1.2, 0x5dbb3c], [0.05, -0.5, 0.9, 0x7bd04c]]) p.puff(x + a * r, y + b * r, Math.round(q * r), c); };
  for (const [x, y, r] of [[28, 104, 9], [43, 110, 7], [366, 104, 9], [381, 111, 6], [86, 205, 7], [240, 206, 8], [325, 207, 6], [451, 206, 7]]) tree(x, y, r);
  const trail = along([[338, 60], [368, 74], [398, 68], [420, 52]], 5); trail.forEach(([x, y], i) => { const t = i / trail.length; p.puff(x + any(-1, 1), y + any(-1, 1), Math.round(12 - t * 5), TRAIL[1], 0.35 + t * 0.6); });
  p.put(plane("seaplane", PLANES.seaplane.own), 458, 40, 6.2, [0.36, 0.1, 0.42], 200);   // its shadow falls far away
  return p.save("logo");
}
/** What a shared link shows: the name standing in the sea off the old harbour, as large as such pictures are. */
async function share() {
  const wide = 1200, top = 208, p = new Poster(wide, 630), name = plan(24, 96, wide, 60), { stands } = name; await p.map(176880, 90800, 2);
  // how far each spot of the sea is from the nearest house, by way of its neighbours
  const { deep } = name, off = new Float32Array(wide * deep).fill(1e3); for (let i = 0; i < off.length; i++) if (stands(i % wide, Math.floor(i / wide))) off[i] = 0;
  const near = (i: number, ways: [number, number][]) => { for (const [d, by] of ways) if (off[i + d] + by < off[i]) off[i] = off[i + d] + by; };
  for (let i = wide + 1; i < off.length; i++) near(i, [[-1, 1], [-wide, 1], [-wide - 1, 1.414], [-wide + 1, 1.414]]); for (let i = off.length - wide - 2; i > 0; i--) near(i, [[1, 1], [wide, 1], [wide + 1, 1.414], [wide - 1, 1.414]]);
  p.each((c, x, y) => {   // shallows round them, and surf
    const v = Math.round((y - top) / SP), d = v < 0 || v >= deep ? 1e3 : off[v * wide + x] + Math.sin(x * 0.21 + v * 0.13) * 1.6 + Math.sin(x * 0.07 - v * 0.17) * 2.4, step = d < 5 ? 0 : d < 13 ? 1 : d < 24 ? 2 : d < 38 ? 3 : 4;
    return step === 4 ? c : step ? c.map((q, j) => q + ([0x5f, 0xd6, 0xd2][j] - q) * [0, 0.85, 0.55, 0.26][step]) : [240, 251, 250];
  });
  // boats of the map with their wakes: where, how they head (of 32), which of the four, and how large
  for (const [x, y, way, model, large] of [[300, 596, 1, 0, 0.62], [1052, 556, 19, 1, 0.6]]) {
    const a = (way / 16) * Math.PI, side = Math.round(160 * large), art = await sharp("public/data/boats.webp").extract({ left: (way % 16) * 160, top: (model * 2 + (way >> 4)) * 160, width: 160, height: 160 }).resize(side, side).ensureAlpha().raw().toBuffer();
    for (let k = 26; k > 0; k--) for (const t of [-1, 1]) p.puff(x - Math.cos(a) * (8 + k * 2.6) + Math.sin(a) * t * k * 0.55, y + (Math.sin(a) * (8 + k * 2.6) + Math.cos(a) * t * k * 0.55) * SP, 4, 0xf4fbff, 0.62 - k * 0.02);
    for (let i = 0; i < side * side; i++) p.dot(Math.round(x - side / 2) + (i % side), Math.round(y - side / 2) + Math.floor(i / side), [...art.subarray(i * 4, i * 4 + 3)], art[i * 4 + 3] / 255);
  }
  houses(p, name, top);
  const trail = along([[300, -30], [396, 96], [560, 158], [690, 116], [640, 52], [560, 104], [664, 206], [806, 262]], 9);
  p.put(plane("seaplane", PLANES.seaplane.own), 838, 272, 15, [-0.34, 0.05, 0.42], 9, [1, 1, 1], () => trail.forEach(([x, y], i) => { const t = i / trail.length; for (let k = 0; k < 2; k++) p.puff(x + any(-3, 3), y + any(-3, 3), Math.round(25 - t * 13 + any(-3, 3)), TRAIL[t > 0.5 ? 0 : 1], 0.35 + t * 0.6); }));
  p.frame(0.3); return p.save("share", true);
}
for (const paint of [fly, race, duel, logo, share]) { seed = 7; const { size } = await paint(); console.log(paint.name, size); }
