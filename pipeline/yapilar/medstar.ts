// Medstar Antalya Hospital in Yıldız, between 220., 231. and 232. Sokak: a tower of some seventeen floors that stands far above the flats round it.
// From the ground up: terracotta tiles, three floors of white and brown sun-slats, grey panels, white panels with small square windows, grey again
// under a deep cornice; a stack of rounded green-glass bays at its western corner and a slim white shaft beside it. The entrance under a white
// canopy on columns with the name in red on it, a curved ramp before it; to the south a lower wing of seven floors with a rounded bay of its own.
// Street View September 2024, photographs, satellite 2026.
import { CP, type P, PPM } from "../geo.ts";
import { hash } from "../grid.ts";
import { plain } from "../dumlupinar.ts";
import { arc, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";

const Z = 55.4, TERRA = 0xb9603e, GREY = 0x8c8893, WHITE = 0xefede8, BROWN = 0x7a6659, PANE = 0x39505e, RED = 0xd0222c;
const ZONE: P[] = [[-2103.5, 90], [-2060.5, 33.5], [-2021.5, 60], [-2066.5, 127]];
/** The tower: its corners from the west going round; the white shaft at its southern end. */
const TA: P = [-2087, 91.3], TB: P = [-2077.6, 78.6], TC: P = [-2057.6, 93.4], TD: P = [-2067, 106.1];
const SHAFT: P[] = [[-2077.6, 78.6], [-2075.6, 75.9], [-2071, 79.3], [-2073, 82]];
const WING: P[] = [[-2061, 65.5], [-2051, 52], [-2032, 66], [-2042, 79.5]];
const REAR: P[] = [[-2071, 83.5], [-2062, 71], [-2043, 78.5], [-2057.6, 93.4]];
const ENTRY: P[] = [[-2077, 77.5], [-2066, 62.5], [-2059, 68], [-2070, 83]];

/** A band of small windows on the face from `a` to `b` (the open air on its right): one to every `bay` metres, its foot at `up`. */
function windows(s: Stage, a: P, b: P, up: number, bay: number, w: number, h: number, seed: number) {
  const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor((l - 1.4) / bay)), lead = (l - n * bay) / 2;
  for (let k = 0; k < n; k++) { const d = lead + (k + 0.5) * bay; s.box(a[0] + u[0] * d + u[1] * 0.06, a[1] + u[1] * d - u[0] * 0.06, u, w, 0.14, Z + up, Z + up + h, plain(PANE, PANE, hash(k, Math.round(up * 10), seed) < 0.3 ? { neon: 0xffdc9a } : {})); }
}

function tower(s: Stage) {
  const { prism, box, plant } = s, body: P[] = [TA, TB, TC, TD], faces: [P, P][] = [[TA, TB], [TB, TC]];
  const tier = (lo: number, hi: number, c: number) => prism(body, Z + lo, Z + hi, plain(c, 0xb9b6b0, { bright: true }));
  // a ring of cornice round the two faces that show
  const ledge = (h: number, out = 0.45, t = 0.45, c = 0xf6f4ee) => { for (const [a, b] of faces) { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); box((a[0] + b[0]) / 2 + u[1] * out / 2, (a[1] + b[1]) / 2 - u[0] * out / 2, u, l + out, out + 0.3, Z + h, Z + h + t, plain(c, c, { bright: true })); } };
  tier(-1, 11, TERRA); tier(11, 21, BROWN); tier(21, 33.6, GREY); tier(33.6, 49.6, WHITE); tier(49.6, 55.2, GREY);
  for (let h = 11.9; h < 20.5; h += 1.45) ledge(h, 0.55, 0.5);
  ledge(11, 0.8, 0.6); ledge(21, 0.7); ledge(33.6); ledge(49.6); ledge(55.2, 1, 0.9); ledge(56.1, 0.5, 0.5, 0x6b6668);
  for (const [i, [a, b]] of faces.entries()) {
    for (const h of [1.4, 4.8, 8.2]) windows(s, a, b, h, 3.6, 1.6, 2, 210 + i);
    for (let h = 22.2; h < 54; h += 3.2) windows(s, a, b, h, i ? 3.4 : 2.7, 1.15, 1.45, 212 + i);
  }
  // the south-eastern face: a strip of vents from top to bottom
  const v = unit(TB, TC), at = (d: number, out: number): P => [TB[0] + v[0] * d + v[1] * out, TB[1] + v[1] * d - v[0] * out];
  box(...at(8.4, 0.12), v, 3.6, 0.2, Z + 21, Z + 49.4, plain(WHITE, WHITE, { bright: true }));
  for (let h = 21.6; h < 49; h += 1.1) box(...at(8.4, 0.2), v, 3, 0.2, Z + h, Z + h + 0.55, plain(0x6d6862));
  // the bays of green glass, round, a white ring at every floor
  const u = unit(TA, TB), c: P = [TA[0] + u[0] * 3.4, TA[1] + u[1] * 3.4], from = (Math.atan2(u[1], u[0]) * 180) / Math.PI + 180;
  const half = (r: number) => arc(c, r, from, from + 180, 10);
  for (let h = 14.6; h < 51; h += 3.3) { prism(half(3.2), Z + h, Z + h + 2.7, { wall: Wall.CURTAIN, wc: 0x3d6b66, rc: WHITE, floor: 0 }); prism(half(3.6), Z + h + 2.7, Z + h + 3.3, plain(WHITE, WHITE, { bright: true })); }
  prism(half(2.2), Z + 12.6, Z + 14.6, plain(BROWN));
  // the shaft, taller than the roof, with its slit of glass
  prism(SHAFT, Z - 1, Z + 58, plain(WHITE, 0xc9c6c0, { bright: true }));
  const w = unit(SHAFT[0], SHAFT[1]), m: P = [(SHAFT[0][0] + SHAFT[1][0]) / 2 + w[1] * 0.08, (SHAFT[0][1] + SHAFT[1][1]) / 2 - w[0] * 0.08];
  box(...m, w, 1.5, 0.2, Z + 9, Z + 55, { wall: Wall.CURTAIN, wc: 0x3d6b66, rc: WHITE, floor: 0 });
  windows(s, SHAFT[1], SHAFT[2], 30, 3.4, 1.2, 1.4, 219); windows(s, SHAFT[1], SHAFT[2], 44, 3.4, 1.2, 1.4, 220);
  // the roof: a dark parapet, racks of the plant
  prism([[-2084.6, 91.6], [-2076.6, 80.8], [-2060.2, 92.9], [-2067.6, 103.4]], Z + 55.2, Z + 55.5, plain(0x8a8784, 0x8a8784));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) box(-2079 + i * 4 + j * 3.4, 90 + i * 2.9 - j * 3.1, [0.8, 0.6], 3, 1.8, Z + 55.5, Z + 56.2 + hash(i, j, 221) * 0.6, plain(0x80888b, 0xaab3b6));
  plant([[-2070, 103], [-2062, 93], [-2070, 87], [-2078, 97]], Z + 55.5, 3, 222);
}

function shapes(s: Stage) {
  const { prism, box, rod, turn, rail, hedge, bush, flags, car, lamp, person, plant } = s;
  tower(s);

  // the southern wing: terracotta, grey, a dark top between two white cornices, the rounded glass on its front
  const tier = (lo: number, hi: number, c: number) => prism(WING, Z + lo, Z + hi, plain(c, 0x8d8a86, { bright: true }));
  tier(-1, 9, TERRA); tier(9, 22.4, GREY); tier(22.4, 25.6, 0x5f5a5c);
  const [wa, wb, wc] = WING;
  for (const [a, b] of [[wa, wb], [wb, wc]] as [P, P][]) {
    const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const h of [8.8, 22.2, 25.4]) box((a[0] + b[0]) / 2 + u[1] * 0.35, (a[1] + b[1]) / 2 - u[0] * 0.35, u, l + 0.8, 0.9, Z + h, Z + h + 0.55, plain(0xf6f4ee, 0xf6f4ee, { bright: true }));
    for (const h of [1.2, 5.2]) windows(s, a, b, h, 4.4, 2.6, 2.4, 230);
  }
  for (let h = 10.2; h < 21; h += 3.2) windows(s, wb, wc, h, 3, 1.3, 1.5, 231);
  const u = unit(wa, wb), mid: P = [(wa[0] + wb[0]) / 2, (wa[1] + wb[1]) / 2], from = (Math.atan2(u[1], u[0]) * 180) / Math.PI + 180;
  for (let h = 9.6; h < 21; h += 3.2) { prism(arc(mid, 3.8, from + 20, from + 160, 8), Z + h, Z + h + 2.7, { wall: Wall.CURTAIN, wc: 0x3d6b66, rc: WHITE, floor: 0 }); prism(arc(mid, 4.3, from + 18, from + 162, 8), Z + h + 2.7, Z + h + 3.2, plain(WHITE, WHITE, { bright: true })); }
  plant(WING, Z + 25.6, 7, 232);

  // the block behind, white with long windows, and the low hall of the entrance
  prism(REAR, Z - 1, Z + 19.6, { wall: Wall.RIBBON, wc: WHITE, rc: 0x9c9a95, floor: 3.4 });
  plant(REAR, Z + 19.6, 9, 233);
  prism(ENTRY, Z - 1, Z + 11.4, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: TERRA, rc: 0x54565c });
  const [ea, eb] = ENTRY, v = unit(ea, eb), n: P = [v[1], -v[0]], q = (d: number, out: number): P => [ea[0] + v[0] * d + n[0] * out, ea[1] + v[1] * d + n[1] * out];
  for (const [d, h] of [[3, 1.5], [3, 5.6], [15.6, 1.5], [15.6, 5.6]]) box(...q(d, 0.1), v, 4.4, 0.2, Z + h, Z + h + 2.6, { wall: Wall.GLASS, wc: 0xd5dcda, rc: WHITE });
  box(...q(9.3, 0.2), v, 4, 0.3, Z + 1, Z + 4.2, { wall: Wall.GLASS, wc: 0xf4f4f0, rc: WHITE, neon: 0xffe0a8 });

  // the canopy on its columns, the name on its edge, the steps, the ramp curving up to it, red flags
  prism([q(1.2, 0), q(1.2, 6.2), q(19.4, 6.2), q(19.4, 0)], Z + 8.4, Z + 9.6, plain(WHITE, 0xd9d7d1, { bright: true }));
  for (const d of [2.4, 7.4, 13.2, 18.2]) turn(...q(d, 5.4), [[Z, 0.38], [Z + 8.4, 0.38]], 0xf4f2ec);
  const cell = 2.7 / PPM, rise = 2.7 / PPM / CP;
  box(...q(10.3, 6), v, 29 * cell + 0.8, 0.35, Z + 9.6, Z + 9.6 + rise * 5 + 0.6, plain(0xfbfaf6, 0xfbfaf6, { bright: true, sign: { text: "MEDSTAR", colours: [RED], cell, rise, left: 0.4, up: 0.3 }, neon: 0x7a3a38 }));
  for (let k = 0; k < 5; k++) box(...q(8.5, 6.4 + k * 0.7), v, 10, 0.7, Z - 0.4, Z + 1.25 - k * 0.25, plain(0xd9cdb4, k % 2 ? 0xd9cdb4 : 0xc8bca2));
  const hub = q(18.5, 6.5), a0 = (Math.atan2(n[1], n[0]) * 180) / Math.PI, ring = arc(hub, 5.8, a0 - 95, a0 + 95, 16);
  for (let i = 0; i + 1 < ring.length; i++) { const d = unit(ring[i], ring[i + 1]); box((ring[i][0] + ring[i + 1][0]) / 2, (ring[i][1] + ring[i + 1][1]) / 2, d, Math.hypot(ring[i + 1][0] - ring[i][0], ring[i + 1][1] - ring[i][1]) + 0.1, 0.5, Z - 0.4, Z + 0.5 + 1.4 * (1 - i / ring.length), plain(0xa9583c, 0xe6e2d8)); }
  turn(...hub, [[Z, 2.6], [Z + 0.7, 2.5]], 0xd9d4c8); bush(...hub, 1.2, 241, Z + 0.7);
  flags([q(14.5, 7.4), q(17, 7.6)], 3, [RED, RED, RED]);

  // the wall and planters by the lane, the awning of the emergency door to the north-west, cars all round
  box(...q(-4.5, 5.2), v, 7, 0.6, Z - 0.4, Z + 1.8, plain(0x9d8576, 0xbba393)); hedge([q(-7.5, 4.2), q(-1.5, 4.2)], 0.7, 1.3, 242);
  prism([[-2094, 100], [-2088.5, 92.6], [-2083, 96.6], [-2088.5, 104]], Z + 3, Z + 3.4, plain(0x55585e, 0x6a6d72, { airy: true }));
  for (const p of [[-2093.5, 100], [-2083.5, 96.8]] as P[]) rod(p, Z, p, Z + 3, 0.12, 0xd9dcdb);
  box(-2094.5, 98, [0.6, -0.8], 1.2, 0.4, Z + 1, Z + 3.6, plain(0xf4f4f0, RED));
  const row = (a: P, b: P, gap: number, seed: number, across: boolean) => { const d = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let k = 0; k * gap < l; k++) if (hash(k, seed) < 0.85) car(a[0] + d[0] * k * gap, a[1] + d[1] * k * gap, across ? [-d[1], d[0]] : d, seed * 50 + k); };
  row([-2098.5, 87.5], [-2085, 69.5], 2.8, 243, true); row([-2067, 49], [-2061, 41], 2.8, 244, true); row([-2056, 43], [-2030, 61], 3, 245, true); row([-2029, 72], [-2056, 112], 5.6, 246, false);
  for (const p of [[-2098, 92], [-2064, 42], [-2026, 62], [-2062, 122]] as P[]) lamp(p, 5);
  for (let k = 0; k < 9; k++) { const p = q(2 + hash(k, 247) * 16, 7 + hash(k, 248) * 4); person(...p, k * 9 + 4); }
  rail([q(19, 13), q(27, 9)], 0xd9dcdb, 0.05);
}

export const medstar: Resort = {
  name: "Medstar Antalya Hastanesi", zone: ZONE,
  decks: [{ p: ZONE, z: Z, out: 2 }],
  ground(g) {
    g.paint(ZONE, C.PAVE);
    g.paint([[-2101, 87], [-2089, 72], [-2078, 80], [-2090, 96]], C.PARKING);
    g.paint([[-2068, 50], [-2060, 37], [-2025, 60], [-2040, 74]], C.PARKING);
    g.paint([[-2040, 66], [-2026, 63], [-2064, 122], [-2070, 112]], C.PARKING);
    // the brick footway before the steps
    g.way([[-2101.5, 89], [-2061, 36]], 2.2, C.BRICKS);
  },
  shapes,
  tree: (x, y, _r, k) => (x < -2062 && y < 60 && k < 0.5 ? "leaf" : null),
};
