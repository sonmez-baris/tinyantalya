// Adora Hotel & Resort, Belek (formerly Adora Golf Resort): the white main hotel with solar roofs and its corner bay of three green balconies, the flat-roofed annex behind it, ten white two-storey
// club blocks set chequerwise, the red-roofed restaurants, the great triangular pool in two halves, the red pyramid tents, the slides, the open
// theatre with its two towers, tennis courts, the football ground, the beach with its sunshades, cabanas, beach bar and the narrow white pier.
// Measured off the satellite picture of autumn 2026 (roofs moved down by 0.7 m for each metre of height onto their feet) and drone photographs of
// the hotel's own: top views of pool, garden and slides, and views from the sea and from the tennis side.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, curve, left, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { parkKit } from "./kit.ts";
import { ZONES } from "./zones.ts";

const WHITE = 0xf6f3ec, IVORY = 0xefe9dc, SAGE = 0x7f9c86, PALE = 0xddd6ca, GREY = 0xb9b4ab, DARK = 0x4d5a62, TILE = 0xbd6048, TILE2 = 0xa95440, WOOD = 0x8a6242, SLIDE = 0xead9ab;

// ---- the pool: the big half with its navy rim, the small half across the white walk, the shallow tip towards the sea
const BIG: P[] = [[22840.9, 9935.3], [22871.9, 9949.8], [22881.4, 9947], [22892, 9926], [22883, 9921.5]];
const SMALL: P[] = [[22906.4, 9966.7], [22887.4, 9957.7], [22884, 9947.6], [22893.4, 9929.4]];
const TIP: P[] = [[22883, 9921.5], [22892, 9926], [22893.8, 9917.6]];
/** The slide pool and the little ones' pool beside it. */
const SPLASH: P[] = [[22937.3, 9969.7], [22949, 9975.6], [22959, 9966.2], [22956.2, 9958.8], [22941, 9962.4]];
const BABY: P[] = [[22944.5, 9961.5], [22956, 9958.6], [22951.5, 9947], [22945.8, 9954]];
/** The water feature with its white curving walls under the west end of the main building. */
const POND: P[] = [[22781, 9994], [22788, 9998], [22796, 9996], [22797, 9989], [22791, 9986], [22794, 9980], [22788, 9975], [22782, 9978], [22785, 9985]];

/** The ten club blocks: the middle of each on the ground, and which way it runs. */
const H: P = [0.946, -0.324], V: P = [0.324, 0.946];
const CLUBS: [number, number, P][] = [
  [22667, 10044.2, H], [22708.4, 10032.4, H], [22680.7, 10019.6, V], [22721.8, 10004.2, V], [22694, 9992, H],
  [22734.8, 9976.2, H], [22707.8, 9963.4, V], [22748.4, 9949, V], [22721.4, 9936, H], [22734.4, 9906, V],
];
/** The six tennis courts north of the annex, the middles; their long side. */
const TENNIS: P[] = [[22695.5, 10080], [22708.5, 10085.5], [22721.5, 10091], [22739, 10096.5], [22755.5, 10104], [22771.5, 10111]];
const ACROSS: P = [0.42, -0.908];
/** The football ground, worn brown in places. */
const PITCH: P[] = [[22651, 10181], [22697, 10205], [22735, 10184], [22744, 10143], [22718, 10118], [22683, 10107], [22660, 10133]];
/** The main building's south front, from its west end to the corner bay. */
const FA: P = [22806.5, 9996.5], FB: P = [22859.5, 9977.2];
/** The front towards the east, from the corner bay to the back. */
const EA: P = [22868.5, 9983], EB: P = [22887.5, 10021];
/** The annex behind, six storeys, and its taller west end. */
const ANNEX: P[] = [[22756, 10029], [22777, 10027.5], [22800, 10039], [22812, 10051], [22799.5, 10086], [22790, 10090], [22742, 10069]];
const ANNEX_W: P[] = [[22728.5, 10051], [22743, 10044], [22756, 10029], [22752, 10069], [22738, 10075]];
/** The podium's terrace in front of the main building. */
const PODIUM: P[] = [[22804, 9993], [22815, 9988], [22819, 9976], [22833, 9972.5], [22866, 9963], [22879, 9969], [22884, 9984], [22873, 9990], [22861, 9978], FA];

/** The red-roofed pyramid tents of the restaurant east of the main building: where their points stand. */
const TENTS: P[] = [
  ...[[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [3, 1], [3, 2], [4, 1], [4, 2], [5, 1]].map(([i, j]): P => [22899.3 + i * 3.4 + j * 6.2, 10031.4 - i * 6.2 + j * 3.2]),
  [22903, 9994.4], [22909.6, 9997.4], [22897, 9983.4], [22903.6, 9986.4],
];

/** Where the crowns seen from space are not trees: roofs, shadows on the courts and the pitch, water, paving. */
const BARE: P[][] = [
  [[22748, 10000], [22806, 9962], [22884, 9962], [22897, 10012], [22895, 10055], [22864, 10070], [22806, 10070], [22798, 10092], [22730, 10078], [22726, 10050], [22755, 10030]],
  [[22668, 10092], [22780, 10135], [22792, 10095], [22700, 10060]], PITCH, [[22640, 10095], [22668, 10095], [22668, 10145], [22640, 10145]],
  [[22836, 9934], [22873, 9958], [22886, 9950], [22888, 9962], [22910, 9972], [22918, 9966], [22900, 9912], [22892, 9903], [22862, 9912]],
  [[22892, 9980], [22897, 10048], [22912, 10046], [22934, 10006], [22932, 9996], [22912, 9980]], [[22920, 9945], [22920, 9995], [22953, 9995], [22962, 9965], [22952, 9944]],
  [[22904, 9916], [22906, 9950], [22920, 9956], [22934, 9938], [22920, 9912]], [[22734, 9822], [22731, 9842], [22736, 9876], [22755, 9880], [22780, 9880], [22810, 9878], [22808, 9852], [22778, 9838]],
  [[22812, 10055], [22856, 10055], [22860, 10098], [22815, 10098]], [[22810, 10155], [22835, 10155], [22830, 10198], [22808, 10198]], [[22742, 10155], [22768, 10155], [22768, 10188], [22742, 10188]],
  [[22751, 9896], [22764, 9896], [22764, 9908], [22751, 9908]],
  [[22854, 10058], [22904, 10056], [22898, 10110], [22876, 10132], [22854, 10132], [22854, 10100]],
];

/** The plank walks over the sand. */
const WALKS: P[][] = [[[22781, 9834], [22790, 9820]], [[22806, 9819], [22814, 9808]], [[22786, 9813], [22840, 9842]], [[22842, 9845], [22849, 9833]], [[22870, 9869], [22881, 9851]], [[22889, 9896], [22907, 9869]], [[22912, 9909], [22928, 9884]], [[22860, 9860], [22945, 9912]], [[22948, 9941], [22960, 9944]]];
/** Where the sunshades stand: the pale ones before the west wall, the dark ones along the rest of the beach. */
const SHADES: { p: P[]; dx: number; dy: number; c: number }[] = [
  { p: [[22780, 9836], [22829, 9861], [22837.5, 9854], [22835, 9843], [22793, 9824]], dx: 4.2, dy: 4.2, c: 0xf8f6f0 },
  { p: [[22850.5, 9862], [22856, 9874], [22866, 9888], [22884, 9893], [22895, 9896], [22908, 9917], [22945, 9940], [22957, 9930], [22963, 9908], [22913, 9872], [22900, 9861], [22885, 9855], [22872, 9848], [22862, 9844], [22858, 9856]], dx: 4.7, dy: 5, c: 0x44687a },
];

/** The closed pine wood: its parts, each listed from its south-west corner. */
const PINES: P[][] = [
  [[22690, 10186], [22740, 10184], [22746, 10145], [22768, 10135], [22800, 10150], [22800, 10200], [22812, 10206], [22852, 10202], [22850, 10220], [22762, 10237], [22700, 10210]],
  [[22772, 10100], [22800, 10104], [22800, 10145], [22790, 10165], [22775, 10150], [22780, 10128]],
  [[22812, 10102], [22856, 10100], [22860, 10134], [22842, 10150], [22830, 10152], [22814, 10145]],
];

/** A club block: white walls of two storeys with porches along its long sides, a pale roof in two halves and a grey-green ridge of collectors between. */
function club(s: Stage, x: number, y: number, u: P, k: number) {
  const { prism, box, plain, heightAt, rooms, turn } = s, n = left(u), g = heightAt(x, y), at = (a: number, c: number): P => [x + u[0] * a + n[0] * c, y + u[1] * a + n[1] * c];
  const body = ccw([at(-15, -5.5), at(-13, -8), at(13, -8), at(15, -5.5), at(15, 5.5), at(13, 8), at(-13, 8), at(-15, 5.5)]);
  prism(body, g - 1.5, g + 6.4, { wall: Wall.SCHOOL, floor: 3.1, wc: IVORY, rc: PALE });
  prism(offset(body, 0.4), g + 6.4, g + 6.9, { roof: Roof.PLAIN, wc: WHITE, rc: 0xe4dcd2 });
  // the two roof halves fall away from the ridge
  for (const e of [-1, 1]) prism(ccw([at(-13.5, e * 2.6), at(13.5, e * 2.6), at(12, e * 7.2), at(-12, e * 7.2)]), g + 6.8, g + 7.5, { roof: Roof.HIP, slope: 0.16, wc: IVORY, rc: 0xecdccc });
  box(x, y, u, 27, 4.6, g + 6.8, g + 8.2, plain(0x59665f, 0x7b8780));
  for (let a = -11; a <= 11; a += 5.5) box(...at(a, 0), u, 4.6, 3.8, g + 8.2, g + 8.45, plain(0x59665f, 0x66746f));
  // the porches with their little tiled roofs, the white end gables with an arch
  for (const e of [-1, 1]) {
    for (const a of [-7.5, -1.5, 5.5]) {
      const q = at(a, e * 8.7);
      box(...q, u, 3.6, 1.8, g + 2.8, g + 3.05, plain(WHITE));
      box(...at(a, e * 9.5), u, 3.6, 0.14, g + 3.05, g + 3.9, plain(WHITE, WHITE, { airy: true }));
      if (a !== -1.5) box(...at(a, e * 8.6), u, 3.4, 2, g + 5.7, g + 6, plain(TILE2, TILE));
      for (const d of [-1.7, 1.7]) box(...at(a + d, e * 9.4), u, 0.35, 0.35, g, g + 2.8, plain(IVORY));
    }
    const end = at(e * 15.6, 0);
    box(...end, u, 1.6, 6, g - 1, g + 7.6, plain(WHITE, PALE));
    box(...at(e * 16.45, 0), u, 0.14, 2.2, g, g + 2.6, plain(DARK));
    turn(...at(e * 15.6, 0), [[g + 7.6, 1.2], [g + 8.1, 0.9], [g + 8.4, 0.1]], WHITE);
  }
  // lit windows towards the camera
  if (u === H) rooms([at(-12.5, -8.05), at(12.5, -8.05)], g + 0.4, 2, 3.1, 3.2, 0.34);
  else rooms([at(-15.1, 5), at(-15.1, -5)], g + 0.4, 2, 3.1, 3.2, 0.34);
  if (hash(k, 3) < 0.5) box(...at(9, -5), u, 2.2, 1.6, g + 7.4, g + 8.3, plain(GREY, WHITE));
}

/** One wing of the main building: the glazed foot on the podium, the storey of round-headed windows, four of balconies parted by white fins, the set-back top floor under a green-edged roof. `a` to `d` is the front, going right. */
function wing(s: Stage, a: P, d: P, deep: number, g: number) {
  const { prism, box, rod, plain, rooms } = s, u = unit(a, d), n = left(u), len = Math.hypot(d[0] - a[0], d[1] - a[1]), at = (t: number, c: number): P => [a[0] + u[0] * t + n[0] * c, a[1] + u[1] * t + n[1] * c];
  const plan = (i: number) => ccw([at(i, i), at(len - i, i), at(len - i, deep - i), at(i, deep - i)]);
  prism(plan(0), g - 2, g + 4.5, { wall: Wall.GLASS, wc: IVORY, rc: PALE });
  prism(plan(0), g + 3.5, g + 8, { wall: Wall.PALACE, floor: 3.6, wc: WHITE, rc: PALE });
  prism(plan(0.2), g + 7, g + 20, { wall: Wall.RIBBON, floor: 3, wc: WHITE, rc: PALE });
  const bays = Math.round(len / 3.5), bw = len / bays;
  for (let f = 0; f < 4; f++) {
    const z = g + 8 + f * 3;
    // the slab stands well out, so that its pale top reads as a white line across the front; a rail of steel and glass on its edge
    box(...at(len / 2, -0.8), u, len, 2, z, z + 0.3, plain(WHITE, 0xfbf9f4));
    rod(at(0, -1.75), z + 1.1, at(len, -1.75), z + 1.1, 0.07, 0xc9d4d6);
    rooms([at(0, 0), at(len, 0)], z + 0.35, 1, 3, bw, 0.4);
  }
  for (let k = 0; k <= bays; k++) box(...at(k * bw, -0.7), n, 1.8, 0.32, g + 8, g + 20, plain(WHITE));
  prism(ccw([at(-0.4, -1.4), at(len + 0.4, -1.4), at(len + 0.4, deep + 0.3), at(-0.4, deep + 0.3)]), g + 20, g + 20.6, { roof: Roof.PLAIN, wc: SAGE, rc: 0xd9d3c8 });
  prism(plan(1.8), g + 19.6, g + 23.4, { wall: Wall.PALACE, floor: 3.4, wc: WHITE, rc: PALE });
  prism(plan(1.2), g + 23.4, g + 23.9, { roof: Roof.PLAIN, wc: SAGE, rc: 0xd4cec2 });
  // the white balustrade of the roof terrace at the foot of the top floor
  for (let t = 0; t <= len; t += 1.8) rod(at(t, -1.3), g + 20.6, at(t, -1.3), g + 21.6, 0.06, WHITE);
  rod(at(0, -1.3), g + 21.6, at(len, -1.3), g + 21.6, 0.07, WHITE);
}

/** Collectors in tilted rows over a part of a roof: `q` its middle on the ground, rows along `u`. */
function collectors(s: Stage, q: P, u: P, l: number, w: number, z: number) {
  const { box, plain } = s, n = left(u);
  for (let c = -w / 2 + 0.8; c < w / 2; c += 2.1) {
    box(q[0] + n[0] * c, q[1] + n[1] * c, u, l, 1.25, z + 0.15, z + 0.75, plain(0x8d979c, 0x2f4264));
    for (let a = -l / 2 + 1.2; a < l / 2; a += 1.2) box(q[0] + u[0] * a + n[0] * c, q[1] + u[1] * a + n[1] * c, u, 0.18, 1.25, z + 0.75, z + 0.8, plain(0xaeb9c4));
  }
}

function mainHouse(s: Stage) {
  const { prism, box, turn, rod, plain, block, solar, plant, heightAt, rooms, board } = s, g = heightAt(22835, 9990);
  // the lit glass of the ground floor under the terrace
  for (const [a, d] of [[[22804, 9993], [22815, 9988]], [[22819, 9976], [22833, 9972.5]], [[22833, 9972.5], [22866, 9963]], [[22866, 9963], [22879, 9969]]] as [P, P][]) { const u = unit(a, d), l = Math.hypot(d[0] - a[0], d[1] - a[1]); for (let t = 1.6; t < l - 1; t += 3.2) box(a[0] + u[0] * t + u[1] * 0.08, a[1] + u[1] * t - u[0] * 0.08, u, 2.4, 0.12, g + 0.5, g + 3.2, plain(0x465868, 0x465868, { airy: true, neon: 0xc8862f })); }
  wing(s, FA, FB, 16, g);
  wing(s, EA, EB, 14, g);
  // the two roofs of solar collectors, the stair head between them
  collectors(s, [22819, 10001], [0.939, -0.344], 19, 12, g + 23.9);
  collectors(s, [22852, 9989.5], [0.939, -0.344], 20, 12, g + 23.9);
  box(22835.5, 9999, [0.939, -0.344], 10, 9, g + 23.4, g + 26.4, plain(WHITE, GREY));
  box(22835.5, 9996, [0.939, -0.344], 7, 3, g + 23.9, g + 25, plain(WHITE, 0x2f4264));
  for (const [x, y, l, w, h] of [[22807.5, 10006, 4, 5, 26], [22862, 9996, 4, 4, 25.4], [22878, 10019, 6, 5, 25.8]]) box(x, y, [0.939, -0.344], l, w, g + 23.4, g + h, plain(WHITE, PALE));
  plant([[22866, 9990], [22884, 10018], [22873, 10024], [22856, 9995]], g + 23.9, 6, 4101);
  // ---- the corner bay towards the pool: a white rounded front, three green balconies, windows over each, the round terrace under its green cap
  const c: P = [22860.5, 9981.5], bay = (r: number, from = -150, to = 30) => ccw([c, ...arc(c, r, from, to, 14)]);
  prism(bay(7.4), g - 2, g + 4.5, { wall: Wall.GLASS, wc: IVORY, rc: PALE });
  prism(bay(7), g + 3.5, g + 8, { wall: Wall.CURTAIN, floor: 0, wc: WHITE, rc: PALE });
  prism(bay(7), g + 8, g + 20.6, { wall: Wall.PLAIN, wc: WHITE, rc: PALE });
  for (let f = 0; f < 3; f++) {
    const z = g + 9.4 + f * 3.6;
    prism(ccw([...arc(c, 8.6, -88, -2, 10), ...arc(c, 6.8, -88, -2, 10).reverse()]), z, z + 1.1, plain(SAGE, WHITE));
    // the doors behind each balcony, along the curve
    for (const deg of [-72, -54, -36, -18]) { const a = (deg * Math.PI) / 180; box(c[0] + Math.cos(a) * 7.05, c[1] + Math.sin(a) * 7.05, [-Math.sin(a), Math.cos(a)], 1.9, 0.18, z + 1.2, z + 2.5, plain(DARK, DARK, { neon: f % 2 ? 0xffd48a : 0x6f7f8a })); }
  }
  prism(bay(8), g + 20.6, g + 21, { roof: Roof.PLAIN, wc: SAGE, rc: 0xd9d3c8 });
  for (const q of arc(c, 7.8, -130, 20, 12)) rod(q, g + 21, q, g + 22, 0.06, WHITE);
  for (let k = 0; k < 2; k++) rod(arc(c, 7.8, -130, 20, 2)[k], g + 22, arc(c, 7.8, -130, 20, 2)[k + 1], g + 22, 0.07, WHITE);
  prism(bay(5.4), g + 20, g + 24, { wall: Wall.CURTAIN, floor: 0, wc: WHITE, rc: PALE });
  prism(bay(6.4), g + 24, g + 24.7, { roof: Roof.PLAIN, wc: SAGE, rc: 0xcfd4c8 });
  // ---- the lower block at the back of the east front, with its plant and skylight
  const back = ccw([[22868, 10026], [22875, 10042], [22894, 10039], [22890, 10022], [22886, 10019]]);
  block(back, 16, IVORY, 0xbcb6ab, { wall: Wall.SCHOOL, floor: 3.2 });
  plant(back, g + 16.8, 5, 4102);
  solar([[22873, 10036], [22889, 10033], [22891, 10039], [22875, 10042]], g + 16.8, [0.97, -0.24], 2);
  // the glazed restaurant along the east front under its teal roof
  { const p = ccw([[22868.5, 9978], [22875, 9976.5], [22891, 10007], [22884.5, 10011]]); prism(p, g - 2, g + 5.2, { wall: Wall.CURTAIN, floor: 0, wc: WHITE, rc: 0x6fa39a }); prism(offset(p, 0.7), g + 5.2, g + 5.7, { roof: Roof.GLASSHOUSE, wc: 0x3f8f8a, rc: 0x86aaa4 }); }
  // ---- the podium: a terrace over the glazed ground floor, its parapet, tables, the tiled eave along its west half, the double stair to the pool
  prism(ccw(PODIUM), g - 2, g + 4.2, { wall: Wall.GLASS, wc: WHITE, rc: 0xe6dfd2 });
  prism(offset(ccw(PODIUM), 0.3), g + 4.2, g + 4.5, { roof: Roof.PLAIN, wc: WHITE, rc: 0xe4d6c4 });
  rooms([[22819, 9976], [22833, 9972.5], [22866, 9963]], g + 0.4, 1, 3, 3.2, 0.8);
  for (const l of [[[22804, 9993], [22815, 9988], [22819, 9976], [22833, 9972.5]], [[22833, 9972.5], [22866, 9963], [22879, 9969], [22884, 9984]]] as P[][]) walk(l, 1.6, 0.4, (x, y, dx, dy) => { rod([x, y], g + 4.5, [x, y], g + 5.4, 0.06, 0x8d979c); rod([x, y], g + 5.4, [x + dx * 1.6, y + dy * 1.6], g + 5.4, 0.06, 0x8d979c); });
  for (const l of [[[22803, 9993.6], [22814, 9988.8]], [[22814.4, 9988.6], [22818.4, 9976.4]], [[22818.4, 9976], [22832.6, 9972]]] as P[][]) { const u = unit(l[0], l[1]), m: P = [(l[0][0] + l[1][0]) / 2 + u[1] * 1, (l[0][1] + l[1][1]) / 2 - u[0] * 1], len = Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]); prism(rect(m, u, len + 0.8, 2.6), g + 3.4, g + 3.7, { roof: Roof.HIP, slope: 0.45, wc: TILE2, rc: TILE }); }
  // two rows of laid tables along the terrace, and boxes of green by the parapet
  for (let k = 0; k < 19; k++) for (const e of [0, 1]) { const x = 22815.5 + k * 3.1 + e * 1.6, y = 9987 - k * 1.06 - e * 4.4; if (!inside(PODIUM, x, y)) continue; box(x, y, [0.94, -0.34], 1.1, 1.1, g + 4.5, g + 5.2, plain(0x6d5a48, hash(k, e) < 0.5 ? 0xf8f6f0 : 0x4a545c)); for (const d of [-0.95, 0.95]) box(x + d * 0.94, y - d * 0.34, [0.94, -0.34], 0.5, 0.5, g + 4.5, g + 5, plain(0x4a3a30)); }
  for (const [x, y] of [[22819.6, 9977.5], [22834, 9973.5], [22850, 9967.8], [22865, 9964.8], [22878, 9971]]) box(x, y, [0.94, -0.34], 2.4, 0.9, g + 4.5, g + 5.1, plain(WHITE, 0x5b8a45));
  turn(22846, 9974, [[g + 4.5, 0.1], [g + 6.6, 0.1]], PALE); turn(22846, 9974, [[g + 6.6, 2.2], [g + 7.3, 0.2]], WHITE);
  // the stair: two flights down from the terrace before the bay
  for (const side of [-1, 1]) for (let k = 0; k < 8; k++) { const q: P = [22869.5 + side * (1 + k * 0.75) * 0.9, 9966.5 + side * (1 + k * 0.75) * 0.34 - 2]; box(...q, [0.94, 0.34], 0.8, 2.6, g - 0.5, g + 4.2 - k * 0.52, plain(WHITE, PALE)); }
  board(22870, 9961.5, g + 0.1, "ADORA", 0.8, 0x2f5f56, WHITE);
}
/** The annex behind the main building: six white storeys under a flat roof with its raised lantern, panels and plant; the taller west end with rounded balconies. */
function annex(s: Stage) {
  const { prism, box, turn, rod, plain, plant, heightAt, rooms } = s, g = heightAt(22772, 10055), u: P = [0.918, 0.397], n = left(u);
  prism(ccw(ANNEX), g - 2, g + 19.5, { wall: Wall.SCHOOL, floor: 3.2, wc: WHITE, rc: 0xe5dbcd });
  prism(offset(ccw(ANNEX), 0.5), g + 19.5, g + 20.2, { roof: Roof.PLAIN, wc: WHITE, rc: 0xe8ded0 });
  // the row of round-headed windows under the eave, and lit rooms
  walk([[22756, 10029], [22777, 10027.5], [22800, 10039], [22812, 10051]], 3.4, 2, (x, y, dx, dy) => { const q: P = [x + dy * 0.12, y - dx * 0.12]; box(...q, [dx, dy], 2, 0.12, g + 16.4, g + 18.2, plain(DARK)); box(...q, [dx, dy], 1.3, 0.12, g + 18.2, g + 18.7, plain(DARK)); });
  rooms([[22756, 10029], [22777, 10027.5], [22800, 10039], [22812, 10051]], g + 1, 5, 3.2, 3.4, 0.3);
  for (const e of [6.4, 12.8]) walk([[22756, 10029], [22777, 10027.5], [22800, 10039], [22812, 10051]], 2, 1, (x, y, dx, dy) => box(x + dy * 0.3, y - dx * 0.3, [dx, dy], 2.1, 0.7, g + e, g + e + 0.25, plain(WHITE)));
  // the lantern along the middle of the roof with its eight little gables, the pale frames to the south of it
  const mid: P = [22771, 10064];
  box(...mid, u, 46, 6, g + 20.2, g + 21.7, plain(0xcfc6b8, 0xece2d4));
  box(mid[0] - n[0] * 3.1, mid[1] - n[1] * 3.1, u, 45, 0.3, g + 20.4, g + 21.4, plain(0x6d665e));
  for (let k = 0; k < 8; k++) { const t = -19.5 + k * 5.6, q: P = [mid[0] + u[0] * t, mid[1] + u[1] * t]; box(...q, n, 8, 1.1, g + 21.7, g + 22.3, plain(0x9c948a, 0x8b847a)); turn(...q, [[g + 22.3, 0.7], [g + 23, 0.1]], 0x8b847a); }
  for (let k = 0; k < 6; k++) for (const [e, w] of [[-9.5, 7.5], [-18, 6.5]]) { const q: P = [mid[0] + u[0] * (-17 + k * 6.6) + n[0] * e, mid[1] + u[1] * (-17 + k * 6.6) + n[1] * e]; if (!inside(ANNEX, ...q)) continue; box(...q, u, 5.2, w, g + 20.2, g + 20.35, plain(0xc4b9aa)); box(...q, u, 4.2, w - 1, g + 20.35, g + 20.42, plain(0xe8ded0)); }
  box(22804, 10055, u, 8, 8, g + 19.5, g + 23.6, plain(WHITE, GREY));
  box(22796, 10087, u, 7, 6, g + 19.5, g + 22.6, plain(WHITE, GREY));
  for (let k = 0; k < 5; k++) box(22762 + k * 8, 10040 + k * 2.4, u, 1.4, 1.4, g + 20.2, g + 21.2, plain(GREY, 0x6d757b));
  // ---- the west end: a storey more, its south face curved, round balconies, a drum on the roof
  prism(ccw(ANNEX_W), g - 2, g + 22, { wall: Wall.CUBES, floor: 3.2, wc: WHITE, rc: 0xbab2a6 });
  prism(offset(ccw(ANNEX_W), 0.5), g + 22, g + 22.7, { roof: Roof.PLAIN, wc: WHITE, rc: 0xa9a298 });
  const c: P = [22741.5, 10053];
  prism(ccw(arc(c, 11, 215, 305, 10).concat([c])), g - 2, g + 19, { wall: Wall.SCHOOL, floor: 3.2, wc: IVORY, rc: PALE });
  for (let f = 1; f < 6; f++) prism(ccw([...arc(c, 12.2, 225, 295, 10), ...arc(c, 10.6, 225, 295, 10).reverse()]), g + f * 3.2, g + f * 3.2 + 0.9, plain(WHITE));
  turn(22744, 10066, [[g + 22.7, 2.6], [g + 25, 2.6], [g + 25.6, 2.9], [g + 25.7, 0.2]], PALE);
  box(22735, 10062, u, 9, 9, g + 22.7, g + 24.2, plain(PALE, 0xa39c92));
  plant(ANNEX_W, g + 24.2, 4, 4103);
  for (const q of [[22733, 10070], [22748, 10072]] as P[]) rod(q, g + 22, q, g + 27, 0.1, 0x6d757b);
}

/** The low pieces between annex and main building: the entrance hall, its skylight, the bay at the back of the main house, the walls of the courtyard. */
function entrance(s: Stage) {
  const { prism, box, turn, block, plain, heightAt, car, palm, flags, rod } = s, g = heightAt(22825, 10050), u: P = [0.918, -0.397];
  block(ccw([[22806, 10046], [22808, 10058], [22820, 10063], [22832, 10058], [22833, 10047], [22820, 10044]]), 6.4, WHITE, 0xe8ddd0, { wall: Wall.ARCHES });
  box(22814, 10046, u, 9, 5, g + 6.4, g + 7.2, plain(WHITE, PALE));
  { const q = rect([22831.5, 10064], [0.83, 0.56], 11, 9); block(q, 7, WHITE, PALE, { wall: Wall.GLASS }); prism(offset(q, -0.8), g + 7, g + 7.3, { roof: Roof.PYRAMID, slope: 0.35, wc: 0x6d7d88, rc: 0x3f5266 }); }
  for (const q of [[22825.5, 10066.5], [22838.5, 10067]] as P[]) { box(...q, [0.83, 0.56], 2, 2, g - 0.5, g + 9, plain(WHITE, PALE)); turn(...q, [[g + 9, 1.3], [g + 10.2, 0.15]], WHITE); }
  block(ccw([[22836, 10063], [22842, 10038], [22850, 10043], [22850, 10052]]), 4.6, IVORY, 0xe6dccd, { wall: Wall.GLASS });
  block(rect([22857, 10050], [0.93, -0.36], 10, 14), 8.4, WHITE, 0xe8e0d4, { wall: Wall.SCHOOL, floor: 3 });
  // the round-shouldered bay at the back of the main house, twelve metres high
  block(ccw([[22843, 10019], [22866, 10029], [22862, 10032], [22853, 10031], [22845, 10027]]), 12, WHITE, 0xe6ddd0, { wall: Wall.PALACE, floor: 3.6 });
  for (const [a, d] of [[[22831, 10046], [22843, 10022]], [[22832, 10047], [22850, 10040]]] as [P, P][]) { const v = unit(a, d), l = Math.hypot(d[0] - a[0], d[1] - a[1]); box((a[0] + d[0]) / 2, (a[1] + d[1]) / 2, v, l, 1, g - 0.5, g + 3.6, plain(WHITE, PALE)); for (let t = 2; t < l - 1; t += 3) box(a[0] + v[0] * t + v[1] * 0.55, a[1] + v[1] * t - v[0] * 0.55, v, 1.2, 0.12, g + 1, g + 2.6, plain(DARK)); }
  // the covered walk from the annex door down to the main house
  for (let k = 0; k < 6; k++) { const q: P = [22803 + k * 0.9, 10040 - k * 4]; for (const e of [-1.8, 1.8]) rod([q[0] + e, q[1]], g, [q[0] + e, q[1]], g + 3, 0.12, IVORY); box(...q, [0.22, -0.975], 4.2, 4.2, g + 3, g + 3.3, plain(0x8d8a84, 0xaaa59c)); }
  // the drive's forecourt: cars, the kerb wall with flags
  car(22845, 10082, [0.93, -0.36], 4111); car(22828, 10084, [0.45, -0.89], 4112); car(22822, 10087, [0.45, -0.89], 4113);
  flags([[22848, 10089], [22858, 10085]], 4);
  for (const q of [[22842, 10073], [22848, 10071], [22853, 10076], [22856, 10069], [22814, 10036], [22822, 10038]] as P[]) palm(q, 7 + hash(Math.round(q[0]), 3) * 3);
}

/** The long red-roofed house west of the podium: a wing running north, a square round a skylight, the slanting wing down to the gardens, the little house before it. */
function redHouse(s: Stage) {
  const { prism, box, plain, block, heightAt, table, canopy, rod, parasol } = s, g = heightAt(22768, 9995);
  const roofed = (p: P[], h: number, o: { wall?: number; slope?: number } = {}) => { const q = ccw(p); block(q, h, IVORY, TILE, { wall: o.wall ?? Wall.PALACE, floor: 3 }); prism(offset(q, 0.3), g + h, g + h + 0.35, { roof: Roof.HIP, slope: o.slope ?? 0.42, wc: TILE2, rc: TILE }); };
  roofed([[22749.8, 10002], [22758.4, 10003.4], [22764.2, 10021.4], [22756.4, 10028]], 6);
  roofed([[22750, 10000.6], [22757.4, 10006.4], [22774.4, 9996.8], [22770.4, 9992]], 6);
  roofed([[22770.4, 9993], [22775, 9996.8], [22790, 9965.4], [22782.4, 9964.2]], 6);
  // the square with the dark opening in the middle of its roof
  for (const [a, d] of [[[22761, 10007.5], [22779, 10007.5]], [[22763, 10019], [22777, 10019]], [[22764, 10008], [22764, 10020]], [[22776, 10006], [22776, 10019]]] as [P, P][]) roofed(rect([(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], unit(a, d), Math.hypot(d[0] - a[0], d[1] - a[1]) + 3, 6.6), 6.4);
  block(rect([22770, 10013], [1, 0], 8, 7), 6.2, 0x2f3a44, 0x3c4a58, { wall: Wall.GLASS });
  roofed([[22761.4, 9976], [22767, 9978], [22771.4, 9968.6], [22765, 9966.4]], 4.2);
  { const q = ccw([[22765, 9983], [22769.6, 9984.8], [22777, 9971], [22771.4, 9968.4]]); block(q, 4.6, 0xcfc8ba, 0x87908c); prism(offset(q, 0.3), g + 4.6, g + 4.9, { roof: Roof.HIP, slope: 0.3, wc: 0x6d7670, rc: 0x87908c }); }
  // the arcade's awning along the west wing, the tiled walk below, tables out on the paving
  box(22762, 9998.4, [0.9, -0.44], 22, 0.3, g + 2.8, g + 3.1, plain(WHITE));
  canopy(rect([22782.5, 9960], [0.9, -0.43], 16, 3.2), 3, TILE2, { roof: Roof.HIP, slope: 0.3 }, IVORY);
  for (const [x, y] of [[22783, 10003], [22784, 9996], [22788, 9990], [22786, 9983], [22793, 9966], [22794, 9972]] as P[]) table([x, y], WHITE, x);
  parasol([22782, 10010], WHITE, 1.8);
  rod([22779, 9968], g, [22779, 9968], g + 3, 0.1, PALE);
}

/** The white tents before the podium and the pond's white walls. */
function terraceGarden(s: Stage) {
  const { prism, box, turn, rod, plain, heightAt, table, palm, shade, rail } = s, g = heightAt(22805, 9978), u: P = [0.94, -0.34], n = left(u);
  const o: P = [22806.5, 9979.5];
  for (const [i, j] of [[-1, 2], [0, 2], [1, 2], [-2, 1], [-1, 1], [0, 1], [1, 1], [-2, 0], [0, 0], [1, 0], [-2, -1], [-1, -1], [0, -1], [1, -1], [-1, -2], [0, -2]]) {
    const q: P = [o[0] + u[0] * i * 4.6 + n[0] * j * 4.6, o[1] + u[1] * i * 4.6 + n[1] * j * 4.6];
    for (const e of [-2, 2]) rod([q[0] + e, q[1] - 1.5], g, [q[0] + e, q[1] - 1.5], g + 3, 0.08, 0xd9dcdb);
    prism(rect(q, u, 4.4, 4.4), g + 3, g + 3.2, { roof: Roof.HIP, slope: 0.55, wc: WHITE, rc: 0xf4f6f6, airy: true });
    if (hash(i + 9, j) < 0.6) table([q[0] + 0.6, q[1]], WHITE, i + j);
  }
  palm([22801.5, 9978.5], 7.5);
  prism(ccw(POND), g - 0.5, g + 0.05, { roof: Roof.PLAIN, wc: 0x6b6a4a, rc: 0x6b6a4a, neon: 0x1d4046 });
  walk([...POND, POND[0]], 1.2, 0, (x, y, dx, dy) => box(x, y, [dx, dy], 1.3, 0.5, g - 0.4, g + 0.6, plain(WHITE, 0xf0ece2)));
  for (const q of [[22784, 9990], [22790, 9992]] as P[]) turn(...q, [[g, 1], [g + 0.5, 1], [g + 0.55, 0.3], [g + 1.2, 0.2]], 0xcfc8ba);
  rail([[22779, 9999], [22800, 10003]], WHITE, 0.06);
  for (const q of [[22814.4, 9954], [22824, 9951]] as P[]) { const z = heightAt(...q); rod(q, z, q, z + 2.4, 0.09, PALE); prism(rect(q, u, 3, 3), z + 2.4, z + 2.55, { roof: Roof.HIP, slope: 0.6, wc: WHITE, rc: WHITE }); shade([q[0] - 2.6, q[1] - 1], [0.3, -0.95], "bare", WHITE, q[0]); }
}

/** The restaurant of red pyramid tents, the octagon among them, the red-roofed houses at its ends. */
function tents(s: Stage) {
  const { prism, box, turn, rod, plain, heightAt, block, table, add } = s, u: P = [0.885, 0.466], n = left(u);
  for (const [k, q] of TENTS.entries()) {
    const g = heightAt(...q), p = rect(q, u, 6.1, 6.1);
    for (const c of p) rod(c, g - 0.3, c, g + 3, 0.13, IVORY);
    prism(rect(q, u, 6.2, 6.2), g + 3, g + 3.3, { roof: Roof.HIP, slope: 0.62, wc: 0x8f4636, rc: k % 3 ? 0xb95a45 : 0xc0624b });
    turn(...q, [[g + 5.2, 0.45], [g + 5.9, 0.3], [g + 6.4, 0.06]], 0x6d554c);
    for (const e of [-1.4, 1.4]) table([q[0] + u[0] * e + n[0] * e * 0.4, q[1] + u[1] * e + n[1] * e * 0.4], WHITE, k + e, 0x6d4a32);
  }
  // lanterns hung under the canvas
  for (const q of TENTS) add({ k: "lathe", x: q[0], y: q[1] - 3.5, prof: [[heightAt(...q) + 2.4, 0.2], [heightAt(...q) + 2.75, 0.22], [heightAt(...q) + 2.9, 0.05]], tex: 0, c: 0xf4e9c0, seed: 1, neon: 0xffc56a });
  // the timber floor under them
  { const g = heightAt(22912, 10012); walk([[22895, 10036], [22911, 10006]], 3, 1.5, (x, y, dx, dy) => box(x, y, [dx, dy], 3.1, 1.8, g, g + 0.4, plain(0x9a6a48, 0xb98a5c))); }
  const oct: P = [22902, 10008.4], g = heightAt(...oct);
  prism(ccw(arc(oct, 5.6, 22, 337, 7)), g - 1, g + 4, { wall: Wall.PALACE, floor: 3.4, wc: IVORY, rc: PALE });
  turn(...oct, [[g + 4, 6.6], [g + 4.35, 6.5], [g + 6.6, 0.7], [g + 7, 0.6], [g + 7.6, 0.08]], 0xa85642);
  for (let a = 22.5; a < 360; a += 45) rod(arc(oct, 6.5, a, a, 1)[0], g + 4.4, oct, g + 6.9, 0.09, 0x8f4636);
  for (const [q, l, w, h] of [[[22931, 9999], 8, 8.4, 4], [[22901.5, 10045], 11, 6.4, 4.4], [[22897, 10001], 6, 3.4, 3]] as [P, number, number, number][]) {
    const z = heightAt(...q); block(rect(q, u, l, w), h, WHITE, TILE, { wall: Wall.GLASS }); prism(rect(q, u, l + 0.8, w + 0.8), z + h, z + h + 0.35, { roof: Roof.HIP, slope: 0.45, wc: TILE2, rc: TILE });
  }
  box(22903, 10041.6, u, 16, 0.6, heightAt(22903, 10041) - 0.5, heightAt(22903, 10041) + 3.4, plain(WHITE));
}

/** The pool's stripes: bands of equal width, navy at the rim, then light and middle blue by turns; they glow at night. */
function stripes(s: Stage) {
  const { prism, heightAt, rod, plain, box } = s;
  const bands = (p: P[], c: P, list: [number, number, number][]) => { const z = heightAt(...c); list.forEach(([k, col, glow], i) => prism(ccw(p.map(([x, y]): P => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k])), z - 0.5, z + 0.02 + i * 0.012, { roof: Roof.PLAIN, wc: col, rc: col, neon: glow })); };
  bands(BIG, [22873.5, 9935], [[1, 0x1d4f9e, 0x2a5fc0], [0.86, 0x35b4e0, 0x3fc4f0], [0.72, 0x8edcee, 0x9fe8ff], [0.56, 0x2f9fd8, 0x2fa8e0], [0.41, 0x8edcee, 0x9fe8ff], [0.26, 0x2f9fd8, 0x2fa8e0], [0.12, 0x74d0ea, 0x8fe0fa]]);
  bands(SMALL, [22894, 9951.5], [[0.985, 0x2b98d6, 0x2f9fe0], [0.82, 0x8edcee, 0x9fe8ff], [0.64, 0x2f9fd8, 0x2fa8e0], [0.47, 0x8edcee, 0x9fe8ff], [0.3, 0x2f9fd8, 0x2fa8e0], [0.14, 0x74d0ea, 0x8fe0fa]]);
  { const z = heightAt(22889, 9921); prism(ccw(TIP), z - 0.5, z + 0.03, { roof: Roof.PLAIN, wc: 0x56c4e6, rc: 0x56c4e6, neon: 0x6fd8f0 }); }
  // the white walk that parts the halves, the steps' rails, the life guard's chair
  { const a: P = [22882.4, 9947.2], d: P = [22892.6, 9927], u = unit(a, d), z = heightAt(...a); box((a[0] + d[0]) / 2, (a[1] + d[1]) / 2, u, Math.hypot(d[0] - a[0], d[1] - a[1]), 1.6, z - 0.4, z + 0.16, plain(PALE, 0xe4ecec)); }
  for (const q of [[22846, 9937.4], [22884, 9946.6], [22903.6, 9964]] as P[]) { const z = heightAt(...q); for (const e of [-0.4, 0.4]) rod([q[0] + e, q[1]], z, [q[0] + e, q[1]], z + 1.1, 0.07, 0xd9dcdb); }
  { const q: P = [22866, 9950.6], z = heightAt(...q); for (const e of [-0.6, 0.6]) rod([q[0] + e, q[1]], z, [q[0], q[1]], z + 2.4, 0.08, WHITE); box(...q, [1, 0], 1.2, 1, z + 2.4, z + 2.7, plain(0xd9382f)); }
}

/** The slides: a white tower with its stairs, a looping flume on each side, three straight lanes between, all cream; the pool's badge. */
function aquapark(s: Stage) {
  const { box, turn, rod, plain, heightAt, slide, coil, prism, block, shade } = s, g = heightAt(22936, 9980), u: P = [0.57, -0.82];
  // the water of the two pools, lit from below at night
  for (const [p, c, glow] of [[SPLASH, 0x4fc9dc, 0x3fb4d8], [BABY, 0x8fc6e6, 0x6fc4e0]] as [P[], number, number][]) prism(ccw(p), heightAt(...p[0]) - 0.5, heightAt(...p[0]) + 0.02, { roof: Roof.PLAIN, wc: c, rc: c, neon: glow });
  const t: P = [22932.5, 9983.5];
  block(rect(t, u, 7, 9), 5.4, WHITE, PALE, { wall: Wall.GLASS });
  for (const e of [-3, 3]) for (const f of [-4, 4]) rod([t[0] + e, t[1] + f * 0.6], g + 5.4, [t[0] + e, t[1] + f * 0.6], g + 9.6, 0.14, WHITE);
  for (const h of [7.4, 9]) box(...t, u, 6, 7, g + h, g + h + 0.2, plain(0x8d979c, 0xd9dcdb));
  box(t[0] - 1, t[1] + 1.4, u, 3.4, 3.4, g + 10.6, g + 10.9, plain(0x3f8f6a, 0x4f9a72));
  for (let k = 0; k < 9; k++) box(t[0] - 6.4 + k * 0.62, t[1] + 2 + k * 0.3, [0.9, 0.44], 0.7, 2, g + k * 0.95, g + k * 0.95 + 0.2, plain(GREY));
  rod([t[0] - 6.4, t[1] + 2], g + 1, [t[0] - 1.4, t[1] + 4.4], g + 9.4, 0.12, WHITE);
  // three straight lanes side by side
  for (const e of [-1.9, 0, 1.9]) slide([[22934 + e * 0.82, 9982.4 + e * 0.57, 7.6], [22937.4 + e * 0.82, 9978 + e * 0.57, 4], [22940.4 + e * 0.82, 9973.6 + e * 0.57, 1], [22941.6 + e * 0.82, 9971.8 + e * 0.57, 0.3]], SLIDE, 1.5);
  // the right flume: out, round a full turn, down into the pool
  slide([[22935, 9986.4, 9], [22940, 9989, 8.4], [22945.5, 9986.4, 7], ...coil([22948.6, 9981], 3.3, 140, -1.4, 6, 1.6), [22947, 9975.4, 0.6], [22945.4, 9973.4, 0.3]], SLIDE, 1.5);
  // the left one: a closed tube that curls under itself, then a long open run to the pool's near corner
  slide([[22930, 9985, 8.6], [22927, 9986.4, 8], ...coil([22924, 9981.5], 3.2, 80, 1.35, 7.4, 4.4)], 0xf3ecd8, 1.6, true);
  slide([[22924.6, 9978.4, 4.4], [22928.5, 9976, 3.6], [22933, 9971, 1.8], [22937, 9966.6, 0.5], [22938.8, 9965.4, 0.3]], SLIDE, 2);
  // the badge painted in the pool's floor, and the little ones' elephants and fountain
  { const c: P = [22948, 9967], z = heightAt(...c); prism(ccw(arc(c, 3.2, 0, 340, 17).map(([x, y]): P => [x, c[1] + (y - c[1]) * 0.62])), z - 0.5, z + 0.05, plain(0x2f6b62, 0x2f6b62)); prism(ccw(arc(c, 1.8, 0, 340, 17).map(([x, y]): P => [x, c[1] + (y - c[1]) * 0.5])), z - 0.5, z + 0.08, plain(0xd9efe8, 0xd9efe8)); }
  for (const [x, y] of [[22949.5, 9957], [22951.5, 9954]]) { const z = heightAt(x, y); turn(x, y, [[z, 1], [z + 1, 1.1], [z + 1.7, 0.6]], 0xe9e4da); slide([[x, y, 1.4], [x + 1.6, y - 0.8, 0.7], [x + 2.4, y - 1.6, 0.2]], 0x8fc0dc, 0.8); }
  { const q: P = [22948.4, 9950.4], z = heightAt(...q); rod(q, z, q, z + 1.8, 0.14, WHITE); turn(...q, [[z + 1.8, 0.9], [z + 2.1, 0.2]], 0xe58fa8); }
  for (const [x, y] of [[22930, 9954], [22934, 9951], [22937, 9948]] as P[]) for (let k = 0; k < 4; k++) shade([x + k * 1.5 - 2, y - k * 1.9 + 2], [-0.78, -0.62], "bare", WHITE, 4200 + k + x);
}

/** The pool restaurant under its square canvas roofs, the tiled cottage by the beach, the little red kiosks, the rock with its chimneys. */
function poolside(s: Stage) {
  const { prism, box, turn, rod, plain, heightAt, block, table, parasol } = s, u: P = [0.89, 0.455], n = left(u), kit = parkKit(s);
  const o: P = [22918, 9934.5], g = heightAt(...o);
  for (let i = -1.5; i <= 1.5; i++) for (let j = -2; j <= 1; j++) {
    if (i === 1.5 && j === 1) continue;
    const q: P = [o[0] + u[0] * i * 5 + n[0] * (j + 0.5) * 5, o[1] + u[1] * i * 5 + n[1] * (j + 0.5) * 5];
    for (const e of rect(q, u, 4.6, 4.6)) rod(e, g - 0.2, e, g + 3.2, 0.11, WHITE);
    prism(rect(q, u, 4.9, 4.9), g + 3.2, g + 3.4, { roof: Roof.HIP, slope: 0.42, wc: 0xcdbfa4, rc: (i + j) % 2 ? 0xe0d2b6 : 0xd8c9ab, airy: true });
    table(q, WHITE, i + j, 0x6d4a32);
  }
  const house = (q: P, l: number, w: number, h: number) => { const z = heightAt(...q); block(rect(q, u, l, w), h, WHITE, TILE, { wall: Wall.PALACE, floor: 3 }); prism(rect(q, u, l + 0.7, w + 0.7), z + h, z + h + 0.3, { roof: Roof.HIP, slope: 0.5, wc: TILE2, rc: TILE }); };
  house([22920.4, 9946.5], 12, 4.6, 3.8);
  house([22920.6, 9917], 7.4, 7.4, 3.6);
  house([22919.5, 9963.5], 5.4, 5, 3);
  house([22862.8, 9955.4], 4.4, 4.4, 2.8);
  box(22923.4, 9913, u, 9, 0.6, heightAt(22923, 9913) - 0.5, heightAt(22923, 9913) + 1.4, plain(WHITE));
  // the rock cave with pale chimneys where the water comes down
  kit.crag([[22912, 9952], [22917, 9958], [22924, 9956], [22922, 9950], [22916, 9949]], 3.8, 4301, { tones: [0xd9d2c6, 0xc4bcae, 0xe8e2d6], size: 2 });
  for (const [x, y, h] of [[22915, 9954, 6.4], [22918, 9955.6, 5.2], [22920.6, 9953, 6]]) { const z = heightAt(x, y); turn(x, y, [[z, 1.2], [z + h * 0.7, 0.8], [z + h, 0.45], [z + h + 0.7, 0.7], [z + h + 1.3, 0.1]], 0xd6cec0); }
  // the pool bar's kiosk on the south side, the shower posts, the signs
  for (const [q, c] of [[[22857, 9952.6], 0x3f9a8c], [[22871, 9905.6], 0xf4f1ea]] as [P, number][]) { const z = heightAt(...q); block(rect(q, u, 3.6, 3), 2.6, WHITE, c, { wall: Wall.PLAIN }); prism(rect(q, u, 4.4, 3.8), z + 2.6, z + 2.8, { roof: Roof.HIP, slope: 0.5, wc: c, rc: c }); }
  for (const q of [[22879, 9910], [22908, 9930]] as P[]) parasol(q, 0xe9e2d4, 2);
}

/** The gardens' pavilions: the half-timbered house under its dark roof, the two eight-sided roofs beside it, the plank walk, the hut in the palm grove. */
function gardens(s: Stage) {
  const { prism, box, turn, rod, plain, heightAt, block, table, canopy, slats, playground, parasol, shade } = s;
  { const q: P = [22813.6, 9939.6], u: P = [0.9, -0.43], g = heightAt(...q); block(rect(q, u, 8.4, 7.4), 3.2, 0xf1ead9, 0x3c4148, { wall: Wall.OLD, floor: 3.2 }); for (const e of [-3.8, -1.4, 1.4, 3.8]) rod([q[0] + u[0] * e + u[1] * 3.76, q[1] + u[1] * e - u[0] * 3.76], g, [q[0] + u[0] * e + u[1] * 3.76, q[1] + u[1] * e - u[0] * 3.76], g + 3.2, 0.1, 0x5a3c28); prism(rect(q, u, 9.6, 8.6), g + 3.2, g + 3.5, { roof: Roof.HIP, slope: 0.55, wc: 0x2f343a, rc: 0x454b52 }); }
  // the eight-sided restaurant: a pale green cone inside a white ring, its posts
  { const q: P = [22820, 9929.4], g = heightAt(...q); for (const p of arc(q, 6.8, 0, 315, 7)) rod(p, g, p, g + 3, 0.12, WHITE); turn(...q, [[g + 3, 7.6], [g + 3.3, 7.5], [g + 4, 4.6]], 0xf1efe8); turn(...q, [[g + 3.9, 4.8], [g + 6.4, 0.8], [g + 6.6, 0.8], [g + 7.6, 0.08]], 0xbfc9b4); for (let a = 0; a < 360; a += 45) { rod(arc(q, 7.5, a, a, 1)[0], g + 3.4, arc(q, 4.6, a, a, 1)[0], g + 4.1, 0.08, 0x8d979c); table(arc(q, 4.4, a + 20, a + 20, 1)[0], WHITE, a); } }
  { const q: P = [22824.4, 9917.4], g = heightAt(...q); for (const p of arc(q, 4, 0, 315, 7)) rod(p, g, p, g + 2.8, 0.11, IVORY); turn(...q, [[g + 2.8, 4.8], [g + 3.1, 4.7], [g + 5, 0.3], [g + 5.5, 0.06]], 0xe8ddc4); table(q, WHITE, 1); }
  // the pergola walk with its planks from the pavilions to the pool
  { const a: P = [22797, 9952], d: P = [22836, 9939.6], u = unit(a, d), l = Math.hypot(d[0] - a[0], d[1] - a[1]); for (let t = 0; t < l; t += 2.4) { const q: P = [a[0] + u[0] * t, a[1] + u[1] * t], z = heightAt(...q); box(...q, u, 1.2, 3, z, z + 0.12, plain(0xb99a74, 0xc9ab84)); } }
  // the little round place at the paths' meeting
  { const q: P = [22797.4, 9953.4], g = heightAt(...q); for (const p of arc(q, 4.6, 30, 330, 5)) box(p[0], p[1], unit(q, p), 0.6, 1.6, g, g + 0.6, plain(WHITE)); turn(...q, [[g, 0.5], [g + 0.9, 0.3], [g + 1.2, 0.5]], PALE); }
  // the thatched shelter and the trellis among the palms, the children's corner
  canopy(rect([22757, 9901], [0.86, 0.5], 8, 6), 2.8, 0xe6ddc8, { roof: Roof.HIP, slope: 0.4 }, WOOD);
  slats(rect([22785, 9901.5], [0.87, -0.5], 10, 7), 2.8, 0x8a6250, 1);
  canopy(rect([22781, 9960.5], [0.95, -0.3], 6, 4), 2.8, TILE, { roof: Roof.HIP, slope: 0.4 }, IVORY);
  playground([22757, 9891], 6, 4401);
  // white round parasols over tables and beds on the lawns towards the sea
  for (const [x, y] of [[22828, 9909], [22833, 9906], [22839, 9908], [22845, 9906], [22850, 9902], [22836, 9899], [22842, 9896], [22854, 9906], [22857, 9899], [22824, 9893], [22818, 9889], [22830, 9884], [22824, 9880], [22815, 9878], [22836, 9879], [22842, 9884], [22820, 9871], [22828, 9873], [22846, 9890], [22812, 9885]]) { parasol([x, y], 0xf8f6f0, 1.3); if (hash(x, y) < 0.6) shade([x + 1.2, y - 1.4], [0.4, -0.92], "bare", WHITE, x); }
}

/** The open theatre: the fan of white seats, the stage under its shell before a tiled house, a tower at each end of the back wall. */
function theatre(s: Stage) {
  const { prism, box, turn, rod, plain, heightAt, seats, block, on } = s, c: P = [22794, 9866], g = heightAt(...c);
  seats(c, 7.5, 19.5, 118, 242, 9, 0xe6e2da, 0.42);
  for (const a of [150, 180, 210]) { const u: P = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; for (let k = 0; k < 9; k++) box(c[0] + u[0] * (8.2 + k * 1.33), c[1] + u[1] * (8.2 + k * 1.33), u, 1.3, 0.9, g + 0.42 * (k + 1), g + 0.42 * (k + 1) + 0.12, plain(0xd9873c, 0xe09a4c)); }
  if (!on(c)) return;
  // the white walk and its pergola along the top row, the terrace with rails behind
  { const wall = arc(c, 20.4, 120, 170, 8); for (let i = 0; i < 8; i++) { const a = wall[i], d = wall[i + 1], u = unit(a, d), m: P = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], l = Math.hypot(d[0] - a[0], d[1] - a[1]); box(...m, u, l + 0.2, 0.6, g - 0.5, g + 4.6, plain(WHITE)); box(...m, u, l - 0.5, 2.6, g + 6.6, g + 6.85, plain(WHITE, i % 2 ? WHITE : PALE, { airy: true })); rod(a, g + 4.6, a, g + 6.6, 0.12, WHITE); } }
  box(22777, 9883.6, [0.9, 0.44], 9, 3.4, g - 0.5, g + 3.8, plain(WHITE, PALE));
  prism(ccw(arc(c, 6, 90, 270, 14)), g - 0.5, g + 1, plain(0x3f4a58, 0x4f5b69));
  prism(ccw([[22794, 9859.6], ...arc(c, 4.4, -90, 90, 10).map(([x, y]): P => [x - 0.6, y]), [22794, 9872.4]]), g + 5, g + 5.5, { roof: Roof.PLAIN, wc: WHITE, rc: 0xf4f4f0, neon: 0x6a4fd0 });
  const house = ccw([[22796.5, 9855], [22804.5, 9855.5], [22808.5, 9865], [22806, 9874], [22798, 9873.5]]);
  block(house, 4.6, IVORY, TILE, { wall: Wall.PALACE, floor: 3.4 });
  prism(offset(house, 0.5), g + 4.6, g + 5, { roof: Roof.HIP, slope: 0.34, wc: TILE2, rc: 0xc4694e });
  for (const q of [[22799.4, 9877], [22794.6, 9856]] as P[]) {
    const u: P = [0.97, -0.24];
    box(...q, u, 4, 4, g - 0.5, g + 10, plain(0xd98a5c, PALE));
    for (const e of [-2.1, 2.1]) box(q[0] + e, q[1] - 0.2, u, 0.5, 4.2, g, g + 10, plain(WHITE));
    box(...q, u, 4.8, 4.8, g + 10, g + 10.6, plain(WHITE));
    box(...q, u, 3.4, 3.4, g + 10.6, g + 12, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.9, wc: WHITE, rc: 0xf1ede4 });
    turn(...q, [[g + 13.4, 0.4], [g + 14.6, 0.08]], WHITE);
    box(q[0], q[1] - 2.05, u, 1.2, 0.14, g + 6, g + 8.4, plain(WHITE));
  }
  for (const q of [[22794, 9859], [22794, 9873]] as P[]) rod(q, g, q, g + 5, 0.16, WHITE);
}

/** The corner by the beach: the tiled cottages, the eight-sided red restaurant, the terrace with its tables and the small grey pavilion. */
function seaside(s: Stage) {
  const { prism, box, turn, plain, heightAt, block, table, parasol, canopy, rail } = s;
  const hip = (p: P[], h: number, rc: number, wall: number = Wall.PALACE, slope = 0.45) => { const q = ccw(p), z = block(q, h, IVORY, rc, { wall, floor: 3 }); prism(offset(q, 0.6), z + h, z + h + 0.3, { roof: Roof.HIP, slope, wc: TILE2, rc }); };
  hip([[22735.6, 9866.4], [22746.4, 9872.6], [22752.4, 9860.6], [22741.4, 9855]], 4, TILE);
  { const q = rect([22736.5, 9851.5], [0.9, 0.44], 8, 6); block(q, 3, PALE, 0xcdbf9e); }
  const oct: P = [22767, 9850.6], g = heightAt(...oct);
  prism(ccw(arc(oct, 6.2, 10, 310, 5)), g - 1, g + 4, { wall: Wall.PALACE, floor: 3.4, wc: IVORY, rc: PALE });
  turn(...oct, [[g + 4, 7.4], [g + 4.4, 7.2], [g + 5.4, 4.8]], 0xa8523e);
  turn(...oct, [[g + 5.3, 4.4], [g + 5.8, 4.2]], PALE);
  turn(...oct, [[g + 5.8, 5.2], [g + 6.1, 5], [g + 8, 0.5], [g + 8.8, 0.1]], 0xbd6048);
  // the red-paved round with the little fountain basin, the terrace of tables behind a white wall
  turn(22757.4, 9863, [[heightAt(22757, 9863), 2], [heightAt(22757, 9863) + 0.7, 2]], PALE);
  turn(22757.4, 9863, [[heightAt(22757, 9863) + 0.7, 1.6], [heightAt(22757, 9863) + 0.74, 1.6]], 0x3f4a55);
  hip([[22733.6, 9837.6], [22740.4, 9840.4], [22744.6, 9829], [22739.6, 9824.6]], 3.2, 0x9c948a, Wall.GLASS, 0.3);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const q: P = [22746 + i * 3.6 + j * 1.2, 9838 - j * 3.6 + i * 0.8]; if (hash(i, j + 50) < 0.85) table(q, WHITE, i + j, 0x6d4a32); if ((i + j) % 4 === 0) parasol(q, 0xf8f6f0, 1.6); }
  for (const l of [[[22736, 9823], [22752, 9824.4], [22778, 9834.5]], [[22743, 9844], [22752, 9849]]] as P[][]) walk(l, 2, 1, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], 2.06, 0.5, z - 0.6, z + 1.2, plain(WHITE)); });
  rail([[22752, 9826.4], [22777, 9836]], WHITE, 0.06);
  canopy(rect([22774, 9845], [0.89, 0.45], 7, 3.4), 2.8, 0xf1ead9, { roof: Roof.HIP, slope: 0.4 }, WOOD);
  for (let k = 0; k < 6; k++) { const q: P = [22755 + k * 3.4, 9871 + (k % 2) * 3]; box(...q, [1, 0], 0.5, 0.5, heightAt(...q), heightAt(...q) + 1.4, plain(0x6d5a48)); }
}

/** The beach: the wall before the gardens, the bar's square roof with its green heart, the white cabanas, water toys, the showers. */
function beach(s: Stage) {
  const { prism, box, turn, rod, plain, heightAt, block, table, flags, person, lamp, on, floor } = s, u: P = [0.89, 0.456], n = left(u);
  // the sunshades in their rows, two beds before each, clear of the plank walks
  for (const { p, dx, dy, c } of SHADES) {
    const q = ccw(p), m: P = [q.reduce((a, w) => a + w[0], 0) / q.length, q.reduce((a, w) => a + w[1], 0) / q.length];
    for (let j = -12; j <= 12; j++) for (let k = -18; k <= 18; k++) {
      const x = m[0] + u[0] * k * dx + n[0] * j * dy, y = m[1] + u[1] * k * dx + n[1] * j * dy, h = k * 311 + j + c;
      if (!inside(q, x, y) || !on([x, y]) || hash(h, 4510) > 0.96 || WALKS.some(([a, d]) => { const ex = d[0] - a[0], ey = d[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey))); return Math.hypot(x - a[0] - ex * t, y - a[1] - ey * t) < 1.9; })) continue;
      const z = heightAt(x, y);
      rod([x, y], z, [x, y], z + 2.1, 0.07, 0xe9e2d4);
      box(x, y, u, 2.3, 2.3, z + 2.1, z + 2.3, { roof: Roof.HIP, slope: 0.3, wc: c, rc: c });
      for (const e of [-0.7, 0.7]) box(x + u[0] * e - n[0] * 1.6, y + u[1] * e - n[1] * 1.6, n, 1.8, 0.62, z, z + 0.4, plain(0xcfc8ba, 0xfbfaf6));
      if (hash(h, 4511) < 0.07) person(x + 1.5, y - 1.3, h);
    }
  }
  // the white wall with its hedge above the sunshades
  for (const l of [[[22778.6, 9838.6], [22829, 9864.4], [22836, 9861]], [[22850.5, 9871], [22858, 9887], [22866, 9890], [22875, 9892]], [[22897, 9903], [22906, 9921], [22948, 9942], [22958, 9952]]] as P[][]) walk(l, 2, 1, (x, y, dx, dy) => { if (!on([x, y])) return; const z = heightAt(x, y); box(x, y, [dx, dy], 2.06, 0.6, z - 0.8, z + 1.1, plain(WHITE)); });
  // the steps and flower boxes where the garden's walk comes down
  for (let k = 0; k < 5; k++) { const q: P = [22860.6 + k * 2.6, 9892.6 + (k % 2) * 2.2], z = heightAt(...q); box(...q, u, 2.2, 2.2, z - 0.5, z + 0.9, plain(WHITE, 0x5b8a45)); }
  for (const [x, y] of [[22893.4, 9899], [22830, 9860]]) for (let k = 0; k < 4; k++) box(x + k * 1.5, y + k * 0.75, u, 0.5, 3.4, heightAt(x, y) - 0.3, heightAt(x, y) + 2.6 - (k % 2) * 0.3, plain(WHITE));
  // the beach bar: a broad pale roof on white posts, the green square lantern in its middle, the counter below
  { const q: P = [22848.6, 9849.4], g = heightAt(...q); for (const e of [-6.6, 0, 6.6]) for (const f of [-6.6, 6.6]) rod([q[0] + u[0] * e + n[0] * f, q[1] + u[1] * e + n[1] * f], g - 0.3, [q[0] + u[0] * e + n[0] * f, q[1] + u[1] * e + n[1] * f], g + 3.6, 0.16, WHITE);
    prism(rect(q, u, 15, 15), g + 3.6, g + 3.9, { roof: Roof.HIP, slope: 0.12, wc: WHITE, rc: 0xdcd5c8 }); prism(rect(q, u, 6, 6), g + 4.5, g + 4.9, plain(WHITE, WHITE)); prism(rect(q, u, 5, 5), g + 4.9, g + 5.2, { roof: Roof.HIP, slope: 0.3, wc: 0x3f6e5e, rc: 0x4f7a6a });
    block(rect(q, u, 6, 4), 2.6, 0xb98a5c, 0x8a6242); for (let k = 0; k < 6; k++) table([q[0] + u[0] * (k * 2.2 - 5.5) - n[0] * 5, q[1] + u[1] * (k * 2.2 - 5.5) - n[1] * 5], WHITE, k); }
  // the white cabanas in two rows towards the water
  const cabanas: P[] = [[22788, 9809.4], [22795.6, 9812.6], [22803.4, 9817], [22811, 9822], [22818, 9826], [22825, 9830.2], [22832, 9834.4], [22839, 9838.8], [22787, 9817.4], [22795, 9821], [22802, 9825], [22810.6, 9831], [22817.6, 9834.6], [22825, 9839]];
  for (const [k, q] of cabanas.entries()) {
    const g = heightAt(...q);
    for (const c of rect(q, u, 3.6, 3.6)) rod(c, g - 0.3, c, g + 2.6, 0.13, WHITE);
    prism(rect(q, u, 4.2, 4.2), g + 2.6, g + 2.9, { roof: Roof.HIP, slope: 0.14, wc: WHITE, rc: 0xf8f6f0 });
    box(...q, n, 2.2, 2.4, g, g + 0.6, plain(WOOD, WHITE));
    for (const e of [-1.9, 1.9]) box(q[0] + u[0] * e, q[1] + u[1] * e, n, 3.6, 0.1, g + 0.9, g + 2.6, plain(0xf4f1ea, WHITE, { airy: true }));
    if (k % 4 === 1) person(q[0] + 2.8, q[1] - 2, 4500 + k);
  }
  // the gate posts where the west walk meets the sand, showers, the flags of the water sports
  for (const q of [[22779.5, 9835], [22846, 9872], [22903, 9900]] as P[]) { const z = heightAt(...q); rod(q, z, q, z + 2.4, 0.1, 0xd9dcdb); turn(...q, [[z + 2.4, 0.35], [z + 2.6, 0.3]], 0xd9dcdb); }
  flags([[22757, 9797], [22771, 9801]], 3, [0xf4f4f0, 0xd23b2e, 0xf0c33c]);
  // jet skis, pedal boats and a banana drawn up on the sand
  for (const [x, y, c, l] of [[22757.4, 9789.4, 0xf4f1ea, 3.2], [22762.6, 9793, 0x2f6fc0, 3.2], [22766.4, 9795, 0xd9382f, 3.2], [22752, 9801, 0xf0c33c, 4.6], [22968, 9918, 0x2f8f9a, 3], [22972, 9922, 0xf4f1ea, 3], [22964, 9912, 0xf0c33c, 5]] as [number, number, number, number][]) { const z = heightAt(x, y); box(x, y, [0.45, -0.89], l, l > 4 ? 0.9 : 1.4, z, z + 0.6, plain(c, c)); box(x - 0.2, y + 0.4, [0.45, -0.89], l * 0.4, 0.7, z + 0.6, z + 1, plain(0x3a4350, c)); }
  // the sports' shed and lockers at the east end
  { const q: P = [22971, 9941.6], z = block(rect(q, [0.45, -0.89], 7, 4), 2.8, WHITE, 0xd9dcdb); box(...q, [0.45, -0.89], 7.4, 4.4, z + 2.8, z + 3, plain(GREY, WHITE)); }
  for (let k = 0; k < 6; k++) { const q: P = [22978 + k * 0.9, 9927 - k * 1.8]; if (on(q)) rod(q, heightAt(...q), q, floor(q) + 1.4, 0.1, 0x6d757b); }
  for (const q of [[22744, 9812], [22860, 9836], [22934, 9880], [22958, 9908]] as P[]) lamp(q, 3.6);
}

/** What stands on the pier: black lamps, olive trees in white pots, brown parasols with blue beds, the flag at the head. */
function pierThings(s: Stage) {
  const { box, turn, rod, plain, add, on, person } = s, u: P = [0.633, -0.774], n = left(u), at = (t: number, c: number): P => [22821.6 + u[0] * t + n[0] * c, 9798 + u[1] * t + n[1] * c];
  // the planks, pale and weathered, with their darker middle walk
  box(...at(17.6, 0), u, 36.2, 3.7, 0.55, 0.9, plain(0xb9a78e, 0xe6e2da));
  box(22845.8, 9769.2, [0.774, 0.633], 10.4, 4.8, 0.55, 0.9, plain(0xb9a78e, 0xe6e2da));
  for (const e of [-0.75, 0.75]) box(...at(17.6, e), u, 36, 0.25, 0.9, 0.93, plain(0xc4b7a2));
  for (let t = 5; t <= 31; t += 6.4) for (const e of [-1.6, 1.6]) { const q = at(t, e); if (!on(q)) continue; rod(q, 0.9, q, 3.8, 0.08, 0x2f343a); turn(...q, [[3.8, 0.28], [4.3, 0.2], [4.45, 0.05]], 0xf4e9c0); }
  for (let t = 8.2; t <= 28; t += 6.4) for (const e of [-1.4, 1.4]) { const q = at(t, e); turn(...q, [[0.9, 0.4], [1.6, 0.48]], 0xf4f1ea); add({ k: "tree", x: q[0], y: q[1], b: 1.5, r: 0.55, h: 1.5, kind: "bush", seed: Math.round(t * 7) }); }
  for (const t of [13, 18, 23]) { const q = at(t, 0.4); rod(q, 0.9, q, 3.2, 0.09, 0x6d4a32); box(...q, u, 2.2, 2.2, 3.2, 3.4, { roof: Roof.HIP, slope: 0.3, wc: 0x6d5444, rc: 0x7d634f }); for (const e of [-1.3, 1.3]) box(...at(t + e, 0.3), n, 1.7, 0.6, 0.9, 1.3, plain(0x2f5f9e, 0x3f72b8)); }
  for (const e of [-3.6, -1.2, 1.6, 3.8]) box(...at(34.6, e), u, 1.8, 0.7, 0.9, 1.3, plain(0x2f5f9e, 0x3f72b8));
  const tip = at(36, 0); rod(tip, 0.9, tip, 6.4, 0.09, 0xd9dcdb); add({ k: "flag", x: tip[0], y: tip[1], t: 6.2, g: 1.1 });
  person(...at(10, -0.5), 4601); person(...at(33.4, 2.4), 4602);
}

/** The pitch's shed, goals and yard, the courts' fences, the houses among the pines in the north and the white and tiled ones by the service road. */
function north(s: Stage) {
  const { prism, box, turn, rod, plain, heightAt, block, rooms, on, car, rail, canopy, coach, tree, clear, classAt } = s;
  // the long shed with a blue-grey roof west of the pitch, the stores behind it
  canopy(rect([22654.5, 10166], [0.43, -0.9], 33, 5.4), 3, 0x6f8798, { roof: Roof.HIP, slope: 0.2 }, 0xd9dcdb);
  for (const t of [-10, 0, 10]) box(22654.5 + 0.43 * t, 10166 - 0.9 * t, [0.43, -0.9], 0.3, 5.4, heightAt(22654, 10166) + 3.3, heightAt(22654, 10166) + 3.6, plain(0xd9dcdb));
  for (let k = 0; k < 16; k++) { const q: P = [22642 + hash(k, 4701) * 8, 10150 + hash(k, 4702) * 30]; if (on(q)) box(...q, [1, 0], 0.8 + hash(k, 4703), 0.8, heightAt(...q), heightAt(...q) + 0.5 + hash(k, 4704), plain([0xe9ebea, 0xc9cfd4, 0xf4f1ea, 0x9aa0a2][k % 4])); }
  for (const [q, u] of [[[22668, 10176], [0.6, 0.8]], [[22731, 10129], [-0.6, -0.8]]] as [P, P][]) { const v = left(u), g = heightAt(...q), a: P = [q[0] + v[0] * 3.6, q[1] + v[1] * 3.6], d: P = [q[0] - v[0] * 3.6, q[1] - v[1] * 3.6]; for (const p of [a, d]) rod(p, g, p, g + 2.4, 0.12, 0xf8f8f6); rod(a, g + 2.4, d, g + 2.4, 0.12, 0xf8f8f6); }
  rail([[22660, 10133], [22683, 10107.5], [22718, 10119], [22743, 10142]], 0xe9ebea, 0.06);
  // the white hut at the courts' north side, umpires' chairs
  { const q: P = [22747, 10136], g = heightAt(...q), z = block(rect(q, [0.91, 0.42], 8, 5), 2.8, WHITE, 0xd9dcdb); prism(rect(q, [0.91, 0.42], 8.8, 5.8), z + 2.8, g + 3.1, { roof: Roof.HIP, slope: 0.3, wc: 0xbfc3c6, rc: 0xe3e5e4 }); }
  // the high wire round the two groups of courts, the lamps on poles between them
  for (const l of [[[22680, 10093], [22719, 10109.5], [22735, 10073], [22696, 10056]], [[22725, 10108], [22778, 10131], [22790, 10102], [22740, 10080]]] as P[][]) walk([...l, l[0]], 4, 0, (x, y, dx, dy) => { if (!on([x, y])) return; const g = heightAt(x, y); rod([x, y], g, [x, y], g + 3.6, 0.07, 0x2f5a4a); rod([x, y], g + 3.6, [x + dx * 4, y + dy * 4], g + 3.6, 0.045, 0x2f5a4a); });
  for (const q of [[22689, 10097], [22723, 10111], [22748, 10119], [22765, 10127]] as P[]) { const g = heightAt(...q); rod(q, g, q, g + 9, 0.13, 0x8d979c); box(...q, [0.91, 0.42], 1.2, 0.5, g + 9, g + 9.4, plain(0xd9dcdb, 0xf4f1ea)); }
  // the dark-roofed house and its cream annex
  { const q: P = [22752, 10172], g = heightAt(...q); block(rect(q, [0.9, 0.43], 17, 12), 5.4, 0xcfc8ba, 0x55504c, { wall: Wall.SCHOOL, floor: 2.7 }); prism(rect(q, [0.9, 0.43], 18.4, 13.4), g + 5.4, g + 5.7, { roof: Roof.HIP, slope: 0.45, wc: 0x3f3c3a, rc: 0x5d5854 });
    const a = block(rect([22757, 10161], [0.9, 0.43], 11, 11), 6.4, IVORY, 0xe4d9c6, { wall: Wall.OLD, floor: 3.2 }); box(22755.5, 10162, [0.9, 0.43], 5, 5, a + 6.4, a + 8, plain(IVORY, 0xd9cdb8)); }
  // the tiled house with white balconies
  { const g = heightAt(22820, 10172), u: P = [0.9, 0.435];
    for (const [q, l, w] of [[[22817.4, 10187], 12, 15], [[22822, 10170], 21, 15], [[22814, 10172], 6, 7]] as [P, number, number][]) { const p = rect(q, u, l, w); block(p, 6.2, IVORY, TILE, { wall: Wall.SCHOOL, floor: 3 }); prism(offset(p, 0.6), g + 6.2, g + 6.5, { roof: Roof.HIP, slope: 0.46, wc: TILE2, rc: TILE }); }
    const a: P = [22815, 10159], d: P = [22830, 10155.5], v = unit(a, d), l = Math.hypot(d[0] - a[0], d[1] - a[1]);
    for (const h of [3, 5.9]) box((a[0] + d[0]) / 2, (a[1] + d[1]) / 2, v, l, 2.4, g + h, g + h + 0.25, plain(WHITE));
    for (let t = 0; t <= l; t += l / 4) rod([a[0] + v[0] * t, a[1] + v[1] * t - 1], g, [a[0] + v[0] * t, a[1] + v[1] * t - 1], g + 6, 0.16, WHITE);
    for (const h of [3.25, 6.15]) box((a[0] + d[0]) / 2, (a[1] + d[1]) / 2 - 1.1, v, l, 0.14, g + h, g + h + 0.8, plain(WHITE, WHITE, { airy: true }));
    rooms([a, d], g + 0.6, 2, 3, 3.4, 0.6); }
  // the white lorry that stands by it
  coach(22845.5, 10161, [0.55, -0.83], 8, 0xf4f1ea);
  box(22838, 10154, [0.95, 0.3], 5, 4, heightAt(22838, 10154), heightAt(22838, 10154) + 2.2, plain(GREY, WHITE));
  car(22747, 10197, [0.8, -0.6], 4712); car(22724, 10188, [0.93, 0.36], 4713);
  for (const wood of PINES) for (let j = 0; j < 22; j++) for (let i = 0; i < 26; i++) {
    const k = i * 37 + j, x = wood[0][0] + i * 6.4 + (j % 2) * 3.2 + (hash(k, 4721) - 0.5) * 3, y = wood[0][1] + j * 5.6 + (hash(k, 4722) - 0.5) * 3;
    if (inside(wood, x, y) && inside(ZONES.adora, x, y) && on([x, y]) && (classAt(x, y) === C.LAWN || classAt(x, y) === C.GARDEN) && clear(x, y, 2.6) && hash(k, 4723) < 0.8) tree([x, y], 2.6 + hash(k, 4724) * 1.4, "pine", k + 4800);
  }
  turn(22705, 10226, [[heightAt(22705, 10206), 0.2], [heightAt(22705, 10206) + 0.4, 0.2]], PALE);
  // ---- by the service road: the white house with its stepped terrace roofs, the long tiled shed and the white one in line with it, cabins
  { const p = ccw([[22862.6, 10100], [22870, 10099], [22874.6, 10088], [22871, 10085], [22883, 10077], [22880.6, 10070], [22878, 10059], [22867.7, 10063], [22866, 10069], [22859.6, 10075], [22860, 10091]]), z = block(p, 6, WHITE, 0xe6d8cc, { wall: Wall.SCHOOL, floor: 3 });
    for (const [x, y, l, w] of [[22866, 10092, 8, 7], [22868, 10080, 11, 7], [22874, 10069, 7, 8]]) box(x, y, [0.95, -0.3], l, w, z + 6, z + 7, plain(WHITE, 0xe8dccf));
    for (let k = 0; k < 4; k++) box(22872 + k * 2.2, 10062.6 - k * 0.6, [0.95, -0.3], 1.3, 0.14, z + 3.6, z + 5.4, plain(DARK)); }
  { const u: P = [0.31, -0.95], p = rect([22890, 10092], u, 20, 8.4); block(p, 3.6, WHITE, TILE); prism(offset(p, 0.3), heightAt(22890, 10092) + 3.6, heightAt(22890, 10092) + 3.9, { roof: Roof.HIP, slope: 0.3, wc: TILE2, rc: 0xbd6048 });
    block(rect([22895.4, 10074.8], u, 15, 8), 3.4, WHITE, 0xf8f8f6); block(rect([22898.4, 10062.6], u, 10, 6), 3, GREY, 0xc9c4ba); }
  for (const [x, y, l, w] of [[22859, 10126, 9, 8], [22862, 10117, 11, 7], [22866, 10108.6, 12, 7]]) { const z = block(rect([x, y], [0.86, 0.5], l, w), 3, 0xe9ebea, 0xf1f0ea); box(x, y, [0.86, 0.5], l - 2, 0.3, z + 3, z + 3.2, plain(GREY)); }
  for (const q of [[22892, 10060], [22887, 10056]] as P[]) if (on(q)) box(...q, [1, 0], 1.6, 1.2, heightAt(...q), heightAt(...q) + 1.3, plain(0x3f6e5e, 0x4f7a6a));
}

export const adora: Resort = {
  name: "Adora Hotel & Resort", zone: ZONES.adora,
  decks: [{ p: ccw([[22700, 9905], [22760, 9878], [22830, 9885], [22906, 9930], [22955, 9958], [22936, 10000], [22905, 10055], [22890, 10090], [22780, 10120], [22700, 10090], [22660, 10040], [22665, 9990]]), out: 8 }],
  pools: [{ p: BIG, rim: 1.3 }, { p: SMALL, rim: 1.3 }, { p: TIP, c: C.AZURE, rim: 0.8 }, { p: SPLASH, rim: 0.9 }, { p: BABY, c: C.AZURE, rim: 0.8 }],
  courts: [
    ...TENNIS.map(at => ({ kind: "tennis" as const, at, u: ACROSS, l: 34, w: 14.4, round: C.HARD, inner: C.CLAY, fence: 0 })),
    { kind: "basket", at: [22675, 10089], u: ACROSS, l: 24, w: 13, round: C.CLAY },
    { kind: "tennis", at: [22653, 10121.5], u: [0.5, -0.866], l: 33, w: 16, round: C.CLAY, inner: C.CLAY },
    { kind: "volley", at: [22966, 9933.5], u: [0.45, -0.89], l: 20, w: 12 },
  ],
  rows: [
    // parasols and beds round the pool, on the lawn behind them and beside the slide pool
    { l: [[22841.6, 9938.2], [22871, 9952.4]], side: 1, step: 2.6, c: 0xcfc3ae }, { l: [[22838.6, 9932], [22881.4, 9914]], side: -1, step: 2.6, rows: 2, c: 0xcfc3ae },
    { l: [[22888, 9960.6], [22905, 9968.6]], side: 1, step: 2.6, c: 0xcfc3ae }, { l: [[22908, 9962], [22897, 9934], [22896.4, 9920]], side: 1, step: 2.6, c: 0xcfc3ae },
    { l: [[22884, 9911], [22893, 9906]], side: -1, step: 2.6, c: 0xcfc3ae }, { l: [[22843, 9949], [22864, 9958]], side: 1, step: 2.4, kind: "bare" },
    { l: [[22940, 9946], [22953, 9950]], side: 1, step: 2.4, kind: "bare" },
  ],
  piers: [
    { p: ccw([[22820.2, 9796.8], [22823, 9799.2], [22845.2, 9772], [22842.4, 9769.6]]), rail: true },
    { p: rect([22845.8, 9769.2], [0.774, 0.633], 10.4, 4.6), rail: true },
  ],
  lamps: [
    [[22797, 9950], [22788, 9930], [22776, 9902], [22771, 9886]], [[22801, 9946], [22812, 9923], [22826, 9905], [22846, 9891], [22862, 9891]], [[22762, 9964], [22793, 9955]],
    [[22714, 9880], [22743, 9800]], [[22660, 10032], [22668, 9988], [22707, 9902], [22722, 9880]], [[22808, 10098], [22806, 10118], [22806, 10140], [22796, 10168]], [[22839, 9946], [22880, 9967]],
    // round the pool deck, the square, the terrace garden, among the club blocks, before the wall on the beach
    [[22833, 9932], [22860, 9916], [22892, 9904], [22903, 9932], [22913, 9970]], [[22808, 9956], [22832, 9952], [22860, 9966]], [[22782, 10010], [22790, 9970], [22806, 9966]],
    [[22686, 10030], [22708, 10018], [22710, 9988], [22722, 9963], [22736, 9930]], [[22660, 10040], [22690, 10060], [22722, 10048], [22752, 10030]], [[22782, 9838], [22830, 9863]], [[22856, 9880], [22897, 9901], [22950, 9945]],
    [[22822, 10090], [22850, 10084]], [[22890, 9998], [22906, 10024], [22900, 10040]], [[22935, 9950], [22958, 9966]],
  ],
  palms: [
    // the tall palms about the pool and its lawns
    [22836, 9929], [22843, 9925], [22851, 9922], [22857, 9915], [22866, 9913], [22876, 9909], [22884, 9906], [22890, 9911], [22898, 9914], [22901, 9923], [22903, 9936], [22906, 9950], [22912, 9963], [22913, 9973], [22902, 9972], [22893, 9970], [22878, 9959], [22870, 9958],
    [22854, 9962], [22846, 9960], [22838, 9951], [22833, 9946], [22843, 9944], [22856, 9954], [22826, 9958], [22817, 9962], [22810, 9966], [22820, 9947], [22804, 9962], [22792, 9960], [22789, 9968],
    [22806, 9914], [22800, 9920], [22797, 9932], [22806, 9933], [22815, 9908], [22808, 9901], [22798, 9895], [22790, 9917], [22779, 9923], [22772, 9935], [22768, 9917], [22762, 9930], [22780, 9942], [22791, 9939],
    [22846, 9914], [22853, 9912], [22858, 9908], [22810, 9872], [22813, 9893], [22800, 9884], [22786, 9886], [22773, 9879], [22848, 9884], [22853, 9879], [22911, 9959], [22925, 9972], [22920, 9978], [22955, 9949], [22943, 9944], [22929, 9940], [22961, 9972],
  ],
  edges: [
    { l: [[22745, 9797], [22715, 9876], [22705, 9891], [22668, 9966], [22658, 9988], [22644, 10058]], kind: "hedge", h: 2.6, w: 2.4 },
    { l: [[22743.6, 9796], [22713.6, 9875], [22704, 9890], [22667, 9965], [22656.6, 9987], [22642.6, 10058]], kind: "fence", h: 2.2 },
    { l: [[22935, 9996], [22946, 9992], [22962, 9969]], kind: "hedge", h: 2, w: 2 }, { l: [[22963, 9965], [22966, 9962], [22956, 9950]], kind: "fence", h: 1.6 },
    { l: [[22838, 9927], [22852, 9919]], kind: "hedge", h: 0.9, w: 1.2 }, { l: [[22900, 9909], [22905, 9928], [22907, 9940]], kind: "hedge", h: 1.2, w: 1.4 },
    { l: [[22813, 10064], [22825, 10058]], kind: "wall", h: 1, c: WHITE }, { l: [[22813, 10084], [22808, 10092], [22820, 10097]], kind: "wall", h: 1.4, c: WHITE }, { l: [[22836, 10098], [22850, 10090]], kind: "wall", h: 1.2, c: WHITE },
  ],
  tree: (x, y, r, k) => {
    if (BARE.some(p => inside(p, x, y))) return null;
    if (y > 10110 || (x > 22785 && y > 10060)) return k < 0.82 ? "pine" : "leaf";
    if (x > 22752 && y < 9975) return r < 3.4 && k < 0.7 ? "palm" : "leaf";
    return k < 0.45 ? "pine" : r < 2.4 && k < 0.6 ? "palm" : "leaf";
  },

  ground({ paint, way, ring }) {
    // ---- lawns over the whole ground, then the pine wood of the north
    paint(ccw(ZONES.adora), C.LAWN);
    paint(ccw([[22740, 10130], [22800, 10095], [22860, 10108], [22888, 10140], [22850, 10222], [22760, 10238], [22698, 10212], [22735, 10184]]), C.GARDEN);
    // ---- the football ground with its worn patches, the dirt track north of it, the stores' yard
    paint(ccw(PITCH), C.MOWN);
    for (const [x, y, a, b, c] of [[22694, 10132, 14, 9, C.FIELD], [22688, 10136, 7, 4, C.EARTH], [22700, 10173, 20, 5, C.FIELD], [22718, 10146, 8, 6, C.FIELD], [22673, 10163, 5, 7, C.GRASS]]) paint(curve(Array.from({ length: 9 }, (_, k): P => [x + Math.cos(k * 0.7) * a * (0.55 + hash(k, x) * 0.9), y + Math.sin(k * 0.7) * b * (0.55 + hash(k, y) * 0.9)]), 3), c);
    way([[22643, 10181], [22670, 10196], [22692, 10208], [22700, 10203]], 4, C.LOOSE);
    paint(ccw([[22640, 10148], [22650, 10149], [22653, 10180], [22640, 10181]]), C.CONCRETE);
    // ---- the courts' green ground, the walks and roads of the north and the service yard by the white house
    paint(ccw([[22679, 10093], [22718.6, 10110], [22722, 10108], [22725, 10108.5], [22778, 10131.5], [22791, 10102], [22745, 10070], [22700, 10055]]), C.HARD);
    way([[22806, 10070], [22802, 10096], [22806, 10115], [22808, 10138], [22796, 10168], [22786, 10196], [22762, 10228]], 5, C.ASPHALT);
    way([[22806, 10202], [22824, 10196], [22838, 10176], [22850, 10158], [22862, 10134], [22870, 10122], [22872, 10108], [22884, 10082], [22888, 10062], [22882, 10050], [22868, 10048]], 5, C.ASPHALT);
    paint(ccw([[22808, 10062], [22806, 10078], [22812, 10094], [22824, 10099], [22846, 10093], [22858, 10083], [22860, 10070], [22848, 10064], [22840, 10070]]), C.TARMAC);
    paint(ccw([[22852, 10040], [22886, 10044], [22900, 10060], [22904, 10076], [22898, 10108], [22876, 10128], [22858, 10133], [22856, 10100], [22860, 10064]]), C.CONCRETE);
    way([[22873, 10105], [22880, 10085], [22886, 10062], [22878, 10052]], 5, C.ASPHALT);
    way([[22840, 10068], [22856, 10075], [22866, 10062]], 2, C.KORDON); way([[22828, 10180], [22840, 10162], [22848, 10157]], 4, C.CONCRETE);
    // ---- paving round the buildings: the courtyard of the entrance, the red house's side, the walk from the annex
    paint(ccw([[22798, 10030], [22806, 10060], [22832, 10066], [22854, 10062], [22866, 10046], [22866, 10026], [22846, 10012], [22820, 10016], [22806, 10022]]), C.PLAZA);
    paint(ccw([[22778, 10018], [22786, 10018], [22796, 10000], [22806, 9998], [22806, 9990], [22786, 9968], [22780, 9970], [22786, 9994], [22778, 10003]]), C.KORDON);
    paint(ccw([[22786, 9999], [22806, 10003], [22808, 9994], [22820, 9972], [22800, 9966], [22788, 9968], [22786, 9976], [22800, 9988], [22798, 9998]]), C.KORDON);
    // ---- the chequered square before the podium: pale slabs ruled with red-brown lines
    const square: P[] = [[22793, 9964], [22806, 9995], [22836, 9978], [22868, 9968], [22878, 9970], [22870, 9954], [22856, 9962], [22838, 9952], [22828, 9946], [22806, 9951]];
    paint(ccw(square), C.KORDON);
    for (let k = -8; k <= 12; k++) { const u: P = [0.94, -0.34], n: P = left(u), o: P = [22826, 9964]; for (const [a, d, len] of [[n, u, 5], [u, n, 5]] as [P, P, number][]) { const q: P = [o[0] + a[0] * k * len, o[1] + a[1] * k * len]; let from: P | null = null; for (let t = -50; t <= 50; t += 1) { const w: P = [q[0] + d[0] * t, q[1] + d[1] * t]; if (inside(square, ...w)) { from ??= w; } else if (from) { way([from, [w[0] - d[0], w[1] - d[1]]], 0.45, C.BARK); from = null; } } } }
    // ---- the pool's pale deck, the grey square by the beach stairs, the slide pool's surround
    paint(ccw([[22829, 9933], [22843, 9944], [22866, 9956], [22874, 9962], [22886, 9964], [22906, 9976], [22916, 9972], [22912, 9958], [22904, 9940], [22903, 9914], [22896, 9902], [22885, 9903], [22868, 9912], [22860, 9913], [22842, 9922]]), C.KORDON);
    paint(ccw([[22862, 9912], [22875, 9910], [22878, 9898], [22868, 9890], [22860, 9892], [22858, 9902]]), C.PLOT);
    ring(BIG, 3.4, C.PAVE); ring(SMALL, 3.4, C.PAVE);
    paint(ccw([[22902, 9910], [22908, 9950], [22916, 9956], [22930, 9948], [22934, 9934], [22926, 9912], [22910, 9906]]), C.KORDON);
    paint(ccw([[22932, 9972], [22948, 9980], [22962, 9967], [22953, 9944], [22943, 9955], [22938, 9961]]), C.KORDON);
    way([[22930, 9964], [22918, 9968], [22906, 9972]], 3, C.KORDON); way([[22928, 9962], [22932, 9972], [22928, 9981]], 3, C.KORDON);
    // ---- the restaurant under the pyramid tents and the pale court about the octagon
    paint(ccw([[22889, 9996], [22893, 10042], [22897, 10048], [22910, 10046], [22920, 10038], [22936, 10006], [22934, 9996], [22918, 9994], [22910, 9980], [22892, 9978]]), C.PAVE);
    paint(ccw([[22890, 10000], [22894, 10030], [22906, 10012], [22912, 10004], [22900, 9998]]), C.KORDON);
    // ---- the gardens' red walks
    for (const l of [[[22757, 9967], [22793, 9955]], [[22797, 9953], [22795, 9950], [22788, 9930], [22785, 9920], [22776, 9902], [22771, 9886], [22764, 9876]], [[22799, 9950], [22800, 9947], [22812, 9923], [22826, 9905], [22833, 9897], [22847, 9891], [22864, 9892]],
      [[22776, 9915], [22810, 9923]], [[22776, 9902], [22793, 9905], [22812, 9901], [22826, 9905]], [[22791, 9950], [22764, 9932], [22752, 9932]], [[22812, 9902], [22806, 9884], [22806, 9870]], [[22771, 9886], [22748, 9884], [22726, 9884]], [[22812, 9923], [22836, 9922]]] as P[][]) way(l, 2.6, C.ROSE);
    paint(ccw(arc([22797.4, 9953.4], 4.6, 0, 330, 12)), C.KORDON);
    way([[22776, 9960], [22790, 9958]], 3, C.BARK);
    // the walks among the club blocks and along the west hedge
    for (const l of [[[22662, 10032], [22690, 10032], [22707, 10018], [22708, 9990], [22722, 9963], [22736, 9928], [22752, 9932]], [[22691, 10007], [22721, 10022]], [[22721, 9977], [22707, 9989]], [[22735, 9950], [22722, 9963]], [[22686, 10060], [22695, 10040], [22707, 10018]], [[22664, 10038], [22668, 9990], [22690, 9950], [22716, 9905], [22730, 9884]], [[22695, 9962], [22721, 9977]], [[22727, 10048], [22710, 10056], [22690, 10062]]] as P[][]) way(l, 2.2, C.PAVE);
    way([[22720, 10048], [22740, 10038], [22760, 10022]], 5, C.CONCRETE);
    // ---- the seaside corner's paving
    paint(ccw([[22736, 9823], [22778, 9835], [22780, 9848], [22788, 9848], [22786, 9862], [22776, 9866], [22758, 9868], [22748, 9854], [22734, 9842]]), C.KORDON);
    paint(ccw([[22755, 9868], [22768, 9866], [22772, 9880], [22760, 9882]]), C.ROSE);
    paint(ccw(arc([22794, 9866], 20, 110, 250, 14).concat([[22800, 9848], [22809, 9858], [22808, 9878], [22798, 9884]])), C.KORDON);
    // ---- the beach, its boardwalks
    paint(ccw([[22736, 9822], [22778, 9834], [22779, 9838], [22829, 9864], [22836, 9860], [22850, 9871], [22858, 9887], [22875, 9891], [22897, 9902], [22906, 9920], [22948, 9942], [22958, 9952], [22968, 9960], [23010, 9880], [22870, 9748], [22800, 9715], [22770, 9745], [22738, 9795]]), C.SAND);
    for (const l of WALKS) way(l, 1.4, C.BOARDS);
    way([[22819, 9801], [22823, 9796]], 3.6, C.BOARDS);
  },

  shapes(s) {
    const { crowd } = s;
    mainHouse(s);
    annex(s);
    entrance(s);
    for (const [k, [x, y, u]] of CLUBS.entries()) club(s, x, y, u, k);
    redHouse(s);
    terraceGarden(s);
    tents(s);
    stripes(s);
    aquapark(s);
    poolside(s);
    gardens(s);
    theatre(s);
    seaside(s);
    beach(s);
    pierThings(s);
    north(s);
    // ---- people about the pool, the terrace, the walks and the beach
    crowd(ccw([[22845, 9925], [22878, 9910], [22884, 9916], [22852, 9932]]), 10, 4801); crowd(ccw([[22848, 9946], [22876, 9956], [22884, 9950], [22862, 9942]]), 7, 4802); crowd(ccw([[22897, 9935], [22902, 9955], [22910, 9966], [22900, 9925]]), 6, 4803);
    crowd(ccw([[22825, 9955], [22860, 9958], [22868, 9966], [22830, 9972]]), 8, 4804); crowd(ccw([[22780, 9815], [22850, 9850], [22860, 9830], [22800, 9798]]), 14, 4805); crowd(ccw([[22870, 9860], [22950, 9910], [22955, 9895], [22885, 9848]]), 14, 4806);
    crowd(ccw([[22815, 10070], [22850, 10070], [22845, 10092], [22820, 10092]]), 4, 4807); crowd(ccw([[22770, 9900], [22800, 9945], [22810, 9935], [22780, 9895]]), 6, 4808);
  },
};
