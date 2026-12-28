import type { P } from "./geo.ts";

export function hash(a: number, b = 0, c = 0): number {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul((b | 0) + 1013, 668265263) ^ Math.imul((c | 0) + 7919, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = Math.imul(h ^ (h >>> 16), 1911520717);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
export function noise(x: number, y: number, seed = 0): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy, seed), b = hash(ix + 1, iy, seed), c = hash(ix, iy + 1, seed), d = hash(ix + 1, iy + 1, seed);
  return a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy;
}
export const fbm = (x: number, y: number, seed = 0) => noise(x, y, seed) * 0.6 + noise(x * 2.1, y * 2.1, seed + 1) * 0.28 + noise(x * 4.3, y * 4.3, seed + 2) * 0.12;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** A regular grid over the plan: `res` cells per metre from corner (x0, y0). */
export interface Frame { x0: number; y0: number; res: number; w: number; h: number }

/** Calls `row(iy, ix0, ix1)` for every run of cells whose centre is inside the polygon (even-odd). */
export function fillPoly(f: Frame, pts: P[], row: (iy: number, a: number, b: number) => void) {
  let lo = Infinity, hi = -Infinity;
  for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
  const y1 = Math.min(f.h - 1, Math.ceil((hi - f.y0) * f.res));
  const xs: number[] = [];
  for (let iy = Math.max(0, Math.floor((lo - f.y0) * f.res)); iy <= y1; iy++) {
    const y = f.y0 + (iy + 0.5) / f.res;
    xs.length = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if (a[1] > y !== b[1] > y) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const a = Math.max(0, Math.ceil((xs[k] - f.x0) * f.res - 0.5)), b = Math.min(f.w - 1, Math.floor((xs[k + 1] - f.x0) * f.res - 0.5));
      if (a <= b) row(iy, a, b);
    }
  }
}
export function disc(x: number, y: number, r: number, n = 14): P[] {
  return Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]);
}
/** A thick line as polygons: one quad per segment and a disc at every joint. */
export function thick(line: P[], width: number, caps = true): P[][] {
  const out: P[][] = [], r = width / 2;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-6) continue;
    const nx = (-(b[1] - a[1]) / l) * r, ny = ((b[0] - a[0]) / l) * r;
    out.push([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]);
  }
  const [a, z] = [line[0], line.at(-1)!], past = (p: P) => Math.min(Math.hypot(p[0] - a[0], p[1] - a[1]), Math.hypot(p[0] - z[0], p[1] - z[1])) < r / 2;   // a joint so near an end would round it
  for (const p of line) if (caps || !past(p)) out.push(disc(p[0], p[1], r));
  return out;
}
export function area(p: P[]): number {
  let s = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1];
  return s / 2;
}
export function centroid(p: P[]): P {
  const a = area(p); let x = 0, y = 0;
  if (Math.abs(a) < 1e-3) return p[0];
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const c = p[j][0] * p[i][1] - p[i][0] * p[j][1];
    x += (p[j][0] + p[i][0]) * c; y += (p[j][1] + p[i][1]) * c;
  }
  return [x / (6 * a), y / (6 * a)];
}
export function inside(p: P[], x: number, y: number): boolean {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > y !== p[j][1] > y && x < p[i][0] + ((y - p[i][1]) / (p[j][1] - p[i][1])) * (p[j][0] - p[i][0])) c = !c;
  return c;
}
/** The part of p where (x, y)·n is between a and b: a slice across a building. */
export function slice(p: P[], n: P, a: number, b: number): P[] {
  let out = p;
  for (const [s, c] of [[1, a], [-1, -b]]) {
    const from = out, side = (q: P) => (q[0] * n[0] + q[1] * n[1]) * s - c;
    out = [];
    from.forEach((q, i) => {
      const r = from[(i + 1) % from.length], u = side(q), v = side(r);
      if (u >= 0) out.push(q);
      if (u >= 0 !== v >= 0) out.push([q[0] + ((r[0] - q[0]) * u) / (u - v), q[1] + ((r[1] - q[1]) * u) / (u - v)]);
    });
  }
  return out;
}
/** Moves every edge of a counter-clockwise polygon outward by d, with mitred corners. */
export function offset(p: P[], d: number): P[] {
  const n = p.length;
  return p.map((q, i) => {
    const a = p[(i + n - 1) % n], b = p[(i + 1) % n];
    const l1 = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1, l2 = Math.hypot(b[0] - q[0], b[1] - q[1]) || 1;
    const n1: P = [(q[1] - a[1]) / l1, -(q[0] - a[0]) / l1], n2: P = [(b[1] - q[1]) / l2, -(b[0] - q[0]) / l2];
    const k = d / Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [q[0] + (n1[0] + n2[0]) * k, q[1] + (n1[1] + n2[1]) * k];
  });
}
/** Distance to the nearest edge of p, which edge, and how much farther the second nearest is. */
export const near = { d: 0, edge: 0, gap: 0 };
export function nearestEdge(p: P[], x: number, y: number) {
  let d = Infinity, d2 = Infinity, e = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const ax = p[j][0], ay = p[j][1], bx = p[i][0] - ax, by = p[i][1] - ay, l = bx * bx + by * by;
    const t = l ? clamp(((x - ax) * bx + (y - ay) * by) / l, 0, 1) : 0;
    const q = Math.hypot(x - ax - t * bx, y - ay - t * by);
    if (q < d) { d2 = d; d = q; e = j; } else if (q < d2) d2 = q;
  }
  near.d = d; near.edge = e; near.gap = d2 - d;
}
/** For a hipped roof over a counter-clockwise outline: which edge's slope a point is on, how far up it, and how close to a fold. */
export function roofEdge(p: P[], x: number, y: number) {
  const n = p.length;
  let d = Infinity, d2 = Infinity, e = 0;
  const offer = (q: number, edge: number) => { if (q < d) { d2 = d; d = q; e = edge; } else if (q < d2) d2 = q; };
  let before = 0, wasPast = false;
  for (let k = -1; k < n; k++) {
    const i = (k + n) % n, a = p[i], b = p[(i + 1) % n], bx = b[0] - a[0], by = b[1] - a[1], l = Math.hypot(bx, by) || 1;
    const t = ((x - a[0]) * bx + (y - a[1]) * by) / l, side = (bx * (y - a[1]) - by * (x - a[0])) / l;
    if (k >= 0) {
      if (t >= 0 && t <= l && side >= 0) offer(side, i);
      // inside an inward corner both slopes run on until they meet in a valley
      if (t < 0 && wasPast) { const q = Math.max(side, before); if (q >= 0) offer(q, side > before ? i : (i + n - 1) % n); }
    }
    before = side; wasPast = t > l;
  }
  if (d === Infinity) { nearestEdge(p, x, y); return; }
  near.d = d; near.edge = e; near.gap = d2 - d;
}
/** The height of a barrel roof over p, springing from t along its long sides; `rise` is its height over half its width. */
export function vault(p: P[], t: number, rise: number): (x: number, y: number) => number {
  let best = 0, u: P = [1, 0], lo = Infinity, hi = -Infinity;
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > best) { best = l; u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; } });
  for (const q of p) { const d = q[1] * u[0] - q[0] * u[1]; if (d < lo) lo = d; if (d > hi) hi = d; }
  const half = (hi - lo) / 2, mid = (hi + lo) / 2;
  return (x, y) => { const k = (y * u[0] - x * u[1] - mid) / half; return t + rise * half * Math.sqrt(Math.max(0, 1 - k * k)); };
}
/** Walks a polyline, calling back every `step` metres with the point and the direction there. */
export function walk(line: P[], step: number, start: number, cb: (x: number, y: number, dx: number, dy: number, at: number) => void) {
  let left = start, at = start;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-6) continue;
    const dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l;
    for (; left <= l; left += step, at += step) cb(a[0] + dx * left, a[1] + dy * left, dx, dy, at);
    left -= l;
  }
}
export const lengthOf = (l: P[]) => l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0);
