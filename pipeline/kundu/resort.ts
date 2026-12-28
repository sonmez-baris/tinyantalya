// What the hotels of Kundu are described with, and the hand that draws it: pools, courts, car parks, walls, rows of sunshades, piers.
// Each hotel has a file of its own; inside its zone nothing is drawn but what that file says, and the trees that satellites saw.
import { builder, type Kit } from "../build.ts";
import { ccw, craft } from "../craft.ts";
import { nets } from "../courts.ts";
import { type Hand, inKit, plain } from "../dumlupinar.ts";
import { level } from "../falezotel.ts";
import { GX, GY, type P, SPAN_X, SPAN_Y } from "../geo.ts";
import { area, centroid, hash, inside, lengthOf, offset, thick, walk } from "../grid.ts";
import { pick } from "../props.ts";
import { C, Roof, type Tree, Wall } from "../shapes.ts";
import { wheels } from "../ucak.ts";

/** Water. `c`: C.WATER unless it is a shallow one (C.AZURE) or a pond (C.POND); `rim`: how wide its pale edge is, 0 for none; `bathers`: false for fountains. */
export interface Pool { p: P[]; c?: number; rim?: number; bathers?: boolean }
/** A playing field round `at`, its length along the unit vector `u`; `l` and `w`: the coloured ground round the lines; `fence`: how high, 0 for none. */
export interface Court { kind: "tennis" | "padel" | "basket" | "volley" | "football"; at: P; u: P; l?: number; w?: number; round?: number; inner?: number; fence?: number }
/** Cars side by side from the first point to the second. `full`: how many of the bays are taken; `colour`: what the ground is painted, unless that is done elsewhere. */
export interface Lot { l: P[]; full?: number }
export interface Edge { l: P[]; kind: "wall" | "fence" | "hedge" | "glass"; h: number; c?: number; cap?: number; w?: number }
/** Sunshades with two loungers each, in a row beside a line (`side` 1: on its left, -1: on its right), every `step` metres, `rows` deep. */
export interface Row { l: P[]; side?: 1 | -1; step?: number; rows?: number; c?: number; kind?: Shade }
/** The same over a whole stretch of beach or lawn: in lines along `u`, `dx` metres from one to the next, the lines `dy` apart; loungers look to the sea. */
export interface Field { p: P[]; u: P; dx?: number; dy?: number; c?: number; kind?: Shade; full?: number }
/** round: a parasol; thatch: one of straw; square: a flat canvas on a post; cabana: a white tent on four posts with a bed under it; bare: loungers only. */
export type Shade = "round" | "thatch" | "square" | "cabana" | "bare";
/** Planks over the sea on posts; `rail`: a railing round it. */
export interface Pier { p: P[]; rail?: boolean }

export interface Resort {
  name: string; zone: P[];
  /** Level ground: outlines, and how high if not as high as they lie on the average. */
  decks?: { p: P[]; z?: number; out?: number }[];
  pools?: Pool[]; courts?: Court[]; lots?: Lot[]; edges?: Edge[]; rows?: Row[]; fields?: Field[]; piers?: Pier[];
  /** Lines with a lamp every 16 metres, and with a palm every 7. */
  lamps?: P[][]; palmRows?: P[][]; palms?: P[];
  /** The ground, before anything stands on it: drives, paths, terraces, lawns. */
  ground?(g: Ground): void;
  shapes?(s: Stage): void;
  /** What a crown seen from above is, or null to leave it out. `r`: its radius. */
  tree?(x: number, y: number, r: number, k: number): Tree["kind"] | "palm" | null;
}

export interface Ground {
  /** Over anything but public roads, the river and the sea, unless `only` says otherwise. */
  paint(p: P[], c: number, only?: (old: number) => boolean): void;
  way(l: P[], w: number, c: number): void;
  ring(p: P[], w: number, c: number): void;
  level(p: P[], z: number, out?: number): void;
  heightAt(x: number, y: number): number;
  /** A way of OpenStreetMap's, by its number: exact outlines of the big buildings. */
  outline(id: number): P[];
}
export type Stage = ReturnType<typeof stage>;

const ROADS = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK, C.CYCLE, C.SEA, C.RIVER]), off = (o: number) => !ROADS.has(o);
export const rect = ([x, y]: P, u: P, l: number, w: number): P[] => [[-l / 2, -w / 2], [l / 2, -w / 2], [l / 2, w / 2], [-l / 2, w / 2]].map(([a, b]): P => [x + u[0] * a - u[1] * b, y + u[1] * a + u[0] * b]);
/** Points along a part of a circle, angles in degrees from the x axis, counter-clockwise. */
export const arc = ([x, y]: P, r: number, from: number, to: number, n = 16): P[] => Array.from({ length: n + 1 }, (_, k): P => { const a = ((from + ((to - from) * k) / n) * Math.PI) / 180; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
/** A closed curve through a few points, for pools and islands that have no corners. */
export function curve(p: P[], n = 5): P[] {
  const m = p.length, out: P[] = [];
  for (let i = 0; i < m; i++) { const [a, b, c, d] = [p[(i + m - 1) % m], p[i], p[(i + 1) % m], p[(i + 2) % m]]; for (let k = 0; k < n; k++) { const t = k / n, f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); out.push([f(0), f(1)]); } }
  return ccw(out);
}
/** The unit vector from one point to another, and the one to the left of it. */
export const unit = (a: P, b: P): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
export const left = (u: P): P => [-u[1], u[0]];

/** Does any of an outline lie in this section, or near it? */
export const here = (p: P[], m = 40) => { const xs = p.map(q => q[0]), ys = p.map(q => q[1]); return Math.max(...xs) > GX - m && Math.min(...xs) < GX + SPAN_X + m && Math.max(...ys) > GY - m && Math.min(...ys) < GY + SPAN_Y + m; };

const FIELDS = { tennis: [23.77, 10.97, 36, 18, 3.2], padel: [20, 10, 20.6, 10.6, 3], basket: [28, 15, 31, 18, 3.4], volley: [16, 8, 24, 14, 0], football: [0, 0, 60, 36, 0] } as const;

export function drawGround(r: Resort, raw: Kit["paint"], ter: Float32Array, heightAt: Kit["heightAt"], outline: Ground["outline"]) {
  const paint: Ground["paint"] = (p, c, only = off) => raw(p, c, only), stroke = (l: P[], w: number, c: number, caps = true, only?: (o: number) => boolean) => { for (const q of thick(l, w, caps)) paint(q, c, only); };
  for (const { p, z, out } of r.decks ?? []) level(ter, p, z ?? p.reduce((s, q) => s + heightAt(...q), 0) / p.length, out ?? 3);
  r.ground?.({ paint, way: (l, w, c) => stroke(l, w, c), ring: (p, w, c) => stroke([...p, p[0]], w, c), level: (p, z, out = 3) => level(ter, p, z, out), heightAt, outline });
  for (const { p, c = C.WATER, rim = 0.7 } of r.pools ?? []) { const q = ccw(p); if (rim) { stroke([...q, q[0]], rim * 2, C.RIM); } paint(q, c); }
  for (const { kind, at, u, l, w, round, inner } of r.courts ?? []) {
    const [cl, cw, dl, dw] = FIELDS[kind], L = l ?? dl, B = w ?? dw, il = cl || L - 4, iw = cw || B - 4, ground = round ?? (kind === "volley" ? C.SAND : kind === "football" ? C.PITCH : kind === "padel" ? C.COBALT : C.CLAY), in_ = inner ?? (kind === "tennis" ? C.HARD : ground), line = kind === "volley" ? C.COBALT : C.LINE, n = left(u), q = (a: number, b: number): P => [at[0] + u[0] * a + n[0] * b, at[1] + u[1] * a + n[1] * b], s = (...m: P[]) => stroke(m, 0.24, line, false);
    paint(rect(at, u, L, B), ground); if (in_ !== ground) paint(rect(at, u, il, iw), in_);
    s(q(-il / 2, -iw / 2), q(il / 2, -iw / 2), q(il / 2, iw / 2), q(-il / 2, iw / 2), q(-il / 2, -iw / 2));
    if (kind === "tennis") { for (const e of [-4.115, 4.115]) s(q(-il / 2, e), q(il / 2, e)); for (const e of [-6.4, 6.4]) s(q(e, -4.115), q(e, 4.115)); s(q(-6.4, 0), q(6.4, 0)); }
    if (kind === "padel") for (const e of [-6.95, 6.95]) s(q(e, -5), q(e, 5));
    if (kind === "basket" || kind === "football") { const d = kind === "basket" ? 1.8 : Math.min(9, iw * 0.15), ringed = Array.from({ length: 25 }, (_, k): P => q(Math.cos((k / 24) * 6.2832) * d, Math.sin((k / 24) * 6.2832) * d)); s(q(0, -iw / 2), q(0, iw / 2)); s(...ringed); for (const e of [-1, 1]) { const a = kind === "basket" ? 5.8 : il * 0.15, b = kind === "basket" ? 2.45 : iw * 0.29; s(q((e * il) / 2, -b), q(e * (il / 2 - a), -b), q(e * (il / 2 - a), b), q((e * il) / 2, b)); } }
  }
  for (const { l } of r.lots ?? []) { const u = unit(l[0], l[1]), n = left(u), k = Math.floor(lengthOf(l) / 2.6); stroke(l, 5.2, C.PARKING, false); for (let i = 0; i <= k; i++) { const q: P = [l[0][0] + u[0] * 2.6 * i, l[0][1] + u[1] * 2.6 * i]; stroke([[q[0] - n[0] * 2.5, q[1] - n[1] * 2.5], [q[0] + n[0] * 2.5, q[1] + n[1] * 2.5]], 0.18, C.LINE, false); } }
}

const SHADE = [0xf8f6f0, 0xe9e2d4];
export function stage(kit: Hand, outline: Ground["outline"]) {
  const b = builder(kit), c = craft(kit), { box, heightAt, clear, person, add } = kit, { turn, prism } = b, { rod } = c, on = (q: P) => inKit(...q), v = wheels(kit, heightAt);
  const tree = (q: P, r: number, kind: Tree["kind"], seed: number, h = r * (kind === "cypress" ? 5.5 : kind === "pine" ? 2.3 : kind === "bush" ? 1.2 : 1.75) + (kind === "bush" ? 0 : 0.8)) => { if (on(q)) add({ k: "tree", x: q[0], y: q[1], b: heightAt(...q), r, h, kind, seed }); };
  const palm = (q: P, h = 9, seed = Math.round(q[0] * 7 + q[1] * 3), r = 2.7) => { if (on(q) && clear(...q, 0.5)) add({ k: "palm", x: q[0], y: q[1], b: heightAt(...q), h, r, seed }); };
  const lamp = (q: P, h = 4.2, warm = true) => { if (on(q) && clear(...q, 0.3)) add({ k: "lamp", x: q[0], y: q[1], b: heightAt(...q), h, warm }); };
  /** What one stands on: the ground, or a pier's planks. */
  const floor = (q: P) => { const z = heightAt(...q); return z < 0.9 && kit.classAt(...q) === C.WOOD ? 0.9 : z; };
  /** One sunshade with its loungers, which look along `to`. */
  const shade = (q: P, to: P, kind: Shade, colour: number, seed: number) => {
    if (!on(q)) return;
    const z = floor(q), n = left(to), bed = (e: number, f = 0) => { const x = q[0] + n[0] * e + to[0] * f, y = q[1] + n[1] * e + to[1] * f; box(x, y, to, 1.9, 0.66, z, z + 0.42, plain(0xe3ddd0, hash(seed, Math.round(e * 9), 2301) < 0.8 ? 0xf8f6f0 : pick([0x8fc0dc, 0xe0b880, 0xd9cdb8], hash(seed, 2302)))); };
    if (kind === "cabana") { prism(rect(q, to, 3.2, 3.2), z + 2.5, z + 2.8, { roof: Roof.TENT, slope: 0.55, wc: colour, rc: colour }); for (const e of [-1.5, 1.5]) for (const f of [-1.5, 1.5]) box(q[0] + n[0] * e + to[0] * f, q[1] + n[1] * e + to[1] * f, to, 0.34, 0.34, z, z + 2.6, plain(0xf4f1ea)); box(q[0], q[1], to, 2, 1.8, z, z + 0.6, plain(0xb99a74, 0xf8f6f0)); return; }
    bed(-0.95, 0.5); bed(0.95, 0.5);
    if (kind === "bare") return;
    turn(...q, [[z, 0.09], [z + 2.2, 0.09]], kind === "thatch" ? 0x8a6242 : 0xe9e2d4);
    if (kind === "square") box(q[0], q[1], to, 2.7, 2.7, z + 2.2, z + 2.45, { roof: Roof.HIP, slope: 0.22, wc: colour, rc: colour }); else turn(...q, kind === "thatch" ? [[z + 1.9, 1.6], [z + 2.1, 1.55], [z + 3, 0.12]] : [[z + 2.1, 1.45], [z + 2.3, 1.4], [z + 2.8, 0.1]], colour);
  };
  /** A smooth line in space through a few points [x, y, height]. */
  const bend = (p: [number, number, number][], n = 6) => { const out: [number, number, number][] = [], g = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))]; for (let i = 0; i + 1 < p.length; i++) for (let k = 0; k < n; k++) { const t = k / n, f = (j: 0 | 1 | 2) => 0.5 * (2 * g(i)[j] + (g(i + 1)[j] - g(i - 1)[j]) * t + (2 * g(i - 1)[j] - 5 * g(i)[j] + 4 * g(i + 1)[j] - g(i + 2)[j]) * t * t + (3 * g(i)[j] - g(i - 1)[j] - 3 * g(i + 1)[j] + g(i + 2)[j]) * t ** 3); out.push([f(0), f(1), f(2)]); } out.push(p.at(-1)!); return out; };
  return {
    ...kit, ...b, ...c, ...v, outline, on, tree, palm, lamp, shade, bend, plain, floor,
    /** A cabin without walls on the beach, a lawn or a pier: a boarded floor, posts, a pointed roof (straw, canvas or shingle by its colour), a bed inside. */
    cabin(q: P, u: P, s = 4.4, colour = 0xb59468, bed = true) { if (!on(q)) return; const z = floor(q); prism(rect(q, u, s + 0.4, s + 0.4), z, z + 0.3, plain(0xb98a5c, 0xc6a075)); prism(rect(q, u, s, s), z + 2.7, z + 3, { roof: Roof.HIP, slope: 0.62, wc: colour, rc: colour }); for (const e of [-1, 1]) for (const f of [-1, 1]) { const w: P = [q[0] + (u[0] * e - u[1] * f) * s * 0.44, q[1] + (u[1] * e + u[0] * f) * s * 0.44]; rod(w, z, w, z + 2.8, 0.12, 0x7a5a3c); } if (bed) box(...q, u, 2, 1.8, z + 0.3, z + 0.8, plain(0xd9cdb8, 0xf8f6f0)); },
    /** A water slide: a trough `w` wide through points [x, y, height above the ground where it ends], held up by posts. */
    slide(p: [number, number, number][], colour: number, w = 1.5, tube = false) {
      const l = bend(p), end = l.at(-1)!, g = heightAt(end[0], end[1]);
      for (let i = 0; i + 1 < l.length; i++) {
        const [x0, y0, z0] = l[i], [x1, y1, z1] = l[i + 1], d = Math.hypot(x1 - x0, y1 - y0); if (d < 0.05 || !on([x0, y0])) continue;
        const u: P = [(x1 - x0) / d, (y1 - y0) / d], z = g + (z0 + z1) / 2, x = (x0 + x1) / 2, y = (y0 + y1) / 2;
        if (tube) add({ k: "limb", from: [x0, y0, g + z0 + w / 2], to: [x1, y1, g + z1 + w / 2], r0: w / 2, r1: w / 2, c: colour, dark: true });
        else { box(x, y, u, d + 0.35, w, z, z + 0.3, plain(colour)); for (const e of [-w / 2, w / 2]) box(x - u[1] * e, y + u[0] * e, u, d + 0.35, 0.22, z + 0.2, z + 0.75, plain(colour)); box(x, y, u, d + 0.3, w * 0.4, z + 0.3, z + 0.36, plain(0xcfeef2)); }
        if (i % 5 === 2 && z0 > 1.4) turn(x0, y0, [[heightAt(x0, y0), 0.17], [g + z0, 0.17]], 0xdfe3e4);
      }
    },
    /** Points of a coil for `slide`: round (x, y), from height z0 down to z1. */
    coil: ([x, y]: P, r: number, from: number, turns: number, z0: number, z1: number, r1 = r): [number, number, number][] => { const n = Math.max(6, Math.ceil(Math.abs(turns) * 10)); return Array.from({ length: n + 1 }, (_, k) => { const t = k / n, a = (from * Math.PI) / 180 + t * turns * 6.2832, q = r + (r1 - r) * t; return [x + Math.cos(a) * q, y + Math.sin(a) * q, z0 + (z1 - z0) * t]; }); },
    /** A platform on legs with stairs, where slides begin; a pointed roof unless `roof` is 0. */
    tower(q: P, u: P, s: number, h: number, roof: number, colour = 0xe9e4da) { if (!on(q)) return; const z = heightAt(...q); box(...q, u, s, s, z, z + h, { wall: Wall.BALCONY, wc: colour, rc: 0xe3ddd0, floor: 3 }); if (roof) { for (const e of [-1, 1]) for (const f of [-1, 1]) rod([q[0] + u[0] * e * s * 0.42 - u[1] * f * s * 0.42, q[1] + u[1] * e * s * 0.42 + u[0] * f * s * 0.42], z + h, [q[0] + u[0] * e * s * 0.42 - u[1] * f * s * 0.42, q[1] + u[1] * e * s * 0.42 + u[0] * f * s * 0.42], z + h + 2.6, 0.1, 0xf4f1ea); box(...q, u, s + 0.8, s + 0.8, z + h + 2.6, z + h + 2.8, { roof: Roof.HIP, slope: 0.7, wc: roof, rc: roof }); } },
    /** Rising rows of seats round a stage at `q`, from radius r0 to r1, between two angles in degrees. */
    seats(q: P, r0: number, r1: number, from: number, to: number, rows: number, colour = 0xe3dac8, rise = 0.42) { const z = heightAt(...q), d = (r1 - r0) / rows; for (let k = 0; k < rows; k++) { const a = arc(q, r0 + d * k, from, to, 18), o = arc(q, r0 + d * (k + 1), from, to, 18); for (let i = 0; i < 18; i++) prism(ccw([a[i], a[i + 1], o[i + 1], o[i]]), z - 0.5, z + rise * (k + 1), plain(colour, k % 2 ? colour : 0xf0ebe0)); } },
    /** A footbridge over water: planks that rise by `up` in the middle, railings. */
    footbridge(a: P, d: P, w: number, up = 0.7, colour = 0xb98a5c, rail = 0xf4f1ea) { const l = Math.hypot(d[0] - a[0], d[1] - a[1]), n = Math.max(3, Math.round(l / 1.4)), u = unit(a, d), z = Math.max(heightAt(...a), heightAt(...d)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, h = z + 0.3 + Math.sin(t * Math.PI) * up, x = a[0] + (d[0] - a[0]) * t, y = a[1] + (d[1] - a[1]) * t; box(x, y, u, l / n + 0.06, w, h, h + 0.25, plain(colour)); for (const e of [-w / 2, w / 2]) box(x - u[1] * e, y + u[0] * e, u, l / n + 0.06, 0.12, h + 0.25, h + 1.1, plain(rail, rail, { airy: true })); } },
    /** Air handlers, vents and hatches scattered over a flat roof at height `z`. */
    plant(p: P[], z: number, n: number, seed: number) { const q = offset(ccw(p), -2), m = centroid(p), s = Math.sqrt(Math.abs(area(p))); for (let k = 0, put = 0; k < n * 6 && put < n; k++) { const x = m[0] + (hash(seed, k, 2311) - 0.5) * s * 2, y = m[1] + (hash(seed, k, 2312) - 0.5) * s * 2; if (!inside(q, x, y)) continue; put++; const w = 1.4 + hash(seed, k, 2313) * 2.4; box(x, y, [1, 0], w, w * 0.7, z, z + 0.8 + hash(seed, k, 2314) * 1.1, plain(0xb9bec1, pick([0xd9dcdb, 0xe9ebea, 0xc3cacd], hash(seed, k, 2315)))); } },
    /** Solar panels in tilted rows on a roof or on the ground: rows run along `u`. */
    solar(p: P[], z: number, u: P, gap = 2.6) { const q = offset(ccw(p), -0.6), m = centroid(p), n = left(u), s = Math.sqrt(Math.abs(area(p))) * 1.6; for (let j = -s; j < s; j += gap) for (let i = -s; i < s; i += 2.1) { const x = m[0] + u[0] * i + n[0] * j, y = m[1] + u[1] * i + n[1] * j; if (inside(q, x, y)) box(x, y, u, 2, 1.2, z + 0.25, z + 0.55, plain(0x8d979c, 0x2b3a55)); } },
    /** Rooms with their lights on at night, along a line of facade that has the open air on its right: balcony slabs hide the panes of the wall behind them, these stand
     * low behind the railings. `z`: the floor of the lowest balcony; `rise`: from one storey to the next; `share`: how many rooms are lit. */
    rooms(l: P[], z: number, storeys: number, rise: number, bay = 3.6, share = 0.42) {
      for (let i = 0; i + 1 < l.length; i++) {
        const u = unit(l[i], l[i + 1]), d = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]), n = Math.max(1, Math.round(d / bay)); if (u[0] <= 0.02 || !on(l[i])) continue;
        for (let k = 0; k < n; k++) for (let f = 0; f < storeys; f++) { const x = l[i][0] + u[0] * d * (k + 0.5) / n + u[1] * 0.1, y = l[i][1] + u[1] * d * (k + 0.5) / n - u[0] * 0.1, w = hash(Math.round(x * 3 + y * 5), f, 2341); if (w < share) box(x, y, u, (d / n) * 0.62, 0.12, z + f * rise + 0.15, z + f * rise + 1.25, plain(0x4b5c69, 0x4b5c69, { airy: true, neon: pick([0xffd48a, 0xffcf7a, 0xe0ac62], w / share) })); }
      }
    },
    /** A round fountain with jets. */
    fountain(q: P, r: number) { if (!on(q)) return; const z = heightAt(...q); for (let k = 0; k < 7; k++) { const a = k * 1.047, d = k ? r * 0.55 : 0; turn(q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d, [[z, 0.2], [z + (k ? 1.2 : 2.6), 0.24], [z + (k ? 1.5 : 3.1), 0.1]], 0xe2f7fb); } },
    /** Flags on poles along a line; the colours of the cloth, the Turkish flag first. */
    flags(l: P[], n: number, colours: number[] = [0xf4f4f0, 0x2f5f9e, 0xf0c33c]) { for (let k = 0; k < n; k++) { const t = n > 1 ? k / (n - 1) : 0, q: P = [l[0][0] + (l[1][0] - l[0][0]) * t, l[0][1] + (l[1][1] - l[0][1]) * t]; if (!on(q)) continue; const z = heightAt(...q); rod(q, z, q, z + 8.4, 0.09, 0xd9dcdb); if (k === 0) add({ k: "flag", x: q[0], y: q[1], t: z + 8.2, g: 1.5 }); else box(q[0] + 1.05, q[1], [1, 0], 2, 0.08, z + 6.8, z + 8.2, plain(colours[k % colours.length], colours[k % colours.length], { airy: true })); } },
    /** Swings, a climbing frame with a slide and things on springs, over a few metres round a point. */
    playground(q: P, r: number, seed: number) { for (let k = 0; k < Math.max(3, r); k++) { const a = k * 2.4, d = Math.sqrt(k / Math.max(3, r)) * r, x = q[0] + Math.cos(a) * d, y = q[1] + Math.sin(a) * d; if (!on([x, y]) || !clear(x, y, 1.4)) continue; const z = heightAt(x, y), u: P = [Math.cos(k + seed), Math.sin(k + seed)], w = pick([0xd9482f, 0x2f6fae, 0xf0b23c, 0x4f9a4f], hash(seed, k, 2321)), o = pick([0xf0c33c, 0x2f8f9a, 0xd23b2e, 0x8a4fa8], hash(seed, k, 2322)); if (k % 3 === 0) { box(x, y, u, 1.9, 1.9, z, z + 1.9, plain(w, 0xe0b880)); box(x, y, u, 2.2, 2.2, z + 3.3, z + 3.5, { roof: Roof.HIP, slope: 0.7, wc: o, rc: o }); for (let i = 0; i < 6; i++) box(x + u[0] * (1.2 + i * 0.55), y + u[1] * (1.2 + i * 0.55), u, 0.7, 0.8, z, z + 1.8 - i * 0.3, plain(o)); } else if (k % 3 === 1) { box(x, y, u, 3.6, 0.2, z + 2.2, z + 2.45, plain(w)); for (const e of [-1.8, 1.8]) box(x + u[0] * e, y + u[1] * e, u, 0.2, 0.9, z, z + 2.3, plain(w)); } else turn(x, y, [[z, 0.15], [z + 0.4, 0.45], [z + 0.8, 0.3]], o); } },
    /** People standing about inside an outline. */
    crowd(p: P[], n: number, seed: number) { const m = centroid(p), s = Math.max(...p.map(q => Math.hypot(q[0] - m[0], q[1] - m[1]))); for (let k = 0, put = 0; k < n * 5 && put < n; k++) { const x = m[0] + (hash(seed, k, 2331) - 0.5) * 2 * s, y = m[1] + (hash(seed, k, 2332) - 0.5) * 2 * s; if (inside(p, x, y) && on([x, y]) && clear(x, y, 0.5)) { person(x, y, seed * 131 + k); put++; } } },
  };
}

/** Everything a hotel lists, then what it draws itself. */
export function drawShapes(r: Resort, s: Stage) {
  const { box, heightAt, clear, person, car, classAt, turn, rod, rail, hedge, on, palm, lamp, shade } = s, seed = Math.round(r.zone[0][0] * 7 + r.zone[0][1]);
  r.shapes?.(s);
  for (const [i, e] of (r.edges ?? []).entries()) {
    const t = e.w ?? 0.35, wc = e.c ?? (e.kind === "fence" ? 0x5b6167 : 0xe9e2d4);
    if (e.kind === "hedge") { hedge(e.l, e.w ? e.w / 2 : 0.7, e.h, seed + i * 500); continue; }
    if (e.kind === "fence") { walk(e.l, 3, 0, (x, y, dx, dy, at) => { if (!on([x, y])) return; const z = heightAt(x, y), n = Math.min(3, lengthOf(e.l) - at); rod([x, y], z - 0.2, [x, y], z + e.h, 0.07, wc); if (n > 0.8) for (const f of [0.5, 1]) rod([x, y], z + e.h * f, [x + dx * n, y + dy * n], heightAt(x + dx * n, y + dy * n) + e.h * f, 0.045, wc); }); continue; }
    walk(e.l, 2, 1, (x, y, dx, dy) => { if (on([x, y])) { const z = heightAt(x, y); box(x, y, [dx, dy], 2.06, t, z - 0.6, z + e.h, plain(wc, e.cap ?? wc, e.kind === "glass" ? { airy: true } : {})); } });
  }
  for (const k of r.courts ?? []) {
    const [cl, cw, dl, dw, df] = FIELDS[k.kind], n = left(k.u), L = k.l ?? dl, B = k.w ?? dw, h = k.fence ?? df, at = (a: number, b: number): P => [k.at[0] + k.u[0] * a + n[0] * b, k.at[1] + k.u[1] * a + n[1] * b], z = heightAt(...k.at); if (!on(k.at)) continue;
    if (k.kind === "tennis" || k.kind === "padel") nets(s, [{ x: k.at[0], y: k.at[1], u: k.u, size: k.kind === "padel" ? 0.8 : 1 }]);
    if (k.kind === "volley") { for (const e of [-1, 1]) rod(at(0, (e * cw) / 2 + e * 0.6), z, at(0, (e * cw) / 2 + e * 0.6), z + 2.6, 0.1, 0xf0c33c); for (const f of [1.7, 2.1, 2.5]) rod(at(0, -cw / 2 - 0.6), z + f, at(0, cw / 2 + 0.6), z + f, 0.05, 0xf4f4f0); for (let i = 0; i < 4; i++) person(...at((hash(seed, i, 2341) - 0.5) * 14, (hash(seed, i, 2342) - 0.5) * 7), seed + i); }
    if (k.kind === "basket") for (const e of [-1, 1]) { const q = at(e * (cl / 2 + 0.6), 0), w = at(e * (cl / 2 - 0.7), 0); rod(q, z, q, z + 3, 0.13, 0x3a4350); rod(q, z + 3, w, z + 3.2, 0.1, 0x3a4350); box(...w, n, 1.8, 0.14, z + 2.8, z + 4, plain(0xf4f4f0)); }
    if (k.kind === "football") for (const e of [-1, 1]) { const w = Math.min(3.6, B * 0.08), q = [at(e * (L / 2 - 2), -w), at(e * (L / 2 - 2), w)]; for (const g of q) rod(g, z, g, z + 2.2, 0.09, 0xf8f8f6); rod(q[0], z + 2.2, q[1], z + 2.2, 0.09, 0xf8f8f6); }
    if (k.kind === "padel") { for (const e of [-1, 1]) box(...at((e * L) / 2, 0), n, B, 0.12, z, z + h, plain(0xbfe0e2, 0xe9ebea, { airy: true })); }
    else if (h) { const q = [at(-L / 2, -B / 2), at(L / 2, -B / 2), at(L / 2, B / 2), at(-L / 2, B / 2)]; walk([...q, q[0]], 4, 0, (x, y, dx, dy) => { const g = heightAt(x, y); rod([x, y], g, [x, y], g + h, 0.07, 0x2f5a4a); rod([x, y], g + h, [x + dx * 4, y + dy * 4], g + h, 0.045, 0x2f5a4a); }); }
  }
  for (const [i, { l, full = 0.8 }] of (r.lots ?? []).entries()) { const u = unit(l[0], l[1]), n = left(u), m = Math.floor(lengthOf(l) / 2.6); for (let k = 0; k < m; k++) { const q: P = [l[0][0] + u[0] * 2.6 * (k + 0.5), l[0][1] + u[1] * 2.6 * (k + 0.5)], w = seed + i * 60 + k; if (on(q) && hash(w, 2351) < full) car(...q, hash(w, 2352) < 0.5 ? n : [-n[0], -n[1]], w); } }
  const SOFT = new Set<number>([C.WATER, C.RIM, C.AZURE, C.POND, C.SPRING, C.TARMAC, C.ASPHALT, C.LINE]);
  for (const [i, { l, side = 1, step = 3.6, rows = 1, c = SHADE[0], kind = "round" }] of (r.rows ?? []).entries()) walk(l, step, step / 2, (x, y, dx, dy, at) => { for (let j = 0; j < rows; j++) { const o = side * (1.9 + j * 3.4), q: P = [x - dy * o, y + dx * o]; if (on(q) && !SOFT.has(classAt(...q)) && clear(...q, 1.1)) shade(q, [dy * side, -dx * side], kind, c, seed + i * 700 + Math.round(at) * 3 + j); } });
  for (const [i, { p, u, dx = 3.6, dy = 4.2, c = SHADE[0], kind = "round", full = 0.95 }] of (r.fields ?? []).entries()) {
    const q = ccw(p), m = centroid(q), n = left(u), to: P = n[1] < 0 ? n : [-n[0], -n[1]], far = Math.max(...q.map(w => Math.hypot(w[0] - m[0], w[1] - m[1])));
    for (let j = -Math.ceil(far / dy); j * dy <= far; j++) for (let k = -Math.ceil(far / dx); k * dx <= far; k++) { const w: P = [m[0] + u[0] * k * dx + to[0] * j * dy, m[1] + u[1] * k * dx + to[1] * j * dy], h = seed + i * 9001 + j * 311 + k; if (inside(q, ...w) && on(w) && hash(h, 2361) < full && !SOFT.has(classAt(...w)) && classAt(...w) !== C.SEA && clear(...w, 1)) { shade(w, to, kind, c, h); if (hash(h, 2362) < 0.12) person(w[0] + 1.7, w[1] - 1.2, h); } }
  }
  for (const { p, bathers = true, c } of r.pools ?? []) { if (!bathers || c === C.POND) continue; const m = centroid(p), n = Math.min(26, Math.abs(area(p)) / 60), d = Math.sqrt(Math.abs(area(p))) * 0.9; for (let k = 0; k < n; k++) { const x = m[0] + (hash(seed, k, 2371) - 0.5) * 2 * d, y = m[1] + (hash(seed, k, 2372) - 0.5) * 2 * d; if (!inside(p, x, y) || !on([x, y]) || classAt(x, y) !== (c ?? C.WATER)) continue; const z = heightAt(x, y); turn(x, y, [[z, 0.34], [z + 0.4, 0.2]], k % 3 ? 0x8a5a40 : 0xd9a07a); if (k % 5 === 0) turn(x + 1.1, y, [[z, 0.7], [z + 0.24, 0.66]], pick([0xf0c33c, 0xe58fa8, 0xd9482f, 0x4f9a6a], hash(seed, k, 2373))); } }
  for (const { p, rail: fenced } of r.piers ?? []) { const q = ccw(p); walk([...q, q[0]], 5, 1, (x, y) => { if (on([x, y]) && classAt(x, y) !== C.SAND) turn(x, y, [[-0.5, 0.24], [1.6, 0.24]], 0x7a5a3c); }); if (fenced) rail([...q, q[0]], 0xf4f1ea, 0.06); }
  for (const l of r.palmRows ?? []) walk(l, 7, 0, (x, y, _dx, _dy, at) => palm([x, y], 8 + hash(seed, Math.round(at), 2381) * 4, seed + Math.round(at)));
  for (const [i, q] of (r.palms ?? []).entries()) palm(q, 7.5 + hash(seed, i, 2382) * 4.5, seed + i * 3);
  for (const l of r.lamps ?? []) walk(l, 16, 4, (x, y) => lamp([x, y]));
}

const TREELESS = new Set<number>([C.WATER, C.RIM, C.AZURE, C.POND, C.SPRING, C.TARMAC, C.ASPHALT, C.LINE, C.PARKING, C.SAND, C.SEA, C.CLAY, C.HARD, C.ACRYLIC, C.PITCH, C.COBALT, C.WOOD, C.RUBBER, C.SIDEWALK]);
/** The trees satellites saw. */
export function drawTrees(r: Resort, s: Stage, trees: number[][]) {
  for (const [i, [x, y, seen]] of trees.entries()) {
    if (!inKit(x, y) || TREELESS.has(s.classAt(x, y)) || !inside(r.zone, x, y)) continue;
    const z = hash(i, 2391), kind = r.tree ? r.tree(x, y, seen, z) : z < 0.36 && seen < 3 ? "palm" : z < 0.56 ? "pine" : "leaf"; if (!kind) continue;
    if (kind === "palm") { s.palm([x, y], 7.5 + hash(i, 2392) * 4, i, Math.min(2.9, 1.7 + seen * 0.4)); continue; }
    let q = Math.min(seen, 4.4); while (q > 0.8 && !s.clear(x, y, q * 0.55)) q *= 0.8; if (q > 0.8) s.tree([x, y], q, q < 1.3 && kind !== "cypress" ? "bush" : kind, i + 40000);
  }
}
