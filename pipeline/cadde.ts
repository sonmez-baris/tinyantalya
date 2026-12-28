// What the centre's two shopping streets, Güllük and Işıklar, are made of: blocks of flats over shops with their names on, stone
// troughs with hedges and fountains, signals, shelters, lamps and trees. Where each of them stands is told in gulluk.ts and isiklar.ts.
import { builder, type Kit } from "./build.ts";
import type { Wide } from "./bulvar.ts";
import { type Hand, inKit, plain } from "./dumlupinar.ts";
import { along, type Follower } from "./follow.ts";
import { GX, GY, type P, SPAN_X, SPAN_Y } from "./geo.ts";
import { area, clamp, hash, inside, offset } from "./grid.ts";
import { pick } from "./props.ts";
import { C, type Known, type Prism, Roof, Wall } from "./shapes.ts";
import { lettered, wide as breadth } from "./signs.ts";

export type Row = number[];
/** A building as it stands: its outline, counter-clockwise. */
export interface Home { id: number; p: P[] }
/** [from, to, name, board, letters, awning, what is in the window]: `s` along the street. */
export type Shop = [number, number, string, number, number, number?, ("clothes" | "brides" | "food")?];

export const HARD = new Set<number>([C.ASPHALT, C.LINE, C.RAIL, C.SEA, C.POND, C.WATER, C.PORTAL, C.RETAIN]), soft = (o: number) => !HARD.has(o), tarmac = (o: number) => o === C.ASPHALT;

// ---- houses ------------------------------------------------------------------------------------------------------------
/** Flats: storeys, colour of the walls, and the second one under the windows. */
export const flats = (floors: number, wc: number, accent: number, o: Partial<Known> = {}): Known => ({ floors, wall: Wall.CITY, wc, accent, rc: 0xd6d1c6, roof: Roof.FLAT, floor: 3, ...o });
/** Blocks the map lacks: [from, to, `d` of the front and of the back, storeys, walls, second colour, how far the back is moved along the street]. */
export const blocks = (axis: Follower, rows: Row[], first: number) => rows.map(([a, b, near, far, , , , lean = 0], i) => { const p = [axis.at(a, near), axis.at(b, near), axis.at(b + lean, far), axis.at(a + lean, far)]; return { id: first + i, p: area(p) < 0 ? p.reverse() : p, t: { building: "yes" } as Record<string, string> }; });

// ---- roads -------------------------------------------------------------------------------------------------------------
/** A one-way street on its real line, between its kerbs `a` and `b` from `first` to `last`, with the lanes cars keep to. */
export function lanesOf(axis: Follower, p: P[], first: number, last: number, a: (s: number) => number, b: (s: number) => number, count: number): Wide {
  const on = p.map(q => axis.sd(...q)), within = (q: P | undefined) => !!q && q[0] > first && q[0] < last && Math.abs(q[1]) < 30, i = on.findIndex(within), j = on.findLastIndex(within);
  if (i < 0) return { p, width: 6, half: 3.4, tracks: [p] };
  const s0 = clamp(on[Math.max(0, i - 1)]?.[0] ?? first, first, last), s1 = clamp(on[Math.min(p.length - 1, j + 1)]?.[0] ?? last, first, last), n = Math.max(1, Math.ceil(Math.abs(s1 - s0) / 4)), every = Array.from({ length: n + 1 }, (_, k) => s0 + ((s1 - s0) * k) / n);
  const before = p.slice(0, i).filter((_, k) => !on[k] || on[k]![0] < first || on[k]![0] > last), after = p.slice(j + 1).filter((_, k) => { const q = on[j + 1 + k]; return !q || q[0] < first || q[0] > last; }), wide = every.map(s => Math.abs(a(s) - b(s)));
  const line = (t: number): P[] => [...before, ...every.map(s => axis.at(s, a(s) + (b(s) - a(s)) * t)), ...after];
  return { p: line(0.5), width: Math.min(...wide), half: Math.max(...wide) / 2 + 0.3, tracks: Array.from({ length: count }, (_, k) => line((k + 0.5) / count)) };
}

// ---- the ground ----------------------------------------------------------------------------------------------------------
/** Is some of the street at `s` in this section? */
export const nearby = (axis: Follower, s: number, m = 75) => { const [x, y] = axis.at(s, 0); return x > GX - m && x < GX + SPAN_X + m && y > GY - m && y < GY + SPAN_Y + m; };
export function laying(paint: Kit["paint"], axis: Follower) {
  const { at } = axis;
  /** A strip between two lines along the street. */
  const strip = (a: number, b: number, from: (s: number) => number, to: (s: number) => number, c: number, only?: (o: number) => boolean, step = 4) => { for (let s = a; s < b - 0.01; s += step) if (nearby(axis, s)) { const e = Math.min(b, s + step); paint([at(s, from(s)), at(e, from(e)), at(e, to(e)), at(s, to(s))], c, only); } };
  const line = (a: number, b: number, d: (s: number) => number, w: number, c: number, only?: (o: number) => boolean, step = 4) => strip(a, b, s => d(s) + w / 2, s => d(s) - w / 2, c, only, step);
  return {
    strip, line,
    /** A zebra over the lanes between `lo` and `hi`; and the lines cars stop at, before and after it. */
    zebra(s: number, lo: number, hi: number, stops: number[] = [], long = 3.2) {
      for (let d = lo + 0.7; d < hi - 0.3; d += 1.15) strip(s - long / 2, s + long / 2, () => d + 0.3, () => d - 0.3, C.LINE, tarmac);
      for (const [i, o] of stops.entries()) if (o) { const m = (lo + hi) / 2, a = stops.length > 1 ? (i ? lo + 0.3 : m + 0.4) : lo + 0.3, b = stops.length > 1 && i ? m - 0.4 : hi - 0.3; strip(s + o - 0.2, s + o + 0.2, () => b, () => a, C.LINE, tarmac); }
    },
    /** Broken lines between lanes: `n` of them from `a` to `b`. */
    broken(from: number, to: number, a: (s: number) => number, b: (s: number) => number, n: number) { for (let s = from + 3; s < to - 3; s += 7.6) for (let k = 1; k < n; k++) line(s, s + 3, t => a(t) + ((b(t) - a(t)) * k) / n, 0.22, C.LINE, tarmac, 3); },
  };
}

// ---- what stands on it ---------------------------------------------------------------------------------------------------
const AROUND = Array.from({ length: 8 }, (_, k): P => [Math.cos(k * 0.785), Math.sin(k * 0.785)]);
const CLOTHES = [0xd9482f, 0x2f5f9e, 0xf0ece2, 0x2d3238, 0xe58fa8, 0x3f8f7a, 0xe9b83c, 0x7a3b5a], FOOD = [0xe9b83c, 0xd9482f, 0xf0ece2, 0x4f9a4a, 0xc98b4e];

export function furnishing(kit: Hand, axis: Follower, homes: Home[]) {
  const { add, box, heightAt, classAt, clear, person } = kit, { turn } = builder(kit), { at, way, sd } = axis;
  const shown = (s: number, d = 0) => inKit(...at(s, d)), high = (s: number, d: number) => heightAt(...at(s, d));
  const block = (s: number, d: number, l: number, w: number, b: number, t: number, o: Partial<Prism>) => box(...at(s, d), way(s), l, w, b, t, o);
  const bush = (x: number, y: number, r: number, h: number, seed: number, b = heightAt(x, y)) => add({ k: "tree", x, y, b, r, h, kind: "bush", seed });
  const mine = homes.filter(h => h.p.some(q => { const v = sd(...q); return !!v && Math.abs(v[1]) < 48; }));
  /** The first wall out from the street's middle at `s`: how far, and which way it runs, its face to the right. */
  const front = (s: number, side: number): { d: number; u: P } | undefined => {
    const [x, y] = at(s, 0), [ux, uy] = way(s), nx = -uy * side, ny = ux * side; let best = 46, u: P | undefined;
    for (const { p } of mine) p.forEach((a, i) => { const b = p[(i + 1) % p.length], ex = b[0] - a[0], ey = b[1] - a[1], det = nx * ey - ny * ex; if (Math.abs(det) < 1e-6) return; const t = ((a[0] - x) * ey - (a[1] - y) * ex) / det, v = ((a[0] - x) * ny - (a[1] - y) * nx) / det; if (v >= 0 && v <= 1 && t > 4 && t < best) { const l = Math.hypot(ex, ey), f = ey * -nx - ex * -ny > 0 ? 1 : -1; best = t; u = [(ex / l) * f, (ey / l) * f]; } });
    return u && { d: best * side, u };
  };
  const paved = (x: number, y: number) => { const c = classAt(x, y); return c === C.ASPHALT || c === C.LINE || c === C.WATER || c === C.POND || c === C.SEA || c === C.RAIL; };
  /** A name on a board: how it is written on `l` metres of wall. */
  const written = (name: string, ink: number, l: number, most = 0.46, up = 0.28): Partial<Prism> => { const text = lettered(name), w = breadth(text), cell = Math.min(most, (l - 0.6) / w); return text && cell > 0.2 ? { sign: { text, colours: [ink], cell, rise: most, left: (l - w * cell) / 2, up }, bright: true } : {}; };
  return {
    turn, shown, high, block, bush, front, paved, written,
    /** A shop at a house's foot: glass with its goods, the board with its name, an awning over the pavement. What faces away from the viewer shows only the awning. */
    shop(side: number, [s0, s1, name, board, ink, awning, goods]: Shop) {
      const m = (s0 + s1) / 2, f = front(m, side); if (!f || !shown(m, f.d)) return;
      const [x, y] = at(m, f.d), { u } = f, l = s1 - s0, spot = (a: number, o: number): P => [x + u[0] * a + u[1] * o, y + u[1] * a - u[0] * o], g = heightAt(...spot(0, 1.6)), k = Math.round(m * 7);
      if (awning !== undefined) box(...spot(0, 1.7), u, l - 0.3, 2.2, g + 2.75, g + 3.02, plain(awning, awning));
      if (u[0] < 0.2) return;
      box(...spot(0, 0.2), u, l - 0.2, 0.7, g - 0.4, g + 3.1, plain(0x36434f, 0x8d979c, { neon: 0xa87f45 }));
      const n = Math.max(1, Math.round(l / 1.9)), w = l / n, wares = goods === "food" ? FOOD : CLOTHES;
      for (let i = 0; i < n; i++) { const a = (i + 0.5) * w - l / 2, v = hash(k, i, 971); if (i % 3 === 1) box(...spot(a, 0.62), u, w * 0.6, 0.12, g, g + 2.4, plain(0x8fb0bd, 0x8fb0bd, { neon: 0xe9c27a })); else if (goods === "brides") { box(...spot(a, 0.66), u, w * 0.62, 0.16, g + 0.3, g + 1.2, plain(0xfaf8f2)); box(...spot(a, 0.66), u, w * 0.26, 0.16, g + 1.2, g + 2.1, plain(v < 0.8 ? 0xf6f2ea : 0xd96a7c)); } else box(...spot(a, 0.62), u, w * 0.66, 0.14, g + 0.5, g + 1.3 + v * 0.9, plain(pick(wares, v * 11 % 1))); box(...spot(a - w / 2, 0.62), u, 0.14, 0.16, g, g + 3.1, plain(0xd9d6cc)); }
      box(...spot(0, 0.5), u, l - 0.12, 1.2, g + 3.1, g + 6, plain(board, board, written(name, ink, l - 0.12)));
    },
    /** Tables on the pavement under parasols, or under nothing. */
    tables(s0: number, s1: number, d: number, cloth?: number) {
      for (let s = s0 + 1; s < s1; s += 2.7) for (const o of [-1.15, 1.15]) { const k = Math.round(s * 9 + o), [x, y] = at(s, d + o); if (!inKit(x, y) || paved(x, y) || !clear(x, y, 0.5)) continue; const b = heightAt(x, y); box(x, y, way(s), 0.8, 0.8, b + 0.6, b + 0.72, plain(0xe6ddcc)); for (const e of [-0.75, 0.75]) box(...at(s + e, d + o), way(s), 0.42, 0.42, b, b + 0.85, plain(pick([0x6b4a33, 0x2f5f4a, 0xb0763f], hash(k, 972)))); if (hash(k, 973) < 0.6) person(...at(s + 0.75, d + o + 0.1), k + 54000); }
      if (cloth !== undefined) for (let s = s0 + 1.6; s < s1; s += 3.3) { const [x, y] = at(s, d); if (!inKit(x, y) || paved(x, y)) continue; const b = heightAt(x, y); turn(x, y, [[b, 0.07], [b + 2.3, 0.07]], 0x8d979c); turn(x, y, [[b + 2.25, 1.6], [b + 2.45, 1.55], [b + 3, 0.1]], cloth); }
    },
    /** A trough of grey stone along the kerb: a clipped hedge in it, or a basin with jets. */
    trough(s0: number, s1: number, d: number, water: boolean, wide = 1.5) {
      for (let s = s0; s < s1 - 0.1; s += 3) { const e = Math.min(s1, s + 3), m = (s + e) / 2, [x, y] = at(m, d); if (!inKit(x, y) || paved(x, y)) continue; const g = heightAt(x, y), l = e - s + 0.04; block(m, d, l, wide, g - 0.3, g + 0.72, plain(0x8f9290, 0xb4b6b2)); if (water) { block(m, d, l, wide - 0.5, g + 0.72, g + 0.76, plain(0x4fc9dc, 0x5fd0e0)); for (const o of [-0.9, 0.6]) turn(...at(m + o, d), [[g + 0.7, 0.2], [g + 1.35, 0.16], [g + 1.6, 0.05]], 0xe9fbfd); } else { block(m, d, l, wide - 0.4, g + 0.72, g + 0.78, plain(0x7a5a42, 0x6f8f35)); for (let o = -1.1; o <= 1.2; o += 0.75) if (m + o > s0 && m + o < s1) bush(...at(m + o, d), 0.68, 0.85, Math.round((m + o) * 13), g + 0.55); } }
    },
    /** A traffic light: a post with its lamps, an arm over the road where it has one. */
    signal(s: number, d: number, arm = 0) {
      const [x, y] = at(s, d); if (!inKit(x, y)) return; const b = heightAt(x, y);
      turn(x, y, [[b, 0.13], [b + (arm ? 5.6 : 3.6), 0.1]], 0x4c555b);
      const head = (px: number, py: number, z: number) => { box(px, py, [1, 0], 0.5, 0.5, z, z + 1.45, plain(0x1f2428, 0x2d3338)); for (const [i, c] of [0x39d06a, 0xe9b13c, 0xe5392f].entries()) box(px, py - 0.28, [1, 0], 0.32, 0.1, z + 0.14 + i * 0.42, z + 0.44 + i * 0.42, plain(c, c, { neon: i === 1 ? undefined : c })); };
      head(x, y, b + 2.4);
      if (arm) { const q = at(s, d + arm); add({ k: "limb", from: [x, y, b + 5.5], to: [...q, b + 5.9], r0: 0.1, r1: 0.07, c: 0x4c555b, airy: true, dark: true }); head(...q, b + 4.5); }
    },
    /** A steel lamp with its arm over the road, or a green lantern on the pavement. */
    lamp(s: number, d: number, h: number, arm = 0) {
      const [x, y] = at(s, d); if (!inKit(x, y) || paved(x, y) || !clear(x, y, 0.3)) return; const b = heightAt(x, y); add({ k: "lamp", x, y, b, h, warm: true });
      if (arm) add({ k: "limb", from: [x, y, b + h - 0.4], to: [...at(s, d + arm), b + h + 0.15], r0: 0.09, r1: 0.07, c: 0xb9bfc2, dark: true, airy: true }); else { box(x, y, [1, 0], 0.55, 0.55, b + h - 0.2, b + h + 0.35, plain(0x2f5f4a, 0x2f5f4a)); turn(x, y, [[b, 0.24], [b + 0.7, 0.1]], 0x2f5f4a); }
    },
    /** A shelter with its back to the houses, and whoever waits there; `n`: which way they lie, 1 for growing `d`. */
    shelter(s: number, d: number, n: number) {
      const g = high(s, d); if (!shown(s, d)) return;
      block(s, d + n * 0.8, 5, 0.12, g, g + 2.3, plain(0x9fc3cf, 0x7d99a4)); block(s - 2.5, d, 0.12, 1.5, g, g + 2.3, plain(0x8fb4c2, 0x7d99a4)); block(s + 2.5, d, 0.3, 1.5, g, g + 2.4, plain(0xe9ebea, 0xd9dcdb, { neon: 0xdfeef4 })); block(s, d, 5.4, 2, g + 2.4, g + 2.62, plain(0x4c555b, 0xdfe3e4)); block(s, d + n * 0.4, 3.4, 0.45, g + 0.35, g + 0.5, plain(0x4c6f78, 0x5f8791, { airy: true }));
      for (const o of [-1.5, 0.3, 1.6]) if (hash(Math.round(s + o * 10), 974) < 0.85) person(...at(s + o, d - n * 0.7), Math.round(s + o * 10) + 55000);
    },
    bench(s: number, d: number) { const [x, y] = at(s, d); if (!inKit(x, y) || paved(x, y) || !clear(x, y, 0.8)) return; const b = heightAt(x, y); block(s, d, 1.8, 0.5, b + 0.4, b + 0.52, plain(0x8a5a38, 0xa87048)); block(s, d + 0.26, 1.8, 0.08, b + 0.5, b + 0.95, plain(0x8a5a38, 0xa87048)); for (const e of [-0.7, 0.7]) block(s + e, d, 0.1, 0.45, b, b + 0.42, plain(0x2d3338)); },
    /** Black posts that keep cars off the pavement. */
    bollards(s0: number, s1: number, d: (s: number) => number, step = 3.4) { for (let s = s0; s < s1; s += step) { const [x, y] = at(s, d(s)); if (!inKit(x, y) || paved(x, y)) continue; const b = heightAt(x, y); turn(x, y, [[b, 0.17], [b + 0.62, 0.13], [b + 0.78, 0.15], [b + 0.86, 0.04]], 0x23282c); } },
    /** Whoever walks there: along `d`, `share` of the places taken. */
    walkers(s0: number, s1: number, d0: (s: number) => number, d1: (s: number) => number, share: number, seed: number) { for (let s = s0; s < s1; s += 2.9) { const k = Math.round(s * 3) + seed; if (hash(k, 975) > share) continue; const [x, y] = at(s + hash(k, 976) * 2.4, d0(s) + (d1(s) - d0(s)) * hash(k, 977)); if (inKit(x, y) && clear(x, y, 0.45) && !paved(x, y)) person(x, y, k + 56000); } },
    /** The crowns satellites see. `kind` says what grows at (s, d), or nothing where trees are planted by the street's own lists; `kerbs`: how far the road reaches. */
    grow(trees: Row[], kerbs: (s: number) => P, kind: (s: number, d: number, r: number, z: number) => "leaf" | "pine" | "citrus" | "cypress" | "palm" | undefined, planted: (x: number, y: number) => boolean) {
      for (const [x, y, was] of trees) {
        if (!inKit(x, y) || planted(x, y)) continue;
        const q = sd(x, y), k = Math.round(x * 10 + y * 3), z = hash(k, 978); if (!q) continue;
        let px = x, py = y, r = Math.min(was, 5.4); const [s, d] = q, [hi, lo] = kerbs(s), what = kind(s, d, r, z); if (!what) continue;
        if (d < hi + 1.2 && d > lo - 1.2) { if (d < hi - 5.4 && d > lo + 5.4) continue; [px, py] = at(s, d > (hi + lo) / 2 ? hi + 1.7 : lo - 1.7); }   // a trunk never stands on the road, though its crown may hang over it
        if (paved(px, py) || !clear(px, py, 0.5) || (r < 1.7 && !clear(px, py, 1))) continue;
        while (r > 1.7 && !clear(px, py, r * 0.55)) r *= 0.86;
        while (r > 1.2 && AROUND.some(([u, v]) => { const c = classAt(px + u * (r - 1), py + v * (r - 1)); return c === C.ASPHALT || c === C.LINE; })) r *= 0.88;   // the lanes are seen between the crowns
        const b = heightAt(px, py);
        if (what === "palm") { add({ k: "palm", x: px, y: py, b, h: 6.5 + z * 3, r: 2.4, seed: k }); continue; }
        if (r < 1.25) { bush(px, py, Math.max(0.7, r), r * 1.3, k); continue; }
        if (what === "cypress") r = Math.min(r, 1.3);
        add({ k: "tree", x: px, y: py, b, r, h: r * (what === "pine" ? 2.3 : what === "cypress" ? 5.4 : 1.55) + (r > 2 ? 1.9 : 0.7), kind: what, seed: k });
      }
    },
    /** A row of orange trees or other small ones. */
    row(list: number[], d: (s: number) => number, r: number, kind: "citrus" | "leaf" = "citrus", up = 0) { for (const s of list) { const [x, y] = at(s, d(s)); if (!inKit(x, y) || paved(x, y)) continue; const k = Math.round(s * 11 + d(s)), q = r * (0.86 + hash(k, 979) * 0.28); add({ k: "tree", x, y, b: heightAt(x, y) + up, r: q, h: q * 1.5 + 1.5, kind, seed: k }); } },
    /** A house of which so far only the floors stand. */
    skeleton(p: P[], floors: number, h: number, infill: number) {
      const g = Math.min(...p.map(q => heightAt(...q))), concrete = plain(0xb3ada2, 0xc4beb2);
      for (let k = 0; k <= floors; k++) add({ k: "prism", pts: p, b: g + k * h - (k ? 0.3 : 1), t: g + k * h + 0.05, wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0xb3ada2, rc: 0xc4beb2, seed: k, slope: 0, floor: 3, shop: false });
      p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = Math.max(1, Math.round(l / 4.4)); for (let j = 0; j < n; j++) for (let k = 0; k < floors; k++) { const t = (l * j) / n + 0.35, x = a[0] + u[0] * t - u[1] * 0.4, y = a[1] + u[1] * t + u[0] * 0.4; box(x, y, u, 0.6, 0.6, g + k * h, g + (k + 1) * h - 0.3, concrete); if (hash(i * 40 + j, k, 980) < infill) box(x + (u[0] * l) / n / 2, y + (u[1] * l) / n / 2, u, l / n - 0.6, 0.3, g + k * h, g + k * h + 1.2 + (hash(i * 40 + j, k, 981) < 0.6 ? 1.4 : 0), plain(0xb8674a, 0xc27a5c)); } });
      // on the topmost floor the next one's columns, their iron sticking out, and stacks of brick and timber
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]), top = g + floors * h, inner = offset(p, -1.2); for (let x = Math.min(...xs) + 2; x < Math.max(...xs); x += 4.6) for (let y = Math.min(...ys) + 2; y < Math.max(...ys); y += 4.6) { if (!inside(inner, x, y)) continue; const v = hash(Math.round(x * 3), Math.round(y * 3), 982); box(x, y, [1, 0], 0.6, 0.6, top, top + 1 + v * 1.8, concrete); turn(x, y, [[top + 1 + v * 1.8, 0.16], [top + 2 + v * 1.8, 0.12]], 0x8a4a34); if (v < 0.24) box(x + 2, y + 1.6, [0.8, 0.6], 2.2, 1.3, top, top + 1, plain(v < 0.12 ? 0xb8674a : 0xb98a52, v < 0.12 ? 0xc8785a : 0xcfa468)); }
    },
  };
}
/** A table's second column at `s`. */
export const at1 = (t: Row[]) => (s: number) => along(t, s, 1);
