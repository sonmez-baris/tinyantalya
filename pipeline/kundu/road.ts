// Lara Caddesi, the road the hotels of Kundu lie along: from the roundabout before Miracle to the bridge over the river, measured on
// satellite images straightened along the middle. `t` runs from the west; `d` is how far to the left, inland.
import type { Kit } from "../build.ts";
import { GX, GY, TH, TW, type P } from "../geo.ts";
import { hash } from "../grid.ts";
import { pick } from "../props.ts";
import { C } from "../shapes.ts";
import { arc, here, type Stage } from "./resort.ts";

/** From one roundabout to the next. axis: [x, y, how far the middles of the two carriageways are apart]; median: where it begins and ends; paths: brick paths
 * across it, those of `zebras` with stripes on the road; south, north: where there is room to stop beside the lanes; green: lawn between the road and the pavement. */
const STRETCHES: { axis: [number, number, number][]; median: P; paths: number[]; zebras: number[]; south: P[]; north: P[]; green: P[] }[] = [
  { axis: [[13334.3, 4464.9, 19.7], [13357.2, 4474.5, 15], [13374.3, 4482.5, 13.7], [13525.4, 4560.2, 11.6], [13637.4, 4615.8, 12.5], [13674.2, 4632.6, 11.9], [13707.5, 4644.5, 11.5], [13731.8, 4651.6, 10.9], [13765.8, 4659.9, 11.8], [13794.6, 4666.8, 14.6], [13823.3, 4672.9, 20.2], [13847.1, 4679.5, 23.4]], median: [4, 543], paths: [318, 533], zebras: [318], south: [[115, 555]], north: [], green: [[180, 275], [345, 520]] },
  { axis: [[13849.1, 4680, 23.4], [13869.7, 4685.1, 20.9], [13889.4, 4689, 16.7], [13903.2, 4692, 14.7], [13922.4, 4696.5, 13.2], [14014.2, 4720.1, 11.5], [14437.6, 4819.9, 12.3], [14481, 4829.8, 14.6], [14519.2, 4839.6, 20.3], [14532.7, 4842.9, 23.8]], median: [14, 704], paths: [20, 178, 518, 690], zebras: [178, 518], south: [[0, 700]], north: [[168, 470]], green: [[430, 610]] },
  { axis: [[14561.1, 4850.5, 22.9], [14580, 4855, 19.5], [14623.8, 4865, 13.7], [14642.2, 4869.8, 11.9], [14659.7, 4877, 11.4], [14676, 4887.1, 11], [15071.7, 5183.8, 11.6], [15087.3, 5196, 12.7], [15106.3, 5211.4, 15.4], [15128.8, 5230.1, 20.8], [15140.2, 5239.4, 24.5]], median: [6, 706], paths: [8, 182, 432, 697], zebras: [182, 432], south: [[20, 640]], north: [[0, 95]], green: [[95, 180], [186, 370], [390, 405], [446, 540], [560, 638], [645, 700]] },
  { axis: [[15158.5, 5257, 23.8], [15189.8, 5288, 15.7], [15213.6, 5313.1, 12.2], [15230.7, 5330.9, 11], [15285, 5389.6, 10], [15352.6, 5463.2, 9.4], [15389.4, 5504, 10.5], [15426, 5544.4, 14.8], [15445.2, 5566.4, 19.7]], median: [7, 417], paths: [14, 168, 405], zebras: [168], south: [[0, 100], [110, 262]], north: [[0, 90]], green: [[95, 185], [200, 275], [290, 420]] },
  { axis: [[15456.2, 5578.2, 21.3], [15473.3, 5596, 19.5], [15486.2, 5611.1, 17.4], [15506, 5633.5, 11.7], [15526.6, 5654.8, 9.9], [15615.8, 5749.3, 9.1], [15677.9, 5814.5, 10.3], [15778.8, 5918.8, 10.2], [15801.5, 5939, 10.6], [15818, 5951.3, 10.9], [15840.1, 5964.3, 11.3], [15863.6, 5974.7, 11.3], [15882.9, 5981.1, 11], [15913.1, 5986.8, 10.6], [15938.5, 5989.1, 10.9], [16018.2, 5989.8, 13], [16082.3, 5991, 23.1]], median: [11, 779], paths: [18, 377, 767], zebras: [377], south: [[640, 780]], north: [[0, 60], [640, 785]], green: [[90, 154], [162, 226], [240, 305], [325, 375], [380, 620]] },
  { axis: [[16096.9, 5990.4, 23.9], [16116.8, 5988.9, 19.3], [16130.4, 5988.7, 15.5], [16150, 5989.1, 11.7], [16164.5, 5989.3, 10.2], [16194.5, 5990.1, 9.1], [16314.3, 5990.9, 10], [16333.7, 5992.4, 10], [16342.5, 5994.6, 9.9], [16354.7, 6000.5, 9.9], [16361.7, 6006.2, 9.9], [16367.7, 6013, 9.9], [16372.4, 6020.8, 9.9], [16375.6, 6029.2, 9.9], [16377.4, 6038.2, 10], [16377.9, 6052.6, 10], [16378.3, 6147.6, 10], [16379.9, 6177.9, 10], [16386, 6223, 10], [16393.8, 6262.3, 10], [16399, 6281.7, 11.6]], median: [9, 562], paths: [16, 472], zebras: [472], south: [[0, 170]], north: [[0, 95]], green: [[265, 405]] },
];
/** The islands in the middle of the roundabouts, and what stands on them. */
const ISLANDS: { at: P; r: number; what: "palms" | "frame" | "shrubs" | "cypresses" | "stones" | "spire" }[] = [
  { at: [13323.5, 4458.7], r: 9.6, what: "palms" }, { at: [13847, 4679], r: 7.8, what: "frame" }, { at: [14548.6, 4846.6], r: 9.4, what: "shrubs" },
  { at: [15150.5, 5247.6], r: 8.8, what: "cypresses" }, { at: [15451.7, 5573.3], r: 8.5, what: "stones" }, { at: [16091.8, 5991.3], r: 8.2, what: "spire" },
];
const LANES = 3.7, BAY = 4.6;

/** The axis every two metres: [x, y, dx, dy, half the median, t]. */
const LINES = STRETCHES.map(({ axis }) => {
  const out: [number, number, number, number, number, number][] = []; let t = 0, next = 0;
  for (let i = 0; i + 1 < axis.length; i++) { const [a, b] = [axis[i], axis[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[0] - a[0]) / l, v = (b[1] - a[1]) / l; for (; next <= t + l; next += 2) { const f = (next - t) / l; out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, u, v, (a[2] + (b[2] - a[2]) * f) / 2 - LANES, next]); } t += l; }
  return out;
}), NEAR = LINES.map(l => here(l.map((q): P => [q[0], q[1]])));
const within = (l: P[], t: number) => l.some(([a, b]) => t >= a && t <= b);
const point = (k: number, t: number, d: number): P => { const l = LINES[k], [x, y, u, v] = l[Math.max(0, Math.min(l.length - 1, Math.round(t / 2)))], e = t - Math.round(t / 2) * 2; return [x + u * e - v * d, y + v * e + u * d]; };
const half = (k: number, t: number) => LINES[k][Math.max(0, Math.min(LINES[k].length - 1, Math.round(t / 2)))][4];
/** Where the tarmac ends on either side. */
const edge = (k: number, t: number, side: 1 | -1) => half(k, t) + 2 * LANES + (within(side > 0 ? STRETCHES[k].north : STRETCHES[k].south, t) ? BAY : 0);

/** On this road, or just beside it? */
export const tourismRoad = (x: number, y: number) => LINES.some((l, k) => NEAR[k] && l.some(q => Math.abs(q[0] - x) < 20 && Math.hypot(q[0] - x, q[1] - y) < 17));

export function roadGround(paint: Kit["paint"], ter: Float32Array) {
  const cell = (x: number, y: number) => { const ix = Math.round(x - GX), iy = Math.round(y - GY); return ix >= 0 && iy >= 0 && ix < TW && iy < TH ? iy * TW + ix : -1; };
  LINES.forEach((l, k) => {
    if (!NEAR[k]) return;
    // one level from kerb to kerb, also where the creek passes under it
    let rise = l.map(q => Math.max(...[1, -1].map(e => { const [x, y] = point(k, q[5], e * (q[4] + LANES)), i = cell(x, y); return i < 0 ? 0 : ter[i]; })));
    for (let n = 0; n < 12; n++) rise = rise.map((h, i) => (rise[Math.max(0, i - 1)] + 2 * h + rise[Math.min(rise.length - 1, i + 1)]) / 4);
    l.forEach((q, i) => { for (let e = 0; e < 2; e++) for (let d = -edge(k, q[5], -1) - 2; d <= edge(k, q[5], 1) + 2; d += 0.7) { const j = cell(...point(k, q[5] + e, d)); if (j >= 0 && rise[i] > 0) ter[j] = rise[i]; } });
    const { median, paths, zebras, north, south, green } = STRETCHES[k], strip = (t0: number, t1: number, lo: (t: number) => number, hi: (t: number) => number, c: number, on?: (o: number) => boolean) => { for (let t = t0; t < t1; t += 2) { const e = Math.min(t + 2, t1); paint([point(k, t, lo(t)), point(k, e, lo(e)), point(k, e, hi(e)), point(k, t, hi(t))], c, on); } }, end = l.at(-1)![5];
    const free = (o: number) => o !== C.ASPHALT && o !== C.LINE && o !== C.TARMAC && o !== C.RIVER;
    for (const s of [1, -1] as const) { strip(0, end, t => s * edge(k, t, s), t => s * (edge(k, t, s) + 2.6), C.SIDEWALK, free); }
    for (const [a, b] of green) { strip(a, b, t => edge(k, t, 1) + 0.4, t => edge(k, t, 1) + 5, C.LAWN, free); strip(a, b, t => edge(k, t, 1) + 5, t => edge(k, t, 1) + 8, C.SIDEWALK, free); }
    strip(0, end, t => -edge(k, t, -1), t => edge(k, t, 1), C.ASPHALT);
    strip(median[0], median[1], t => -half(k, t), t => half(k, t), C.SIDEWALK); strip(median[0] + 0.5, median[1] - 0.5, t => 0.4 - half(k, t), t => half(k, t) - 0.4, C.LAWN);
    for (const t of paths) strip(t - 1.6, t + 1.6, e => 0.2 - half(k, e), e => half(k, e) - 0.2, C.TERRACE);
    for (const s of [1, -1]) {
      strip(median[0], median[1], t => s * (half(k, t) + 0.35), t => s * (half(k, t) + 0.6), C.LINE);
      for (let t = 4; t < end - 4; t += 9) strip(t, t + 3.4, e => s * (half(k, e) + LANES - 0.13), e => s * (half(k, e) + LANES + 0.13), C.LINE);
      for (const [a, b] of s > 0 ? north : south) for (let t = a; t < b; t += 3) strip(t, t + 1.6, e => s * (half(k, e) + 2 * LANES - 0.12), e => s * (half(k, e) + 2 * LANES + 0.12), C.LINE);
      for (const t of zebras) for (let d = 0.9; d < 2 * LANES; d += 1.15) strip(t - 1.7, t + 1.7, e => s * (half(k, e) + d - 0.3), e => s * (half(k, e) + d + 0.3), C.LINE);
    }
  });
  for (const { at, r, what } of ISLANDS) if (here([at])) { paint(arc(at, r + 0.6, 0, 360, 40), C.SIDEWALK); paint(arc(at, r, 0, 360, 40), C.LAWN); if (what === "shrubs" || what === "stones") paint(arc(at, r * 0.42, 0, 360, 24), C.BEDS); if (what === "frame" || what === "spire") paint(arc(at, 2.6, 45, 405, what === "frame" ? 4 : 3), C.KORDON); }
}

/** `trees`: the crowns satellites saw, [x, y, r]; `taken`: ground that somebody else plants. */
export function roadShapes(s: Stage, trees: number[][], taken: (x: number, y: number) => boolean) {
  const { car, coach, tree, palm, lamp, turn, rod, box, plain, heightAt, on, clear, classAt } = s;
  LINES.forEach((l, k) => {
    if (!NEAR[k]) return;
    const { median, paths, south, north } = STRETCHES[k];
    for (let t = median[0] + 6; t < median[1] - 5; t += k === 2 || k === 3 ? 10 : 7.6) if (!paths.some(p => Math.abs(p - t) < 3)) tree(point(k, t, 0.5 * (hash(k, t, 2401) - 0.5)), 0.75 + hash(k, t, 2402) * 0.35, hash(k, t, 2403) < 0.12 ? "leaf" : "citrus", Math.round(t) + k * 1000, 2.3 + hash(k, t, 2404) * 0.8);
    for (let t = median[0] + 12; t < median[1]; t += 34) { const q = point(k, t, 0), [x, y] = q; if (!on(q)) continue; const z = heightAt(x, y), u = l[Math.round(t / 2)]; rod(q, z, q, z + 9.4, 0.13, 0xb9bfc2); for (const e of [-1, 1]) { const o: P = [x - u[3] * 2.4 * e, y + u[2] * 2.4 * e]; rod(q, z + 9.2, o, z + 9.7, 0.07, 0xb9bfc2); s.add({ k: "lamp", x: o[0], y: o[1], b: z + 9, h: 0.6, warm: true }); } }
    for (const [d, side] of [[south, -1], [north, 1]] as const) for (const [a, b] of d) for (let t = a + 5; t < b - 6; ) {
      const v = hash(k * 2 + (side > 0 ? 1 : 0), t, 2405), long = v < 0.05 ? 12 : v < 0.3 ? 6.4 : 4.6, seed = Math.round(t * 3) + k * 5000, q = point(k, t + long / 2, side * (half(k, t) + 2 * LANES + BAY / 2 + 0.3)), u = l[Math.min(l.length - 1, Math.round(t / 2))];
      if (hash(seed, 2406) < (side > 0 ? 0.3 : 0.6) && on(q) && clear(...q, 1.6) && !STRETCHES[k].zebras.some(z => Math.abs(z - t) < 9)) { const to: P = [-u[2] * side, -u[3] * side]; if (long > 6) coach(...q, to, long, pick([0xf4f4f0, 0xe9ecee, 0xd9dfe3], hash(seed, 2407))); else car(...q, to, seed, v > 0.8 ? 0xf0b81f : undefined); }
      t += long + 1.6;
    }
  });
  for (const [x, y, r] of trees) if (!taken(x, y) && tourismRoad(x, y) && classAt(x, y) !== C.ASPHALT && classAt(x, y) !== C.LINE && classAt(x, y) !== C.TARMAC && classAt(x, y) !== C.RIVER && clear(x, y, 0.8)) tree([x, y], Math.min(r, 2.6), "leaf", Math.round(x * 3 + y));
  for (const { at, r, what } of ISLANDS) {
    if (!on(at)) continue;
    const [x, y] = at, z = heightAt(x, y);
    for (const a of [0.8, 3.9]) lamp([x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1)], 7);
    if (what === "palms") { for (const [a, b, h] of [[-2, 1, 8], [1.4, 2, 9.5], [2.6, -1.2, 7]]) palm([x + a, y + b], h); for (let i = 0; i < 6; i++) turn(x + Math.cos(i) * 2.6, y - 2 + Math.sin(i), [[z, 0.9], [z + 0.6, 0.7], [z + 0.9, 0.1]], 0xd9d2c4); }
    else if (what === "cypresses") { tree([x - 3.6, y + 0.6], 1.6, "cypress", 3, 12); tree([x + 1.6, y + 3.4], 1.5, "cypress", 4, 11); }
    else if (what === "shrubs") for (let i = 0; i < 14; i++) tree([x + Math.cos(i * 2.4) * (0.9 + i * 0.22), y + Math.sin(i * 2.4) * (0.9 + i * 0.2)], 0.9, "bush", i + 60);
    else if (what === "stones") for (let i = 0; i < 12; i++) box(x - 3 + (i % 4) * 2, y - 2 + Math.floor(i / 4) * 2, [0.866, 0.5], 1.3, 1.3, z, z + 0.7 + hash(i, 2408) * 2, plain(0xe3e2dc, 0xf4f3ee));
    else { const n = what === "frame" ? 4 : 3, p = arc(at, 2.6, 45, 405, n).slice(0, n); for (const q of p) rod(q, z, at, z + 7, 0.16, 0xd9dcdb); p.forEach((q, i) => rod(q, z + 0.3, p[(i + 1) % n], z + 0.3, 0.14, 0xd9dcdb)); }
  }
}
