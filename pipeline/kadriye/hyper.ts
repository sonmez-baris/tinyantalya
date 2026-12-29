// The north-west strip of Adventure Land with its two coasters: the Hyper Coaster (Mack Rides 2018, 1,273 m, 61 m, a loop round the lift hill and a zero-g
// roll; blue lattice on green tubes) and the Family Coaster (Gerstlauer 360: orange track on rusty brown columns, a little steam train).
// Measured from the satellite picture of 2026: a point h m up stands 0.65 h up the picture and its shadow lies 1.08 h left and 1.08 h up, which gives the
// lift, the loop and the hills; the order of the elements and what stands under them from two on-ride films, the photographs `hyper` and `familyc`, and
// the park's drawn map.
import type { P } from "../geo.ts";
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import { hash, inside, walk } from "../grid.ts";
import { pick } from "../props.ts";
import { C, Roof } from "../shapes.ts";
import { left, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { type P3, parkKit, type Rail } from "./kit.ts";
import { ZONES } from "./zones.ts";

const BLUE = 0x2a6cc9, SPINE = 0x1d4f9e, GREEN = 0x2f8f5b, RED = 0xd9592d, RUST = 0x8a4b3a, FOOT = 0xe8e5dc;

// ---- the Hyper Coaster's circuit: x, y, height, lean to the right ----
/** The vertical loop, 45 m high: entered south-west, the lift goes through it, out 3.5 m to the south-east of where it began. */
const LOOP = { c: [23142, 12667] as P, u: [-0.707, -0.707] as P, rx: 19, rz: 22.5, z: 2.2, shift: 3.5 };
const loopPoints = (n = 20): Rail[] => Array.from({ length: n + 1 }, (_, k): Rail => {
  const { c, u, rx, rz, z, shift } = LOOP, a = (k / n) * 6.2832, f = Math.sin(a) * rx, s = (shift * k) / n, up = -Math.sin(a) * rz;
  return [c[0] + u[0] * f - u[1] * s, c[1] + u[1] * f + u[0] * s, z + rz * (1 - Math.cos(a)), u[0] * up, u[1] * up, Math.cos(a) * rx];
});
/** Station and lift: north-east, 39 degrees up to the crest at 62 m. */
const LIFT: Rail[] = [[23097, 12633, 2.4], [23108, 12644, 2.4], [23117, 12653, 3.5], [23121.7, 12655.3, 7.9], [23138.2, 12663.3, 23.1], [23156, 12671.8, 39.5], [23171.3, 12679.1, 53.6], [23181, 12684, 62]];
/** Over the crest into the twisting drop, which turns left through half a circle to the loop. */
const DROP: Rail[] = [[23187, 12689, 60, -20], [23191, 12695, 52, -45], [23190, 12701, 42, -65], [23184, 12704, 31, -65], [23176, 12702, 21, -55], [23167, 12695, 11, -35], [23158, 12686, 4.5, -10], [23150, 12676, 2.6]];
/** Out: three great airtime hills to the south-east (39, 30, 24 m). */
const OUT: Rail[] = [[23139, 12658, 4, -30], [23136.5, 12649, 8, -20], [23135.5, 12639, 14], [23135.5, 12626, 26], [23136, 12612, 35], [23136, 12597, 39], [23136.5, 12582, 37], [23137, 12567, 28], [23137, 12552, 15], [23137, 12541, 6], [23137.5, 12531, 3.5, -20],
  [23146, 12520, 9, -20], [23155.5, 12508, 21], [23165.5, 12494.5, 30], [23174.5, 12481.5, 27], [23183, 12468, 15], [23190, 12456, 6], [23197, 12445, 9], [23204, 12434, 19], [23211, 12423, 24], [23218, 12413, 20], [23226, 12405, 14, 30]];
/** The tall over-banked turn at the far end, 30 m up. */
const TURN: Rail[] = [[23236, 12397, 19, 65], [23246, 12390, 26, 90], [23253, 12381, 30, 100], [23252, 12371, 27, 100], [23244, 12366, 20, 85], [23234, 12372, 11, 50]];
/** A point of a roll: the rails swing round the riders' hearts, `lean` degrees round, the track heading north-west. */
const rolled = (x: number, y: number, z: number, lean: number): Rail => { const w = (lean * Math.PI) / 180, s = -Math.sin(w) * 2.2; return [x + s * 0.82, y + s * 0.57, z + (1 - Math.cos(w)) * 1.4, lean]; };
/** Back: a zero-g roll, two smaller hills, then under the first hill to the other side. */
const BACK: Rail[] = [[23224, 12382, 4, 15], [23215, 12393, 4.5, 0], rolled(23208, 12403, 10, 45), rolled(23201, 12413, 17, 115), rolled(23194, 12423, 20, 180), rolled(23187, 12433, 18.5, 245), rolled(23181, 12443, 12, 315), [23175, 12453, 7, 360],
  [23169, 12462, 14, 360], [23163, 12472, 18, 360], [23157, 12482, 14, 360], [23152, 12491, 7, 360], [23148.5, 12500, 11, 360], [23146.5, 12511, 11, 360], [23145.5, 12522, 3, 360], [23143, 12537, 2.6, 330], [23138, 12552, 4, 320], [23129, 12561, 5, 330]];
/** The ground-hugging helix in the meadow, clockwise, and the brake run up the west side into the station. */
const HELIX: Rail[] = [[23118, 12554, 5, 400], [23105, 12545, 6, 405], [23093, 12552, 6.6, 410], [23088, 12567, 6.8, 405], [23089, 12587, 6, 405], [23096, 12602, 5, 410], [23107, 12608, 5, 410], [23116, 12598, 4, 410], [23118, 12581, 4, 405],
  [23115, 12562, 3.5, 405], [23105, 12549, 3, 405], [23094, 12551, 3, 405], [23085.5, 12565, 3, 385], [23083, 12585, 2.6, 360], [23082, 12603, 2.5, 370], [23084.5, 12618, 2.4, 380], [23090, 12627, 2.4, 365], [23097, 12633, 2.4, 360]];
const SMOOTH = 5, loopAt = LIFT.length + DROP.length, HYPER: Rail[] = [...LIFT, ...DROP, ...loopPoints(), ...OUT, ...TURN, ...BACK, ...HELIX], backAt = HYPER.length - BACK.length - HELIX.length;

// ---- the Family Coaster: out of the station house in the village, up the lift, down through three rings and back ----
const FAMILY: [number, number, number][] = [[23167, 12515, 2.2], [23169, 12507, 4], [23173, 12498, 8], [23177, 12488, 12], [23181, 12484, 13], [23186, 12483.5, 12.5], [23189.5, 12488, 12], [23189.5, 12494, 11], [23185, 12498, 10], [23180, 12497, 9.5], [23177.5, 12492, 8],
  [23179, 12486, 7.5], [23183, 12481, 7], [23188, 12474, 7], [23193, 12465, 6], [23200, 12461, 7.5], [23208, 12462, 7], [23214.5, 12458, 8], [23216, 12450, 8], [23214.5, 12443, 8], [23219, 12440, 7], [23222.5, 12434, 6], [23220, 12428, 5.5], [23213.5, 12427, 5], [23208, 12431, 5], [23208, 12438, 5],
  [23206, 12444, 4.5], [23200, 12443.5, 4], [23198.5, 12447, 3.5], [23198, 12454, 3], [23199, 12459.5, 3], [23201, 12464, 3.2], [23199, 12469, 3.4], [23194, 12472, 3.4], [23187, 12470.5, 3], [23181.5, 12472.5, 5], [23178.5, 12478, 4], [23177.5, 12486, 3], [23176, 12494, 2.5], [23174, 12503, 2.5], [23172, 12510, 2.2], [23170, 12516, 2.2]];
/** Lean into each bend, as sharply as it turns. */
const banked = (l: [number, number, number][]): Rail[] => l.map((q, i): Rail => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], t = Math.atan2(b[1] - q[1], b[0] - q[0]) - Math.atan2(q[1] - a[1], q[0] - a[0]), d = Math.atan2(Math.sin(t), Math.cos(t)); return [q[0], q[1], q[2], Math.max(-40, Math.min(40, -d * 38))]; });

// ---- what stands and lies on the ground ----
/** The sand yard north of the station, up to the painted wall on the park's edge. */
const YARD: P[] = [[23104, 12662], [23120, 12658], [23140, 12678], [23146, 12712], [23139, 12733], [23112, 12692]];
const PATHS: { l: P[]; w: number; edge?: boolean }[] = [
  { l: [[23103.5, 12597], [23104, 12566]], w: 3.4 },
  { l: [[23106, 12559], [23118, 12546], [23131, 12532], [23141, 12522]], w: 3.6, edge: true },
  { l: [[23101, 12561], [23088, 12558], [23071, 12553]], w: 3.2 },
  { l: [[23140, 12529], [23149, 12522], [23156, 12509], [23161, 12495], [23167, 12479], [23175, 12463], [23185, 12453], [23199, 12449]], w: 3.8, edge: true },
  { l: [[23067, 12623], [23082, 12633], [23096, 12646]], w: 3.6 },
  { l: [[23227, 12438], [23240, 12420], [23258, 12394]], w: 3 }, { l: [[23150, 12529], [23166, 12512]], w: 3 },
];
/** The hut roofs, the sheds and halls: also what no crown may stand on. */
const HALLS: { p: P[]; h: number }[] = [
  { p: [[23060, 12643], [23063.5, 12639], [23081.5, 12655], [23078, 12659]], h: 3.6 },
  { p: [[23083, 12647], [23087, 12644.5], [23090.5, 12650], [23086.5, 12652.5]], h: 3 },
  { p: [[23090, 12652], [23094.5, 12649], [23098, 12654.5], [23093.5, 12657]], h: 3 },
  { p: [[23095.5, 12658], [23103, 12654.5], [23105, 12658.5], [23097.5, 12662.5]], h: 2.8 },
  { p: [[23115.4, 12527.6], [23133.4, 12504], [23140.4, 12509.6], [23122.4, 12533]], h: 4.4 },
  { p: [[23121, 12579], [23141, 12576], [23143, 12593], [23123, 12596]], h: 4.4 },
];
/** The station house: its middle, the way the track runs through it, length and width. */
const STATION = { c: [23109.5, 12636.5] as P, u: [0.776, 0.631] as P, l: 21, w: 16 };
const SHEDS: P[][] = [rect(STATION.c, STATION.u, STATION.l + 1, STATION.w + 1), ...HALLS.map(h => h.p), [[23107, 12628], [23113, 12630], [23136, 12608], [23128, 12599]]];

/** How far a point is from a line. */
const off = (l: readonly (readonly number[])[], x: number, y: number, low = Infinity) => { let best = Infinity; for (let i = 0; i + 1 < l.length; i++) { if (l[i][2] > low) continue; const ax = l[i][0], ay = l[i][1], dx = l[i + 1][0] - ax, dy = l[i + 1][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return best; };
const onPath = (x: number, y: number, m: number) => PATHS.some(p => off(p.l, x, y) < p.w / 2 + m);

// ---- drawing ----
/** A white concrete block under the foot of a support. */
const footing = (s: Stage, x: number, y: number, size = 1.5) => { if (s.on([x, y]) && !SHEDS.some(p => inside(p, x, y))) s.box(x, y, [0.707, 0.707], size, size, s.heightAt(x, y), s.heightAt(x, y) + 0.45, plain(0xd7d3c8, FOOT)); };

function hyperCoaster(s: Stage) {
  const k = parkKit(s), { bar } = k, g = s.heightAt(23120, 12600);
  const pts = k.coaster(HYPER, { rail: BLUE, spine: SPINE, beam: "lattice", gauge: 1.5, deep: 1.25, r: 0.2, neon: 0x3f7fe0, smooth: SMOOTH });
  const at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const along = (i: number): P => unit([at(i - 2)[0], at(i - 2)[1]], [at(i + 2)[0], at(i + 2)[1]]);
  /** A tube from the track to the ground, with its footing. */
  const strut = (q: P3, x: number, y: number, r: number) => { bar(q, [x, y, g - 0.3], r, GREEN); footing(s, x, y, 1.3 + r); };
  /** A bent under the track at point i: a pair of legs spread across it, taller ones braced and with a third leg along it. */
  const bent = (i: number, back = 0) => {
    const p = at(i), h = p[2] - g; if (h < 1.6) return;
    const t = along(i), n = left(t), q: P3 = [p[0], p[1], p[2] - 1.2];
    if (h < 7) { strut(q, p[0], p[1], 0.3); return; }
    // a foot that would come down through a roof stands farther out, so that the leg clears it
    const wide = 2 + h * 0.2, r = 0.3 + h * 0.005, feet = [-1, 1].map((e): P => { const out = [1, 1.4, 1.8, 2.2].find(k => !SHEDS.some(q => inside(q, p[0] + n[0] * e * wide * k, p[1] + n[1] * e * wide * k))) ?? 1; return [p[0] + n[0] * e * wide * out, p[1] + n[1] * e * wide * out]; });
    for (const [j, f] of feet.entries()) if (h > 22 && j === 0) strut(q, p[0] + n[0] * 0.8 * (j ? 1 : -1), p[1] + n[1] * 0.8 * (j ? 1 : -1), r); else strut(q, f[0], f[1], r);
    if (h > 16) for (const v of h > 34 ? [0.34, 0.64] : [0.5]) bar([p[0] + (feet[0][0] - p[0]) * (h > 22 ? 0.1 : 1) * (1 - v), p[1] + (feet[0][1] - p[1]) * (h > 22 ? 0.1 : 1) * (1 - v), g + h * v], [p[0] + (feet[1][0] - p[0]) * (1 - v), p[1] + (feet[1][1] - p[1]) * (1 - v), g + h * v], r * 0.6, GREEN);
    if (back) strut(q, p[0] + t[0] * back, p[1] + t[1] * back, r * 0.9);
  };
  const ci = (i: number) => i * SMOOTH;
  // the station end and the lift: a few great bents, the two thin columns under the crest
  for (const i of [ci(3) + 1, ci(4), ci(5)]) bent(i, i > ci(4) - 1 ? -(at(i)[2] - g) * 0.22 : 0);
  for (const i of [ci(6) + 2, ci(7)]) bent(i);
  // the drop
  for (const i of [ci(8) + 2, ci(10), ci(11) + 2, ci(13), ci(14) + 2]) bent(i);
  // the loop: props leaning outwards at both its sides, nothing over the top
  for (const [frac, len] of [[0.17, 13], [0.3, 17], [0.7, 17], [0.83, 13]]) {
    const i = ci(loopAt) + Math.round(frac * 20 * SMOOTH), p = at(i), side = frac < 0.5 ? 1 : -1, n = left(LOOP.u);
    for (const e of [-1, 1]) strut([p[0], p[1], p[2]], p[0] + LOOP.u[0] * side * len * 0.55 + n[0] * e * (1.6 + len * 0.22), p[1] + LOOP.u[1] * side * len * 0.55 + n[1] * e * (1.6 + len * 0.22), 0.42);
    bar([p[0], p[1], p[2]], [p[0] + LOOP.u[0] * side * len * 0.27, p[1] + LOOP.u[1] * side * len * 0.27, g + (p[2] - g) * 0.5], 0.24, GREEN);
  }
  for (const frac of [0.07, 0.93]) bent(ci(loopAt) + Math.round(frac * 20 * SMOOTH));
  // the rest: a bent every dozen metres, closer where the track is low; the roll is held from its two ends
  const roll = [ci(backAt + 1) + 3, ci(backAt + 7)];
  let run = 0;
  for (let i = ci(loopAt + 21); i + 1 < ci(HYPER.length - 3); i++) {
    const p = at(i), h = p[2] - g; run += Math.hypot(at(i + 1)[0] - p[0], at(i + 1)[1] - p[1]);
    if (run < (h < 7 ? 6 : 8 + h * 0.18) || (i > roll[0] && i < roll[1])) continue;
    run = 0; bent(i, h > 27 ? (at(i + 3)[2] > at(i - 3)[2] ? 1 : -1) * h * 0.2 : 0);
  }
  // the zero-g roll's two tall A-frames, standing beside it
  for (const [c, side] of [[backAt + 3, 1], [backAt + 5, -1]]) {
    const i = ci(c), p = at(i), t = along(i), n = left(t), top: P3 = [p[0] + n[0] * side * 2.6, p[1] + n[1] * side * 2.6, p[2] + 0.5];
    for (const e of [-1, 1]) strut(top, p[0] + n[0] * side * 9 + t[0] * e * 4.5, p[1] + n[1] * side * 9 + t[1] * e * 4.5, 0.45);
    bar(top, [p[0], p[1], p[2] - 0.6], 0.3, GREEN);
  }
  // the outer legs of the far turn, which lean against it from outside
  for (const c of [1, 2, 3, 4]) { const i = ci(HYPER.length - HELIX.length - BACK.length - TURN.length + c), p = at(i), out = unit([23236, 12381], [p[0], p[1]]); strut([p[0], p[1], p[2]], p[0] + out[0] * (p[2] - g) * 0.3, p[1] + out[1] * (p[2] - g) * 0.3, 0.45); }
  // the lift's stair on its north-west side, with a railing; the two landings hung under the crest and the lightning rod on it
  const nw = left(unit([23117, 12653], [23181, 12684]));
  for (let i = ci(2); i < ci(7); i++) {
    const p = at(i), q = at(i + 1), side = (v: P3, e: number, up: number): P3 => [v[0] + nw[0] * e, v[1] + nw[1] * e, v[2] + up];
    bar(side(p, 1.9, -0.35), side(q, 1.9, -0.35), 0.34, 0x8d949b);
    bar(side(p, 2.4, 0.75), side(q, 2.4, 0.75), 0.07, SPINE);
    if (i % 2 === 0) { bar(side(p, 2.4, -0.3), side(p, 2.4, 0.75), 0.07, SPINE); bar(side(p, 0.75, -0.3), side(p, 1.9, -0.35), 0.09, SPINE); }
  }
  const lift = unit([23117, 12653], [23181, 12684]);
  for (const d of [-6.5, 4]) { const x = 23181 + lift[0] * d + nw[0] * 1.2, y = 12684 + lift[1] * d + nw[1] * 1.2; s.box(x, y, lift, 2.8, 2.6, g + 56.8, g + 57.2, plain(0x39434d, 0x59636d, { airy: true })); s.box(x, y, lift, 2.8, 2.6, g + 58.2, g + 58.35, plain(0x39434d, 0x39434d, { airy: true })); for (const e of [-1.3, 1.3]) bar([x + lift[0] * e, y + lift[1] * e, g + 57], [x + lift[0] * e, y + lift[1] * e, g + 60], 0.08, 0x39434d); }
  bar([23182, 12684.5, g + 62], [23182, 12684.5, g + 67], 0.1, 0xd9dcdb);
  bar([23182, 12684.5, g + 67], [23182, 12684.5, g + 67.7], 0.35, 0xc8362c, 0xff4434);
  train(s, pts, ci(4) + 1, 6);
}

/** A train of green cars on the hyper's track, from point `from` onwards: open cars, the riders two by two. */
function train(s: Stage, pts: P3[], from: number, cars: number) {
  const { bar } = parkKit(s);
  let i = from;
  for (let c = 0; c < cars; c++) {
    let j = i, d = 0; while (d < 2.5 && j + 1 < pts.length) { d += Math.hypot(pts[j + 1][0] - pts[j][0], pts[j + 1][1] - pts[j][1], pts[j + 1][2] - pts[j][2]); j++; }
    const a = pts[i], b = pts[j], up = (q: P3, h: number): P3 => [q[0], q[1], q[2] + h], mix = (t: number, h: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + h], n = left(unit([a[0], a[1]], [b[0], b[1]]));
    bar(up(a, 0.75), mix(0.85, 0.75), 0.82, 0x3fa648);
    for (const t of [0.18, 0.62]) for (const e of [-0.55, 0.55]) { const q = mix(t, 0); bar([q[0] + n[0] * e, q[1] + n[1] * e, q[2] + 1.3], [q[0] + n[0] * e, q[1] + n[1] * e, q[2] + 2], 0.3, pick([0x2b2f36, 0xd9a07a, 0xc23b32, 0xf4f1ea, 0x2f6fae], hash(c, Math.round(t * 10 + e * 3), 71))); }
    i = j;
  }
}

function familyCoaster(s: Stage) {
  const k = parkKit(s), { bar } = k, g = s.heightAt(23195, 12465);
  const pts = k.coaster(banked(FAMILY), { rail: RED, beam: "none", gauge: 1, deep: 0.35, r: 0.2, smooth: 5, neon: 0x9a3f22 });
  // columns every few metres, the tall ones with a leaning partner
  let run = 4;
  for (let i = 1; i + 1 < pts.length; i++) {
    const p = pts[i], h = p[2] - g; run += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
    if (run < 4.6 || h < 1.2 || p[1] > 12509) continue;
    run = 0; const n = left(unit([pts[i - 1][0], pts[i - 1][1]], [pts[i + 1][0], pts[i + 1][1]])), side = hash(i, 5) < 0.5 ? 1 : -1;
    bar([p[0], p[1], g - 0.2], [p[0], p[1], p[2] - 0.35], 0.24, RUST); footing(s, p[0], p[1], 0.9);
    if (h > 4) { const f: P = [p[0] + n[0] * side * h * 0.32, p[1] + n[1] * side * h * 0.32]; bar([f[0], f[1], g - 0.2], [p[0], p[1], p[2] - 0.6], 0.2, RUST); footing(s, f[0], f[1], 0.9); bar([p[0] - n[0] * 0.9, p[1] - n[1] * 0.9, p[2] - 0.45], [p[0] + n[0] * 0.9, p[1] + n[1] * 0.9, p[2] - 0.45], 0.2, RUST); }
  }
  // the lift's chain between the rails, its catwalk with a brown railing, the landing at the top
  const l = unit([23169, 12507], [23177, 12488]), n = left(l);
  for (let i = 4; i < 17; i++) { const p = pts[i], q = pts[i + 1]; bar([p[0], p[1], p[2] - 0.1], [q[0], q[1], q[2] - 0.1], 0.18, 0x2c2a2a); const a: P3 = [p[0] - n[0] * 1.3, p[1] - n[1] * 1.3, p[2] - 0.3], b: P3 = [q[0] - n[0] * 1.3, q[1] - n[1] * 1.3, q[2] - 0.3]; bar(a, b, 0.3, 0x9a6a50); bar([a[0], a[1], a[2] + 1.2], [b[0], b[1], b[2] + 1.2], 0.07, RUST); if (i % 2 === 0) bar(a, [a[0], a[1], a[2] + 1.2], 0.07, RUST); }
  const top: P = [23174.3, 12485.5];
  s.box(top[0], top[1], l, 4, 2.6, g + 11.3, g + 11.55, plain(0x8a5a46, 0xa8745a)); for (const e of [-1.8, 1.8]) bar([top[0] + l[0] * e, top[1] + l[1] * e, g], [top[0] + l[0] * e, top[1] + l[1] * e, g + 11.3], 0.2, RUST);
  s.rail([[23172.6, 12488], [23174.6, 12482.8]], RUST, 0.06);
  // the striped awning over the queue and the station's mouth, south of the village's station house
  const awning: P[] = [[23170.5, 12511], [23173.5, 12504], [23183.8, 12508.4], [23180, 12515.3]], za = s.heightAt(23177, 12510);
  const edge = (a: P, b: P, v: number): P => [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v];
  for (let k = 0; k < 8; k++) s.prism(ccw([edge(awning[0], awning[3], k / 8), edge(awning[1], awning[2], k / 8), edge(awning[1], awning[2], (k + 1) / 8), edge(awning[0], awning[3], (k + 1) / 8)]), za + 3.6, za + 3.9, { wc: 0xd8c7a8, rc: k % 2 ? 0xe9ddc6 : 0xc9ad85, roof: Roof.PLAIN, airy: true });
  for (const q of awning) s.rod(q, za, q, za + 3.6, 0.14, 0xf4f1ea);
  // the little train: a black engine with its funnel, then open wooden cars, coming down the middle of the S
  let i = 5 * 13;
  for (let c = 0; c < 7; c++) {
    let j = i, d = 0; while (d < 1.7 && j > 0) { d += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); j--; }
    const a = pts[i], b = pts[j], u = unit([b[0], b[1]], [a[0], a[1]]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, z = (a[2] + b[2]) / 2 + 0.25;
    s.box(x, y, u, 1.5, 1.3, z, z + 0.7, plain(c ? 0x2f5d5a : 0x23303a, c ? 0x8a5f3e : 0x23303a));
    if (!c) { bar([x + u[0] * 0.4, y + u[1] * 0.4, z + 0.7], [x + u[0] * 0.4, y + u[1] * 0.4, z + 2.1], 0.22, 0x1d2126, ); s.turn(x + u[0] * 0.4, y + u[1] * 0.4, [[z + 2.1, 0.45], [z + 2.4, 0.45]], 0x1d2126); }
    else bar([x, y, z + 0.7], [x, y, z + 1.5], 0.3, pick([0xc23b32, 0xf4f1ea, 0x2f6fae, 0xf0b23c], hash(c, 72)));
    i = j;
  }
}

/** A house with a ridged roof along `u`: walls to the eaves, gable ends up to the ridge. */
function gable(s: Stage, c: P, u: P, l: number, w: number, eave: number, ridge: number, wall: number, roof: number, shade: number) {
  const n = left(u), z = s.heightAt(...c), k = (ridge - eave) / (w / 2);
  for (const e of [-1, 1]) { const a = -k * e * n[0], b = -k * e * n[1]; s.prism(ccw(rect([c[0] + n[0] * e * w / 4, c[1] + n[1] * e * w / 4], u, l, w / 2)), z, z + ridge, { wc: wall, rc: e > 0 ? shade : roof, roof: Roof.SLAB, plane: [a, b, z + ridge - a * c[0] - b * c[1]] }); }
}

/** A dark opening or a door on a wall that faces the viewer: `q` in front of the wall, `u` along it. */
const door = (s: Stage, q: P, u: P, w: number, h: number, c: number, from = 0, neon?: number) => { const z = s.heightAt(...q); s.box(q[0], q[1], u, w, 0.16, z + from, z + from + h, plain(c, c, { airy: true, neon })); };

function buildings(s: Stage) {
  const { heightAt, box, prism, rod } = s;
  // the station house: tan walls, a low ridged roof in two greys, the platform doors along the south-east, the train's way in at the south-west end
  const { c, u, l, w } = STATION, n = left(u), q = (a: number, b: number): P => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b];
  gable(s, c, u, l, w, 5.6, 8.2, 0xd9c29c, 0xc9b6a3, 0x9e9086);
  for (let a = -l / 2 + 2.4; a < l / 2 - 1; a += 3.6) { door(s, q(a, -w / 2 - 0.1), u, 1.7, 2.6, 0x5a4636, 0, 0xc9a05a); door(s, q(a, -w / 2 - 0.1), u, 1.9, 0.3, 0xf1e8d6, 2.6); }
  door(s, q(-l / 2 - 0.1, 3.4), n, 4.4, 4.2, 0x2a2521);
  box(...q(0, -w / 2 - 0.4), u, l + 0.4, 0.9, heightAt(...c) + 3.4, heightAt(...c) + 3.65, plain(0xa4785a, 0xb5896a, { airy: true }));
  // the queue's white canopy running south-east from the station, on posts
  const z = heightAt(23122, 12615), roof: P[] = [[23108.5, 12625], [23113.5, 12628.5], [23136, 12607], [23128.5, 12600.5]];
  prism(roof, z + 3.4, z + 4.1, { roof: Roof.METAL, wc: 0xd9d6cf, rc: 0xf3f2ee, airy: true });
  for (let t = 0; t <= 1; t += 0.2) for (const [a, b] of [[0, 3], [1, 2]]) rod([roof[a][0] + (roof[b][0] - roof[a][0]) * t, roof[a][1] + (roof[b][1] - roof[a][1]) * t], z, [roof[a][0] + (roof[b][0] - roof[a][0]) * t, roof[a][1] + (roof[b][1] - roof[a][1]) * t], z + 3.5, 0.12, 0xdfe3e4);
  s.rail([[23101, 12625.5], [23127, 12597.5]], 0xf4f1ea, 0.07); s.rail([[23103, 12627], [23129, 12599]], 0xf4f1ea, 0.07);
  // the maintenance hall behind the canopy: white walls, a ribbed white roof
  const hall = HALLS[5].p;
  prism(hall, z, z + 4.4, { wc: 0xe9e6de, rc: 0xeceae4, roof: Roof.METAL });
  for (const x of [23126, 23132, 23138]) door(s, [x, 12579 - (x - 23121) * 0.15 - 0.2], unit([23121, 12579], [23141, 12576]), 3, 3.2, 0x7c848a);
  // the long store of tan stone with brown tiles and wooden doors, on the edge of the staff's ground
  const store = HALLS[4], su = unit(store.p[0], store.p[1]), mid: P = [(store.p[0][0] + store.p[2][0]) / 2, (store.p[0][1] + store.p[2][1]) / 2];
  gable(s, mid, su, 30, 9, store.h, 6.4, 0xd8bd92, 0xb9785a, 0x9c6049);
  // (its long sides face south-west and north-east: the doors show on the south-east end)
  door(s, [mid[0] + su[0] * 15.1, mid[1] + su[1] * 15.1], left(su), 2.4, 2.7, 0x7d5436);
  for (let d = -11; d <= 11; d += 4.4) door(s, [mid[0] + su[0] * d + su[1] * 4.6, mid[1] + su[1] * d - su[0] * 4.6], su, 2, 2.6, 0x8a5f3e);
  // sheds north-west of the station: a long one with a dark roof and white walls, two red huts, a white container
  for (const [i, col] of ([[0, 0x40464c], [1, 0x9a6a5e], [2, 0x9a6a5e], [3, 0xeceae4]] as const).entries()) { const h = HALLS[i]; prism(ccw(h.p), heightAt(...h.p[0]), heightAt(...h.p[0]) + h.h, { wc: 0xe4e0d6, rc: col[1], roof: Roof.METAL }); }
  // the drive's cabinets and concrete plinths in the corner of the yard under the lift's foot
  for (const [i, [x, y]] of ([[23100, 12665], [23103, 12668.5], [23106.5, 12666], [23102, 12672], [23106, 12672.5], [23109.5, 12669.5], [23098.5, 12669.5]] as const).entries()) box(x, y, u, 1.6, 1.2, heightAt(x, y), heightAt(x, y) + (i % 3 ? 0.5 : 1.6), plain(0xc3c8c9, i % 3 ? FOOT : 0x9aa1a8));
  // the lift's foot: a steel platform with a white railing and the stair up to it
  const zl = heightAt(23122, 12648);
  prism([[23116.5, 12647.5], [23121, 12642.5], [23131, 12651.5], [23126.5, 12656.5]], zl, zl + 1.1, { wc: 0x6c747c, rc: 0x9aa1a8 });
  s.rail([[23116.5, 12647.5], [23121, 12642.5], [23131, 12651.5]], 0xf4f1ea, 0.07);
  // the painted wall on the park's north-west edge: sky, hills and trees towards the park
  const wall: P[] = [[23108, 12678], [23146, 12710.5]], wu = unit(wall[0], wall[1]), south: P = [wu[1], -wu[0]], zw = heightAt(...wall[0]);
  walk(wall, 2.5, 0, (x, y) => {
    box(x + wu[0] * 1.25, y + wu[1] * 1.25, wu, 2.55, 0.35, zw, zw + 3.6, plain(0x9fcdea, 0xf4f1ea));
    const h = Math.round(x * 7), front: P = [x + wu[0] * 1.25 + south[0] * 0.25, y + wu[1] * 1.25 + south[1] * 0.25];
    door(s, front, wu, 2.55, 0.9 + hash(h, 1) * 0.7, 0x79a95c);
    if (hash(h, 2) < 0.6) door(s, [front[0] + south[0] * 0.12, front[1] + south[1] * 0.12], wu, 0.9 + hash(h, 3), 1.2 + hash(h, 4), 0x3f7a45, 0.5);
  });
  // the backdrop along the west side of the brake run, and the blue service boxes on the catwalk beside it
  walk([[23064, 12619], [23073, 12591], [23071.5, 12561], [23092, 12549]], 3, 0, (x, y, dx, dy) => { const zb = heightAt(x, y); box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 3.05, 0.4, zb, zb + 3.2, plain(0x7fb6e0, hash(Math.round(y), 9) < 0.4 ? 0xb9d9ee : 0x8fc2e8)); });
  s.rail([[23078.5, 12556], [23079, 12603], [23081, 12620], [23088, 12630], [23095, 12637]], SPINE, 0.07);
  walk([[23079.8, 12566], [23080, 12603], [23082.5, 12619]], 2.4, 0, (x, y, dx, dy) => box(x, y, [dx, dy], 1.5, 0.8, heightAt(x, y), heightAt(x, y) + 1.2, plain(0x2b4f86, 0x3565a5)));
  walk([[23080.8, 12557], [23080.6, 12602], [23083, 12619.5], [23089.5, 12629]], 2, 0, (x, y, dx, dy) => box(x + dx, y + dy, [dx, dy], 2.05, 0.9, heightAt(x, y) + 1.2, heightAt(x, y) + 1.4, plain(0x9aa1a8, 0xb9bec1)));
}

export const hyper: Resort = {
  name: "hyper",
  zone: ZONES.hyper,
  edges: [
    // the black steel fence along the tents, and the low one between the family coaster's garden and its path
    { l: [[23095, 12547.5], [23118, 12527.5], [23140, 12504.5], [23165, 12469.5], [23200, 12419.5], [23235.5, 12372], [23241, 12363]], kind: "fence", h: 2, c: 0x3a4046 },
    { l: [[23062, 12640], [23110, 12689.5], [23138, 12731]], kind: "fence", h: 2, c: 0x4a5056 },
    { l: [[23143, 12524], [23151, 12519], [23158, 12508], [23163.5, 12494], [23169.5, 12478], [23177, 12464], [23186, 12455.5], [23199, 12451.5]], kind: "fence", h: 1.1, c: 0xf4f1ea },
  ],
  lamps: [[[23070, 12555], [23101, 12563]], [[23106, 12596], [23106, 12568]], [[23144, 12524], [23163, 12492], [23176, 12466], [23196, 12452]], [[23228, 12434], [23254, 12397]]],
  ground(g) {
    g.paint(ZONES.hyper, C.LAWN);
    // the drier, trodden parts of the meadows: under the helix, along the tents and round the far turn
    for (const [x, y, r] of [[23103, 12577, 8], [23090, 12610, 5], [23120, 12560, 7], [23150, 12500, 6], [23175, 12447, 6], [23208, 12413, 7], [23243, 12375, 11], [23225, 12392, 8]] as const) g.paint(Array.from({ length: 11 }, (_, i): P => { const a = (i / 11) * 6.2832, q = r * (0.7 + hash(x, i, 3) * 0.5); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), C.GRASS);
    // bare earth round the station and the sheds; the pale sand of the yard north of it
    g.paint([[23062, 12640], [23062, 12622], [23070, 12618], [23096, 12640], [23117, 12622], [23135, 12640], [23136, 12664], [23108, 12676], [23098, 12678]], C.LOOSE);
    g.paint(YARD, C.LOOSE);
    g.paint([[23118, 12646], [23140, 12650], [23165, 12676], [23182, 12700], [23150, 12712], [23132, 12690], [23114, 12668]], C.LAWN);
    // the flower beds and gravel pads of the family coaster's garden
    for (const [x, y, r] of [[23183, 12492, 5], [23215, 12435, 5.5], [23204, 12453, 4], [23186, 12476, 3]] as const) g.paint(Array.from({ length: 9 }, (_, i): P => [x + Math.cos(i * 0.7) * r * (0.8 + hash(x, i, 4) * 0.4), y + Math.sin(i * 0.7) * r * (0.8 + hash(y, i, 5) * 0.4)]), C.SOIL);
    // paths: the pale service paths of the meadow, the yellow-edged walks
    for (const p of PATHS) { if (p.edge) g.way(p.l, p.w + 0.6, C.AMBER); g.way(p.l, p.w, C.PATH); }
    g.paint(Array.from({ length: 14 }, (_, i): P => [23104 + Math.cos(i * 0.449) * 5.6, 12562.5 + Math.sin(i * 0.449) * 5.6]), C.PATH);
    g.paint([[23141, 12529], [23147, 12521], [23154, 12527], [23148, 12534]], C.CONCRETE);
    g.paint([[23219, 12421], [23230, 12406], [23243, 12414], [23233, 12429]], C.CONCRETE);
    g.way([[23232, 12436], [23247, 12414], [23264, 12390]], 3.4, C.PAVERS);
    g.paint(rect(STATION.c, STATION.u, STATION.l + 3, STATION.w + 3), C.PAVERS);
    g.paint([[23115, 12640], [23132, 12654], [23127, 12660], [23112, 12648]], C.CONCRETE);
  },
  shapes(s) {
    hyperCoaster(s);
    familyCoaster(s);
    buildings(s);
    // the grove between the queue and the lift, the trees by the north-west sheds and along the yard
    for (const [x, y, r, pine] of [[23119, 12637, 2.6, 1], [23124, 12632, 3, 0], [23129, 12627, 2.8, 1], [23122, 12626, 2.4, 0], [23127, 12620, 3.2, 1], [23132, 12618, 2.6, 0], [23131, 12611, 2.4, 1], [23129, 12646, 2.2, 1], [23067, 12640, 2.2, 0], [23071.5, 12643, 2.6, 1], [23076, 12647.5, 2, 0], [23066, 12630, 1.6, 0], [23137, 12723, 2.4, 1], [23139, 12716, 2, 1], [23142, 12603, 2.4, 0], [23143, 12595, 2, 1]] as const) s.tree([x, y], r, pine ? "pine" : "leaf", Math.round(x * 3 + y));
    // young trees and shrubs planted under both coasters in the south-east garden
    for (let y = 12386, j = 0; y < 12506; y += 3.4, j++) for (let x = 23150 + (j % 2) * 1.8; x < 23240; x += 3.8) {
      const h = Math.round(x * 13 + y * 7), px = x + (hash(h, 1) - 0.5) * 2.6, py = y + (hash(h, 2) - 0.5) * 2.6;
      if (hash(h, 3) > 0.55 || !inside(ZONES.hyper, px, py) || onPath(px, py, 1) || off(FAMILY, px, py, 5) < 1.8 || off(HYPER, px, py, 6) < 2.4 || SHEDS.some(p => inside(p, px, py))) continue;
      s.tree([px, py], 0.7 + hash(h, 4) * 0.9, hash(h, 5) < 0.18 ? "pine" : "bush", h);
    }
    // attendants on the walks, two engineers by the hall
    for (const [i, [x, y]] of ([[23104, 12570], [23105, 12562], [23150, 12520], [23163, 12489], [23227, 12417], [23230, 12414], [23120, 12573], [23123, 12574], [23112, 12625]] as const).entries()) s.person(x, y, 5100 + i);
  },
  tree(x, y, r) {
    if (inside(YARD, x, y) || onPath(x, y, 1) || SHEDS.some(p => inside(p, x, y)) || off(HYPER, x, y, 9) < 3 || off(FAMILY, x, y) < 2) return null;
    // the finder takes the supports' shadows on the meadows for crowns: there only shrubs
    return (x < 23120 && y < 12618) || (x > 23140 && y < 12530) ? (r < 1.6 ? "bush" : null) : r < 1.6 ? "bush" : "pine";
  },
};
