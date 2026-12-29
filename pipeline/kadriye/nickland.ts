// Nickelodeon Land (2025): the grey-roofed hall of Bikini Bottom with its painted sky, the Star Trek rocks and cinema beside it, and Paw Patrol
// Adventure Bay outdoors: the Lookout tower, the road with the figure of an eight, Zuma's Zoomers, Cap'n Turbot's Sea Patrol, Rubble & Crew,
// Marshall's Fire Patrol, Skye's Flyers, Traffic Trouble, the green-roofed town hall and the town's houses.
// Footprints off the satellite pictures of 2026; the rest off the hotel's evening air photograph (a camera fitted to it: hall 17 m, cinema 12 m,
// Lookout 28 m), the park's drawn view of Adventure Bay and the official photographs of every ride.
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, walk } from "../grid.ts";
import { pick } from "../props.ts";
import { C, Roof, Tex, Wall } from "../shapes.ts";
import { parkKit, type P3 } from "./kit.ts";
import { arc, curve, type Ground, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf4f2ec, CREAM = 0xefe3b4, TEAL = 0x35b2c6, SHOP = 0x5cc3d8, RED = 0xd92b30, YELLOW = 0xf4b62c;
const LIME = 0x86d26a, GREEN = 0x4fb574, PURPLE = 0x9a55bf, NAVY = 0x1c2338, TRIM = 0x2f74c0, IRON = 0x2f343c;

/** A colour dimmed to `k` of itself: what a floodlit thing shows at night. */
const dim = (c: number, k: number) => (((c >> 16) * k) << 16) | ((((c >> 8) & 255) * k) << 8) | ((c & 255) * k);
/** A smooth open line through a few points. */
const flow = (p: P[], n = 6): P[] => { const out: P[] = [], at = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))]; for (let i = 0; i + 1 < p.length; i++) for (let k = 0; k < n; k++) { const t = k / n, f = (j: 0 | 1) => 0.5 * (2 * at(i)[j] + (at(i + 1)[j] - at(i - 1)[j]) * t + (2 * at(i - 1)[j] - 5 * at(i)[j] + 4 * at(i + 1)[j] - at(i + 2)[j]) * t * t + (3 * at(i)[j] - at(i - 1)[j] - 3 * at(i + 1)[j] + at(i + 2)[j]) * t ** 3); out.push([f(0), f(1)]); } out.push(p.at(-1)!); return out; };
const ring = ([x, y]: P, r: number, n = 40): P[] => Array.from({ length: n }, (_, k): P => [x + Math.cos((k / n) * 6.2832) * r, y + Math.sin((k / n) * 6.2832) * r]);

// ---- the hall ------------------------------------------------------------------------------------------------------------------------------
/** Its footprint, counter-clockwise from the west corner: south corner, east, north. */
const HW: P = [23309, 12657.5], HS: P = [23384, 12617], HE: P = [23412.5, 12669], HN: P = [23337, 12710];
const HALL = 17;
/** Along the painted front from the west corner, and out of it. */
const U = unit(HW, HS), N: P = [U[1], -U[0]];
const front = (u: number, d = 0): P => [HW[0] + U[0] * u + N[0] * d, HW[1] + U[1] * u + N[1] * d];

// ---- Adventure Bay: where things stand -----------------------------------------------------------------------------------------------------
const LOOKOUT: P = [23297.2, 12627], ZUMA: P = [23280.8, 12646.8], MARSHALL: P = [23303, 12607], SKYE: P = [23333, 12620], RUBBLE: P = [23328, 12634.2];
/** The road: a circle round the Lookout, the way east that bends up into Bikini Bottom's arch, the way south to the village. */
const CIRCLE = ring([23297.2, 12626.5], 13.3, 56);
const ROADS: { l: P[]; w: number; closed?: boolean }[] = [
  { l: CIRCLE, w: 3.4, closed: true },
  { l: flow([[23308, 12634], [23312.5, 12629], [23318, 12625.5], [23324, 12624.3], [23330, 12624.6], [23334.8, 12626.8], [23337.8, 12630.5], [23339.2, 12635], [23338.4, 12642]]), w: 3.3 },
  { l: flow([[23302, 12614.5], [23296.5, 12611.5], [23294, 12606.5], [23292.8, 12600], [23290.2, 12594], [23288, 12590]]), w: 3.3 },
];
/** Traffic Trouble's own little circuit under its station, two loops with a green island in each. */
const TRACK = curve([[23314.2, 12618.8], [23319.6, 12618.4], [23320.4, 12614], [23319, 12610.6], [23321.4, 12606], [23318.5, 12601.8], [23314, 12602.6], [23312.4, 12606.8], [23313.8, 12611], [23311.4, 12615]], 6);

/** How far a point is from a line. */
const off = (q: P, l: P[], closed = false) => { let best = 1e9; for (let i = 0; i + (closed ? 0 : 1) < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); best = Math.min(best, Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dy * t)); } return best; };

function ground(g: Ground) {
  g.paint(ZONES.nickland, C.KORDON);
  // planting along the hall's west wall and behind it, the walk from the hotel, the strip below the cinema
  g.paint([front(0, 0.2), [HN[0] - 0.6, HN[1]], [23333, 12709], [23304.6, 12658.5]], C.BEDS);
  g.way([[23304, 12660], [23312, 12672], [23322, 12691], [23334, 12712]], 4.6, C.PLAZA);
  g.paint([[23322, 12600], [23334, 12604], [23342, 12601], [23343, 12590], [23326, 12596]], C.GARDEN);
  g.paint([[23303, 12586], [23312, 12592], [23310, 12600], [23302, 12599], [23295, 12590]], C.GARDEN);
  g.paint([[23345, 12600], [23359, 12590.5], [23387, 12588.5], [23399, 12611], [23386, 12606], [23372, 12588]], C.CONCRETE);
  g.paint([[23386, 12606], [23399, 12611], [23432, 12668], [23418, 12676], [23386, 12616]], C.PAVE);
  // planting between the town hall, Zuma and the hotel
  g.paint([[23265, 12655], [23272, 12657], [23284, 12668], [23290, 12680], [23282, 12674], [23266, 12658]], C.BEDS);
  // the floor of Adventure Bay: sand-coloured, with bands running out from the Lookout, blue water painted under the two sea rides
  for (let k = 0; k < 9; k++) { const a = 0.35 + k * 0.7, p = (r: number, t: number): P => [LOOKOUT[0] + Math.cos(a + t) * r, LOOKOUT[1] + Math.sin(a + t) * r]; g.paint(ccw([p(15, 0), p(27, 0.05), p(27, 0.2), p(15, 0.12)]), C.PATH, o => o === C.KORDON); }
  g.paint(ring(ZUMA, 9.2), C.RIM); g.paint(ring(ZUMA, 8.4), C.AZURE);
  g.paint(ring(ZUMA, 4.2, 24), C.KORDON); g.paint(ring(ZUMA, 2.6, 20), C.AZURE);
  g.paint(curve([[23270.5, 12636], [23276, 12637.5], [23279.6, 12628], [23280.5, 12620], [23274, 12618.6], [23269.5, 12625]]), C.AZURE);
  // planters edged with red brick round the rides
  const bed = (p: P[]) => { g.paint(p, C.BEDS); g.ring(p, 0.7, C.BRICKS); };
  bed(curve([[23310.5, 12637.5], [23315, 12633.5], [23320, 12628.6], [23316, 12629.5], [23311.5, 12634]], 4));
  bed(curve([[23319, 12640.5], [23322, 12630], [23331, 12628.4], [23335.5, 12633], [23334, 12640], [23328, 12642]], 4));
  bed(curve([[23304.6, 12598], [23310, 12599.5], [23310, 12603], [23306.5, 12600.5]], 4));
  bed(curve([[23320, 12599], [23327, 12600.5], [23333, 12606], [23329, 12608], [23324, 12603]], 4));
  // the island in the road: a light floor inside, a kerb of brick
  g.paint(ring(LOOKOUT, 9.6), C.PLAZA); g.paint(ring(LOOKOUT, 7.8), C.AZURE, o => o === C.PLAZA); g.ring(ring(LOOKOUT, 9.8), 0.5, C.BRICKS);
  for (const [x, y] of [[23290.8, 12634.6], [23303.5, 12634.2], [23289.6, 12620.6]] as P[]) bed(ring([x, y], 1.5, 10));
  // under the rides
  g.paint(ring(MARSHALL, 6.4), C.CLAY); g.paint(ring(SKYE, 6.6), C.ACRYLIC); g.paint(ring(SKYE, 3.4, 24), C.AZURE);
  g.paint([[23321, 12634], [23326, 12629.6], [23333.5, 12630], [23334, 12636], [23329, 12640], [23323, 12638.4]], C.CONCRETE);
  // Traffic Trouble's circuit
  g.paint([[23310.5, 12619.8], [23321, 12619.8], [23322.8, 12601], [23312.5, 12600.6]], C.GARDEN, o => o === C.KORDON);
  g.ring(TRACK, 3.1, C.BRICKS); g.ring(TRACK, 2.3, C.RUBBER);
  g.paint(curve([[23315.6, 12616.8], [23318.2, 12616.4], [23318, 12612.8], [23316, 12612.6]], 4), C.LAWN);
  g.paint(curve([[23315.6, 12608], [23318.2, 12608.6], [23319, 12605], [23316.6, 12603.8], [23314.8, 12605.6]], 4), C.LAWN);
  // the street: dark asphalt, white kerb lines, a broken line down the middle, a stop bar where it leaves the circle
  for (const r of ROADS) if (r.closed) g.ring(r.l, r.w, C.RUBBER); else g.way(r.l, r.w, C.RUBBER);
  for (const [i, r] of ROADS.entries()) {
    const l = r.closed ? [...r.l, r.l[0]] : r.l, clear = (q: P) => ROADS.every((o, j) => j === i || off(q, o.l, o.closed) > o.w / 2 - 0.1);
    for (const e of [-1, 0, 1]) walk(l, e ? 0.8 : 2.1, 0, (x, y, dx, dy) => { const d = e * (r.w / 2 - 0.3), q: P = [x - dy * d, y + dx * d]; if (clear(q)) g.way([q, [q[0] + dx * (e ? 0.85 : 1), q[1] + dy * (e ? 0.85 : 1)]], 0.2, C.LINE); });
  }
  g.way([[23282.4, 12630.6], [23285.6, 12630]], 0.5, C.LINE);
}

// ---- walls that face the reader --------------------------------------------------------------------------------------------------------
/** A pane lying on a wall from a to b (the open air on the right of that way), `d` metres out: an outline of two points, so that it has no top of its own to show. */
function slab(s: Stage, a: P, b: P, d: number, z0: number, z1: number, c: number, neon?: number) {
  const u = unit(a, b), n: P = [u[1] * d, -u[0] * d];
  s.prism([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]]], z0, z1, plain(c, c, { airy: true, bright: true, neon }));
}
/** `n` windows side by side on a facade from a to b, `z0` to `z1`, lit warm at night. */
function windows(s: Stage, a: P, b: P, n: number, z0: number, z1: number, glass = 0x3f5a70, frame = WHITE) {
  const at = (t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (let k = 0; k < n; k++) { slab(s, at((k + 0.18) / n), at((k + 0.82) / n), 0.14, z0 - 0.18, z1 + 0.18, frame); slab(s, at((k + 0.27) / n), at((k + 0.73) / n), 0.24, z0, z1, glass, hash(k, Math.round(a[0] + z0 * 7), 5101) < 0.6 ? 0xffd48a : undefined); }
}

/** Little lamps round a fence: `n` of them on a circle, `h` metres up, shining `c` at night. */
function bulbs(s: Stage, [x, y]: P, r: number, h: number, n: number, c: number) {
  const { bar } = parkKit(s);
  for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832 + 0.1, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, z = s.heightAt(px, py) + h; bar([px, py, z - 0.1], [px, py, z + 0.14], 0.17, 0xf6f4ec, c); }
}

// ---- the painted sky of Bikini Bottom ------------------------------------------------------------------------------------------------------
/** The flowers in the water: where along the wall, how high, how big, what colour. */
const FLOWERS: [number, number, number, number][] = [[33.5, 14.2, 2.5, 0xffffff], [35.8, 8.4, 1.7, 0x2c78b4], [23, 13.4, 2.1, 0xf29ad2], [27.6, 15, 1.4, 0xf6e05a], [15.5, 9.2, 1.8, 0x8fe0ee], [40, 11.6, 1.4, 0xdcb8f4], [12, 14.6, 1.3, 0x1f8ac0]];
const CLOUDS: [number, number, number][] = [[2.6, 13.6, 1.8], [4.8, 13.2, 1.4], [8.4, 15.2, 1.3], [10.2, 15, 0.9], [5.8, 9.4, 1], [7.2, 9.3, 0.8], [11, 11.4, 1.4], [13, 11, 0.9], [17.6, 15.6, 1], [2, 7, 1.1], [19.5, 12.2, 0.7]];
const JELLIES: P[] = [[20.4, 10.4], [24.6, 11.8], [21.8, 7.6], [41.6, 9.2], [43.4, 12.2]];
/** The colour of the painting `u` metres along the front and `v` up it: turquoise sea with clouds and green hills, a burst of light behind the arch, then a violet night with moons. */
function sea(u: number, v: number): number {
  for (const [a, b, r, c] of FLOWERS) { const d = Math.hypot(u - a, v - b), q = r * (0.76 + 0.3 * Math.cos(5 * Math.atan2(v - b, u - a))); if (Math.abs(d - q) < 0.46 || d < r * 0.24) return c; }
  for (const [a, b] of JELLIES) { const du = u - a, dv = v - b; if (dv >= 0 && du * du + dv * dv * 1.7 < 1.2) return 0xe9a6e0; if (dv < 0 && dv > -1.7 && Math.abs((Math.abs(du) % 0.5) - 0.2) < 0.13 && Math.abs(du) < 0.8) return 0xc9a2ec; }
  if (Math.hypot(u - 49.5, v - 16.2) < 4.6) return Math.hypot(u - 48.2, v - 17.2) < 4 ? 0xb9aede : 0xf1ecfa;
  if (Math.hypot(u - 81.8, (v - 14) * 1.1) < 2.9) return Math.hypot(u - 82.8, v - 13.2) < 1.6 ? 0xd9bfe6 : 0xf4dcf0;
  if (Math.hypot(u - 66.5, v - 14.8) < 1.2) return 0xc9b4ee;
  for (const [a, b, r] of CLOUDS) if ((u - a) ** 2 + ((v - b) * 1.5) ** 2 < r * r) return v < b - r * 0.18 ? 0xcfe9f6 : 0xfafdff;
  if (u < 21) { const hill = 3 + 1.3 * Math.sin(u / 3.1) - Math.max(0, u - 17) * 0.5; if (v < hill) return v < hill - 1.3 ? 0x3f9240 : 0x62b447; }
  const du = u - 31.5, dv = v - 4, r = Math.hypot(du, dv), a = Math.atan2(dv, du);
  if (r < 7.5) return 0xffffff;
  const ray = Math.sin(a * 13 + 0.8) > 0.35;
  if (r < 10.5) return ray ? 0xffffff : 0xcdeef8;
  if (r < 22 && ray && u < 46) return r < 17 ? 0xf4fcff : 0xc2e8f8;
  const sky = u < 21 ? 0x3ab4da : u < 35 ? 0x44a4da : u < 42 ? 0x5a82c8 : u < 48 ? 0x6a66b4 : u < 62 ? 0x5c4a98 : 0x4c3a84;
  if (u > 43) { const cloud = Math.sin(u * 0.37 + Math.sin(v * 0.6) * 2.2) + Math.sin(u * 0.13 - v * 0.52 + 1.7); if (cloud > 1.15 && v > 7) return cloud > 1.55 ? 0xc3a6da : 0x8f70ba; if (hash(Math.floor(u * 2), Math.floor(v * 2.4), 5102) < 0.012) return 0xf6f0ff; }
  return v > 14.6 ? dim(sky, 0.86) : v < 3.2 && u > 40 ? 0x7a5aa6 : sky;
}
/** Paints a wall from a to b in small fields, row by row. */
function painting(s: Stage, a: P, b: P, z: number, high: number, colour: (u: number, v: number) => number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b), at = (t: number): P => [a[0] + u[0] * t, a[1] + u[1] * t], du = 0.5, dv = 0.62, n = Math.round(l / du);
  for (let v = 0; v < high - 0.01; v += dv) {
    let from = 0, c = colour(du / 2, v + dv / 2);
    for (let k = 1; k <= n; k++) { const next = k < n ? colour((k + 0.5) * du, v + dv / 2) : -1; if (next === c) continue; slab(s, at(from * du), at(Math.min(l, k * du)), 0.14, z + v, z + Math.min(high, v + dv), c, dim(c, 0.62)); from = k; c = next; }
  }
}

function hall(s: Stage, z: number) {
  const foot: P[] = [HW, HS, HE, HN], top = z + HALL;
  s.prism(foot, z - 1, top, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: 0x3f9fc4, rc: 0x8b8d95, bright: true });
  // a shallow gable along its length: the ridge 36 m in from the painted front
  const n: P = [-N[0], -N[1]], wide = 59.2, ridge = 36, at = (u: number, v: number): P => [HW[0] + U[0] * u + n[0] * v, HW[1] + U[1] * u + n[1] * v];
  const slope = (v0: number, v1: number, h0: number, h1: number, c: number) => { const k = (h1 - h0) / (v1 - v0), a = k * n[0], b = k * n[1], p = at(0, v0); s.prism(ccw([at(-0.2, v0), at(85.4, v0), at(85.4, v1), at(-0.2, v1)]), top - 0.2, top + 2.4, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: 0x6d7079, rc: c, plane: [a, b, h0 - a * p[0] - b * p[1]] }); };
  slope(-0.2, ridge, top + 0.12, top + 1.5, 0x8d8f98); slope(ridge, wide + 0.2, top + 1.5, top + 0.4, 0x8a8c95);
  s.box(...at(42.6, ridge), U, 84.8, 0.6, top + 1.35, top + 1.62, plain(0xa4a6ae));
  // the gutters' pale edge, the stacks near the west end
  s.box(...at(42.6, 0.15), U, 85.4, 0.45, top, top + 0.45, plain(0x5e6068, 0xaeb0b8));
  for (const [v, h] of [[wide, 0.4], [ridge, 1.5]]) for (const u of [0.15, 85.1]) s.box(...at(u, v / 2), n, v, 0.4, top - 0.2, top + 0.25 + h * 0.15, plain(0x6d7079, 0xaeb0b8, { airy: true }));
  for (const u of [2.2, 3.6]) s.turn(...at(u, 8), [[top, 0.55], [top + 3, 0.55], [top + 3.1, 0.75], [top + 3.3, 0.75]], 0xc9ced4);
  // the front, painted; the east side in the violet of the night sky with moons and flowers
  painting(s, HW, HS, z, HALL, sea);
  painting(s, HS, HE, z, HALL, (u, v) => { for (const [a, b, r, c] of [[12, 11, 2.4, 0xf29ad2], [27, 8, 2, 0xffffff], [41, 12.5, 2.2, 0x8fe0ee], [52, 8, 1.7, 0xf6e05a]]) { const d = Math.hypot(u - a, v - b); if (Math.abs(d - r * (0.76 + 0.3 * Math.cos(5 * Math.atan2(v - b, u - a)))) < 0.46 || d < r * 0.24) return c; } const w = Math.sin(u * 0.31 + Math.sin(v * 0.7) * 2) + Math.sin(u * 0.11 - v * 0.45); return v < 4 + 1.4 * Math.sin(u / 4) ? 0xd79ac6 : w > 1.2 ? 0xc3a6da : w > 0.6 ? 0x9874bc : v > 12 ? 0x4c3a84 : 0x74589f; });
}

/** Bikini Bottom's gate: a life ring standing against the wall, the road running in under it. */
function arch(s: Stage, z: number) {
  const { bar } = parkKit(s), u0 = 33.1, R = 3.8, mid = 2, at = (a: number, r: number, d: number): P3 => [...front(u0 - Math.cos(a) * r, d), z + mid + Math.sin(a) * r];
  slab(s, front(u0 - 2.6), front(u0 + 2.6), 0.3, z, z + 3.9, 0x141a2e, 0x1d3050);
  slab(s, front(u0 - 2.1), front(u0 - 0.2), 0.4, z, z + 3, 0x2d4a66, 0xffd48a); slab(s, front(u0 + 0.2), front(u0 + 2.1), 0.4, z, z + 3, 0x2d4a66, 0xffd48a);
  for (let k = 0; k < 16; k++) { const a = (k / 16) * 3.1416, b = ((k + 1) / 16) * 3.1416, band = k < 2 || k === 7 || k === 8 || k > 13; bar(at(a, R, 1.3), at(b, R, 1.3), band ? 1.3 : 1.1, band ? 0x8a5cc4 : 0xee7a2a, dim(band ? 0x8a5cc4 : 0xee7a2a, 0.75)); }
  for (const e of [-1, 1]) { const p = front(u0 + e * R, 1.3); bar([p[0], p[1], z], [p[0], p[1], z + mid], 1.3, 0x8a5cc4, 0x5c3c88); s.turn(...p, [[z, 2.1], [z + 0.6, 1.9], [z + 1.3, 1.4], [z + 1.7, 0.7]], 0x8478b4, Tex.STONE); for (let k = 0; k < 9; k++) { const a = k * 0.72 + e, q: P = [p[0] + Math.cos(a) * 1.75, p[1] + Math.sin(a) * 1.75]; s.turn(...q, [[z + 0.5, 0.12], [z + 1.5 + hash(k, e + 2) * 0.6, 0.3], [z + 1.7 + hash(k, e + 2) * 0.6, 0.1]], pick([0xf07ab0, 0xf4d23c, 0x4fc46a, 0xf06a50, 0x8fe0ee], hash(k, e + 5))); } }
  // the name, a letter's worth of black at a time, and the ropes slung outside
  for (const [from, n] of [[0.36, 6], [1.74, 6]]) for (let k = 0; k < n; k++) { const a = from + k * 0.195; bar(at(a, R - 0.55, 2.55), at(a + 0.04, R + 0.55, 2.55), 0.19, 0x14161c); bar(at(a + 0.1, R - 0.1 + (k % 2) * 0.5, 2.55), at(a + 0.03, R - 0.1 + (k % 2) * 0.5, 2.55), 0.16, 0x14161c); }
  for (const [a0, a1] of [[0.15, 1.2], [1.25, 1.95], [2, 3]]) for (let k = 0; k < 8; k++) { const t = k / 8, t1 = (k + 1) / 8, r = (x: number) => R + 1.15 + Math.sin(x * 3.1416) * 0.55; bar(at(a0 + (a1 - a0) * t, r(t), 1.5), at(a0 + (a1 - a0) * t1, r(t1), 1.5), 0.2, 0xa5552e); }
}

/** The red rock round the Star Trek doors, the white mast with its lit windows, the drum of the entrance with the gold star. */
function starTrek(s: Stage, z: number) {
  const { crag, bar } = parkKit(s), tones = [0xb27a5c, 0x9a664e, 0xc48e6c, 0x8a5c4a, 0xb88262];
  const wall = (u0: number, u1: number, d: number, high: number, seed: number) => crag(ccw([front(u0, 0.3), front(u0 + 0.6, d), front((u0 + u1) / 2, d * 0.75), front(u1 - 0.6, d), front(u1, 0.3)]), high, seed, { tones, steep: 11, size: 2, at: (x, y) => high * (0.6 + 0.4 * Math.abs(Math.sin(x * 0.9 + y * 0.6))) });
  wall(38.5, 45.5, 4.8, 13, 11); wall(44.5, 51, 3, 12, 12); wall(50, 61, 2.8, 16, 13); wall(57.5, 66, 4.4, 14, 14);
  for (const [u, d] of [[39.5, 5], [43.4, 4.4], [49.5, 3.4], [58.6, 4.6], [63, 4.8]]) s.turn(...front(u, d), [[z, 0.25], [z + 0.6, 0.2]], 0x3a62e8), bar([...front(u, d - 0.2), z + 0.6], [...front(u, d - 0.7), z + 5.5], 0.18, 0x5070d0, 0x3458ff);
  // the mast: white, stepping in, blue panes, a needle
  const m = front(47, 2.6), mast = (w: number, z0: number, z1: number) => s.box(...m, U, w, w, z0, z1, plain(WHITE, WHITE, { neon: 0x9aa8c8 }));
  mast(2.6, z, z + 3.4); mast(2, z + 3.4, z + 6.8); mast(1.3, z + 6.8, z + 8.8); s.turn(...m, [[z + 8.8, 0.55], [z + 9.6, 0.5], [z + 9.8, 0.16], [z + 12, 0.08]], WHITE);
  slab(s, front(46.3, 2.6), front(47.7, 2.6), 1.4, z + 0.8, z + 2.6, 0x4a8ad8, 0x4a9aff); slab(s, front(46.5, 2.6), front(47.5, 2.6), 1.1, z + 4.2, z + 5.8, 0x4a8ad8, 0x4a9aff);
  // the doors: a grey drum, its porch hood, the star and the title, the gear shop beside it
  const c = front(54, 4), hull = 0x646b79;
  s.turn(...c, [[z, 3.3], [z + 4, 3.1], [z + 4.2, 3.6], [z + 4.7, 3.6]], hull);
  s.turn(...c, [[z + 4.7, 2.7], [z + 9.8, 2.2], [z + 10.2, 1.7]], 0x8a919e);
  for (let k = -2; k <= 2; k++) { const a = -2.06 + k * 0.36; bar([c[0] + Math.cos(a) * 2.75, c[1] + Math.sin(a) * 2.75, z + 5], [c[0] + Math.cos(a) * 2.3, c[1] + Math.sin(a) * 2.3, z + 9.6], 0.14, 0x4a505e); }
  slab(s, front(52.4), front(55.6), 7.45, z, z + 3.2, 0x2b303c); slab(s, front(52.9), front(53.8), 7.6, z + 0.2, z + 2.6, 0xf4e2a8, 0xffd48a); slab(s, front(54.2), front(55.1), 7.6, z + 0.2, z + 2.6, 0xf4e2a8, 0xffd48a);
  const star = (du: number, dv: number): P3 => [...front(54 + du, 7.3), z + 7.4 + dv];
  for (const [a, b, w] of [[[0, 2.2], [0, -0.2], 0.36], [[0, -0.2], [-1.6, -1.9], 0.32], [[0, -0.2], [1.4, -1.4], 0.32], [[0, 1.3], [-0.7, -0.8], 0.28], [[0, 1.3], [0.55, -0.5], 0.28]] as [P, P, number][]) bar(star(...a), star(...b), w, 0xf6c83c, 0xffcf4a);
  s.board(...front(53.8, 7.9), z + 3.4, "STAR TREK", 1, 0xf6e9b0, 0x233a6a, true);
  const shop: P = [23358.2, 12624.4], end: P = [23363.6, 12627];
  s.prism(ccw([shop, end, [end[0] - 0.8, end[1] + 1.8], [shop[0] - 0.8, shop[1] + 1.8]]), z, z + 4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xb9bfc8, rc: 0x7d8490, bright: true });
  slab(s, [23359.6, 12625], [23361.6, 12626], 0.16, z, z + 2.4, NAVY, 0x2c4a7a); slab(s, shop, end, 0.3, z + 2.8, z + 3.5, 0x1c2a4a, 0x7ab0ff);
}

/** The Star Trek cinema: pale walls, a brown roof inside a white parapet, a white flat part to the east, the plant deck behind it. */
function cinema(s: Stage, z: number) {
  const w: P = [23335.4, 12604.4], so: P = [23359.5, 12591], e: P = [23369.6, 12607.8], n: P = [23344.9, 12621.6];
  s.prism([w, so, e, n], z - 1, z + 11.6, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: 0x977a6c, bright: true });
  const u = unit(w, so), back: P = [-u[1], u[0]], mid = (t: number, v: number): P => [w[0] + u[0] * t + back[0] * v, w[1] + u[1] * t + back[1] * v];
  s.box(...mid(13.8, 9.6), u, 26.2, 0.5, z + 11.6, z + 11.85, plain(0xa4897a, 0xa4897a));
  s.prism([so, [23372.6, 12589.6], [23381.4, 12601.6], e], z - 1, z + 11, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: 0xeeebe4, bright: true });
  // doors, lamps and a hatch on the front; the painted clouds run round the west corner
  const at = (t: number): P => [w[0] + u[0] * t, w[1] + u[1] * t];
  slab(s, at(0), at(2.2), 0.14, z, z + 11.6, 0x49b4da, 0x2c74a0); for (const [t, h] of [[0.2, 8.4], [0.6, 6.2]]) slab(s, at(t), at(t + 1.7), 0.24, z + h, z + h + 0.8, 0xf4fbff);
  slab(s, at(14.6), at(16), 0.16, z, z + 2.5, 0x2f6f9f); slab(s, at(5.4), at(7.4), 0.16, z + 6.4, z + 7.8, 0xd5d2cb);
  for (const t of [3.6, 11, 20.5]) { slab(s, at(t), at(t + 0.5), 0.3, z + 3.2, z + 3.7, 0xfff0c8, 0xffd48a); s.lamp([at(t)[0] + u[1] * 1.2, at(t)[1] - u[0] * 1.2], 3.2, true); }
  // the plant deck between the cinema and the hall
  const deck: P[] = [n, e, [23381.4, 12601.6], [23385.8, 12606], [23385, 12615.6], [23368, 12624.8], [23361.5, 12616]];
  s.prism(ccw(deck), z - 1, z + 6.5, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xdad7cf, rc: 0x99948e, bright: true });
  for (const [x, y, l, d, h] of [[23372.6, 12618.6, 3.4, 2.6, 2.2], [23377.6, 12616.8, 3, 2.4, 1.8], [23378.6, 12607.4, 2.6, 2.6, 2], [23366.4, 12617.4, 2, 1.6, 1.4], [23372, 12611, 2.4, 1.8, 1.2]]) { s.box(x, y, U, l, d, z + 6.5, z + 6.5 + h, plain(0xd9dcdb, 0xeef0ef)); s.turn(x, y, [[z + 6.5 + h, 0.7], [z + 6.7 + h, 0.7]], IRON); }
  for (const [a, b] of [[[23367, 12622], [23378, 12611]], [[23365, 12619], [23372, 12614]]] as [P, P][]) s.rod(a, z + 7.3, b, z + 7.3, 0.45, 0xb9bfc4);
}

/** The low stores along the hall's east side: a beige roof to the south, a green-grey one to the north, plant on both. */
function stores(s: Stage, z: number) {
  const v = unit(HS, HE), m: P = [v[1], -v[0]], at = (t: number, d: number): P => [HS[0] + v[0] * t + m[0] * d, HS[1] + v[1] * t + m[1] * d], q = (t0: number, t1: number, d0: number, d1: number): P[] => ccw([at(t0, d0), at(t1, d0), at(t1, d1), at(t0, d1)]);
  s.prism(q(-9, 26, 1.6, 9.6), z - 1, z + 4.4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xe8e2d4, rc: 0xd6c6ae });
  s.prism(q(26.5, 49, 1.6, 8.6), z - 1, z + 5.2, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: 0x8fa194 });
  s.prism(q(28, 47, 3, 6.6), z + 5.2, z + 6.1, plain(0x8a9a8e, 0x9db0a2));
  for (const [t, d] of [[-3, 5.6], [6, 4], [15, 6.8]]) s.box(...at(t, d), v, 1.8, 1.4, z + 4.4, z + 5.6, plain(0xc9ced2, 0xe4e7e9));
  for (const t of [49.8, 51.6]) s.box(...at(t, 4), v, 1.4, 1.4, z, z + 1.4, plain(0xc9ced2, 0xf0f2f3));
  for (const t of [-6, 2, 10, 18]) windows(s, at(t, 9.6), at(t + 4, 9.6), 1, z + 0.4, z + 2.4);
  // the roofed way along the zone's east side and the white wall that curves up to the arcade behind
  s.prism([[23405.6, 12625], [23408.4, 12624.4], [23421, 12649.6], [23418, 12651]], z - 0.5, z + 2.8, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xd9d4ca, rc: 0xb3aea6 });
  const bow: P[] = [[23420.4, 12650], [23421.4, 12656], [23420.4, 12661.4], [23418.2, 12666], [23416, 12669.6]];
  for (let i = 0; i + 1 < bow.length; i++) { const a = bow[i], b = bow[i + 1]; s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.3, 0.7, z, z + 3.2, plain(0xf0ece2, 0xfaf7ef)); }
}

/** The Lookout: a white shaft with a slide wound round it, the glazed cabin, the red lid and the yellow periscope; the pups' balloons rise on wires from it. */
function lookout(s: Stage, z: number) {
  const { bar } = parkKit(s), [x, y] = LOOKOUT;
  s.add({ k: "lathe", x, y, prof: [[z, 2.1], [z + 0.5, 1.9], [z + 1.2, 1.3], [z + 20.6, 1.05]], tex: Tex.PLAIN, c: 0xeef3f8, seed: 3, neon: 0x8fa8d8 });
  bulbs(s, LOOKOUT, 8, 1.2, 22, 0x4a8cff);
  for (const h of [6.4, 12.8]) s.turn(x, y, [[z + h, 1.32], [z + h + 0.5, 1.3]], TRIM);
  // the cabin: blue bowl, gold ring, glass, red lid
  const lit = (prof: P[], c: number, neon: number) => s.add({ k: "lathe", x, y, prof: prof.map(([h, r]): P => [z + h, r]), tex: Tex.PLAIN, c, seed: 7, neon });
  lit([[19.6, 1.1], [20.4, 2.6], [21.6, 4.1], [22.3, 4.5]], TRIM, 0x3a7cff);
  lit([[22.3, 4.9], [23.1, 4.95]], YELLOW, 0xffc23a);
  lit([[23.1, 4.25], [25.4, 4.2]], 0x8fd4ee, 0xbfe6ff);
  for (let k = 0; k < 16; k++) { const a = k * 0.3927; bar([x + Math.cos(a) * 4.3, y + Math.sin(a) * 4.3, z + 23], [x + Math.cos(a) * 4.25, y + Math.sin(a) * 4.25, z + 25.4], 0.11, TRIM); bar([x + Math.cos(a) * 4.7, y + Math.sin(a) * 4.7, z + 22.2], [x + Math.cos(a) * 4.75, y + Math.sin(a) * 4.75, z + 22.3], 0.2, 0xfff6d0, 0xfff0b0); }
  lit([[25.4, 4.3], [25.5, 4.55], [26, 4.35], [26.7, 3.1], [27.2, 1.7], [27.45, 0.5]], RED, 0xb8242c);
  bar([x, y, z + 27], [x, y, z + 28.5], 0.38, YELLOW, 0xd09a20); bar([x, y, z + 28.5], [x + 1.3, y - 1, z + 28.6], 0.42, YELLOW, 0xd09a20);
  // the badge under the cabin
  for (const [h, r, c] of [[18.1, 1, RED], [18.1, 0.55, WHITE], [18.15, 0.28, RED]]) bar([x, y - 1.2 - (1 - r) * 0.5, z + h - 0.15], [x, y - 1.2 - (1 - r) * 0.5, z + h + 0.15], r, c, c === WHITE ? 0xe8e8e8 : undefined);
  // the slide: two turns and a half from under the cabin to the ground
  const coil = s.coil(LOOKOUT, 2.45, 40, -2.6, 19.4, 1.2);
  for (let i = 0; i + 1 < coil.length; i++) { const p: P3 = [coil[i][0], coil[i][1], z + coil[i][2]], q: P3 = [coil[i + 1][0], coil[i + 1][1], z + coil[i + 1][2]]; bar(p, q, 0.42, 0xaeb6c2); const out = (v: P3, h: number): P3 => [x + (v[0] - x) * 1.2, y + (v[1] - y) * 1.2, v[2] + h]; bar(out(p, 0.45), out(q, 0.45), 0.17, 0xeaa52e, 0xc07a20); if (i % 6 === 0) bar(p, [x, y, p[2]], 0.09, 0xd5dade); }
  // To the Rescue: balloon cabins with a propeller on a white umbrella, three up on their wires, three loading below
  const balloon = (a: number, r: number, h: number, c: number) => { const q: P = [x + Math.cos(a) * r, y + Math.sin(a) * r];
    s.prism(ring(q, 1, 8), z + h, z + h + 1.15, plain(c, dim(c, 0.8), { airy: h > 1 })); s.prism(ring(q, 1.08, 8), z + h + 1.15, z + h + 1.3, plain(WHITE, WHITE, { airy: true }));
    s.turn(...q, [[z + h + 2.6, 1.45], [z + h + 2.85, 1.3], [z + h + 3.3, 0.5]], c === 0x2f78d8 ? 0xf2f6fa : pick([0xf7f4ee, 0xf6d6e4], hash(Math.round(a * 9), 5103)));
    for (const e of [-0.8, 0.8]) bar([q[0] + e, q[1], z + h + 1.2], [q[0] + e * 0.6, q[1], z + h + 2.7], 0.08, 0x8a9099);
    bar([q[0] - 1.25, q[1] + 0.3, z + h + 3.55], [q[0] + 1.25, q[1] - 0.3, z + h + 3.55], 0.14, 0x3f8ad8); bar([q[0], q[1], z + h + 3.2], [q[0], q[1], z + h + 3.7], 0.16, 0x3f8ad8);
    if (h > 1) bar([q[0], q[1], z + h + 3.6], [x + Math.cos(a) * 4.3, y + Math.sin(a) * 4.3, z + 21.6], 0.06, 0xc9ced4); };
  balloon(3.5, 5.4, 11, 0xee6a9a); balloon(5.6, 5.6, 7.2, 0x58b848); balloon(1.3, 5.4, 13.5, 0xe8413a);
  balloon(2.7, 5.6, 0.5, RED); balloon(4.4, 5.4, 0.5, 0x2f78d8); balloon(6.1, 5.6, 0.5, YELLOW);
  // the island's fence, and the striped awning that bends round its east side
  for (let k = 0; k < 44; k++) { const a = (k / 44) * 6.2832, b = ((k + 1) / 44) * 6.2832, p: P = [x + Math.cos(a) * 8, y + Math.sin(a) * 8], q: P = [x + Math.cos(b) * 8, y + Math.sin(b) * 8]; s.rod(p, z, p, z + 1.1, 0.08, WHITE); s.rod(p, z + 1, q, z + 1, 0.07, WHITE); }
  for (let k = 0; k < 17; k++) { const a0 = -100 + k * 6.6, out = arc(LOOKOUT, 10.3, a0, a0 + 6.6, 2), inn = arc(LOOKOUT, 7.6, a0, a0 + 6.6, 2), c = k % 2 ? 0x3f9ad8 : 0xf6f8fa;
    s.prism(ccw([...out, ...inn.reverse()]), z + 2.7, z + 3.2, plain(c, c, { airy: true, neon: dim(c, 0.6) }));
    s.prism(ccw([...arc(LOOKOUT, 9.7, a0, a0 + 6.6, 2), ...arc(LOOKOUT, 8.3, a0, a0 + 6.6, 2).reverse()]), z + 3.2, z + 3.7, plain(c, c, { airy: true, neon: dim(c, 0.6) }));
    if (k % 3 === 0) for (const r of [8, 10]) { const [p] = arc(LOOKOUT, r, a0 + 2, a0 + 3, 1); s.rod(p, z, p, z + 2.8, 0.1, WHITE); } }
}

/** A toy car: body, cab and four dark wheels, `u` the way it looks. */
function buggy(s: Stage, [x, y]: P, u: P, c: number, b: number, l = 1.9, w = 1.2) {
  const n: P = [-u[1], u[0]];
  for (const e of [-1, 1]) for (const f of [-1, 1]) s.box(x + u[0] * e * l * 0.34 + n[0] * f * w * 0.5, y + u[1] * e * l * 0.34 + n[1] * f * w * 0.5, u, 0.5, 0.3, b, b + 0.45, plain(IRON));
  s.box(x, y, u, l, w, b + 0.2, b + 0.75, plain(c)); s.box(x - u[0] * l * 0.18, y - u[1] * l * 0.18, u, l * 0.4, w * 0.8, b + 0.75, b + 1.2, plain(c, WHITE, { airy: true }));
}

/** Zuma's Zoomers: eight hovercraft on arms round a lighthouse, a curved roof of white slats behind them. */
function zoomers(s: Stage, z: number) {
  const { bar } = parkKit(s), [x, y] = ZUMA;
  s.turn(x, y, [[z, 2.3], [z + 0.6, 2.2], [z + 0.8, 1.2]], TRIM);
  const shine = (prof: P[], c: number, neon: number) => s.add({ k: "lathe", x, y, prof, tex: Tex.PLAIN, c, seed: 5, neon });
  shine([[z + 0.8, 1], [z + 2.9, 0.88]], WHITE, 0xc8d4f0); shine([[z + 2.9, 0.98], [z + 3.7, 0.95]], RED, 0xc02830); shine([[z + 3.7, 0.86], [z + 4.7, 0.82]], WHITE, 0xc8d4f0);
  bulbs(s, ZUMA, 8.6, 1.3, 24, 0x6ab8ff);
  shine([[z + 4.7, 1.45], [z + 5.1, 1.45]], RED, 0xc02830); shine([[z + 5.1, 0.85], [z + 6, 0.85]], 0xfff2b0, 0xffe27a); shine([[z + 6, 1.15], [z + 6.4, 0.9], [z + 7, 0.14]], RED, 0xc02830);
  for (let k = 0; k < 8; k++) { const a = k * 0.7854 + 0.3, h = z + 0.5 + (k % 2 ? 1.2 : 0.2), q: P = [x + Math.cos(a) * 6, y + Math.sin(a) * 6], t: P = [-Math.sin(a), Math.cos(a)];
    bar([x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, z + 1.9], [q[0], q[1], h + 0.2], 0.2, TRIM, 0x2a58c0); buggy(s, q, t, k % 4 === 0 ? 0xe9eadc : WHITE, h, 2.2, 1.35);
    bar([q[0] + t[0] * 1.15, q[1] + t[1] * 1.15, h + 0.5], [q[0] + t[0] * 1.2, q[1] + t[1] * 1.2, h + 0.55], 0.2, 0xfff6d0, 0xfff0b0);
    s.box(...q, t, 0.7, 1.4, h + 0.75, h + 0.82, plain(pick([0xf0c33c, 0x2f8f9a, 0x7a9a3c], hash(k, 5104)))); }
  for (let k = 0; k < 36; k++) { const a = (k / 36) * 6.2832, b = ((k + 1) / 36) * 6.2832, p: P = [x + Math.cos(a) * 8.6, y + Math.sin(a) * 8.6], q: P = [x + Math.cos(b) * 8.6, y + Math.sin(b) * 8.6]; s.rod(p, z, p, z + 1.2, 0.09, WHITE); s.rod(p, z + 1.1, q, z + 1.1, 0.08, WHITE); s.rod(p, z + 0.6, q, z + 0.6, 0.06, WHITE); }
  for (let k = 0; k < 13; k++) { const a0 = 68 + k * 11.2, p = [...arc(ZUMA, 10.6, a0, a0 + 10, 2), ...arc(ZUMA, 9, a0, a0 + 10, 2).reverse()], [q] = arc(ZUMA, 9.8, a0 + 5, a0 + 6, 1); s.prism(ccw(p), z + 3.1, z + 3.45, plain(0xb9c2cc, k % 2 ? 0xe9ecef : 0xd2d8de, { airy: true })); s.rod(q, z, q, z + 3.1, 0.12, WHITE); }
}

/** Cap'n Turbot's Sea Patrol: the Flounder rocking on a blue track between the fishermen's huts. */
function turbot(s: Stage, z: number) {
  const { bar } = parkKit(s), a: P = [23274.6, 12635.6], b: P = [23277.4, 12619.4], u = unit(a, b), n: P = [-u[1], u[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (t: number, e: number): P3 => [a[0] + u[0] * l * t + n[0] * e, a[1] + u[1] * l * t + n[1] * e, z + 0.6 + 14 * (t - 0.5) ** 2];
  for (let k = 0; k < 14; k++) { for (const e of [-1.1, 1.1]) bar(at(k / 14, e), at((k + 1) / 14, e), 0.24, 0x2f8ed8, 0x1f5aa8); bar(at(k / 14, -1.1), at(k / 14, 1.1), 0.14, 0x55aee6); if (k % 3 === 0) { const [px, py, pz] = at(k / 14, 0); s.rod([px, py], z, [px, py], pz, 0.18, 0x2f8ed8); } }
  const c: P = [a[0] + u[0] * l * 0.52, a[1] + u[1] * l * 0.52];
  s.box(...c, u, 9, 2.3, z + 1, z + 1.7, plain(PURPLE, 0x8a50b8, { neon: 0x6a3a98 })); s.box(...c, u, 9.4, 2.6, z + 1.7, z + 2.15, plain(WHITE, 0xb98ad8));
  for (const e of [-1, 1]) s.box(c[0] + u[0] * e * 5, c[1] + u[1] * e * 5, u, 1.2, 1.6, z + 1.5, z + 2.7, plain(WHITE, PURPLE));
  for (let k = -3; k <= 3; k++) { const q: P = [c[0] + u[0] * k * 1.15 - n[0] * 1.35, c[1] + u[1] * k * 1.15 - n[1] * 1.35]; bar([q[0], q[1], z + 1.75], [q[0] - n[0] * 0.2, q[1] - n[1] * 0.2, z + 1.75], 0.42, 0x2f9ae0); bar([q[0] - n[0] * 0.3, q[1] - n[1] * 0.3, z + 1.75], [q[0] - n[0] * 0.4, q[1] - n[1] * 0.4, z + 1.75], 0.18, WHITE); }
  for (const e of [-1.2, 1.2]) for (const f of [-1, 1]) { const q: P = [c[0] + u[0] * e + n[0] * f, c[1] + u[1] * e + n[1] * f]; s.rod(q, z + 2.1, q, z + 3.6, 0.14, 0x2f78c8); }
  s.box(...c, u, 3, 2.1, z + 3.6, z + 4.3, { roof: Roof.HIP, slope: 0.5, wc: RED, rc: RED, airy: true });
  // the pier: a plank roof on posts along the west, the huts with their gables, one with a solar panel
  const deck: P[] = [[23265.2, 12636], [23265.4, 12621.6], [23270, 12621.8], [23269.8, 12632.6], [23276, 12636.2], [23275, 12638.6], [23269.4, 12636.4]];
  for (const q of deck) s.rod(q, z, q, z + 2.8, 0.14, 0x5a6a80);
  s.prism(ccw(deck), z + 2.8, z + 3.1, plain(0x3a4a66, 0x435572, { airy: true }));
  for (let t = 12622.4; t < 12635.6; t += 1.1) s.box(23267.6, t, [1, 0], 4.4, 0.18, z + 3.1, z + 3.16, plain(0x2f3d58, 0x2f3d58, { airy: true }));
  const hut = (q: P, along: P, len: number, d: number, h: number, wall: number, roof: number) => { s.box(...q, along, len, d, z, z + h, plain(wall)); s.box(...q, along, len + 0.5, d + 0.6, z + h, z + h + 1.3, { roof: Roof.HIP, slope: 0.6, wc: roof, rc: roof }); };
  hut([23268.2, 12640], unit([23265, 12641.4], [23272, 12638]), 6.4, 4, 2.8, 0xa9543c, 0x9a5f4e);
  hut([23278.6, 12632.6], [0.94, -0.34], 2.8, 2.6, 2.4, 0xd9a04a, 0xc9ae70);
  hut([23268.4, 12619.6], [0.94, -0.34], 3, 3, 3.4, 0xd9622c, 0xc0522a);
  for (let k = 0; k < 3; k++) s.box(23267.6 + k * 0.95, 12618.6 - k * 0.34, [0.94, -0.34], 0.85, 1.5, z + 4.75, z + 4.9, plain(0x2b3a66, 0x35508c, { airy: true }));
  walk([[23279.3, 12634], [23281, 12621]], 1.6, 0, (px, py) => s.rod([px, py], z, [px, py], z + 1, 0.08, IRON));
}

/** The town hall of Adventure Bay: cream walls, green bands and roof, a porch, the clock and its little dome. */
function townHall(s: Stage, z: number) {
  const a: P = [23285.4, 12657.8], u = unit(a, [23300, 12654.6]), n: P = [-u[1], u[0]], L = 14.9, D = 10.4;
  const at = (t: number, v: number): P => [a[0] + u[0] * t + n[0] * v, a[1] + u[1] * t + n[1] * v], q = (t0: number, t1: number, v0: number, v1: number): P[] => [at(t0, v0), at(t1, v0), at(t1, v1), at(t0, v1)];
  s.prism(q(0, L, 0, D), z - 1, z + 8.4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: CREAM, rc: 0x6faf70, bright: true, neon: dim(CREAM, 0.42) });
  s.prism(q(-0.3, L + 0.3, -0.3, D + 0.3), z + 3.9, z + 4.4, plain(LIME, 0x76c464, { neon: 0x4f8f40 }));
  s.prism(q(-0.3, L + 0.3, -0.3, D + 0.3), z + 8.5, z + 9.3, plain(LIME, 0x86c884, { neon: 0x4f8f40 }));
  s.prism(q(0.9, L - 0.9, 0.9, D - 0.9), z + 9.3, z + 10, plain(0x66a86a, 0x72b476, { neon: 0x3f7a38 }));
  s.prism(q(2.4, L - 2.4, 1.8, D - 1.8), z + 10, z + 10.6, plain(0x66a86a, 0x7cbc7c, { neon: 0x457f3c }));
  for (const t of [3.2, L - 3.2]) s.prism(ring(at(t, D / 2), 2.5, 14), z + 10.6, z + 11.1, plain(0x6cb070, 0x86c482, { neon: 0x4a8a42 }));
  windows(s, at(0.6, 0), at(L - 0.6, 0), 5, z + 5.3, z + 6.7); windows(s, at(0.4, 0), at(5.4, 0), 2, z + 1.2, z + 2.8);
  windows(s, at(L, 0.6), at(L, D - 0.6), 3, z + 5.3, z + 6.7); windows(s, at(L, 0.6), at(L, D - 0.6), 3, z + 1.2, z + 2.8);
  // the porch: a green roof with a rounded front on white columns, the doors under it
  s.prism(ccw([at(5.6, 0), at(5.6, -3), at(7, -4.2), at(12.4, -4.2), at(13.8, -3), at(13.8, 0)]), z + 3.6, z + 4.5, plain(0x6ec86a, LIME, { airy: true, neon: 0x4f8f40 }));
  for (const t of [6, 8.6, 10.8, 13.4]) s.turn(...at(t, -3.3), [[z, 0.36], [z + 3.6, 0.3]], WHITE);
  slab(s, at(7.6, 0), at(11.8, 0), 0.16, z, z + 3, 0x4a3a30, 0xd89a50);
  // the clock on a gable over the front, the cupola with its green dome
  s.box(...at(8.6, 0.1), u, 2.4, 1, z + 9.3, z + 11, plain(LIME));
  slab(s, at(7.9, 0), at(9.3, 0), 0.62, z + 9.55, z + 10.85, WHITE, 0xfff2c8); slab(s, at(8.52, 0), at(8.68, 0), 0.76, z + 10.1, z + 10.75, IRON); slab(s, at(8.6, 0), at(9.05, 0), 0.76, z + 10.1, z + 10.25, IRON);
  const c = at(L * 0.47, D * 0.55);
  s.turn(...c, [[z + 10.6, 1.9], [z + 11.1, 1.85]], LIME);
  for (let k = 0; k < 6; k++) { const w = k * 1.047; s.turn(c[0] + Math.cos(w) * 1.4, c[1] + Math.sin(w) * 1.4, [[z + 11.1, 0.18], [z + 12.6, 0.18]], WHITE); }
  s.add({ k: "lathe", x: c[0], y: c[1], prof: [[z + 12.6, 1.8], [z + 12.9, 1.75], [z + 13.6, 1.5], [z + 14.2, 1], [z + 14.6, 0.3], [z + 15, 0.08]], tex: Tex.PLAIN, c: GREEN, seed: 11, neon: 0x2f9a58 });
}

/** The long blue-roofed row of shops under the painted wall, with the little houses of the town in front of it. */
function shops(s: Stage, z: number) {
  const a: P = [23304.8, 12647.8], u = unit(a, [23323.7, 12637.8]), n: P = [-u[1], u[0]];
  const at = (t: number, v: number): P => [a[0] + u[0] * t + n[0] * v, a[1] + u[1] * t + n[1] * v], q = (t0: number, t1: number, v0: number, v1: number): P[] => [at(t0, v0), at(t1, v0), at(t1, v1), at(t0, v1)];
  s.prism(q(0, 13, 0, 7.6), z - 1, z + 4.4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: SHOP, rc: 0xe4cbb4, neon: dim(SHOP, 0.45) });
  s.prism(q(13, 21.4, 0, 7.6), z - 1, z + 4.9, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: TEAL, rc: 0xd9c2ae, neon: dim(TEAL, 0.45) });
  for (const [t, v] of [[3, 4], [8.5, 5], [16.5, 3.4]]) s.box(...at(t, v), u, 1.6, 1.2, z + 4.4, z + 5.8, plain(0xc9d2d8, 0xe4e9ec));
  // a red-and-white stall, a white house with a teal band and a round-headed door, a mint one
  const house = (t: number, l: number, d: number, h: number, wall: number, roof: number, trim: number) => {
    s.prism(q(t, t + l, -d, 0), z - 0.5, z + h, plain(wall, roof, { neon: dim(wall, 0.5) })); s.prism(q(t - 0.3, t + l + 0.3, -d - 0.3, 0.2), z + h, z + h + 0.45, plain(trim, roof, { neon: dim(trim, 0.8) }));
    windows(s, at(t + 0.2, -d), at(t + l - 0.2, -d), Math.max(1, Math.round(l / 1.8)), z + 1.1, z + Math.min(2.3, h - 0.5), 0x35506a, trim); };
  house(0.6, 4.2, 2.6, 2.9, WHITE, 0xeef0f2, RED); house(8.6, 5.2, 2.4, 3.9, WHITE, 0xdfe6ea, 0x3fb48a); house(15, 3.4, 1.8, 3, 0xf6d884, 0xf2e6c0, 0xd96a3a);
  for (let k = 0; k < 5; k++) slab(s, at(0.6 + k * 0.84, -2.6), at(1.44 + k * 0.84, -2.6), 0.55, z + 2.3, z + 2.75, k % 2 ? WHITE : RED);
  s.turn(...at(11.2, -2.5), [[z + 2, 0.75], [z + 2.5, 0.7], [z + 3, 0.1]], RED);
}

/** The white and teal flag house at the south corner: the raised part with a rounded end and a band of glass, low white wings with red edges. */
function flagHouse(s: Stage, z: number) {
  const up: P[] = [[23267.8, 12607.4], [23269.6, 12601.8], [23282.6, 12606.4], [23285.4, 12608], [23286.8, 12610.4], [23285.8, 12613], [23282.6, 12614], [23271.8, 12611]];
  for (const [p, h] of [[[[23263, 12616.6], [23265.8, 12606.6], [23269.6, 12608], [23266.8, 12617.6]], 4], [[[23267.6, 12614.2], [23268.8, 12610.2], [23277.2, 12612.8], [23276, 12616.4]], 4.2], [[[23270.8, 12602.6], [23272.6, 12597], [23281, 12599.4], [23279.4, 12604.6]], 3.8]] as [P[], number][]) {
    s.prism(ccw(p), z - 1, z + h, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WHITE, rc: 0xe6d2c0 });
    const q = ccw(p); q.forEach((a, i) => { const b = q[(i + 1) % q.length]; if (b[0] > a[0]) { slab(s, a, b, 0.14, z + h - 0.3, z + h + 0.2, RED, dim(RED, 0.6)); windows(s, a, b, Math.max(1, Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4)), z + 0.9, z + 2.6); } });
  }
  s.prism(ccw(up), z - 1, z + 6.2, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: 0xdfe9ec, rc: 0xdcc4b0 });
  const q = ccw(up); q.forEach((a, i) => { const b = q[(i + 1) % q.length]; if (b[0] <= a[0]) return; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); slab(s, a, b, 0.2, z + 3.8, z + 5.7, 0x2f6fa8, 0x6ab8ff); for (let t = 0; t <= l; t += 1.3) { const m: P = [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l], e: P = [a[0] + ((b[0] - a[0]) * Math.min(l, t + 0.16)) / l, a[1] + ((b[1] - a[1]) * Math.min(l, t + 0.16)) / l]; slab(s, m, e, 0.3, z + 3.8, z + 5.7, WHITE); } slab(s, a, b, 0.45, z + 6, z + 7.1, TEAL, 0x1f7f94); });
  q.forEach((a, i) => { const b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), l + 0.4, 0.5, z + 6.9, z + 7.25, plain(TEAL, 0x58c8da, { airy: true })); });
  const f: P = [23283.6, 12611]; s.rod(f, z + 6.2, f, z + 11.6, 0.14, 0xd9dcdb); s.box(f[0] + 1.1, f[1], [1, 0], 2.1, 0.12, z + 10.2, z + 11.5, plain(RED, RED, { airy: true }));
  // the pups' shield on the front of the raised part: red, a white paw
  const m: P3 = [23277.6, 12603.4, z + 5], { bar } = parkKit(s), dot = (dx: number, dz: number, r: number, c: number, d: number) => bar([m[0] + dx, m[1] - d, m[2] + dz - 0.1], [m[0] + dx, m[1] - d, m[2] + dz + 0.1], r, c, c === WHITE ? 0xf0f0f0 : 0xb8242c);
  dot(0, 0, 1.5, TRIM, 0); dot(0, 0, 1.25, RED, 0.5); dot(0, -0.35, 0.55, WHITE, 1.2); for (const [dx, dz] of [[-0.75, 0.2], [-0.28, 0.65], [0.28, 0.65], [0.75, 0.2]]) dot(dx, dz, 0.24, WHITE, 1.4);
}

/** Rubble & Crew: the builders' yellow tower with its badge, a blue roof on yellow posts, lorries going round inside a white fence. */
function rubble(s: Stage, z: number) {
  const { bar } = parkKit(s), [x, y] = RUBBLE, n: P = [-U[1], U[0]];
  const at = (t: number, k = 1): P => [x + (U[0] * Math.cos(t) * 6.2 + n[0] * Math.sin(t) * 4.3) * k, y + (U[1] * Math.cos(t) * 6.2 + n[1] * Math.sin(t) * 4.3) * k];
  for (let k = 0; k < 30; k++) { const p = at((k / 30) * 6.2832), q = at(((k + 1) / 30) * 6.2832), m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    s.box(...m, unit(p, q), l + 0.05, 0.3, z, z + 0.4, plain(k % 2 ? IRON : YELLOW)); s.rod(p, z, p, z + 1.4, 0.1, WHITE); for (const h of [0.85, 1.35]) s.rod(p, z + h, q, z + h, 0.08, WHITE); }
  s.turn(x, y, [[z, 1.5], [z + 0.3, 1.4]], 0x8fae7a);
  for (let k = 0; k < 12; k++) { const p = at((k / 12) * 6.2832); bar([p[0], p[1], z + 1.4], [p[0], p[1], z + 1.65], 0.16, 0xf6f4ec, 0xffd48a); }
  for (const [i, c] of [0xee7a2a, RED, 0x2f62c8, YELLOW, 0x2fa08a].entries()) { const t = i * 1.2566 + 0.5, p = at(t, 0.62), q = at(t + 0.15, 0.62); buggy(s, p, unit(p, q), c, z + 0.1, 2.1, 1.3); }
  const roof: P[] = [[23315.2, 12636.4], [23320.8, 12633.2], [23324.4, 12639.2], [23318.8, 12642.2]];
  for (const q of [[23316.4, 12636.8], [23320.4, 12634.6], [23319.2, 12641], [23323.2, 12638.8]] as P[]) s.turn(...q, [[z, 0.36], [z + 4, 0.36]], YELLOW);
  s.prism(roof, z + 4, z + 4.55, plain(WHITE, 0x5aa6e0, { airy: true, neon: 0x3a7ab8 }));
  // the crane tower, its jib over the track, the badge with the crew's name
  const c: P = [23322.7, 12632.4];
  for (const e of [-0.6, 0.6]) for (const f of [-0.6, 0.6]) bar([c[0] + e, c[1] + f, z], [c[0] + e * 0.7, c[1] + f * 0.7, z + 6], 0.2, YELLOW, dim(YELLOW, 0.6));
  for (let h = 0.4; h < 5.6; h += 1.3) { bar([c[0] - 0.6, c[1] - 0.55, z + h], [c[0] + 0.6, c[1] - 0.55, z + h + 1.2], 0.12, 0xe08a1c); bar([c[0] + 0.6, c[1] - 0.55, z + h], [c[0] - 0.6, c[1] - 0.55, z + h + 1.2], 0.12, 0xe08a1c); }
  s.box(...c, U, 2, 1.8, z + 6, z + 6.9, plain(YELLOW)); bar([c[0], c[1], z + 6.8], [c[0] + 3.4, c[1] - 1.9, z + 7.2], 0.3, YELLOW, dim(YELLOW, 0.6)); bar([c[0] + 3.2, c[1] - 1.8, z + 7], [c[0] + 3.2, c[1] - 1.8, z + 5], 0.07, IRON);
  s.board(c[0], c[1] - 1.2, z + 4.9, "RUBBLE", 1, 0xf6a21c, 0x1f4a8a, true); s.board(c[0], c[1] - 1.3, z + 2.8, "CREW", 1, 0xffffff, 0x2f6fb8, true);
}

/** Marshall's Fire Patrol: fire engines going round the burning houses, an escape ladder, the brigade's sign. */
function fire(s: Stage, z: number) {
  const { bar } = parkKit(s), [x, y] = MARSHALL;
  for (let k = 0; k < 28; k++) { const a = (k / 28) * 6.2832, b = ((k + 1) / 28) * 6.2832, p: P = [x + Math.cos(a) * 6.3, y + Math.sin(a) * 6.3], q: P = [x + Math.cos(b) * 6.3, y + Math.sin(b) * 6.3]; s.rod(p, z, p, z + 1.3, 0.1, k % 4 ? WHITE : RED); s.rod(p, z + 1.25, q, z + 1.25, 0.08, WHITE); s.rod(p, z + 0.7, q, z + 0.7, 0.06, WHITE); }
  bulbs(s, MARSHALL, 6.3, 1.45, 14, 0xffb070);
  for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.7, q: P = [x + Math.cos(a) * 4.5, y + Math.sin(a) * 4.5], u: P = [-Math.sin(a), Math.cos(a)]; buggy(s, q, u, RED, z + 0.1, 2.6, 1.35); s.box(q[0] + u[0] * 0.6, q[1] + u[1] * 0.6, u, 0.9, 1.3, z + 0.8, z + 1.75, plain(RED, 0x7fc4f0)); s.turn(q[0] + u[0] * 0.6, q[1] + u[1] * 0.6, [[z + 1.75, 0.22], [z + 2, 0.18]], 0x3a8ae8); }
  const house = (q: P, l: number, h: number, wall: number, trim: number, floors: number) => { const u: P = [0.92, -0.39]; s.box(...q, u, l, 2, z, z + h, plain(wall, trim)); s.box(...q, u, l + 0.3, 2.3, z + h, z + h + 0.35, plain(trim));
    const e = (t: number): P => [q[0] + u[0] * t * l + u[1], q[1] + u[1] * t * l - u[0]]; for (let f = 1; f < floors; f++) windows(s, e(-0.5), e(0.5), 2, z + f * 1.8 + 0.4, z + f * 1.8 + 1.35, f === 2 || wall === 0xe8674a ? 0xf08a28 : 0x3a3030); };
  house([x - 0.7, y + 0.6], 2.6, 6.4, 0xe8674a, 0xf2ead8, 4); house([x + 1.6, y - 0.4], 2, 5.4, 0xdfd27a, 0x9a5a40, 3);
  s.turn(x, y, [[z, 2.6], [z + 1.6, 2.5]], 0xa8382c);
  const l: P = [x + 3.4, y - 1.2];
  for (const e of [-0.45, 0.45]) bar([l[0] + e, l[1], z], [l[0] + e - 0.6, l[1] + 1.4, z + 7.4], 0.13, 0xd5dade); for (let k = 1; k < 9; k++) bar([l[0] - 0.45 - k * 0.067, l[1] + k * 0.155, z + k * 0.82], [l[0] + 0.45 - k * 0.067, l[1] + k * 0.155, z + k * 0.82], 0.08, 0xd5dade);
  s.box(l[0] - 0.6, l[1] + 1.4, [1, 0], 1.5, 1.2, z + 7.4, z + 8.2, plain(0xd5dade, 0xaab2bb, { airy: true }));
  s.board(x + 1.4, y - 6.8, z + 0.6, "FIRE", 1, 0xf6c23c, 0x1f7f9a, true);
}

/** Skye's Flyers: white helicopters circling a purple mast with a cloud on top, their gate and the curved roof by the cinema. */
function flyers(s: Stage, z: number) {
  const { bar } = parkKit(s), [x, y] = SKYE;
  s.turn(x, y, [[z, 2], [z + 0.7, 1.8], [z + 0.9, 0.8]], 0x6c4aa8);
  s.add({ k: "lathe", x, y, prof: [[z + 0.9, 0.62], [z + 9.8, 0.46]], tex: Tex.PLAIN, c: PURPLE, seed: 9, neon: 0x9a4ae0 });
  s.add({ k: "lathe", x, y, prof: [[z + 9.6, 0.4], [z + 10.1, 1.25], [z + 10.7, 1.05], [z + 11.2, 0.3]], tex: Tex.PLAIN, c: 0xfbeef8, seed: 9, neon: 0xffd8f4 });
  s.turn(x, y, [[z + 6.6, 0.8], [z + 7, 1.6], [z + 7.3, 0.7]], 0xf29ac8);
  for (let k = 0; k < 7; k++) { const a = k * 0.8976 + 0.2, h = z + (k % 3 === 0 ? 4.6 : k % 3 === 1 ? 3 : 1.6), q: P = [x + Math.cos(a) * 4.8, y + Math.sin(a) * 4.8], t: P = [-Math.sin(a), Math.cos(a)];
    bar([x, y, z + 5.2], [q[0], q[1], h + 1], 0.17, PURPLE, 0x6a2aa0);
    s.box(...q, t, 1.9, 1.15, h, h + 1, plain(0xf6f4f8, WHITE, { airy: true })); s.box(...q, t, 1.94, 1.19, h + 0.3, h + 0.55, plain(k % 2 ? 0xee6aae : PURPLE, WHITE, { airy: true }));
    bar([q[0] - t[0] * 0.9, q[1] - t[1] * 0.9, h + 0.55], [q[0] - t[0] * 1.9, q[1] - t[1] * 1.9, h + 0.8], 0.2, 0xf6f4f8);
    bar([q[0] - 0.9, q[1] - 0.3, h + 1.45], [q[0] + 0.9, q[1] + 0.3, h + 1.45], 0.09, 0xb8bcc8); bar([q[0], q[1], h + 1], [q[0], q[1], h + 1.45], 0.09, 0xb8bcc8); }
  for (let k = 0; k < 26; k++) { const a = (k / 26) * 6.2832, b = ((k + 1) / 26) * 6.2832, p: P = [x + Math.cos(a) * 6.4, y + Math.sin(a) * 6.4], q: P = [x + Math.cos(b) * 6.4, y + Math.sin(b) * 6.4]; s.rod(p, z, p, z + 1.2, 0.09, WHITE); s.rod(p, z + 1.1, q, z + 1.1, 0.08, WHITE); }
  bulbs(s, SKYE, 6.4, 1.35, 18, 0xd070ff);
  // the queue's curved roof under the painted wall
  for (let k = 0; k < 9; k++) { const a0 = -75 + k * 12, p = [...arc(SKYE, 8.6, a0, a0 + 12, 2), ...arc(SKYE, 6.8, a0, a0 + 12, 2).reverse()], [q] = arc(SKYE, 7.7, a0 + 6, a0 + 7, 1); s.prism(ccw(p), z + 3.1, z + 3.5, plain(0x8a7ab8, 0x9aa8c4, { airy: true, neon: 0x6a3ac0 })); if (k % 2 === 0) s.rod(q, z, q, z + 3.1, 0.12, WHITE); }
  // the gate: a purple frame tower with the sign, a pup looking out under its little roof
  const g: P = [23326.6, 12621.2];
  for (const e of [-1.3, 1.3]) for (const f of [-0.6, 0.6]) bar([g[0] + e * 1.15, g[1] + f * 1.2, z], [g[0] + e * 0.9, g[1] + f, z + 5.6], 0.24, PURPLE, 0x5a2a88);
  s.box(...g, [1, 0], 3, 1.6, z + 5.4, z + 5.8, plain(0xb46ad0)); for (const e of [-1.3, 1.3]) s.rod([g[0] + e, g[1] - 0.6], z + 5.8, [g[0] + e, g[1] - 0.6], z + 7.4, 0.12, PURPLE); s.box(...g, [1, 0], 3.6, 2, z + 7.4, z + 7.7, plain(0x8a4aa8, 0xa868c8, { airy: true }));
  s.turn(g[0], g[1] - 0.6, [[z + 5.8, 0.45], [z + 6.4, 0.35], [z + 6.9, 0.45], [z + 7.2, 0.15]], 0xf2b45a);
  s.board(g[0], g[1] - 1.3, z + 5.1, "SKYE'S", 1, 0xffffff, 0xd9488e, true); s.board(g[0], g[1] - 1.4, z + 2.9, "FLYERS", 1, 0xffe9f4, 0x8a3ab0, true);
}

/** Traffic Trouble: little rescue cars on their circuit, the station's white roofs on posts, its blue cap, the kiosk by the fence. */
function traffic(s: Stage, z: number) {
  let k = 0; walk([...TRACK, TRACK[0]], 5.6, 1, (x, y, dx, dy) => buggy(s, [x, y], [dx, dy], [YELLOW, WHITE, RED, 0x3f8ad8, WHITE, 0x5fb85a][k++ % 6], z + 0.05, 1.6, 1.05));
  const roof = (p: P[], h: number) => { for (const q of p) s.rod(q, z, q, z + h, 0.14, WHITE); s.prism(ccw(p), z + h, z + h + 0.4, plain(0x9ec4dc, 0xd4e4ee, { airy: true, neon: 0x3a6a8a })); };
  roof([[23316, 12611], [23317.2, 12608.6], [23326, 12612.8], [23324.8, 12615.2]], 3); roof([[23312.6, 12610.4], [23313.6, 12608.2], [23317, 12609.6], [23316, 12611.8]], 2.6);
  const c: P = [23324.4, 12615.8];
  s.turn(...c, [[z + 3.4, 2], [z + 4.3, 2]], TRIM); s.turn(...c, [[z + 4.3, 2.35], [z + 4.6, 2.25], [z + 5.3, 0.3]], 0xbcd8ea);
  for (let i = 0; i < 6; i++) s.turn(c[0] + Math.cos(i) * 1.8, c[1] + Math.sin(i) * 1.8, [[z, 0.14], [z + 3.4, 0.14]], WHITE);
  roof(rect([23328.6, 12604.8], [0.88, -0.47], 4, 3.4), 3);
  s.rod([23309.6, 12615], z, [23309.6, 12615], z + 2.4, 0.09, IRON); s.box(23309.6, 12615, [1, 0], 0.95, 0.12, z + 2.2, z + 3.1, plain(YELLOW));
}

function shapes(s: Stage) {
  const z = s.heightAt(23300, 12630);
  hall(s, z); arch(s, z); starTrek(s, z); cinema(s, z); stores(s, z);
  lookout(s, z); zoomers(s, z); turbot(s, z); townHall(s, z); shops(s, z); flagHouse(s, z); rubble(s, z); fire(s, z); flyers(s, z); traffic(s, z);
  // black lanterns along the street, hedges and young trees under the walls, brick posts and rails by the village
  for (const q of [[23282.2, 12637], [23279.6, 12624], [23283, 12614.6], [23292.6, 12642.6], [23303.6, 12643.2], [23313, 12636.4], [23333, 12642.4], [23321.4, 12621.4], [23333, 12628.4], [23310.4, 12621.6], [23307.4, 12613], [23297.8, 12601], [23285.4, 12595], [23343, 12622], [23303, 12655]] as P[]) s.lamp(q, 4.2, true);
  walk([front(0.5, 1.2), [HN[0] - 3.4, HN[1] - 3]], 2.2, 1, (x, y, _dx, _dy, at) => s.tree([x, y], 1.1, "bush", 5200 + Math.round(at), 1.5));
  for (const [i, q] of ([[23308.6, 12668], [23314.4, 12678.4], [23319, 12687.6], [23269, 12658], [23275, 12664], [23281, 12671]] as P[]).entries()) s.tree(q, 1.7, "leaf", 5300 + i, 4);
  for (const [i, [x, y, r]] of [[23300, 12593, 2.6], [23305.6, 12595.6, 2.2], [23308, 12590.6, 1.8], [23326, 12598.6, 2.4], [23331.5, 12601, 2], [23336, 12598, 2.3], [23340.4, 12595, 1.6], [23307.4, 12600.6, 1.2], [23323.6, 12602, 1.3], [23316, 12634, 1.2], [23334.6, 12638.6, 1.3], [23330, 12606.4, 1.4]].entries()) s.tree([x, y], r, r < 1.4 ? "bush" : "leaf", 5400 + i);
  for (const q of [[23299, 12598], [23340, 12601], [23265.5, 12652]] as P[]) s.palm(q, 6.5);
  walk([[23303.5, 12598.5], [23312, 12596.5], [23324, 12596.5], [23334, 12594]], 3, 0, (x, y, dx, dy) => { s.box(x, y, [dx, dy], 0.7, 0.7, z, z + 1.5, plain(0xa8604a, 0xd9c8a8)); s.box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 2.3, 0.18, z + 0.6, z + 1.05, plain(IRON, IRON, { airy: true })); });
  // the recycling lorry's green bin, a snack cart, benches, and the visitors
  s.turn(23303.4, 12652.6, [[z, 0.55], [z + 1.7, 0.55], [z + 2.1, 0.3]], 0x5fbf52);
  s.box(23307.8, 12628.8, U, 2, 1.3, z + 0.4, z + 1.6, plain(0xf6d040)); s.turn(23307.8, 12628.8, [[z + 2.2, 1.3], [z + 2.4, 1.25], [z + 3, 0.1]], 0xee6aae);
  for (const [a, b] of [[[23287, 12652], [23290, 12651.4]], [[23304, 12651.6], [23306, 12650.4]], [[23343, 12600], [23346, 12598.4]]] as [P, P][]) s.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), 2.4, 0.7, z, z + 0.55, plain(0x8a5a3c, 0xa8744c));
  s.crowd([[23286, 12641], [23304, 12642], [23308, 12652], [23290, 12654]], 14, 5501); s.crowd([[23310, 12620], [23345, 12626], [23356, 12622], [23342, 12640], [23326, 12628]], 9, 5502);
  s.crowd(arc(LOOKOUT, 7, 180, 360, 10), 10, 5503); s.crowd([[23300, 12595], [23312, 12598], [23310, 12603], [23298, 12600]], 5, 5504); s.crowd([[23306, 12664], [23318, 12690], [23312, 12691], [23302, 12666]], 8, 5505);
}

export const nickland: Resort = {
  name: "nickland", zone: ZONES.nickland, ground, shapes,
  // every tree here is planted by hand: what the satellite takes for crowns are rides and their shadows
  tree: () => null,
};
