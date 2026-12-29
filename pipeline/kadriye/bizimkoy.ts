// The block east of the Maya's hotel, between the park's south road and Çamlık Caddesi: the holiday estate of cream three-storey villas with
// its lanes, gardens and kidney-shaped pool; on the street the red-roofed shops, the InnVista billboard, the long hotel with solar panels and
// the Rose Market at its foot, the white Gül Otel, the new block beside it, the bazaar with the night club; behind them the hotel's pool with
// its yellow slide, the orchards, the gravel yard with the long white shed, the car park strip. Positions off the satellite pictures of 2026
// and OpenStreetMap's outlines; the fronts off Street View along Çamlık Caddesi (February 2024).
import type { P } from "../geo.ts";
import { centroid, hash, inside, walk } from "../grid.ts";
import { ccw } from "../craft.ts";
import { curve, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { plain } from "../dumlupinar.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { ZONES } from "./zones.ts";

const GLASS = 0x46586a, SOLAR = 0x2b3a55, CREAM = 0xf1e8d0, WHITE = 0xf6f4ee, RAIL = 0x6e747a;
/** Roof tiles as the satellite saw them. */
const TERRA = 0xb8674e, BROWN = 0x8c5848, DARK = 0x6a565a, RED = 0xa4474a, SALMON = 0xcb8a6a, GREY = 0x99928c, PALE = 0xd8d2c6;

/** The estate's houses: centre, width, depth, turned (degrees), roof. Those west of the lane are white. */
const HOUSES: [number, number, number, number, number, number][] = [
  [23751.2, 12094.9, 10.9, 8.8, 25, SALMON], [23755.3, 12078.7, 10.2, 8.5, 26, SALMON], [23763.9, 12063.8, 10.3, 9.7, 24, BROWN], [23769, 12048.6, 9.9, 8.6, 23, GREY], [23775.9, 12035.6, 8.9, 7.2, 30, DARK],
  [23777.8, 12094.6, 9.8, 9.8, 24, GREY], [23782.7, 12080.5, 11.5, 9.5, 28, DARK], [23789.1, 12064.6, 8.9, 9.6, 28, DARK], [23796.4, 12049.8, 10.9, 9.9, 25, TERRA], [23802.2, 12034.3, 9.3, 8.7, 26, TERRA],
  [23799.5, 12096.2, 8.2, 13.9, 15, TERRA], [23815.2, 12096.4, 7.8, 14, 20, TERRA], [23831.3, 12094.4, 7.3, 14.1, 20, TERRA], [23847.6, 12091.4, 7.6, 14.6, 17, TERRA],
  [23810.2, 12073.5, 11.2, 10.3, 24, BROWN], [23816, 12060, 11.8, 9.1, 28, TERRA], [23822.9, 12046.2, 13.6, 9.2, 26, TERRA], [23828.8, 12030.9, 15.3, 10.5, 19, DARK], [23833.1, 12017.8, 14.1, 9.9, 25, TERRA],
  [23838.8, 12056.5, 9.1, 14.2, 19, DARK], [23846, 12038.8, 9.1, 13.3, 24, TERRA], [23851.8, 12021, 8.7, 15.7, 20, BROWN],
  [23852.7, 12074.1, 14.3, 8.6, 14, RED], [23857, 12057.8, 13.4, 9.3, 21, TERRA], [23861.8, 12044.5, 12.4, 10, 21, DARK], [23866.9, 12029.7, 11.4, 10.5, 20, TERRA], [23872.7, 12016.1, 12.1, 9.3, 23, RED],
];
/** The lane that comes in from the street between the new block and the bazaar and climbs through the estate. */
const LANE: P[] = [[23800, 11992], [23796.5, 12015], [23793, 12028], [23790, 12038], [23778, 12070], [23766, 12102]];
/** The paths between the houses. */
const PATHS: P[][] = [
  [[23790, 12038], [23800, 12026], [23816, 12010], [23826, 12007], [23843, 12008], [23846, 12002.5], [23862, 12005], [23866, 12000], [23867, 11993]],
  [[23843, 12008], [23836, 12030], [23826, 12055], [23815, 12085], [23813, 12104], [23820, 12113]],
  [[23862, 12005], [23856, 12030], [23845, 12062], [23837, 12082], [23826, 12104]],
  [[23766, 12102], [23790, 12106], [23813, 12104]], [[23778, 12070], [23798, 12062], [23826, 12055]], [[23796, 12045], [23815, 12036], [23836, 12030]],
];

const GUL: P[] = [[23772, 12000.5], [23784, 12002.3], [23777.5, 12023], [23766, 12019]], NEW_BLOCK: P[] = [[23784.2, 12002.3], [23796, 12004], [23789.3, 12027], [23777.7, 12023]];
const BAZAAR: P[] = [[23802.5, 11996.4], [23819, 11998], [23813.5, 12021], [23798.8, 12015]];
const LONG: P[] = [[23757, 12002], [23770, 12004.5], [23751, 12062], [23736.5, 12059]];
/** The roofed halls of shops west of it: outline, the two ends of the ridge, eaves, rise. */
const HALLS: [P[], P, P, number, number][] = [
  [[[23712, 12048], [23731.5, 12047], [23732.3, 12057], [23712.8, 12058]], [23712.4, 12053], [23731.9, 12052], 3.6, 1.6],
  [[[23725.5, 12026], [23734, 12027.5], [23725.5, 12044], [23717.5, 12042.5]], [23729.7, 12026.7], [23721.5, 12043.3], 4, 1.4],
  [[[23728.5, 12010.5], [23748, 12010], [23746.5, 12021], [23727, 12021.5]], [23727.8, 12016], [23747.3, 12015.5], 5.6, 1.5],
];
const HOTEL_POOL: P[] = [[23740.2, 12063.8], [23745.8, 12066.3], [23739.6, 12081], [23734, 12078.4]];
const KIDNEY: P[] = [[23823.8, 12110.5], [23825.6, 12115.4], [23830.2, 12118.2], [23834.2, 12118.4], [23838.4, 12115.6], [23841.6, 12111.5], [23842.2, 12107.6], [23838.6, 12105], [23830, 12105], [23825.4, 12107]];
const KIDNEY_DECK: P[] = [[23820, 12108], [23821.5, 12120.5], [23839, 12120.5], [23845.5, 12117], [23849.5, 12104], [23842, 12101.5], [23826, 12104]];
const BASIN: P[] = [[23751.6, 12108.5], [23756.4, 12109], [23756, 12117], [23751.2, 12116.6]];
const ORCHARD: P[] = [[23701, 12166], [23701, 12138], [23710, 12124], [23716, 12108], [23725, 12102], [23741, 12105], [23762, 12110], [23766, 12160], [23735, 12167]];
const YOUNG: P[] = [[23766, 12118], [23776, 12126], [23807, 12127], [23805.5, 12159], [23781, 12161.5], [23767, 12158]];
const YARD: P[] = [[23805.5, 12160], [23826, 12158.5], [23839.5, 12125], [23815, 12125.5], [23807, 12132]];
const SHED: P[] = [[23829.8, 12159], [23835.3, 12160.6], [23847.8, 12125.4], [23842.2, 12123.6]];
const PARKING: P[] = [[23694.5, 12128], [23701, 12131], [23712, 12111], [23719, 12096], [23728.5, 12069], [23729.5, 12059.5], [23712, 12059], [23707.5, 12066], [23704, 12062], [23699, 12080], [23695, 12100]];
const TRACK: P[] = [[23772, 12170], [23790, 12166.5], [23826, 12166.5], [23843, 12165], [23851, 12156], [23855, 12146], [23866, 12140.5], [23873, 12128], [23879, 12112], [23883.5, 12095], [23886, 12075], [23884, 12052]];
const FENCE_EAST: P[] = [[23849.5, 12121], [23853, 12105], [23862, 12076], [23872, 12044], [23881, 12018], [23885, 12006], [23886, 11996]];

/** A roof of two slopes on walls, its ridge from `a` to `b`, over an outline whose long sides run along it. */
function gable(s: Stage, p: P[], a: P, b: P, eave: number, rise: number, wall: number, tile: number) {
  const z = s.heightAt(...a), u = unit(a, b), n: P = [-u[1], u[0]], half = Math.max(...p.map(q => Math.abs((q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1]))), k = rise / half, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (const e of [-1, 1]) {
    const q = (i: number, j: number): P => [a[0] + u[0] * i + n[0] * j * e, a[1] + u[1] * i + n[1] * j * e];
    s.prism(ccw([q(0, 0), q(l, 0), q(l, half), q(0, half)]), z - 0.7, z + eave + rise, { wall: Wall.PLAIN, roof: Roof.SLAB, wc: wall, rc: e > 0 ? tile : tile - 0x101010, plane: [-e * k * n[0], -e * k * n[1], z + eave + rise + e * k * (n[0] * a[0] + n[1] * a[1])] });
  }
  s.rod(a, z + eave + rise + 0.05, b, z + eave + rise + 0.05, 0.18, tile - 0x202020);
}

/** Dark panes along the walls of an outline that face the street, `floors` rows of them; some are lit at night. */
function windows(s: Stage, p: P[], z: number, floors: number, step: number, w: number, h: number, o: { from?: number; rise?: number; frame?: number; seed?: number; share?: number } = {}) {
  const q = ccw(p), { from = 0.9, rise = 3.1, frame, seed = 1, share = 0.34 } = o;
  for (let e = 0; e < q.length; e++) {
    const a = q[e], b = q[(e + 1) % q.length], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor((l - 0.8) / step); if (u[0] < 0.1 || n < 1) continue;
    for (let k = 0; k < n; k++) for (let f = 0; f < floors; f++) {
      const t = l / 2 + (k - (n - 1) / 2) * step, x = a[0] + u[0] * t + u[1] * 0.09, y = a[1] + u[1] * t - u[0] * 0.09, zb = z + from + f * rise;
      if (frame !== undefined) s.box(x, y, u, w + 0.5, 0.12, zb - 0.2, zb + h + 0.2, plain(frame, frame, { airy: true }));
      s.box(x + u[1] * 0.07, y - u[0] * 0.07, u, w, 0.14, zb, zb + h, plain(GLASS, GLASS, { airy: true, neon: hash(seed, e * 31 + k, f + 5101) < share ? 0xffd48a : undefined }));
    }
  }
}

/** A water heater on a roof: a tilted panel and its white tank behind it. */
function heater(s: Stage, at: P, u: P, z: number) {
  const n: P = [-u[1], u[0]], q = (i: number, j: number): P => [at[0] + u[0] * i + n[0] * j, at[1] + u[1] * i + n[1] * j];
  s.prism(ccw([q(-0.8, -0.8), q(0.8, -0.8), q(0.8, 0.4), q(-0.8, 0.4)]), z, z + 0.75, { wall: Wall.PLAIN, roof: Roof.SLAB, wc: 0x9aa0a6, rc: SOLAR, plane: [0.45 * n[0], 0.45 * n[1], z + 0.15 - 0.45 * (n[0] * q(0, -0.8)[0] + n[1] * q(0, -0.8)[1])], airy: true });
  s.rod(q(-0.7, 0.75), z + 1, q(0.7, 0.75), z + 1, 0.32, 0xeceef0);
}

/** One of the estate's houses: two households side by side (or front and back), three floors, terraces stepping down towards the front,
 * balconies with their rails, a tiled hip roof on each half, heaters between them. */
function house(s: Stage, c: P, w: number, d: number, turned: number, tile: number, wall: number, seed: number) {
  if (!s.on(c)) return;
  const a = (turned * Math.PI) / 180, u: P = [Math.cos(a), Math.sin(a)], n: P = [-u[1], u[0]], z = s.heightAt(...c), h = w / 2, f = -d / 2, b = d / 2;
  const q = (i: number, j: number): P => [c[0] + u[0] * i + n[0] * j, c[1] + u[1] * i + n[1] * j], box = (i0: number, i1: number, j0: number, j1: number): P[] => [q(i0, j0), q(i1, j0), q(i1, j1), q(i0, j1)];
  const bx = (i: number, j: number, l: number, dd: number, zb: number, zt: number, col: number, o: Parameters<Stage["box"]>[7] = {}) => s.box(...q(i, j), u, l, dd, z + zb, z + zt, { wc: col, rc: col, ...o });
  const top = 8.4, step = f + 2.3, deep = d > w * 1.25;
  // the front wing of two floors with a terrace on it, the house behind it
  s.prism(box(-h, h, f, step), z - 0.7, z + 5.6, plain(wall, PALE));
  s.prism(box(-h, h, step, b), z - 0.7, z + top, plain(wall, PALE));
  windows(s, box(-h, h, f, b), z, 2, 3.3, 1.5, 1.55, { from: 0.4, rise: 2.8, seed });
  // the upper floor's doors behind the terrace, the party wall
  for (const e of [-1, 1]) bx(e * h * 0.5, step - 0.08, 1.7, 0.14, 5.9, 7.7, GLASS, { airy: true, neon: hash(seed, e + 2, 5102) < 0.3 ? 0xffd48a : undefined });
  bx(0, f + 0.9, 0.4, 2.8, 0, 6.6, wall);
  // balconies and rails
  for (const e of [-1, 1]) {
    bx(e * h * 0.52, f - 0.55, h * 0.8, 1.1, 2.75, 2.95, wall);
    for (const [zz, j] of [[2.95, f - 1.05], [5.6, f + 0.1]]) { bx(e * h * 0.52, j, h * (zz > 4 ? 0.92 : 0.8), 0.1, zz + 0.8, zz + 0.97, RAIL, { airy: true }); for (let t = -0.4; t <= 0.41; t += 0.2) bx(e * h * (0.52 + t * (zz > 4 ? 0.92 : 0.8)), j, 0.12, 0.1, zz, zz + 0.85, RAIL, { airy: true }); }
  }
  // the two roofs; the white houses west of the lane have one, and a flat white terrace beside it
  const roofs = deep ? [box(-h, h, step + 0.2, (step + b) / 2 - 0.4), box(-h, h, (step + b) / 2 + 0.4, b)] : [box(-h, -0.45, step + 0.2, b), box(0.45, h, step + 0.2, b)];
  for (const [i, r] of roofs.entries()) if (wall !== WHITE || i !== seed % 2) s.prism(ccw(r), z + top, z + top + 0.3, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.42, wc: wall, rc: hash(seed, i, 5103) < 0.22 ? BROWN : tile });
  // white boxes with chimneys, the heaters, a small awning at the door
  for (const e of [-1, 1]) { const p = deep ? q(e * (h - 1.2), (step + b) / 2) : q(e * (h - 1.1), b - 1.2); s.box(...p, u, 1.9, 1.9, z + top, z + top + 1.7, plain(wall, 0xe4e0d6)); heater(s, p, u, z + top + 1.7); }
  if (hash(seed, 5104) < 0.6) bx(seed % 2 ? h * 0.5 : -h * 0.5, f - 1.3, h * 0.7, 1.8, 2.45, 2.7, tile, { airy: true });
}

/** The InnVista's billboard: three white boards in a triangle high on a steel pole. */
function billboard(s: Stage) {
  const p: P[] = [[23718.6, 12019.6], [23724, 12027], [23714.6, 12027.4]], m = centroid(p); if (!s.on(m)) return;
  const z = s.heightAt(...m);
  s.turn(...m, [[z, 0.55], [z + 9.4, 0.42]], 0x9a9ea2);
  for (const [i, a] of p.entries()) {
    const b = p[(i + 1) % 3], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), mid: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    s.rod(m, z + 9.2, a, z + 9.6, 0.14, 0x6f757a); s.rod(m, z + 7.6, mid, z + 9.6, 0.1, 0x6f757a);
    s.box(...mid, u, l, 0.25, z + 9.6, z + 12.6, plain(0xf4f4f0, 0xdedfdc, { bright: true, neon: i !== 1 ? 0xbfd0d8 : undefined }));
    s.box(...mid, u, l, 0.3, z + 9.6, z + 9.95, plain(0x2e8f94));
  }
  // the name on the two boards that face the street, letter by letter along each
  for (const i of [2, 0]) {
    const a = p[i], b = p[(i + 1) % 3], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let k = 0; k < 8; k++) { const t = l * (0.14 + k * 0.103); s.box(a[0] + u[0] * t + u[1] * 0.18, a[1] + u[1] * t - u[0] * 0.18, u, 0.55, 0.1, z + 10.6, z + (k === 3 ? 11.9 : 11.6), plain(k === 3 ? 0x2e8f94 : 0xa06a58, 0xa06a58, { airy: true })); }
  }
}

/** The shops along the street under the western roofs: signs, awnings, goods put out. */
function shops(s: Stage) {
  if (!s.on([23739, 12004])) return;
  const u: P = [1, 0], z = s.heightAt(23739, 12004);
  const bx = (x: number, y: number, l: number, d: number, zb: number, zt: number, c: number, o: Parameters<Stage["box"]>[7] = {}) => s.box(x, y, u, l, d, z + zb, z + zt, { wc: c, rc: c, ...o });
  // the one-storey front under a white flat roof with red patches
  s.prism([[23728, 12004.2], [23749, 12003.6], [23748.2, 12010], [23728.4, 12010.5]], z - 0.6, z + 3.5, plain(WHITE, 0xeae6dc));
  for (const [x, y] of [[23742, 12008.4], [23746, 12006.4], [23744, 12006]]) bx(x, y, 3, 2.2, 3.5, 3.7, 0xa4474a);
  // the discount market's long blue sign, the awning of red sheet beside it
  bx(23733.6, 12003.9, 11, 0.3, 3.1, 4.6, 0x3b4a9a, { neon: 0x4a5ac8 });
  s.board(23732.6, 12003.6, z + 3.25, "UCUZLUK", 1, 0xffffff, 0x3b4a9a, true); s.board(23738.6, 12003.6, z + 3.25, "PAZARI", 1, 0xffd23c, 0x3b4a9a, true);
  s.prism([[23739.6, 12001.6], [23749, 12001.3], [23749, 12003.8], [23739.6, 12004.1]], z + 2.7, z + 3.4, { wall: Wall.PLAIN, roof: Roof.SLAB, wc: 0x9c3c3c, rc: 0xa84a44, plane: [0, 0.25, z + 3.4 - 0.25 * 12003.8], airy: true });
  for (const x of [23740, 23744.4, 23748.6]) s.rod([x, 12001.8], z, [x, 12001.8], z + 2.9, 0.09, 0x33373c);
  // glass shop fronts, racks of goods, the yellow sign on its post
  for (let x = 23730; x < 23748; x += 3.1) bx(x, 12003.85, 2.4, 0.14, 0.2, 2.6, GLASS, { airy: true, neon: 0xffd48a });
  for (let k = 0; k < 16; k++) { const x = 23729.6 + k * 1.18; bx(x, 12002.6 + hash(k, 5111) * 0.5, 0.8, 0.5, 0, 0.8 + hash(k, 5112) * 0.9, [0xd9482f, 0x2f6fae, 0xf0b23c, 0x4f9a4f, 0xe58fa8][k % 5]); }
  s.rod([23726.6, 12001.6], z, [23726.6, 12001.6], z + 5.2, 0.12, 0x33373c); bx(23726.6, 12001.5, 5, 0.25, 5.2, 7.5, 0xf0b92c, { neon: 0xf0b92c }); s.board(23726.6, 12001.2, z + 5.3, "KARALAR", 1, 0x2a2a2a, 0xf0b92c, true);
}

/** The long hotel: three floors, its west wall hung with air conditioners, solar panels all over a low dark roof; the Rose Market under
 * an open terrace at its street end. */
function longHouse(s: Stage) {
  const [SW, SE, , NW] = LONG; if (!s.on(SW)) return;
  const u = unit(SW, NW), v = unit(SW, SE), z = s.heightAt(...SW), L = Math.hypot(NW[0] - SW[0], NW[1] - SW[1]), B = Math.hypot(SE[0] - SW[0], SE[1] - SW[1]);
  const q = (a: number, b: number): P => [SW[0] + u[0] * a + v[0] * b, SW[1] + u[1] * a + v[1] * b], strip = (a0: number, a1: number): P[] => [q(a0, 0), q(a0, B), q(a1, B), q(a1, 0)];
  // the three floors behind the market
  s.prism(ccw(strip(11, L)), z - 0.7, z + 9.6, plain(WHITE, 0x6f6064));
  windows(s, strip(11, L), z, 3, 3.6, 1.3, 1.5, { from: 0.9, seed: 3 });
  for (let a = 13; a < L - 2; a += 3.6) for (let f = 0; f < 3; f++) if (hash(Math.round(a), f, 5121) < 0.55) s.box(...q(a + 1.7, -0.3), u, 0.9, 0.55, z + f * 3.1 + 2.2, z + f * 3.1 + 2.9, plain(0xd5d8d8, 0xeceeee, { airy: true }));
  // its roof: a parapet, rows of panels in three long banks, the stair's head at the far end
  for (const b of [0.2, B - 0.2]) s.box(...q((11 + L) / 2, b), u, L - 11, 0.4, z + 9.6, z + 10.1, plain(0x7a686a));
  for (let a = 14; a < L - 7; a += 2.1) for (const [b, w] of [[B * 0.2, B * 0.24], [B * 0.51, B * 0.24], [B * 0.81, B * 0.24]]) s.box(...q(a, b), v, w, 1.25, z + 9.85, z + 10.2, plain(0x8d979c, SOLAR));
  s.box(...q(L - 4, B / 2), u, 4.4, B - 3, z + 9.6, z + 11.4, plain(WHITE, 0x8a7478));
  // the street end: shop front, the upper terrace on posts under a brown roof with its panels
  s.prism(ccw(strip(2.4, 11)), z - 0.7, z + 3.5, plain(WHITE, 0xd8d2c6));
  s.prism(ccw(strip(4.5, 11)), z + 3.5, z + 6.4, plain(0xece8de, 0x7a5e5e));
  for (let b = 0.4; b <= B; b += (B - 0.8) / 4) s.rod(q(2.7, b), z + 3.5, q(2.7, b), z + 6.3, 0.13, 0xf4f1ea);
  s.box(...q(2.6, B / 2), v, B, 0.15, z + 4.2, z + 4.4, plain(0x8d949c, 0x8d949c, { airy: true }));
  s.prism(ccw(strip(1.8, 5)), z + 6.3, z + 6.6, { wc: 0x7a5e5e, rc: 0x6e5258, wall: Wall.PLAIN, roof: Roof.PLAIN, airy: true });
  for (const a of [6.2, 9]) s.box(...q(a, B / 2), v, B - 3, 1.7, z + 6.4, z + 6.75, plain(0x8d979c, SOLAR));
  s.box(...q(2.25, B / 2), v, B + 0.2, 0.3, z + 2.7, z + 3.7, plain(0x2f3f8f, 0x2f3f8f, { neon: 0x4a5ac8 }));
  s.board(...q(1.6, B / 2 + 0.8), z + 2.75, "ROSE MARKET", 1, 0xffffff, 0x2f3f8f, true);
  for (let b = 1.2; b < B; b += 2.6) s.box(...q(2.3, b), v, 2, 0.14, z + 0.2, z + 2.5, plain(GLASS, GLASS, { airy: true, neon: 0xffd48a }));
  // its post with the blue board, goods at the door
  const p = q(-1.2, -2.2); s.rod(p, z, p, z + 4.6, 0.14, 0x33373c); s.box(...p, [1, 0], 3, 0.3, z + 4.6, z + 7, plain(0x2f3f8f, 0x2f3f8f, { neon: 0x4a5ac8 })); s.board(p[0], p[1] - 0.25, z + 5.2, "ROSE", 1, 0xffffff, 0x2f3f8f, true);
  for (let k = 0; k < 8; k++) s.box(...q(1.2, 0.8 + k * 1.6), v, 0.8, 0.5, z, z + 0.7 + hash(k, 5122), plain([0xf0b23c, 0xd9482f, 0x2f8f9a, 0xf4f4f0][k % 4]));
}

/** Gül Otel in white boards with blue window frames, and the block put up beside it: its concrete floors and dark bays, roofed white. */
function hotels(s: Stage) {
  if (s.on(GUL[0])) {
    const z = s.heightAt(...GUL[0]), u = unit(GUL[0], GUL[1]);
    s.prism(ccw(GUL), z - 0.7, z + 10, plain(WHITE, 0xf1efe9));
    for (let h = 3.4; h < 10; h += 0.55) s.box((GUL[0][0] + GUL[1][0]) / 2 + u[1] * 0.05, (GUL[0][1] + GUL[1][1]) / 2 - u[0] * 0.05, u, 11.8, 0.06, z + h, z + h + 0.17, plain(0xd9d7d0, 0xd9d7d0, { airy: true }));
    windows(s, [GUL[0], GUL[1], [GUL[1][0] - u[1] * 2, GUL[1][1] + u[0] * 2]], z, 2, 4.6, 1.8, 2, { from: 4, rise: 3, frame: 0x4a7ab0, seed: 11, share: 0.5 });
    const m: P = [(GUL[0][0] + GUL[1][0]) / 2 + u[1] * 0.2, (GUL[0][1] + GUL[1][1]) / 2 - u[0] * 0.2];
    s.box(...m, u, 9, 0.16, z + 0.2, z + 2.5, plain(GLASS, GLASS, { airy: true, neon: 0xffd48a })); s.box(m[0] + u[1] * 0.2, m[1] - u[0] * 0.2, u, 7, 0.2, z + 2.6, z + 3.7, plain(0xe8c850, 0xe8c850, { neon: 0xe8c850 }));
    s.board(m[0] + u[1] * 0.45, m[1] - u[0] * 0.45, z + 2.7, "GUL OTEL", 1, 0x3b3a66, 0xe8c850, true);
    for (let k = 0; k < 4; k++) s.table([23774.5 + k * 2.6, 11999.2 + k * 0.4], 0xd9cdb8, 0.2, 0x8a5a3c);
    // the water heaters in a row at the back of its roof
    for (let k = 0; k < 4; k++) heater(s, [23768.6 + k * 2.3, 12017.8 + k * 0.85], [0.945, 0.33], z + 10.1);
  }
  if (s.on(NEW_BLOCK[0])) {
    const z = s.heightAt(...NEW_BLOCK[0]), [a, b] = NEW_BLOCK, u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t: number, o: number): P => [a[0] + u[0] * t + u[1] * o, a[1] + u[1] * t - u[0] * o];
    s.prism(ccw(NEW_BLOCK), z - 0.7, z + 9.8, plain(0xa9a49c, 0xe9e6de));
    for (let f = 0; f < 3; f++) {
      for (let k = 0; k < 4; k++) s.box(...at(l * (k + 0.5) / 4, 0.06), u, l / 4 - 0.8, 0.14, z + f * 3.2 + 0.4, z + f * 3.2 + 2.6, plain(f ? 0x4c4844 : GLASS, 0x4c4844, { airy: true }));
      s.box(...at(l / 2, 0.6), u, l + 0.2, 1.2, z + f * 3.2 + 3, z + f * 3.2 + 3.3, plain(0xb8b3ab, 0xc7c2ba));
    }
    for (let k = 0; k <= 4; k++) s.rod(at(l * k / 4, 1), z, at(l * k / 4, 1), z + 9.6, 0.2, 0xb0aba3);
    s.box(...at(l * 0.8, 1.6), u, 3, 1.4, z, z + 2.4, plain(0xd9582f, 0xc23a34, { neon: 0x9a3a20 }));
  }
}

/** The souvenir bazaar and the night club: one floor, dark walls, a flat grey roof, painted boards and a red-posted awning on the street. */
function bazaar(s: Stage) {
  if (!s.on(BAZAAR[0])) return;
  const [a, b] = BAZAAR, z = s.heightAt(...a), u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t: number, o: number): P => [a[0] + u[0] * t + u[1] * o, a[1] + u[1] * t - u[0] * o];
  s.prism(ccw(BAZAAR), z - 0.7, z + 4.6, plain(0x4a4c52, 0x9b9a94));
  s.prism(ccw([at(-0.2, -0.3), at(l + 0.2, -0.3), at(l + 0.2, 5), at(-0.2, 5)].map((p): P => [p[0], p[1] + 5.1])), z + 4.6, z + 5, plain(0xd9d2c4, 0xeee8da));
  s.box(...at(l * 0.34, 0.14), u, l * 0.62, 0.2, z + 2.9, z + 4.3, plain(0x2f78b0, 0x2f78b0, { neon: 0x2f78b0 }));
  s.board(...at(l * 0.33, 0.4), z + 3.05, "VIP SOUVENIR", 1, 0xf0c33c, 0x2f4f8f, true);
  s.box(...at(l * 0.82, 0.14), u, l * 0.32, 0.2, z + 2.9, z + 4.3, plain(0x1e1e22, 0x1e1e22));
  s.board(...at(l * 0.82, 0.4), z + 3.05, "KRISTAL", 1, 0xffffff, 0x1e1e22, true);
  s.box(...at(l * 0.34, 0.1), u, l * 0.6, 0.14, z + 0.2, z + 2.6, plain(GLASS, GLASS, { airy: true, neon: 0xffd48a }));
  s.box(...at(l * 0.82, 0.1), u, l * 0.3, 0.14, z + 0.1, z + 2.8, plain(0xb5502f, 0xb5502f, { airy: true }));
  s.box(...at(l * 0.33, 1.6), u, l * 0.66, 2.4, z + 2.5, z + 2.75, plain(0x4a6a3a, 0x5b8a3a, { airy: true }));
  for (let k = 0; k <= 3; k++) s.rod(at(l * k * 0.22, 2.7), z, at(l * k * 0.22, 2.7), z + 2.6, 0.1, 0xc23a34);
  const p: P = [23821.5, 11996]; s.rod(p, z, p, z + 4.2, 0.14, 0x2e3338); s.box(...p, [1, 0], 3.2, 0.25, z + 4.2, z + 7, plain(0x2f5f9e, 0x2f5f9e, { neon: 0x2f5f9e })); s.board(p[0], p[1] - 0.25, z + 4.75, "BAZAAR", 1, 0xffffff, 0xc4322b, true);
}

/** The long hotel's pool behind it: the yellow slide's tower and coil, a bar at its head, loungers. */
function poolside(s: Stage) {
  if (!s.on([23750, 12069])) return;
  const z = s.heightAt(23750, 12069);
  s.tower([23754, 12070.5], [0.9, -0.44], 2.4, 4.6, 0, 0xe9e4da);
  s.slide(s.coil([23750.6, 12069.6], 3.4, 20, 1.35, 4.8, 1.4, 2.2), 0xf0c93c, 1.1);
  s.slide([[23753.5, 12069, 4.8], [23751, 12064.5, 3], [23747.5, 12064.4, 1.4], [23743.6, 12068.4, 0.2]], 0xf0e0a0, 1.2);
  s.prism([[23728.8, 12081], [23736.4, 12083.8], [23735, 12088], [23727.4, 12085]], z - 0.5, z + 2.9, plain(0xece2d2, 0xd9c2b4));
  for (let k = 0; k < 5; k++) s.lounger([23735.2 - k * 0.2 + k * 1.3, 12064 - k * 0.2 + (k > 2 ? 0.4 : 0)], [0.4, 0.92]);
  for (let k = 0; k < 4; k++) s.lounger([23731.5 + k * 1.1, 12075 - k * 2.6], [0.92, -0.4]);
  s.parasol([23732.5, 12072.5], 0xf6f3ea, 1.3);
}

/** A low wall with a green wire fence on it, or with green netting, along the street. */
function fence(s: Stage, l: P[], mesh: boolean) {
  walk(l, 3, 0, (x, y, dx, dy) => {
    if (!s.on([x, y])) return;
    const z = s.heightAt(x, y), m: P = [x + dx * 1.5, y + dy * 1.5];
    s.box(...m, [dx, dy], 3, 0.3, z - 0.3, z + 0.75, plain(mesh ? 0xe9e6de : 0xbab5ac));
    s.box(x, y, [dx, dy], 0.4, 0.4, z, z + (mesh ? 2.3 : 1.4), plain(mesh ? 0x58704e : 0xbab5ac));
    if (mesh) { s.box(...m, [dx, dy], 3, 0.1, z + 0.75, z + 2.1, plain(0x52684a, 0x647a58)); return; }
    for (const h of [1.3, 1.9]) s.rod([x, y], z + h, [x + dx * 3, y + dy * 3], z + h, 0.045, 0x3f6a52);
    for (let k = 0; k < 3; k += 0.6) s.rod([x + dx * k, y + dy * k], z + 0.75, [x + dx * k, y + dy * k], z + 1.95, 0.04, 0x3f6a52);
  });
}

const TAKEN: P[][] = [
  ...HOUSES.map(([x, y, w, d, a]) => rect([x, y], [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)], w + 1.4, d + 2.4)),
  GUL, NEW_BLOCK, BAZAAR, LONG, ...HALLS.map(h => h[0]), [[23727, 12001], [23750, 12001], [23749, 12011], [23728, 12011]], HOTEL_POOL, KIDNEY_DECK, BASIN, YARD, SHED, PARKING,
  rect([23750.5, 12069.5], [1, 0], 11, 12), rect([23719.3, 12024], [1, 0], 12, 10), rect([23725, 12120], [0.93, 0.37], 18, 12), rect([23731, 12084.6], [0.94, 0.34], 9, 6),
  [[23731, 12063], [23746, 12062], [23741, 12084], [23729, 12080]],
];

export const bizimkoy: Resort = {
  name: "bizimkoy", zone: ZONES.bizimkoy,
  palms: [
    // in the estate and along its front
    [23786, 12088], [23793, 12076], [23771, 12076], [23806, 12087], [23807, 12047], [23813, 12034], [23822, 12065], [23829, 12070], [23824, 12084], [23840, 12073], [23842, 12070], [23834, 12045], [23853, 12086], [23854, 12066], [23868, 12051],
    [23873, 12036], [23863, 12019], [23843, 12027], [23839, 12011], [23829, 12001.5], [23848, 12000], [23857, 12001], [23875, 12001.5], [23882, 12000], [23860, 11995], [23878, 12009], [23792, 12104], [23822, 12102], [23845, 12103],
    [23766, 12086], [23761, 12055], [23759, 12041],
  ],
  lamps: [[[23798, 12000], [23791, 12040], [23768, 12098]], [[23866, 11999], [23843, 12008], [23815, 12085]], [[23862, 12006], [23830, 12098]]],
  ground(g) {
    g.paint(ZONES.bizimkoy, C.LAWN);
    // the north: scrub and rubble under the road's wall, the orchards' red earth, the dirt track round the gravel yard
    g.paint([[23684, 12178], [23850, 12180], [23868, 12168], [23860, 12150], [23700, 12150], [23694, 12165]], C.GARDEN);
    g.paint([[23688, 12176], [23768, 12176], [23768, 12168], [23700, 12166]], C.MAQUIS);
    g.paint(ORCHARD, C.GROVE); g.paint(YOUNG, C.ORCHARD); g.paint(YARD, C.DUNE);
    // the fallow ground east of the estate's fence, the bare patch
    g.paint([[23850, 12180], [23868, 12168], [23895, 12060], [23892, 12036], [23883, 12036], [23870, 12060], [23856, 12104], [23849, 12122], [23847, 12135], [23836, 12160]], C.EARTH);
    g.paint([[23858, 12097], [23862, 12093], [23871, 12094.5], [23876, 12099], [23875, 12107], [23877, 12111], [23869, 12110], [23864, 12113], [23859, 12108]], C.SOIL);
    g.way(TRACK, 3.6, C.PATH);
    // the car park strip in the west and the track that leads to it
    g.paint([[23684, 12178], [23694, 12172], [23699, 12140], [23712, 12112], [23700, 12104], [23694, 12120]], C.EARTH);
    g.paint(PARKING, C.PARKING);
    // the street: pavement, the shops' forecourt, the hotel's and the billboard's yards
    g.paint([[23699, 11990], [23826, 11985], [23826, 11999], [23700, 12008]], C.SIDEWALK);
    g.paint([[23707, 12008], [23720, 12008], [23718, 12021], [23708, 12021]], C.PAVERS);
    g.paint([[23725, 12003], [23757, 12001], [23743, 12040], [23737, 12062], [23729, 12058], [23744, 12024], [23726, 12025]], C.CONCRETE);
    g.paint([[23728.5, 12062], [23746, 12061], [23749, 12073], [23741, 12085], [23727, 12082]], C.PLAZA);
    g.paint([[23746, 12062], [23757, 12063], [23757, 12075], [23748, 12076]], C.LAWN);
    // the estate's front lawn and its gate's paving
    g.paint([[23822, 11991], [23890, 11988], [23890, 11997], [23822, 11999]], C.LAWN);
    g.way([[23866, 11986], [23866.5, 12000]], 4, C.BRICKS);
    // lane and paths
    g.way(LANE, 4.2, C.PATH); for (const p of PATHS) g.way(p, 1.6, C.PAVE);
    for (const [x, y, w, d, a] of HOUSES) g.paint(rect([x, y], [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)], w + 1.6, d + 3), C.PAVE);
    // pools
    g.paint(KIDNEY_DECK, C.PLAZA); g.ring(curve(KIDNEY, 3), 0.9, C.RIM);
    g.paint([[23747, 12105], [23760, 12106], [23759, 12121], [23746, 12120]], C.PAVE);
    g.ring(ccw(BASIN), 1, C.RIM);
    g.ring(ccw(HOTEL_POOL), 1.2, C.RIM);
    g.paint(rect([23846.3, 12107.5], [0.93, 0.37], 4.2, 3.4), C.RIM); g.paint(rect([23846.3, 12107.5], [0.93, 0.37], 3, 2.4), C.AZURE);
    // the south-eastern yard where the coaches stand
    g.paint([[23883, 11996], [23892, 12002], [23894, 12036], [23883, 12036]], C.CONCRETE);
  },
  shapes(s) {
    const { box, prism, rod, heightAt, on, car, coach, crowd, hedge, bush, tree, person, turn, canopy } = s;
    for (const [i, [x, y, w, d, a, tile]] of HOUSES.entries()) house(s, [x, y], w, d, a, tile, x < 23776 ? WHITE : CREAM, 5200 + i);
    // the salmon-roofed house by the pool path, the little white house with a red roof behind it, the white garden house
    const low = (p: P[], h: number, wc: number, rc: number, slope: number) => { if (!on(p[0])) return; const z = heightAt(...p[0]); prism(ccw(p), z - 0.6, z + h, { wall: Wall.PLAIN, roof: Roof.HIP, slope, wc, rc }); windows(s, p, z, 1, 2.6, 1.1, 1.3, { seed: Math.round(p[0][0]) }); };
    low([[23789.5, 12111], [23798.6, 12107], [23802.4, 12115.4], [23793, 12119.6]], 4.2, CREAM, 0xd58c68, 0.5);
    low([[23778, 12118.6], [23786, 12118.6], [23786, 12123.4], [23778, 12123.4]], 2.9, WHITE, 0xe9e5dc, 0.2);
    low([[23786.2, 12119], [23796, 12119], [23796, 12123.4], [23786.2, 12123.4]], 2.9, WHITE, RED, 0.45);
    low([[23829.6, 12071.6], [23835.6, 12073], [23834.6, 12076.6], [23828.6, 12075.2]], 2.6, WHITE, 0xf1efe8, 0.15);
    // the halls of shops with their red roofs, white gable ends
    for (const [p, a, b, eave, rise] of HALLS) if (on(a)) { gable(s, p, a, b, eave, rise, CREAM, 0xb2624e); windows(s, p, heightAt(...a), eave > 5 ? 2 : 1, 3.2, 1.6, 1.6, { from: 0.5, rise: 2.8, seed: Math.round(a[1]) }); }
    // the walk along the middle hall's roof, with its tubs and a pink cloth
    if (on([23736, 12034])) { const z = heightAt(23736, 12034); prism([[23733.6, 12026], [23739.4, 12026.4], [23731.6, 12045.6], [23726.4, 12044]], z - 0.5, z + 3, plain(0xd9d4c8, 0xb8b0a4)); for (let k = 0; k < 6; k++) box(23737.4 - k * 1.45, 12028.6 + k * 2.9, [0.9, 0.44], 0.9, 0.9, z + 3, z + 3.7, plain(0xf1efe8)); box(23731.6, 12043, [0.9, 0.44], 2.6, 1.8, z + 3.8, z + 4, plain(0xe59a9a, 0xe59a9a, { airy: true })); }
    shops(s); billboard(s); longHouse(s); hotels(s); bazaar(s); poolside(s);

    // green cover on the kidney pool, its deck's steps and the hedge behind it
    if (on(KIDNEY[0])) { const z = heightAt(...KIDNEY[0]); prism(ccw(curve(KIDNEY, 3)), z - 0.3, z + 0.08, plain(0x1f6a4a, 0x1f6a4a, { airy: true })); for (let k = 0; k < 6; k++) box(23818.6 + k * 0.3, 12111 + k * 1.7, [0.97, -0.25], 4.4, 0.8, z, z + 0.12 + k * 0.1, plain(0xd8c4a8, k % 2 ? 0xe9d8be : 0xccb598)); }
    hedge([[23819, 12122.6], [23834, 12122], [23848, 12120.5]], 1.1, 1.8, 5301);
    for (const [x, y] of [[23844, 12115.6], [23827, 12119.4], [23832, 12120]]) s.lounger([x, y], [0.4, -0.92]);
    // the hotel pool's water is left green for the winter, the small basin in the north dark
    for (const [p, c] of [[HOTEL_POOL, 0x27684c], [BASIN, 0x355e56]] as [P[], number][]) if (on(p[0])) { const z = heightAt(...p[0]); prism(ccw(p), z - 0.3, z + 0.08, plain(c, c, { airy: true })); }
    // gardens: bougainvillea on the front fence, shrubs and small trees between the houses
    for (let x = 23826; x < 23884; x += 3.4) if (on([x, 12001]) && (x < 23862 || x > 23871)) { bush(x, 12000.6 - (x - 23826) * 0.05, 0.9, 5310 + Math.round(x)); if (hash(Math.round(x), 5311) < 0.55) turn(x + 0.3, 11999.8 - (x - 23826) * 0.05, [[heightAt(x, 12000) + 1, 0.6], [heightAt(x, 12000) + 1.9, 0.2]], 0xc4559a); }
    fence(s, [[23824, 11999.6], [23862, 11997]], false); fence(s, [[23870.5, 11996.6], [23887, 11995.6]], false);
    fence(s, [[23701, 12004.6], [23724, 12002.6]], true);
    // the gate: stone pillars, black leaves, the red and white bar before it
    if (on([23866, 11996.8])) {
      const z = heightAt(23866, 11996.8);
      for (const x of [23862.4, 23866.6, 23870]) box(x, 11996.9, [1, 0], 0.8, 0.8, z, z + 2.7, plain(0xbab5ac, 0xd9d6ce));
      for (let x = 23863; x < 23869.8; x += 0.42) if (Math.abs(x - 23866.6) > 0.5) rod([x, 11996.9], z, [x, 11996.9], z + 2.2, 0.05, 0x2e3338);
      for (const h of [0.4, 2.2]) rod([23862.6, 11996.9], z + h, [23870, 11996.9], z + h, 0.07, 0x2e3338);
      for (let k = 0; k < 6; k++) rod([23860.5 + k * 0.8, 11993.5], z + 0.9, [23861.3 + k * 0.8, 11993.5], z + 0.9, 0.09, k % 2 ? 0xd23b2e : 0xf4f4f0);
      for (const x of [23860.5, 23865.3]) rod([x, 11993.5], z, [x, 11993.5], z + 0.9, 0.09, 0xf4f4f0);
    }
    // the street netting's shrubs and the trees in the billboard's yard
    for (let x = 23702; x < 23726; x += 3.1) tree([x, 12006.8 - (x - 23700) * 0.07], 1.7 + hash(Math.round(x), 5320), "leaf", Math.round(x));
    // the white wall along the north road, the estate's eastern fence, the fence round the young orchard
    walk([[23690, 12177.6], [23760, 12178], [23848, 12180.2]], 3, 0, (x, y, dx, dy) => { if (on([x, y])) box(x + dx * 1.5, y + dy * 1.5, [dx, dy], 3.02, 0.3, heightAt(x, y) - 0.3, heightAt(x, y) + 1.2, plain(0xece9e1)); });
    walk(FENCE_EAST, 3, 0, (x, y, dx, dy) => { if (!on([x, y])) return; const z = heightAt(x, y); rod([x, y], z, [x, y], z + 1.9, 0.11, 0xbab5ac); for (const h of [0.7, 1.7]) rod([x, y], z + h, [x + dx * 3, y + dy * 3], heightAt(x + dx * 3, y + dy * 3) + h, 0.07, 0xd9d6ce); });
    walk([[23766, 12124], [23775, 12160], [23780.4, 12162.6], [23804, 12161], [23807, 12150]], 2.5, 0, (x, y, dx, dy) => { if (on([x, y])) { const z = heightAt(x, y); rod([x, y], z, [x, y], z + 1.4, 0.09, 0xf1efe8); rod([x, y], z + 1.25, [x + dx * 2.5, y + dy * 2.5], z + 1.25, 0.06, 0xf1efe8); } });
    // rows of young trees behind that fence
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const q: P = [23769.5 + i * 4.4 + j * 0.5, 12123 + j * 4.3 - i * 0.2]; if (inside(YOUNG, ...q) && hash(i, j, 5330) < 0.8) tree(q, 0.9 + hash(i, j, 5331) * 0.6, "citrus", 5330 + i * 17 + j); }
    // the long white shed with its open red-brown side
    canopy(ccw(SHED), 3.2, 0xf4f4f1);
    if (on(SHED[0])) { const u = unit(SHED[3], SHED[0]), l = Math.hypot(SHED[0][0] - SHED[3][0], SHED[0][1] - SHED[3][1]), z = heightAt(...SHED[0]); box((SHED[0][0] + SHED[3][0]) / 2, (SHED[0][1] + SHED[3][1]) / 2, u, l, 0.3, z - 0.3, z + 2.9, plain(0x8a4a42)); }
    // the farm shed with its sheet roof, the long grey shed beside it, small sheds, a container
    if (on([23725, 12120])) {
      gable(s, [[23716.6, 12122.2], [23720.2, 12112.8], [23733.7, 12117.9], [23730.1, 12127.4]], [23718.4, 12117.5], [23731.9, 12122.6], 3.4, 1.4, 0xd5cfc0, 0xa8927c);
      gable(s, [[23732, 12122], [23735.6, 12123.4], [23742.6, 12108.4], [23739, 12107]], [23733.8, 12122.7], [23740.8, 12107.7], 2.4, 0.6, 0xbcb6aa, 0x8f9092);
    }
    for (const [x, y, ux, uy, l, w, h, wc, rc] of [[23706.3, 12141.5, 0.9, 0.44, 4.4, 6, 2.6, 0xd9d4c8, 0x9a9c9a], [23730.5, 12095.5, 0.95, 0.3, 6.4, 3.4, 2.4, 0xf1efe8, 0xe9e7e0], [23854.5, 12156, 0.33, -0.944, 9.6, 3.2, 2.7, 0x9aa0a2, 0x8d9294], [23855.9, 12151.6, 0.33, -0.944, 1.6, 3.3, 2.75, 0xf1f1ee, 0xf6f6f4]]) if (on([x, y])) box(x, y, [ux, uy], l, w, heightAt(x, y) - 0.2, heightAt(x, y) + h, plain(wc, rc));
    // rubble heaps under the north wall and by the track
    for (let k = 0; k < 60; k++) { const x = 23700 + hash(k, 5340) * 62, y = 12168 + hash(k, 5341) * 8; if (on([x, y])) box(x, y, [Math.cos(k), Math.sin(k)], 0.6 + hash(k, 5342), 0.6, heightAt(x, y) - 0.1, heightAt(x, y) + 0.3 + hash(k, 5343) * 0.4, plain([0xc9c1b1, 0xd9d2c4, 0xb1a797][k % 3])); }
    for (const [x, y] of [[23866, 12106], [23867.5, 12104.5], [23865, 12104]]) if (on([x, y])) turn(x, y, [[heightAt(x, y), 1.1], [heightAt(x, y) + 0.8, 0.5]], 0xe4e0d6);
    // cars in the western strip, by the shops, coaches in the south-eastern yard
    for (const [x, y, ux, uy, k] of [[23695.5, 12146, 0.95, 0.3, 1], [23699.5, 12109, 0.9, 0.44, 3], [23700, 12105, 0.9, 0.44, 4], [23710.5, 12115, 0.5, -0.86, 5], [23704.5, 12083, 0.95, 0.3, 6], [23705, 12076.4, 0.95, 0.3, 7], [23707, 12072.6, 0.95, 0.3, 8], [23715.6, 12061.6, 1, 0, 9]]) if (on([x, y])) car(x, y, unit([0, 0], [ux, uy]), 5400 + k);
    if (on([23715, 12069])) coach(23714.5, 12069.6, [0.99, 0.12], 6.4, 0xf4f4f0);
    for (const [x, y] of [[23885.6, 12020], [23890, 12022]]) if (on([x, y])) coach(x, y, [0.36, -0.93], 12, 0xf4f4f0);
    for (const [x, y, ux, uy, k] of [[23887.6, 12007.5, 0.36, -0.93, 10], [23711, 12000.4, 1, -0.1, 11], [23734, 11998, 1, -0.1, 12], [23757, 11996.4, 0.3, 0.95, 13], [23762, 11996, 0.3, 0.95, 14], [23808, 11993, 0.2, 0.98, 15]]) if (on([x, y])) car(x, y, unit([0, 0], [ux, uy]), 5400 + k);
    // people at the shops, on the forecourts and in the gardens
    crowd([[23727, 11998], [23768, 11996], [23768, 12001.5], [23727, 12002]], 9, 5501); crowd([[23803, 11993], [23822, 11994], [23820, 11996], [23803, 11995.5]], 3, 5502); crowd([[23843, 12103], [23848, 12106], [23844, 12117], [23838, 12120]], 2, 5503); crowd([[23729, 12064], [23734, 12064], [23734, 12078], [23729, 12078]], 4, 5504);
    for (const [x, y, k] of [[23793, 12030, 1], [23826, 12007.5, 2], [23786, 12050, 3]]) if (on([x, y])) person(x, y, 5510 + k);
  },
  tree(x, y, r, k) {
    if (TAKEN.some(p => inside(p, x, y)) || inside(YOUNG, x, y)) return null;
    if (LANE.some((a, i) => { const b = LANE[i + 1]; if (!b) return false; const ex = b[0] - a[0], ey = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey))); return Math.hypot(x - a[0] - ex * t, y - a[1] - ey * t) < 2.6; })) return null;
    if (inside(ORCHARD, x, y)) return k < 0.82 ? "citrus" : "leaf";
    if (y > 12122) return k < 0.4 ? "pine" : "leaf";
    if (x > 23776 && x < 23878 && y < 12104) return r < 1.6 ? "bush" : k < 0.18 ? "palm" : k < 0.28 ? "cypress" : k < 0.55 ? "bush" : "leaf";
    return k < 0.3 ? "pine" : r < 1.4 ? "bush" : "leaf";
  },
};
