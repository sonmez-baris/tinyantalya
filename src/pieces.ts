// What moves over the map in three dimensions, planes (planes.ts) and cars (cars.ts), is put together from convex pieces in flat colours.
// Metres: x to the front, y to the left, z up.
import { Geometry } from "pixi.js";

export type V = [number, number, number];
/** What a corner belongs to, for the shaders: the thing itself, the blades that turn, the disc they blur into, a lamp, or a car's stop lamp. */
export const BODY = 0, BLADE = 1, DISC = 2, LAMP = 3, STOP = 4;
export const WHITE = 0xf5f1e6, GREY = 0xd9dcd8, GLASS = 0x2f3d49, METAL = 0x9aa3a8, DARK = 0x2a2f33;

let at: number[], normal: number[], paint: number[], kind: number[], cuts: number[];   // of what is being put together

/** One convex piece; its faces are turned outwards from its middle. */
export function piece(faces: { p: V[]; c: number }[], k = BODY) {
  const all = faces.flatMap(f => f.p), mid = [0, 1, 2].map(i => all.reduce((s, p) => s + p[i], 0) / all.length);
  cuts.push(kind.length);
  for (const { p, c } of faces) for (let i = 1; i < p.length - 1; i++) {
    const [a, b, d] = [p[0], p[i], p[i + 1]], u = b.map((v, j) => v - a[j]), w = d.map((v, j) => v - a[j]);
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const l = Math.hypot(...n);
    if (l < 1e-9) continue;
    n = n.map(v => v / l);
    if (n.reduce((s, v, j) => s + v * (a[j] + b[j] + d[j] - 3 * mid[j]), 0) < 0) n = n.map(v => -v);
    for (const q of [a, b, d]) { at.push(...q); normal.push(...n); paint.push(((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255); kind.push(k); }
  }
}
/** Something between two outlines with as many corners. */
export function between(a: V[], b: V[], side: (i: number) => number, ends = side(0), k = BODY) {
  piece([...a.map((p, i) => ({ p: [p, a[(i + 1) % a.length], b[(i + 1) % a.length], b[i]], c: side(i) })), { p: a, c: ends }, { p: b, c: ends }], k);
}
export const slab = (plan: [number, number][], z0: number, z1: number, c: number) => between(plan.map(([x, y]): V => [x, y, z0]), plan.map(([x, y]): V => [x, y, z1]), () => c);
/** A thin rod. */
export function rod(a: V, b: V, r: number, c: number) {
  const ring = ([x, y, z]: V): V[] => [[x - r, y - r, z], [x + r, y - r, z], [x + r, y + r, z], [x - r, y + r, z]];
  between(ring(a), ring(b), () => c);
}
export const lamp = ([x, y, z]: V, c: number, r = 0.2) => between([[x, y, z - r], [x, y, z - r], [x, y, z - r], [x, y, z - r]], [[x - r, y - r, z + r], [x + r, y - r, z + r], [x + r, y + r, z + r], [x - r, y + r, z + r]], () => c, c, LAMP);

/**
 * A hull from ring to ring: how far along, half as wide, its bottom and its top. `side`: the colour of a piece's faces, which go from
 * the left side (0, 1) over the top (2 to 4) to the right side (5, 6) and the belly (7 to 9).
 */
export function hull(rings: [number, number, number, number][], side: (piece: number, face: number) => number, nose: number) {
  const all = rings.map(([x, w, lo, hi]) => ([[1, 0.2], [1, 0.52], [0.88, 0.84], [0.5, 1], [-0.5, 1], [-0.88, 0.84], [-1, 0.52], [-1, 0.2], [-0.6, 0], [0.6, 0]] as const).map(([y, z]): V => [x, w * y, lo + (hi - lo) * z]));
  for (let i = 0; i < all.length - 1; i++) between(all[i], all[i + 1], f => side(i, f), i ? WHITE : nose);
}
/** A round thing along the plane, from `x0` in front to `x1`. */
export function drum(x0: number, x1: number, y: number, z: number, r0: number, r1: number, c: number, front = c) {
  const ring = (x: number, r: number) => Array.from({ length: 8 }, (_, i): V => [x, y + r * Math.cos(((i + 0.5) * Math.PI) / 4), z + r * Math.sin(((i + 0.5) * Math.PI) / 4)]);
  between(ring(x0, r0), ring(x1, r1), () => c, front);
}
/** An upright fin, from its outline seen from the side. */
export const fin = (side: [number, number][], thick: number, c: number, y = 0) => between(side.map(([x, z]): V => [x, y - thick, z]), side.map(([x, z]): V => [x, y + thick, z]), () => c);

const shape = (at: number[], normal: number[], paint: number[], kind: number[]) => new Geometry({ attributes: {
  aPosition: { buffer: new Float32Array(at), format: "float32x3" }, aNormal: { buffer: new Float32Array(normal), format: "float32x3" },
  aPaint: { buffer: new Float32Array(paint), format: "float32x3" }, aKind: { buffer: new Float32Array(kind), format: "float32" },
} });
const spans = (at: ArrayLike<number>) => [0, 1, 2].map(j => { let a = Infinity, b = -Infinity; for (let i = j; i < at.length; i += 3) { a = Math.min(a, at[i]); b = Math.max(b, at[i]); } return [a, b]; });

/** Something put together. `across`: metres from side to side or from end to end, whichever is more; `box`: from where to where it reaches along each axis; `cuts`: the corner each of its pieces begins with. */
export interface Made { geometry: Geometry; across: number; box: number[][]; cuts: number[] }
export function made(build: () => void): Made {
  at = []; normal = []; paint = []; kind = []; cuts = [];
  build();
  const box = spans(at);
  return { across: Math.max(box[0][1] - box[0][0], box[1][1] - box[1][0]), box, cuts, geometry: shape(at, normal, paint, kind) };
}
/** Broken up: its pieces sorted into larger parts by where the middle of each lies, as shares of `across`; every part round a middle of its own, `half` as thick as it is flat. What only blurs stays away. */
export function shards({ geometry, across, cuts }: Made, part: (at: V) => string): { geometry: Geometry; middle: V; half: number }[] {
  const [p, n, c, k] = ["aPosition", "aNormal", "aPaint", "aKind"].map(a => geometry.getBuffer(a).data as Float32Array), parts = new Map<string, number[]>();
  cuts.forEach((a, i) => {
    const b = cuts[i + 1] ?? k.length;
    if (k[a] === DISC) return;
    const mid = spans(p.subarray(a * 3, b * 3)).map(([u, v]) => (u + v) / 2 / across) as V, name = part(mid), l = parts.get(name) ?? [];
    for (let v = a; v < b; v++) l.push(v);
    parts.set(name, l);
  });
  return [...parts.values()].map(l => {
    const pick = (d: Float32Array) => l.flatMap(v => [d[v * 3], d[v * 3 + 1], d[v * 3 + 2]]), at = pick(p), box = spans(at), middle = box.map(([a, b]) => (a + b) / 2) as V;
    return { geometry: shape(at.map((v, i) => v - middle[i % 3]), pick(n), pick(c), l.map(v => (k[v] === BLADE ? BODY : k[v]))), middle, half: Math.min(...box.map(([a, b]) => (b - a) / 2)) };
  });
}
/** A colour in the shade of itself. */
export const deeper = (c: number, by = 0.78) => [16, 8, 0].reduce((s, k) => (s << 8) | Math.round(((c >> k) & 255) * by), 0);
