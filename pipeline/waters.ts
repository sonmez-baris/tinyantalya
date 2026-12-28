// Every river, stream, canal and ditch: the Düden from its gorge to the cliffs, the wide gravel beds of Karaman, Çandır, Boğa and
// Doyran, the brooks of the mountains, and what people built in them: weirs, walled channels, bridges, culverts.
// data/raw/waters.json holds what was measured on satellite images straightened along each river: `s` runs downstream, `d` is
// metres to the left of the middle; edges, the thread of water and its level every 10 m, and what lies in the bed in cells of 10 by 5 m.
import { builder, type Kit } from "./build.ts";
import { type Bed as Grade, gradeRoads } from "./cells.ts";
import type { Course } from "./currents.ts";
import type { Deck } from "./flyover.ts";
import { GX, GY, type P, TH, TW } from "./geo.ts";
import { clamp, disc, fbm, hash, inside, lengthOf, near as edge, nearestEdge, noise, smooth, thick, walk } from "./grid.ts";
import { measured } from "./measured.ts";
import { pick } from "./props.ts";
import { C, Roof } from "./shapes.ts";

/** `thread` and `width`: the water in a bed of gravel, which without them it fills from edge to edge; `belts`: how wide trees and reeds line each bank, and how many of them are trees, of 9. */
interface River { line: P[]; left: number[]; right: number[]; level: number[]; thread?: number[]; width?: number[]; cells?: string[]; belts?: [number[], number[]][]; arms?: [number, number, number][][] }
interface Weir { p: P[]; w: number; h: number; foam: number; kind: "ochre" | "sill" | "dam" | "gate" | "rapids" }
interface Channel { line: P[]; water: number; deep: number }
const DATA: { rivers: Record<string, River>; weirs: Weir[]; pools: P[][]; channels: Channel[]; wide: { line: P[]; half: number }[]; docks: { p: P[]; k: number }[]; roads: { line: P[]; joins: number }[]; banks: { way: number; after: number; line: P[] }[]; planks: [number, number, number][]; small: Record<string, [number, number, number?]> } = measured("waters.json", { rivers: {}, weirs: [], pools: [], channels: [], wide: [], docks: [], roads: [], banks: [], planks: [], small: {} });

/** Streets along the water that OpenStreetMap doesn't have, and the node of it they run into. */
export const UNMAPPED = DATA.roads;
/** Banks the map has drawn too roughly: points to put into an outline after one of its nodes. */
export const BANKS = DATA.banks;
/** Another watercourse as OpenStreetMap has it; `bed`: how wide its gravel lies, 0 for none. */
export interface Brook { line: P[]; water: number; bed: number; kind: string }
export function brook(id: number, line: P[], kind: string): Brook | undefined {
  const w = DATA.small[id]; if (!w) return;
  if (!w[1]) return { line, water: w[0], bed: 0, kind };
  // in the hills the map draws them with few points: they wind a little in between
  const long = lengthOf(line), end = w[2] ?? long, l: P[] = []; walk(line, 4, 0, (x, y, dx, dy, at) => { if (at > end) return; const o = ((noise(at / 26, id % 997, 1144) - 0.5) * 7 + (noise(at / 9, id % 997, 1145) - 0.5) * 2) * smooth(0, 14, Math.min(at, long - at)); l.push([x - dy * o, y + dx * o]); }); if (!w[2]) l.push(line.at(-1)!);
  return { line: l, water: w[0], bed: w[1], kind };
}

const STILL = 9, OUT = 14;   // water from this breadth on lies still; beds reach a little past the ends of their lines, into each other
const STEP = 10, FINE = 2, BANK = 13, WOODED = 34;   // metres between stations and between points on the line, and how far beside the bed the ground runs down to it
const here = ([x, y]: P, m = 8) => x > GX - m && x < GX + TW + m && y > GY - m && y < GY + TH + m;
const value = (v: number[], s: number) => { const i = clamp(s / STEP, 0, v.length - 1.001), j = i | 0; return v[j] + (v[j + 1] - v[j]) * (i - j); };
/** Ground a watercourse may take: neither built on nor paved. */
const LAND = new Set<number>([C.PLOT, C.COURT, C.GRASS, C.LAWN, C.PATH, C.CROPS, C.FIELD, C.WOODS, C.ORCHARD, C.DUNE, C.GROVE, C.MAQUIS, C.SOIL, C.SCREE, C.GRAVEL, C.LOOSE, C.REEDS, C.ROCK, C.YARD, C.GARDEN, C.SAND, C.SHINGLE]), land = (o: number) => LAND.has(o);
const PAVED = new Set<number>([C.ASPHALT, C.LINE, C.SIDEWALK, C.PAVE, C.BALLAST, C.RAIL, C.COBBLE, C.PARKING]);
const LOW: Record<string, number> = { canal: 1.1, ditch: 0.7, drain: 0.78, stream: 0.78, river: 0.8 };   // over 0.8 the banks are cut upright
/** The Düden's gorge is cut deeper than its level says, by the falls the most. */
const gorge = (x: number, y: number) => (y > 6500 ? 8.3 - 6 * smooth(120, 900, x + 2696) - 1.9 * smooth(1700, 2500, x + 2696) - 0.4 * smooth(2500, 3200, x + 2696) : 0);

class Run {
  r: River; long: number; pts: { x: number; y: number; dx: number; dy: number }[] = [];
  constructor(r: River) {
    this.r = r;
    const l: P[] = []; walk(r.line, FINE, 0, (x, y) => l.push([x, y]));
    this.pts = l.map(([x, y], i) => { const a = l[Math.max(0, i - 3)], b = l[Math.min(l.length - 1, i + 3)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x, y, dx: (b[0] - a[0]) / d, dy: (b[1] - a[1]) / d }; });
    this.long = (l.length - 1) * FINE;
  }
  at(s: number, d: number): P { const i = clamp(s / FINE, 0, this.pts.length - 1.001), a = this.pts[i | 0], b = this.pts[(i | 0) + 1], t = i - (i | 0); return [a.x + (b.x - a.x) * t - a.dy * d, a.y + (b.y - a.y) * t + a.dx * d]; }
  way(s: number): P { const a = this.pts[clamp(Math.round(s / FINE), 0, this.pts.length - 1)]; return [a.dx, a.dy]; }
  left(s: number) { return value(this.r.left, s); }
  right(s: number) { return value(this.r.right, s); }
  level(s: number) { const q = this.pts[clamp(Math.round(s / FINE), 0, this.pts.length - 1)]; return value(this.r.level, s) - (this.r.thread ? 0 : gorge(q.x, q.y)); }
  thread(s: number) { return this.r.thread ? value(this.r.thread, s) : (this.left(s) + this.right(s)) / 2; }
  half(s: number) { return this.r.width ? value(this.r.width, s) / 2 : (this.left(s) - this.right(s)) / 2; }
  /** What the bed is made of at a spot. Where it is narrow, trees and scrub in the picture only lean over it. */
  cell(s: number, d: number) { const l = this.left(s), r = this.right(s), c = this.r.cells![clamp(Math.round(s / STEP), 0, this.r.cells!.length - 1)][Math.max(0, Math.floor((d - r) / 5))] ?? "."; return l - r < 34 && c !== "m" ? "." : c; }
}

/** `broad`: outlines of water where the Düden is wider than its measured edges. */
export function layWaters(brooks: Brook[], broad: P[][]) {
  const runs = Object.values(DATA.rivers).map(r => new Run(r)).filter(r => r.pts.some(q => here([q.x, q.y], 200)));
  brooks = brooks.filter(b => b.line.some(q => here(q, 40)));
  const pooled = new Uint8Array(TW * TH);   // metres that lie in one of the pools
  const channels = DATA.channels.filter(c => c.line.some(q => here(q, 60)));
  // every metre of the plan near a river knows the nearest point of its line
  const near = runs.length ? new Int32Array(TW * TH) : null, all: { r: Run; i: number }[] = [];
  if (near) {
    const best = new Float32Array(TW * TH).fill(1e9);
    for (const r of runs) r.pts.forEach((q, i) => {
      const s = i * FINE, reach = Math.max(Math.abs(r.left(s)), Math.abs(r.right(s))) + (r.r.belts ? WOODED : BANK) + 2;
      if (!here([q.x, q.y], reach)) return;
      const n = all.push({ r, i });
      for (let iy = Math.max(0, Math.ceil(q.y - reach - GY)); iy <= Math.min(TH - 1, q.y + reach - GY); iy++) for (let ix = Math.max(0, Math.ceil(q.x - reach - GX)); ix <= Math.min(TW - 1, q.x + reach - GX); ix++) {
        const d = (GX + ix - q.x) ** 2 + (GY + iy - q.y) ** 2, k = iy * TW + ix;
        if (d < best[k] && d <= reach * reach) { best[k] = d; near[k] = n; }
      }
    });
  }
  /** Which river a spot is by, how far down it and how far to its side. */
  const spot = (x: number, y: number) => {
    const ix = Math.round(x - GX), iy = Math.round(y - GY);
    if (!near || ix < 0 || iy < 0 || ix >= TW || iy >= TH) return;
    const n = near[iy * TW + ix]; if (!n) return;
    const { r, i } = all[n - 1], q = r.pts[i], ex = x - q.x, ey = y - q.y;
    return { r, s: i * FINE + ex * q.dx + ey * q.dy, d: ey * q.dx - ex * q.dy };
  };
  const inBed = (x: number, y: number, m = 0) => { const q = spot(x, y); return q !== undefined && ((q.d < q.r.left(q.s) + m && q.d > q.r.right(q.s) - m && q.s > -m && q.s < q.r.long + m) || broad.some(p => inside(p, x, y))); };
  const reaches = (r: Run, step: number, f: (s: number) => void) => { for (let s = 0; s < r.long; s += step) if (here(r.at(s, 0), 220)) f(s); };
  /** A line of water with crumbling edges: x, y and how wide. */
  const ragged = (paint: Kit["paint"], l: [number, number, number][], more: number, c: number, seed: number, only: (o: number) => boolean) => l.slice(1).forEach((q, i) => {
    const p = l[i], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / Math.max(0.5, Math.min(p[2], 9) * 0.3)));
    if (here([p[0], p[1]], 30)) for (let k = 0; k < n; k++) { const t = k / n, x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, w = p[2] + (q[2] - p[2]) * t; paint(disc(x + (noise(x / 7, y / 7, seed) - 0.5) * Math.min(2.4, w * 0.3), y + (noise(x / 7, y / 7, seed + 1) - 0.5) * Math.min(2.4, w * 0.3), Math.max(0.35, w / 2 * (0.86 + noise(x / 4, y / 4, seed + 2) * 0.28) + more), 12), c, only); }
  });
  const threadOf = (r: Run) => { const out: [number, number, number][][] = [[]]; for (let s = 0; s <= r.long; s += 5) { const p = r.at(s, r.thread(s)); const w = r.half(s) * 2; if (here(p, 60)) out.at(-1)!.push([...p, w < 5 ? w * (0.5 + noise(s / 38, r.long, 1146) * 1.15) : w * (0.85 + noise(s / 60, r.long, 1146) * 0.3)]); else if (out.at(-1)!.length) out.push([]); } return out.filter(l => l.length > 1); };
  const cell = (paint: Kit["paint"], x: number, y: number, w: number, c: number, only: (o: number) => boolean) => paint([[x, y], [x + w, y], [x + w, y + w], [x, y + w]], c, only);

  /** Beds and water, before the roads are laid. */
  function ground(paint: Kit["paint"]) {
    const hotel = (o: number) => land(o) && o !== C.COURT;
    for (const b of brooks) {
      const l = b.line.map((q): [number, number, number] => [...q, b.water]), off = (o: number) => hotel(o) || o === C.RIVER;
      if (b.kind === "canal") { for (const q of thick(b.line, b.water + 1.6)) paint(q, C.RETAIN, off); for (const q of thick(b.line, b.water)) paint(q, C.POND, o => o === C.RETAIN || off(o)); continue; }
      if (b.bed) ragged(paint, l.map(q => [q[0], q[1], b.bed]), 0, C.GRAVEL, 1101, hotel);
      ragged(paint, l, 0, b.kind === "stream" || b.kind === "river" ? (b.water >= STILL ? C.POND : C.RIVER) : C.POND, 1104, off);
    }
    for (const c of channels) { for (const q of thick(c.line, c.water + 1.8)) paint(q, C.RETAIN, o => land(o) || o === C.RIVER || o === C.POND); for (const q of thick(c.line, c.water)) paint(q, C.RIVER, o => o === C.RETAIN); }
    if (!near) return;
    for (let iy = 0; iy < TH; iy++) for (let ix = 0; ix < TW; ix++) if (near[iy * TW + ix]) for (const [a, b] of [[-0.5, -0.5], [0, -0.5], [-0.5, 0], [0, 0]]) {
      const x = GX + ix + a, y = GY + iy + b, q = spot(x + 0.25, y + 0.25)!, { r, s, d } = q, wild = (noise(x / 9, y / 9, 1107) - 0.5) * 3 + (noise(x / 2.5, y / 2.5, 1108) - 0.5) * 1.6, l = r.left(s) + wild, e = r.right(s) - wild;
      if (s < -OUT || s > r.long + OUT) continue;
      if (r.r.belts) {   // reeds and the ground under the trees
        const side = d > 0 ? 0 : 1, wide = value(r.r.belts[side][0], s) * (0.75 + noise(s / 23, side, 1109) * 0.4), past = d > 0 ? d - l : e - d;
        if (past > -2 && past < wide && s > 900) cell(paint, x, y, 0.51, C.REEDS, o => land(o) && o !== C.PATH);
      } else if (d < l && d > e) {
        const k = r.cell(s + (noise(x / 5, y / 5, 1110) - 0.5) * 12, d + (noise(x / 5, y / 5, 1111) - 0.5) * 8), g = noise(s / 85, (d + (noise(s / 40, d / 30, 1112) - 0.5) * 16) / 5.5, 1147) * 0.75 + noise(x / 3, y / 3, 1148) * 0.25;
        cell(paint, x, y, 0.51, k === "t" ? C.REEDS : k === "s" ? (g > 0.42 ? C.SCREE : C.GRAVEL) : k === "m" ? (g > 0.55 ? C.SCREE : g < 0.36 ? C.GRAVEL : C.REEDS) : k === "g" ? (g > 0.5 ? C.SCREE : C.GRAVEL) : g > (k === "e" ? 0.45 : 0.62) ? C.LOOSE : C.GRAVEL, land);
      }
    }
    const wet = (o: number) => land(o) || o === C.RETAIN || o === C.POND || o === C.RIVER || o === C.RESORT || o === C.WOOD;
    for (const r of runs) {
      if (r.r.thread) { for (const l of threadOf(r).concat(r.r.arms ?? [])) { ragged(paint, l, 0.8, C.LOOSE, 1113, land); ragged(paint, l, 0, C.RIVER, 1113, wet); } continue; }
      const edge = (s: number, side: 1 | -1) => (side > 0 ? r.left(s) : r.right(s)) + side * (s > 14670 ? 0 : (noise(s / 9, side, 1116) - 0.5) * 2.6 + (noise(s / 3, side, 1117) - 0.5) * 1.2);
      reaches(r, 2, s => paint([r.at(s, edge(s, -1)), r.at(s + 2.05, edge(s + 2, -1)), r.at(s + 2.05, edge(s + 2, 1)), r.at(s, edge(s, 1))], C.RIVER, wet));
    }
    for (const p of broad) paint(p, C.RIVER, wet);
    for (const p of DATA.pools) {
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
      if (here(p[0], 200)) for (let y = Math.max(GY, Math.min(...ys) - 3); y < Math.min(GY + TH, Math.max(...ys) + 3); y += 0.5) for (let x = Math.max(GX, Math.min(...xs) - 3); x < Math.min(GX + TW, Math.max(...xs) + 3); x += 0.5) if (inside(p, x + (noise(x / 11, y / 11, 1156) - 0.5) * 9, y + (noise(x / 11, y / 11, 1157) - 0.5) * 9)) { cell(paint, x, y, 0.51, C.RIVER, land); pooled[clamp(Math.round(y - GY), 0, TH - 1) * TW + clamp(Math.round(x - GX), 0, TW - 1)] = 1; }
    }
    for (const w of DATA.weirs) if (w.kind === "dam") for (let i = 1; i < w.p.length; i++) {   // a lake ends at its dam
      const [a, b] = [w.p[i - 1], w.p[i]], q = here(a, 40) && spot(...a); if (!q) continue;
      const [dx, dy] = q.r.way(q.s); paint([a, b, [b[0] + dx * 22, b[1] + dy * 22], [a[0] + dx * 22, a[1] + dy * 22]], C.GRAVEL, o => o === C.POND);
    }
  }

  /** The roads and tracks that go across a river: decks where they are bridged, or paved. Before the beds are dug. */
  function decks(roads: { p: P[]; width: number; bridge: boolean; dirt: boolean }[], heightAt: Kit["heightAt"]): Deck[] {
    const out: Deck[] = [];
    if (near) for (const r of roads) {
      if (r.dirt && !r.bridge) continue;   // fords
      const l: { x: number; y: number; q: ReturnType<typeof spot>; on: boolean }[] = [];
      walk(r.p, 1, 0, (x, y) => l.push({ x, y, q: spot(x, y), on: inBed(x, y, 1.5) }));
      for (let i = 0; i < l.length; i++) if (l[i].on) {
        let j = i; while (j + 1 < l.length && l[j + 1].on) j++;
        const mid = l[(i + j) >> 1].q!, a = l[Math.max(0, i - 3)], z = l[Math.min(l.length - 1, j + 3)], long = j - i, wide = mid.r.left(mid.s) - mid.r.right(mid.s);
        // it must get to the other side, or be one of the ways a long bridge is made of; a road along the bank is neither
        const over = l[i].q!.d * l[j].q!.d < 0 || Math.abs(l[i].q!.d - l[j].q!.d) > wide * 0.6;
        if (long > 2 && (over || r.bridge)) {
          const from = i > 3 || !r.bridge, to = j < l.length - 4 || !r.bridge, level = Math.max(l[i].q!.r.level(l[i].q!.s), l[j].q!.r.level(l[j].q!.s)), ha = heightAt(a.x, a.y), hz = heightAt(z.x, z.y), top = Math.max(level + 3.3, from ? ha : 0, to ? hz : 0), p = l.slice(Math.max(0, i - 3), Math.min(l.length, j + 4)).map((q): P => [q.x, q.y]), n = p.length - 1;
          if (p.length > 3) out.push({ p, half: r.width / 2 + 1, high: at => { const u = from ? smooth(0, 12, at) : 1, v = to ? smooth(0, 12, n - at) : 1; return Math.max(level + 1.8, Math.min(ha + (top - ha) * u, top) * (at < n / 2 ? 1 : 0) + Math.min(hz + (top - hz) * v, top) * (at < n / 2 ? 0 : 1)); } });
        }
        i = j;
      }
    }
    return out;
  }

  /** The beds, dug into the ground; roads stay where they are. */
  function terrain(ter: Float32Array, classAt: (x: number, y: number) => number) {
    const grade = (line: P[], half: number, deep: number): Grade => {
      const under: number[] = []; let long = 0;
      walk(line, 1, 0, (x, y, _dx, _dy, at) => { long = at; if (PAVED.has(classAt(x, y)) || classAt(x, y) === C.PATH) under.push(at); });
      return { line, half, long: Math.max(long, 1), depth: at => deep * Math.min(1, ...under.map(u => smooth(1.5, 4, Math.abs(u - at)))) };
    };
    gradeRoads(ter, [...brooks.filter(b => b.water < STILL).map(b => grade(b.line, b.water / 2 + 0.3, LOW[b.kind] * (b.water < 2.5 ? 0.7 : 1))), ...channels.map(c => grade(c.line, c.water / 2 + 0.3, c.deep))], () => {});
    for (let i = 0; i < ter.length; i++) if (ter[i] < 0) ter[i] = 0;   // by the sea nothing goes below it
    if (!near) return;
    for (let iy = 0; iy < TH; iy++) for (let ix = 0; ix < TW; ix++) {
      const k = iy * TW + ix; if (!near[k]) continue;
      const x = GX + ix, y = GY + iy, { r, s, d } = spot(x, y)!, past = Math.min(Math.max(d - r.left(s), r.right(s) - d), ...broad.map(p => { if (inside(p, x, y)) return 0; nearestEdge(p, x, y); return edge.d + 0.01; }));
      if (past > BANK || s < (r.r.thread ? -OUT : 60) || s > r.long + OUT || PAVED.has(classAt(x, y))) continue;
      const level = r.level(s);
      if (!r.r.thread) { if (past < 1.5) ter[k] = level; else if (past < 5) ter[k] += (level + 0.4 - ter[k]) * (1 - smooth(1.5, 5, past)); continue; }
      const off = Math.abs(d - r.thread(s)) - r.half(s), dry = level + 0.35 + (fbm(x / 21, y / 17, 1118) - 0.4) * 0.9 + smooth(0, 60, off) * 0.5, floor = off < 0.7 || classAt(x, y) === C.RIVER ? level : level + (dry - level) * smooth(0.7, 4, off);
      ter[k] = past <= 0 ? floor : floor + (ter[k] - floor) * smooth(0, BANK, past);
    }
  }

  const courses = (): Course[] => [
    ...runs.flatMap(r => threadOf(r).map(l => ({ line: l.map((q): P => [q[0], q[1]]), half: Math.max(...l.map(q => q[2])) / 2 + 3, speed: r.r.thread ? 1.8 : 1.3 }))),
    ...runs.flatMap(r => (r.r.arms ?? []).map(l => ({ line: l.map((q): P => [q[0], q[1]]), half: 7, speed: 1.7 }))),
    ...channels.map(c => ({ line: c.line, half: c.water / 2 + 1.5, speed: 1.6 })),
    ...DATA.wide.filter(w => w.line.some(q => here(q, 300))).map(w => ({ ...w, speed: 0.6 })),   // the Aksu and the river of Kundu, as wide as harbours
    ...brooks.map(b => ({ line: b.line, half: b.water / 2 + 2, speed: b.kind === "stream" || b.kind === "river" ? (b.water >= STILL ? 0.5 : 1.4) : 0.8 })),
  ];

  function shapes(kit: Hand, canals: { line: P[]; water: number; bank: number }[], feet: { p: P[]; wide: number }[], slabs: P[][]) {
    const { add, box, heightAt, classAt, clear, tree } = kit, { turn, prism } = builder(kit), plain = { roof: Roof.PLAIN, bright: true };
    const rod = (a: P, ha: number, b: P, hb: number, r: number, c: number) => add({ k: "limb", from: [...a, ha], to: [...b, hb], r0: r, r1: r, c, airy: true, dark: true });
    const reed = (p: P, g: number, a: number, h: number, dry: boolean, k: number) => add({ k: "limb", from: [...p, g], to: [p[0] + Math.cos(a) * 0.4, p[1] + Math.sin(a) * 0.4, g + h], r0: 0.16, r1: 0.07, c: pick(dry ? [0xb9a566, 0xa3924f, 0xc9b67a, 0x8f8a48] : [0x6f9a3c, 0x82ab46, 0x568030, 0x94b254], hash(k, 1137)), airy: true, dark: true });
    const wall = (a: P, b: P, w: number, low: (m: P) => number, top: (m: P) => number, wc: number, rc: number) => walk([a, b], 2.4, 1.2, (x, y, dx, dy) => { if (here([x, y])) box(x, y, [dx, dy], 2.45, w, low([x, y]), top([x, y]), { ...plain, wc, rc }); });

    // ---- weirs -----------------------------------------------------------------------------------------------------
    for (const w of DATA.weirs) {
      const mid = w.p[w.p.length >> 1]; if (!here(mid, 60)) continue;
      const q = spot(...mid); if (!q) continue;
      const up = q.r.level(q.s - 14), down = q.r.level(q.s + 16), [dx, dy] = q.r.way(q.s), [wc, rc] = w.kind === "ochre" ? [0xb9a27a, 0xdfc791] : w.kind === "gate" ? [0xb4ada0, 0xd6cfc0] : [0xaaa598, 0xcfc9bb];
      if (w.kind !== "rapids") w.p.slice(1).forEach((b, i) => wall(w.p[i], b, w.w, () => down - 1.5, () => up + (w.kind === "sill" ? 0.12 : w.kind === "gate" ? 0.25 : 0.7), wc, rc));
      if (w.kind === "gate") {   // sluices: piers with a beam and wheels over the crest
        const [a, b] = [w.p[0], w.p.at(-1)!]; walk([a, b], 3.6, 0.6, (x, y, ex, ey) => { box(x, y, [ex, ey], 0.7, w.w + 1, down - 1, up + 2.1, { ...plain, wc: 0xc4bdaf, rc: 0xe3dccd }); });
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l + 1, 1.5, up + 1.9, up + 2.2, { ...plain, wc: 0x9aa19c, rc: 0xcac4b6 });
        for (const o of [-0.7, 0.7]) rod([a[0] + dx * o, a[1] + dy * o], up + 3.1, [b[0] + dx * o, b[1] + dy * o], up + 3.1, 0.06, 0x3f6f8a);
      }
      if (w.foam && w.kind !== "rapids" && q.r.half(q.s) > 0) {   // white where it falls
        const half = w.kind === "ochre" || w.kind === "dam" ? q.r.half(q.s) + 1.5 : Math.hypot(w.p[0][0] - w.p.at(-1)![0], w.p[0][1] - w.p.at(-1)![1]) / 2 - 0.8, m = w.kind === "ochre" || w.kind === "dam" ? q.r.thread(q.s) : spot((w.p[0][0] + w.p.at(-1)![0]) / 2, (w.p[0][1] + w.p.at(-1)![1]) / 2)!.d;
        for (let o = -half; o <= half; o += 0.42) { const [x, y] = q.r.at(q.s + w.w / 2 + 0.15, m + o), k = Math.round(o * 50) + Math.round(x); box(x, y, [-dy, dx], 0.44, 0.4, down - 0.3, up + 0.1 - hash(k, 1119) * 0.25, { ...plain, wc: pick([0xffffff, 0xe6f3f6, 0xcfe6ec, 0xb4d6de], hash(k, 1120)), rc: 0xf6fbfc, airy: true }); }
      }
    }
    // ---- walls -----------------------------------------------------------------------------------------------------
    for (const c of channels) for (const side of [-1, 1]) walk(c.line, 2.4, 1.2, (x, y, dx, dy) => {
      const o = side * (c.water / 2 + 0.9), px = x - dy * o, py = y + dx * o, k = classAt(px, py); if (!here([px, py]) || PAVED.has(classAt(x, y)) || k === C.ASPHALT || k === C.LINE) return;
      const g = Math.max(heightAt(x - dy * o * 1.7, y + dx * o * 1.7), heightAt(x, y) + 1.2); box(px, py, [dx, dy], 2.45, 0.7, heightAt(x, y) - 0.6, g + 0.35, { ...plain, wc: 0xb8b2a4, rc: 0xdcd6c8 });
    });
    for (const r of runs) if (!r.r.thread) reaches(r, 2.4, s => {   // the Düden's last stretch, through its park
      if (s < 14672 || s > 15000) return;   // further down it runs between trees
      for (const side of [-1, 1]) { const o = side > 0 ? r.left(s) + 0.5 : r.right(s) - 0.5, [x, y] = r.at(s, o), u = r.way(s); if (!here([x, y]) || PAVED.has(classAt(x, y))) continue; const g = Math.max(heightAt(...r.at(s, o + side * 4)), r.level(s) + 1.4); box(x, y, u, 2.5, 0.9, r.level(s) - 0.6, g + 0.3, { ...plain, wc: 0xa89c86, rc: 0xcfc5b0 }); rod([x - u[0] * 1.2, y - u[1] * 1.2], g + 1.1, [x + u[0] * 1.2, y + u[1] * 1.2], g + 1.1, 0.06, 0x3a4246); rod([x, y], g + 0.3, [x, y], g + 1.1, 0.06, 0x3a4246); }
    });
    // the waterworks' canal, beside the streets: a low wall of stone with posts, and panels of mesh
    for (const c of canals) for (const side of [-1, 1]) walk(c.line, 3, 1.5, (x, y, dx, dy, at) => {
      const o = side * (c.water / 2 + c.bank + 0.3), px = x - dy * o, py = y + dx * o, k = classAt(px, py), beside = [2.5, 5, 8, 11].some(m => PAVED.has(classAt(px - dy * side * m, py + dx * side * m)));
      if (!here([px, py]) || !beside || PAVED.has(k) || PAVED.has(classAt(x, y)) || k === 255) return;
      const g = heightAt(px - dy * side * 0.8, py + dx * side * 0.8); box(px, py, [dx, dy], 3.05, 0.35, g - 0.5, g + 0.55, { ...plain, wc: 0xb9ad98, rc: 0xd9cfba });
      if (Math.round(at / 3) % 2 === 0) box(px, py, [dx, dy], 0.45, 0.5, g, g + 1.15, { ...plain, wc: 0xc4b8a2, rc: 0xe3dac6 });
      rod([px - dx * 1.5, py - dy * 1.5], g + 1, [px + dx * 1.5, py + dy * 1.5], g + 1, 0.05, 0x5f7f86);
    });
    for (const [x, y, w] of DATA.planks) {   // the little bridges across it
      if (!here([x, y]) || classAt(x, y) !== C.POND) continue;
      let u: P = [1, 0], best = 99; for (const c of canals) walk(c.line, 1, 0, (a, b, dx, dy) => { const d = Math.hypot(a - x, b - y); if (d < best) { best = d; u = [dx, dy]; } });
      const n: P = [-u[1], u[0]], g = Math.max(heightAt(x + n[0] * 6, y + n[1] * 6), heightAt(x - n[0] * 6, y - n[1] * 6)); box(x, y, n, 10.6, Math.max(1.4, w), g - 0.1, g + 0.2, { ...plain, wc: 0x9a958a, rc: 0xcfc9bc });
      for (const o of [-0.5, 0.5]) { const q: P = [x + u[0] * o * Math.max(1.4, w), y + u[1] * o * Math.max(1.4, w)]; rod([q[0] - n[0] * 5, q[1] - n[1] * 5], g + 1.1, [q[0] + n[0] * 5, q[1] + n[1] * 5], g + 1.1, 0.06, 0x4f7f9a); }
    }
    // ---- where streets cross the small ones ---------------------------------------------------------------------------
    for (const b of [...brooks, ...canals.map(c => ({ line: c.line, water: c.water, kind: "canal" })), ...channels.map(c => ({ line: c.line, water: c.water, kind: "canal" }))]) {
      const l: { x: number; y: number; u: P; on: boolean }[] = []; walk(b.line, 0.5, 0, (x, y, dx, dy) => l.push({ x, y, u: [dx, dy], on: PAVED.has(classAt(x, y)) }));
      let last = -9;
      l.forEach((q, i) => {
        const was = l[i - 1]; if (!was || q.on === was.on || !here([q.x, q.y])) return;
        const run = l.slice(q.on ? i : Math.max(0, i - 50), q.on ? i + 50 : i), wet = q.on ? was : q; if (i - last < 6 || run.filter(v => v.on).length < 6 || !run.some(v => { const k = classAt(v.x, v.y); return k === C.ASPHALT || k === C.LINE || k === C.RAIL; })) return;
        last = i;
        const g = heightAt(...(q.on ? [q.x + q.u[0] * 1.5, q.y + q.u[1] * 1.5] : [was.x - was.u[0] * 1.5, was.y - was.u[1] * 1.5]) as P), out = q.on ? -1 : 1, low = heightAt(wet.x + wet.u[0] * out * 4, wet.y + wet.u[1] * out * 4), u: P = [-q.u[1], q.u[0]];
        box(q.x, q.y, u, b.water + 2.6, 0.45, Math.min(low, g) - 0.4, g + 0.75, { ...plain, wc: 0xc2bcae, rc: 0xe0dacb });
        if (g - low > 0.6) box(q.x + q.u[0] * out * 0.28, q.y + q.u[1] * out * 0.28, u, b.water * 0.86, 0.12, low - 0.3, g - 0.3, { ...plain, wc: 0x26343a, rc: 0x26343a, airy: true });
      });
    }
    // ---- bridges for walkers, and tracks on bridges ----------------------------------------------------------------------
    for (const { p, wide } of feet) {
      const l: P[] = []; walk(p, 1, 0, (x, y) => l.push([x, y])); if (l.length < 3 || !l.some(q => here(q))) continue;
      const a = heightAt(...l[0]), z = heightAt(...l.at(-1)!), low = Math.max(...l.map(q => { const s = spot(...q); return s && inBed(...q) ? s.r.level(s.s) + 2 : 0; })), rise = Math.min(1, l.length / 30), high = (t: number) => Math.max(a + (z - a) * t, low * smooth(0, 0.2, Math.min(t, 1 - t))) + Math.sin(t * Math.PI) * rise;
      l.slice(1).forEach((q, i) => {
        const o = l[i], t = (i + 0.5) / (l.length - 1), h = high(t), m: P = [(o[0] + q[0]) / 2, (o[1] + q[1]) / 2], u: P = [q[0] - o[0], q[1] - o[1]]; if (!here(m)) return;
        box(...m, u, 1.06, wide, h - 0.35, h, { ...plain, wc: 0x8a7d6a, rc: wide > 3 ? 0xcfc8b8 : i & 1 ? 0xb58b5e : 0xc49a6a });
        for (const e of [-wide / 2, wide / 2]) { const at = (v: P): P => [v[0] - u[1] * e, v[1] + u[0] * e]; rod(at(o), high(i / (l.length - 1)) + 1, at(q), high((i + 1) / (l.length - 1)) + 1, 0.06, 0xe3e0d6); if (i % 2 === 0) rod(at(o), h, at(o), h + 1, 0.06, 0xe3e0d6); }
        if (i % 9 === 4 && l.length > 22 && inBed(...m)) box(...m, u, 0.9, wide - 0.5, heightAt(...m) - 0.4, h - 0.3, { ...plain, wc: 0xaaa393, rc: 0xaaa393 });
      });
    }
    // jetties and terraces over the Aksu: boards, concrete, and two painted red
    for (const [i, { p, k }] of DATA.docks.entries()) if (here(p[0])) prism(p, -0.6, 0.95 + hash(i, 1158) * 0.25, { wc: [0x7a5f42, 0xa9a397, 0x9a3f32][k], rc: [[0xb58b5e, 0xc49a6a, 0xa8845c][i % 3], 0xd3ccbd, 0xc8503c][k], roof: Roof.PLAIN });
    for (const p of slabs) { if (!here(p[0])) continue; const h = Math.max(...p.map(q => heightAt(...q))); prism(p, h - 0.6, h + 0.1, { wc: 0xb4ad9d, rc: 0xd9d2c2, roof: Roof.PLAIN }); }

    // ---- what grows and lies about ----------------------------------------------------------------------------------------
    for (const b of brooks) if (b.water >= 3 && !b.bed && b.kind !== "canal") walk(b.line, 1, 0.5, (x, y, dx, dy, at) => {   // reeds line the plain's own streams and ditches
      for (const side of [-1, 1]) for (let j = 0; j < 2; j++) { const k = Math.round(at) * 4 + j + (side > 0 ? 2 : 0), o = side * (b.water / 2 + j * 0.9 - 0.2 + hash(k, b.line.length, 1150) * 0.8), p: P = [x - dy * o, y + dx * o], c = classAt(...p); if (noise(at / 14, side, 1151) < 0.4 || hash(k, b.line.length, 1152) > 0.6 || !here(p, -4) || !(land(c) || c === C.RIVER || c === C.POND) || c === C.PATH || !land(classAt(x - dy * side * (b.water / 2 + 2.6), y + dx * side * (b.water / 2 + 2.6)))) continue; const g = heightAt(...p), a = hash(k, 1153) * 6.283; reed(p, g, a, 0.9 + hash(k, 1154) * 1, noise(at / 60, side, 1155) > 0.7, k); }
    });
    for (const r of runs) {
      if (r.r.belts) {
        reaches(r, 3.6, s => { if (s > 900) for (const side of [0, 1]) {
          const wide = value(r.r.belts![side][0], s), wood = value(r.r.belts![side][1], s) / 9, e = side ? r.right(s) : r.left(s), out = side ? -1 : 1;
          for (let o = 1.6; o < wide; o += 3.6) { const k = Math.round(s * 7 + o * 131) * 2 + side, [x, y] = r.at(s + (hash(k, 1126) - 0.5) * 3, e + out * (o + (hash(k, 1127) - 0.5) * 2.6)); if (!here([x, y], -4) || !land(classAt(x, y)) || hash(k, 1128) > 0.16 + wood * 0.75) continue; if (hash(k, 1129) < 0.2) tree(x, y, 0.9 + hash(k, 1130) * 0.7, "bush", k); else tree(x, y, 1.7 + hash(k, 1130) * 2 + wood * 0.6, "leaf", k); }
        } });
        // reeds with their feet in the water, taller than a man
        reaches(r, 1, s => { if (s > 2600 && s < 14660) for (const side of [0, 1]) { const wide = value(r.r.belts![side][0], s), wood = value(r.r.belts![side][1], s) / 9, e = side ? r.right(s) : r.left(s), out = side ? -1 : 1; for (let j = 0; j < 4; j++) { const k = Math.round(s) * 8 + side * 4 + j; if (wide < 2 || hash(k, 1131) > 0.62 - wood * 0.4) continue; const p = r.at(s + hash(k, 1132), e + out * (j * 1.1 - 1 + hash(k, 1133))), c = classAt(...p); if (!here(p, -4) || (c !== C.REEDS && c !== C.RIVER) || !land(classAt(...r.at(s, e + out * 5)))) continue; reed(p, heightAt(...p), hash(k, 1134) * 6.283, 1.1 + hash(k, 1135) * 1.2, noise(s / 60, side, 1136) > 0.68, k); } } });
        continue;
      }
      reaches(r, 4, s => { for (let d = r.right(s) + 2; d < r.left(s); d += 4) {   // tamarisks and oleanders on the bars, bushes, stones
        const k = Math.round(s) * 101 + Math.round(d * 3), c = r.cell(s, d), [x, y] = r.at(s + (hash(k, 1138) - 0.5) * 3.4, d + (hash(k, 1139) - 0.5) * 3.4), v = hash(k, 1140), g = classAt(x, y);
        if (!here([x, y], -4) || g === C.RIVER || !land(g) || g === C.PATH) continue;
        if (c === "t" && v < 0.62) tree(x, y, 1.3 + hash(k, 1141) * 1.5, v < 0.4 ? "leaf" : "bush", k); else if (c === "s" && v < 0.42) tree(x, y, 0.7 + hash(k, 1141) * 0.8, "bush", k); else if ((c === "g" && v < 0.08) || (c === "m" && v < 0.2)) tree(x, y, 0.6 + hash(k, 1141) * 0.6, "bush", k); else if (v > (r.level(s) > 60 ? (r.left(s) - r.right(s) > 50 ? 0.9 : 0.76) : 0.985) && clear(x, y, 0.6)) { const h = heightAt(x, y), q = 0.35 + hash(k, 1142) ** 2 * (r.level(s) > 60 ? 1.7 : 0.7); turn(x, y, [[h - 0.1, q], [h + q * 0.6, q * 0.8], [h + q, q * 0.3]], pick([0xd9d2c4, 0xc4bcac, 0xe9e4d9, 0xb3aa99], hash(k, 1143))); }
      } });
    }
  }
  /** How white the water runs: below every weir, and down the rapids of the Düden. */
  const falls = DATA.weirs.flatMap(w => { const m = w.p[w.p.length >> 1], q = here(m, 100) && spot(...m); if (!q || !w.foam) return []; const [dx, dy] = q.r.way(q.s); return [{ x: (w.p[0][0] + w.p.at(-1)![0]) / 2, y: (w.p[0][1] + w.p.at(-1)![1]) / 2, dx, dy, foam: w.foam, half: Math.hypot(w.p[0][0] - w.p.at(-1)![0], w.p[0][1] - w.p.at(-1)![1]) / 2 + 4, long: w.kind === "rapids" }]; });
  const white = (x: number, y: number) => falls.reduce((m, f) => { const a = (x - f.x) * f.dx + (y - f.y) * f.dy, b = Math.abs((y - f.y) * f.dx - (x - f.x) * f.dy); return b > f.half + a * 0.4 ? m : Math.max(m, smooth(-1, f.long ? 9 : 1, a) * (1 - smooth(f.foam * (f.long ? 0.6 : 0.2), f.foam * 1.15, a)) * (f.long ? 0.75 : 1)); }, 0);
  /** The creeks behind the eastern beaches lie level with the sea. */
  const still = () => brooks.filter(b => b.water >= STILL).flatMap(b => thick(b.line, b.water + 3));
  return { ground, decks, terrain, shapes, courses, inBed, still, pooled, white };
}
interface Hand extends Kit { clear(x: number, y: number, r: number): boolean; classAt(x: number, y: number): number; tree(x: number, y: number, r: number, kind: "leaf" | "bush", seed: number): void }
