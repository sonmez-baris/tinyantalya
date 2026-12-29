// The Faculty of Architecture of Akdeniz University, in use since the autumn of 2023: a long block clad in travertine, three storeys over a basement
// that comes to light towards the south, two wings to the east and one to the west with a leg and an open stair tower each, a court and a skylight
// in its roof; in the southern end steps to sit on rise between two blind corners under a beam. The square before it, its garden walks, both car
// parks and the road round it. Satellite of 2026, photographs of the contractor and the faculty.
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { disc, hash, inside } from "../grid.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { glaze } from "./kuzey-glaze.ts";

/** The north-western corner. Everything of the building is (a, s) from here: metres eastwards along its front, and southwards along its side. */
const O: P = [-4966.5, -2043.9], E: P = [0.9759, -0.2184], S: P = [-0.2184, -0.9759];
const at = (a: number, s: number): P => [O[0] + E[0] * a + S[0] * s, O[1] + E[1] * a + S[1] * s];
const R = (a0: number, a1: number, s0: number, s1: number): P[] => [at(a0, s1), at(a1, s1), at(a1, s0), at(a0, s0)];

/** The ground floor, the ground south of the building, the edge of the roof. */
const Z = 25.6, L = 22.8, T = Z + 14.2, RISE = 4.2;
const STONE = 0xdccbb0, CAP = 0xeee4d2, ROOF = 0xcdc6b8, DARK = 0x27302f, GLASS: [number, number, number] = [0x1f5f5c, 0x2d7a75, 0x4a9a94];
const rock = { wall: Wall.TRAVERTINE, roof: Roof.PLAIN, wc: STONE, rc: ROOF };

/** The southern corners are cut off: that of the west block, that of the east block, and those of the wings' legs. */
const WEST: P[] = [at(0, 84), at(0, 96.8), at(1.2, 98), at(11.2, 98), at(12.2, 97), at(12.2, 84)], EAST: P[] = [at(23, 84), at(23, 97), at(24, 98), at(34.5, 98), at(35.7, 96.8), at(35.7, 84)];
const LEGS: P[][] = [[-23, -15.1, 56, 70], [50.6, 58.7, 28.2, 42.2], [50.3, 58.4, 56, 69.8]].map(([a0, a1, s0, s1]) => [at(a0, s0), at(a0, s1 - 0.6), at(a0 + 0.6, s1), at(a1 - 1.2, s1), at(a1, s1 - 1.2), at(a1, s0)]);
const BARS = [R(-30.2, 0, 42, 56), R(36, 66.4, 14, 28.2), R(36, 65.9, 42.4, 56)];
const STAIRS: [number, number, number, number][] = [[-33.4, -30.5, 49.3, 58.9], [66.2, 69.2, 21.5, 31], [65.9, 69.2, 49.2, 59.2]];
const BUILT = [R(-34, 0, 41, 71), R(0, 36, -1, 99), R(36, 70, 13, 71)];

const SQUARE: P[] = [[-4944, -1988.9], [-4935.1, -1987.6], [-4917.5, -1991.5], [-4920.2, -2006.9], [-4928.5, -2011.3], [-4929.8, -2021.8], [-4927.4, -2025.1], [-4931.3, -2041.1], [-4931.5, -2055], [-4966.5, -2048], [-4970.2, -2036.2], [-4969.4, -2031.7], [-4962.7, -2002.5]];
const BED: P = [-4921.7, -2017.9];
const WALKS: [number, P[]][] = [
  [3.4, [[-4920, -2008.6], [-4897.6, -2011.9], [-4891.5, -2015.2]]], [2, [[-4903.7, -2013], [-4901.1, -2021.8], [-4902.6, -2029], [-4903.7, -2032.3]]],
  [2, [[-4903.7, -2032.3], [-4908.5, -2035.4], [-4913.6, -2037.3], [-4918.6, -2037.3], [-4928, -2035]]], [2.6, [[-4903.7, -2032.3], [-4886.6, -2050.5], [-4883.8, -2054.5]]],
  [3.2, [[-4931, -2043.1], [-4891, -2051.6], [-4870, -2059.3], [-4836, -2066.6]]], [3.6, [[-4897, -2050.8], [-4892.5, -2056], [-4891, -2063.8]]],
  [1.9, [[-4885.4, -2024.6], [-4885.9, -2032.7], [-4884.1, -2039.8], [-4881, -2043.8], [-4883.2, -2052]]], [1.5, [[-4881, -2043.4], [-4876.1, -2043], [-4871.2, -2048.3], [-4866.7, -2058]]],
  [2.2, [[-4999.7, -2030.6], [-4987, -2033.4], [-4975.4, -2036.2], [-4969, -2036.4]]],
];
/** The road round it, from the western car park to the eastern one. */
const ROUND: P[] = [[-5018.6, -2064], [-5021.5, -2083.3], [-5026.2, -2109.2], [-5027.9, -2126.5], [-5026.4, -2134.6], [-5020.3, -2139.5], [-4988.2, -2146.9], [-4953.6, -2154], [-4915.6, -2160.6], [-4911.4, -2158.6], [-4909.2, -2153.6], [-4903, -2119.1], [-4898.1, -2095.7], [-4893, -2067]];
const PARKS: P[][] = [
  [[-5021.2, -2048.3], [-5011.3, -2041.7], [-4999.2, -2034], [-4976.5, -2037.8], [-4985, -2070.9], [-5020, -2063.2]],
  [[-4891, -2060.4], [-4843, -2068.6], [-4835.9, -2069.3], [-4823, -2074.6], [-4819.4, -2079.1], [-4819.8, -2087], [-4803.8, -2110.6], [-4821.6, -2107.7], [-4860, -2099.6], [-4895, -2092]],
];
/** Between the rows of cars: strips of paving with young trees. */
const STRIPS: P[][] = [[[-5005.8, -2048.3], [-4980.4, -2053.8]], [[-4888.6, -2073.3], [-4831.4, -2087.6]]];
const TERRACES: P[][] = [
  [at(-29.7, 71.1), at(-23, 70), at(-15, 70), at(-15, 56), at(0, 56), at(0, 97.9), at(-22.3, 98.2), at(-22.5, 83.6), at(-32.1, 86.1), at(-32.5, 81.1), at(-28.7, 78.4)],
  [at(35.9, 56), at(50.3, 56), at(50.3, 69.8), at(66.9, 70.3), at(68.7, 87.2), at(66.7, 87.7), at(64.1, 81), at(58.2, 84.9), at(58.5, 98.1), at(35.9, 98.6)],
];
const ZONE: P[] = [[-4941, -1981], [-4936, -1978], [-4929, -1980], [-4919, -1987.5], [-4889, -2017.5], [-4861, -2045], [-4836, -2068], [-4826, -2075], [-4818, -2084], [-4802, -2101], [-4797, -2113], [-4796, -2140], [-4905.6, -2149], [-4908, -2160], [-4916.5, -2165.5], [-4937, -2161.6], [-4988, -2151], [-5025, -2143], [-5032, -2131], [-5030.5, -2109], [-5025, -2086], [-5022, -2066], [-5024, -2050], [-5019, -2044], [-4995, -2030.5], [-4963, -2003.5], [-4946, -1989]];
/** Cleared ground behind the eastern wall. */
const BARE: P[] = [[-4893.5, -2095], [-4804, -2112.6], [-4797, -2113], [-4796, -2140], [-4905.6, -2149]];

function shapes(s: Stage) {
  const { prism, box, turn, rod, person } = s;
  const mid = (a: number, c: number, b: number, t: number, l: number, w: number, o: Parameters<typeof prism>[3], u: P = E) => box(...at(a, c), u, l, w, b, t, o);
  /** A wall's crown: along (a, s) points, stone a little paler than the wall. */
  const crown = (l: [number, number][]) => { for (let i = 0; i + 1 < l.length; i++) { const p = at(...l[i]), q = at(...l[i + 1]), d = Math.hypot(q[0] - p[0], q[1] - p[1]); box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, [(q[0] - p[0]) / d, (q[1] - p[1]) / d], d + 0.5, 0.6, T - 0.9, T, plain(STONE, CAP, { bright: true })); } };
  /** Long low windows on a wall seen from outside, west to east or south to north, in dark frames: a row to each of the storeys named, from the lowest up. */
  const ribbon = (p: [number, number], q: [number, number], rows = [0, 1, 2]) => {
    const a = at(...p), b = at(...q), d = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    for (const f of rows) box((a[0] + b[0]) / 2 + u[1] * 0.03, (a[1] + b[1]) / 2 - u[0] * 0.03, u, d, 0.12, Z + f * RISE + 1.6, Z + f * RISE + 3.55, plain(DARK));
    glaze(s, Z, [a, b], rows[0] * RISE + 1.75, rows.length, RISE, 1.62, GLASS, 1.7);
  };
  /** The basement where it is above ground: dark behind stone posts. */
  const under = (p: [number, number], q: [number, number]) => {
    const a = at(...p), b = at(...q), d = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], n = Math.max(1, Math.round(d / 4.7));
    box((a[0] + b[0]) / 2 + u[1] * 0.04, (a[1] + b[1]) / 2 - u[0] * 0.04, u, d, 0.12, L, L + 2.45, plain(0x39413f)); glaze(s, L, [a, b], 0.35, 1, 3, 1.9, [0x2b3b3b, 0x35504e, 0x41625f], 2.35);
    for (let k = 0; k <= n; k++) { const x = a[0] + u[0] * (d * k) / n + u[1] * 0.12, y = a[1] + u[1] * (d * k) / n - u[0] * 0.12; box(x, y, u, 0.7, 0.3, L - 0.2, L + 2.6, plain(STONE, STONE, { bright: true })); }
  };

  // the long block in pieces round its court, the two ends beside the steps, the wings; the front stands on pillars, a glass hall set back under it
  for (const p of [R(0, 35.7, 13.6, 27.8), R(0, 12, 27.8, 46.7), R(23.4, 35.7, 27.8, 46.7), R(0, 35.7, 46.7, 84)]) prism(p, L - 1, T - 0.45, rock);
  for (const p of [WEST, EAST, ...BARS, ...LEGS]) prism(p, L - 1, T - 0.45, { ...rock, bright: true });
  prism(R(4.8, 30.9, 6, 13.6), Z - 1, Z + 8.3, { wall: Wall.CURTAIN, wc: 0x2d7a75, rc: ROOF });
  prism(R(0, 35.7, 0, 13.6), Z + 8.3, T - 0.45, rock);
  for (const [a, w] of [[0.9, 1.8], [7.2, 1.6], [11.4, 1.6], [23.1, 1.6], [26.8, 1.6], [34.8, 1.8]]) mid(a, 0.7, Z - 1, Z + 8.4, w, 2, rock);
  for (const a of [0.7, 35]) for (const c of [5.2, 9.8]) mid(a, c, Z - 1, Z + 8.4, 1.3, 1.5, rock);
  for (const a of [9.3, 25]) prism(R(a - 2.9, a + 2.9, -0.9, 0.5), Z + 8.3, T + 0.15, { ...rock, rc: CAP });
  crown([[0, 98 - 1.2], [0, 0], [35.7, 0], [35.7, 96.8], [34.5, 98], [24, 98], [23, 97], [23, 84], [12.2, 84], [12.2, 97], [11.2, 98], [1.2, 98], [0, 96.8]]);
  crown([[12, 27.8], [23.4, 27.8], [23.4, 46.7], [12, 46.7], [12, 27.8]]);
  crown([[-0.2, 42], [-30.2, 42], [-30.2, 56], [-23, 56], [-23, 69.4], [-22.4, 70], [-16.3, 70], [-15.1, 68.8], [-15.1, 56], [-0.2, 56], [-0.2, 42]]);
  crown([[36.1, 14], [66.4, 14], [66.4, 28.2], [58.7, 28.2], [58.7, 41], [57.5, 42.2], [50.6, 42.2], [50.6, 28.2], [36.1, 28.2], [36.1, 14]]);
  crown([[36.1, 42.5], [65.9, 42.5], [65.9, 56], [58.4, 56], [58.4, 68.6], [57.2, 69.8], [50.9, 69.8], [50.3, 69.2], [50.3, 56], [36.1, 56], [36.1, 42.5]]);

  // windows: one to a storey in the blind ends, ribbons from wall to wall in the bays; every second bay of the long side has none
  ribbon([7.2, 98], [10.6, 98]); ribbon([24.6, 98], [28, 98]); ribbon([12.4, 84], [22.8, 84], [1, 2]);
  ribbon([12.2, 96], [12.2, 84.6]); ribbon([35.7, 95.4], [35.7, 84.6]); ribbon([35.7, 70], [35.7, 56.6]); ribbon([35.7, 12.6], [35.7, 1.6], [2]);
  ribbon([12.4, 27.8], [23, 27.8]); ribbon([12, 45], [12, 29]);
  ribbon([-29.6, 56], [-23.4, 56]); ribbon([-14.8, 56], [-0.6, 56]); ribbon([-15.1, 68], [-15.1, 56.6]); ribbon([-20.6, 70], [-17.2, 70]);
  ribbon([36.6, 28.2], [50.2, 28.2]); ribbon([59.1, 28.2], [66, 28.2]); ribbon([58.7, 40.4], [58.7, 28.8]); ribbon([66.4, 20.6], [66.4, 15]);
  ribbon([36.6, 56], [49.9, 56]); ribbon([58.8, 56], [65.5, 56]); ribbon([58.4, 68], [58.4, 56.6]); ribbon([65.9, 48.4], [65.9, 43.4]); ribbon([52.6, 69.8], [56, 69.8]);
  under([35.7, 96], [35.7, 56.6]); under([6.4, 98], [10.8, 98]); under([24.4, 98], [30, 98]); under([-14.6, 56], [-0.4, 56]); under([-21.6, 70], [-16.8, 70]); under([-15.1, 68], [-15.1, 56.6]);
  under([36.4, 56], [50, 56]); under([51.4, 69.8], [56.8, 69.8]); under([58.4, 68], [58.4, 56.6]);

  // between the ends: a glass wall, steps to sit on before it, the beam from corner to corner
  { const a = at(12.4, 84), b = at(22.8, 84); box((a[0] + b[0]) / 2 + S[0] * 0.05, (a[1] + b[1]) / 2 + S[1] * 0.05, E, 10.4, 0.12, Z, Z + 3.5, plain(DARK)); glaze(s, Z, [a, b], 0.1, 1, 4, 3.2, GLASS, 1.5); }
  const ROWS = 8, step = (Z - L) / ROWS;
  for (let k = ROWS - 1; k >= 0; k--) prism(R(12.2, 23, 84, 86.4 + k * 1.2), L - 1, Z - k * step, plain(0xc9b99e, k & 1 ? 0xd9cab0 : 0xe6d9c2));
  for (let k = 0; k < 15; k++) { const row = 1 + Math.floor(hash(k, 3101) * 6), a = 13 + hash(k, 3102) * 9, [x, y] = at(a, 86.2 + row * 1.2), z = Z - row * step; turn(x, y, [[z, 0.3], [z + 0.55, 0.28], [z + 0.8, 0.1], [z + 0.86, 0.17], [z + 1.12, 0.12]], [0x2d3748, 0xb8483c, 0xf0ece2, 0x4f6f8f, 0x3a3a3c, 0xd9b45a][k % 6]); }
  mid(17.6, 97.2, Z + 3.5, Z + 4.8, 11, 1.1, plain(STONE, CAP, { wall: Wall.TRAVERTINE, airy: true, bright: true }));

  // open stair towers at the wings' tips: landings behind stone balustrades, flights between them, a slab for a roof
  for (const [a0, a1, c0, c1] of STAIRS) {
    const a = (a0 + a1) / 2, c = (c0 + c1) / 2, w = a1 - a0, l = c1 - c0;
    mid(a, c, L - 1, T + 1.6, w - 1.1, l - 1.1, plain(0x8d8576));
    for (let z = Z; z < T; z += RISE) { mid(a, c, z - 0.25, z + 0.95, w, l, plain(STONE, 0xb9ae9a, { bright: true })); }
    for (let f = 0; f < 3; f++) for (const side of [a0 + 0.1, a1 - 0.1]) for (let k = 0; k < 7; k++) mid(side, c0 + 1.6 + k * ((l - 3.2) / 6), Z + f * RISE + 0.9 + k * 0.42, Z + f * RISE + 1.9 + k * 0.42, 0.24, (l - 3.2) / 6 + 0.05, plain(CAP));
    for (const x of [a0 + 0.35, a1 - 0.35]) for (const y of [c0 + 0.35, c, c1 - 0.35]) mid(x, y, L - 1, T + 2.2, 0.7, 0.7, plain(STONE));
    prism(R(a0 - 0.25, a1 + 0.25, c0 - 0.25, c1 + 0.25), T + 2.2, T + 2.9, { ...rock, wall: Wall.PLAIN, roof: Roof.FLAT, wc: CAP });
  }

  // on the roof: the skylight over the hall, a raised box behind the court, three small lanterns, air handlers and their ducts
  prism(R(11.4, 23.9, 13.8, 24.4), T - 1, T - 0.2, plain(0x9aa6a4, 0x7f8f8e));
  for (let i = 0; i < 12; i++) for (let j = 0; j < 10; j++) { const v = hash(i, j, 3103); mid(12.15 + i, 14.6 + j, T - 0.3, T, 0.82, 0.84, plain(0x4d8f8c, v < 0.3 ? 0x5fa5a1 : v < 0.8 ? 0x4b8f8c : 0x7dbab5, { neon: v < 0.75 ? 0x6e5c3c : 0x53472f })); }
  prism(R(11.8, 23.5, 47, 51.4), T - 1, T + 1.1, { ...rock, wall: Wall.PLAIN, rc: 0xd9d2c4 });
  for (const [a, c] of [[56.1, 25], [56, 53.3], [-20.3, 53]]) { mid(a, c, T - 0.9, T - 0.2, 3.1, 3.1, plain(CAP)); prism(R(a - 1.35, a + 1.35, c - 1.35, c + 1.35), T - 0.2, T - 0.1, { roof: Roof.PYRAMID, slope: 0.55, wc: 0x9ab0ae, rc: 0x5f8f8c }); }
  const duct = (l: [number, number][], r = 0.42) => { for (let i = 0; i + 1 < l.length; i++) { const p = at(...l[i]), q = at(...l[i + 1]); rod(p, T - 0.1, q, T - 0.1, r, 0xb4b8b6); } };
  for (const [a, c, long] of [[27.6, 19.6, 1], [31, 16.4, 0], [6.6, 44.6, 1], [9.6, 43.4, 1], [26.2, 45, 1], [28.8, 44.4, 1], [11.8, 69.4, 0], [11.8, 71.4, 0], [26, 74.6, 1], [28.4, 74.8, 1]]) { const u = long ? S : E; mid(a, c, T - 0.8, T + 1.2, 5.2, 1.7, plain(0x9aa1a0, 0xb9bfbd), u); for (let k = -2; k <= 2; k++) box(at(a, c)[0] + u[0] * k, at(a, c)[1] + u[1] * k, u, 0.34, 1.75, T + 1.2, T + 1.3, plain(0x6f7675)); }
  duct([[8, 41.4], [8, 38.6], [11.4, 38.6]]); duct([[27.4, 41.6], [27.4, 38.8], [24.2, 38.8]]); duct([[27.6, 16.6], [25, 16.6], [25, 21]]);
  duct([[12.8, 58.6], [15.2, 58.6], [15.2, 55.6], [19, 55.6], [19, 53]]); duct([[19, 55.6], [22.6, 55.6], [22.6, 59.4], [19.6, 59.4]]); duct([[8.8, 70.4], [6.4, 70.4], [6.4, 73.6]]); duct([[8.8, 68.4], [8.8, 66]]); duct([[27.2, 71.4], [27.2, 68.6], [30.4, 68.6]]);
  for (const a of [6.3, 27.3]) { mid(a, 95.2, T - 0.8, T + 0.5, 1.5, 1.1, plain(0xb9bfbd)); duct([[a, 95.2], [a, 92.6]], 0.3); }

  // the name on a white slab at the crossing, the long planter beside it, the drain down the middle of the square is on the ground
  prism(ccw([[-4928, -1982.4], [-4920.6, -1986.8], [-4928.4, -1986.6]]), 24, 27.4, plain(0xeceae4, 0xf4f3ee));
  // posts and rails of the ramp from the garden walk up to the square
  s.rail([[-4930.6, -2041.6], [-4912, -2045.6]], 0x2b2f33, 0.05); s.rail([[-4931, -2044.8], [-4912.4, -2048.8]], 0x2b2f33, 0.05);

  // trees as they stand: the clump in the round bed, old ones left on the lawns, young ones in the paving, shrubs in the stones by the road
  for (let k = 0; k < 9; k++) { const a = k * 2.4, r = Math.sqrt(k / 9) * 5; s.tree([BED[0] + Math.cos(a) * r, BED[1] + Math.sin(a) * r], 2 + hash(k, 3104) * 1.1, k % 3 ? "leaf" : "pine", 3100 + k); }
  for (const [k, [x, y, r]] of ([[-4913.6, -1995.3, 3.9], [-4893.7, -2013, 3.8], [-5006.3, -2064.9, 4.4], [-4855.5, -2049.6, 3.8], [-4850, -2055, 3.3], [-4814.5, -2088.5, 3.1], [-4888, -2019.3, 2.6], [-5002, -2068, 2.8]] as const).entries()) s.tree([x, y], r, k % 4 === 2 ? "pine" : "leaf", 3120 + k);
  for (const [k, q] of ([[-4976.5, -2025.7], [-4969.4, -2011.3], [-4897, -2026.2], [-4896.5, -2034], [-4900.4, -2042.2], [-4899.4, -2028.6], [-4918.6, -2031.2], [-4912.5, -2021.8], [-4924.1, -2039.8], [-4904.8, -2052.6], [-4911.4, -2050.6], [-4896.8, -2059], [-4918.5, -2049.4], [-4874.3, -2031.3], [-4868.5, -2041.6], [-4862.7, -2041.6], [-4846, -2060.4], [-4877.6, -2049.6], [-4906, -2042.6], [-4910, -2030], [-4984.5, -2024.5], [-4909, -2001.5]] as P[]).entries()) s.tree(q, 1.2 + hash(k, 3105) * 0.8, k % 5 === 3 ? "cypress" : "leaf", 3140 + k);
  for (const [i, [p, q]] of STRIPS.entries()) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 4.6); for (let k = 0; k <= n; k++) s.tree([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n], 1 + hash(k, i, 3106) * 0.5, "leaf", 3170 + i * 30 + k); }
  for (let k = 0; k < 9; k++) s.tree([-4886 + k * 5.4, -2057.6 - k * 1.12], 1 + hash(k, 3107) * 0.4, "leaf", 3240 + k);
  for (const [k, q] of ([[-4957.8, -2001.2], [-4958.9, -2008.6], [-4960.7, -2015.7], [-4962.7, -2023.5], [-4964.1, -2030.3]] as P[]).entries()) s.tree(q, 1.1, "leaf", 3250 + k);
  const pots: [number, number][] = [[40.6, 84.6], [40.6, 88.6], [47.3, 76.4], [48.8, 87.4], [48, 91.2], [56.2, 90], [55.2, 93.2], [63.2, 93], [41, 95.4], [48.4, 97], [38, 75], [61.4, 73], [53, 76], [44, 81], [-26, 76], [-21.6, 74.2], [-29.6, 78.4], [-25.6, 80.4], [-14.4, 80.6], [-14, 85.4], [-14.8, 91.4], [-19.6, 88.6], [-8.6, 95], [-18.6, 95.4], [-6, 73], [-9, 84]];
  for (const [k, [a, c]] of pots.entries()) if (TERRACES.some(t => inside(t, ...at(a, c)))) s.tree(at(a, c), 1 + hash(k, 3108) * 0.45, "leaf", 3260 + k);
  for (let k = 0; k < 34; k++) { const t = k / 33, [x, y] = t < 0.55 ? at(-37.6 + t * 6, 60 + t * 66) : at(-30 + (t - 0.55) * 62, 98.6 + hash(k, 3109) * 1.6); s.bush(x + (hash(k, 3110) - 0.5) * 3, y + (hash(k, 3111) - 0.5) * 2, 0.5 + hash(k, 3112) * 0.4, 3290 + k); }
  for (const q of [at(40.4, 32.6), at(47.2, 37.8), at(39.6, 38.4)]) s.tree(q, 1.7, "leaf", Math.round(q[0]));
  s.crowd(SQUARE, 20, 311); s.crowd(TERRACES[0], 7, 312); s.crowd(TERRACES[1], 9, 313);
  for (const [k, q] of ([[-4934, -2043], [-4937, -2042], [-4949, -2040], [-4960, -2039]] as P[]).entries()) person(q[0], q[1], 3140 + k);
}

export const mimarlik: Resort = {
  name: "Akdeniz Üniversitesi Mimarlık Fakültesi", zone: ZONE,
  decks: [{ p: [...SQUARE.slice(0, 8), at(36, 14), at(67, 14), at(67, 56), at(-31, 56), at(-31, 42), at(0, 42), at(0, 6), ...SQUARE.slice(10)], z: Z, out: 2.5 }, { p: [at(-23, 57), at(66, 57), at(68.5, 88), at(58.5, 98.4), at(-22.4, 98.4), at(-32, 86)], z: L, out: 2.5 }],
  lots: [
    { l: [[-4998.6, -2037.2], [-4978.4, -2041]], full: 0.7 }, { l: [[-5004.6, -2045], [-4980.6, -2050.4]], full: 0.6 }, { l: [[-5006.6, -2051.8], [-4982.6, -2057]], full: 0.55 }, { l: [[-4999, -2064.8], [-4985.6, -2067.8]], full: 0.4 },
    { l: [[-4887.6, -2063.4], [-4842.6, -2071.6]], full: 0.75 }, { l: [[-4886.4, -2070.4], [-4838, -2082.4]], full: 0.6 }, { l: [[-4887.8, -2077], [-4836, -2090]], full: 0.45 }, { l: [[-4889, -2089.6], [-4836, -2101.6]], full: 0.35 },
  ],
  edges: [
    { l: [[-4804, -2112], [-4832.3, -2109], [-4860, -2102.6], [-4893, -2094.4], [-4896, -2101], [-4905.6, -2150], [-4908, -2159.6]], kind: "wall", h: 1.7, c: 0xd9d0bf, cap: CAP },
    { l: [[-4916.8, -2164.8], [-4937.2, -2161.2], [-4943.6, -2196], [-4945.4, -2206]], kind: "wall", h: 1.7, c: 0xd9d0bf, cap: CAP },
    { l: [at(66.5, 42.8), at(78.4, 41.9)], kind: "wall", h: 1.1, c: STONE, cap: CAP }, { l: [at(58.8, 98.4), at(58.4, 85.2), at(64, 81.2)], kind: "wall", h: 0.5, c: STONE, cap: CAP }, { l: [at(-22.4, 98.4), at(-22.6, 84)], kind: "wall", h: 0.5, c: STONE, cap: CAP },
  ],
  lamps: [[[-4925, -1994], [-4931.6, -2040]], [[-4886, -2067.6], [-4840, -2076.4]], [[-5014, -2047], [-4984, -2061]], [at(38, 98), at(56, 98)], [at(-20, 97), at(-2, 97)], [[-4902, -2106], [-4911, -2152]]],
  ground(g) {
    g.paint(ZONE, C.GRASS);
    g.paint([at(36, 0), at(66, 10), at(76, 14), at(76, 41), at(36, 41)], C.SOIL); g.paint([at(58, 56), at(76, 43), at(75, 98), at(58, 98)], C.GRASS); g.paint([at(-34, 60), at(-22.5, 72), at(-22.5, 98.6), at(-1, 98.6), at(-1, 102), at(-32, 100), at(-41, 92), at(-38, 60)], C.GRAVEL); g.paint(BARE, C.SOIL);
    g.way(ROUND, 6.6, C.RIM); for (const p of PARKS) g.paint(p, C.PARKING); g.way(ROUND, 5.6, C.ASPHALT);
    for (const l of STRIPS) g.way(l, 1.7, C.PAVE);
    for (const [w, l] of WALKS) g.way(l, w, C.PATH);
    g.paint(SQUARE, C.PLAZA); g.way([[-4935.7, -1991.5], [-4946.7, -2041.7]], 0.6, C.SLABS);
    g.paint(disc(...BED, 8.9, 28), C.PATH); g.paint(disc(...BED, 7.1, 28), C.LAWN); g.ring(disc(...BED, 7.1, 28), 0.4, C.RIM);
    g.paint([[-4937, -1978.6], [-4933, -1978.6], [-4931.6, -1988], [-4937.4, -1988]], C.PLAZA); g.way([[-4934.4, -1980.4], [-4934.9, -1986.4]], 1.4, C.BEDS);
    for (const p of TERRACES) g.paint(p, C.PLAZA);
    g.paint(R(36, 50.6, 28.2, 42.4), C.PAVE); g.paint(R(39.4, 47.2, 31.6, 39), C.LAWN); g.paint(R(12, 23.4, 27.8, 46.7), C.PAVE);
    g.paint(R(11, 24, 94, 101.5), C.PLAZA); g.way([at(17.6, 100), at(17.6, 104)], 9, C.PAVE);
  },
  shapes,
  tree: (x, y, _r, k) => (BUILT.some(p => inside(p, x, y)) || PARKS.some(p => inside(p, x, y)) || inside(SQUARE, x, y) ? null : k < 0.3 ? "pine" : "leaf"),
};
