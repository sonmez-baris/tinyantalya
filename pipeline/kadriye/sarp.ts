// The block between the park's south road and Çamlık Caddesi, west of the lane: two estates of small villas (pale yellow ones to the west,
// white ones to the east, 21 each, every one where it stands), a row of five larger double villas behind the eastern lane, between them the
// white hotel with the maroon roof (Sarp Hotels, today's gate says Maya World Park) with its lap pool, pergola, gate house and drive, three
// white apartment blocks, two small pools with slides, the open theatre and its bar, a tennis court, sheds, a gazebo on the lawn and the
// old football field. Positions off the satellite pictures of 2026 and OpenStreetMap's outlines; looks from aerial photographs of the hotel
// (2017-2024) and Street View along Çamlık Caddesi (February 2024).
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { ccw } from "../craft.ts";
import { arc, rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { plain } from "../dumlupinar.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { ZONES } from "./zones.ts";

interface Style { wall: number; tile: [number, number]; rail: number }
const YELLOW: Style = { wall: 0xf2e0a6, tile: [0xb26550, 0x975444], rail: 0x8a6044 };
const WHITE: Style = { wall: 0xf8f5ee, tile: [0xba6b52, 0x9f5a48], rail: 0xfaf9f5 };
const CREAM: Style = { wall: 0xf2ead8, tile: [0xa85a48, 0x914c3e], rail: 0x8a5c40 };
/** Roofs that have weathered darker than their neighbours. */
const OLD_TILES: [number, number] = [0x946058, 0x80524c];
const GLASS = 0x45566a, SOLAR = 0x2c3b5c, MAROON = 0x7a454b, MAROON2 = 0x693a41;

/** The villas: the middle of the front wall, and how far they are turned (degrees, counter-clockwise). */
const WEST: [number, number, number][] = [
  // the column by the western wall, north to south
  [23332.3, 12122.3, -1], [23336.3, 12108, -5], [23340, 12094, -2], [23343.7, 12080, -6], [23348.5, 12066, -1], [23354, 12051.7, -8], [23360, 12036.7, -6], [23365.9, 12024, -6],
  // the column east of the pool
  [23367.2, 12122.5, 1], [23373.3, 12107.3, -1], [23379, 12093.3, -1], [23384.7, 12079.3, -1], [23369.8, 12066, -1], [23375.3, 12051, -6], [23381, 12036.3, 1], [23386.9, 12020.7, -3],
  // the short column by the lawn
  [23390.4, 12065.3, -3], [23396.5, 12051, -14], [23402, 12035.7, -15], [23407.9, 12021.7, -3],
];
const EAST: [number, number, number][] = [
  [23457.5, 12117.5, -8], [23463, 12102.5, -5], [23468.8, 12089.5, -2], [23474.5, 12075.5, -1], [23480.5, 12062.7, 2], [23485.6, 12049.3, 3], [23490.8, 12035, -9], [23496.7, 12017.3, 1],
  [23480, 12124, -1], [23498.8, 12115.3, 2], [23503.8, 12103, 2], [23509.8, 12089.3, -2], [23515.5, 12075.3, 2], [23521, 12061.7, -3], [23526.6, 12047.3, -5], [23532.3, 12033.7, -5], [23537.8, 12016.7, -8],
  [23500.3, 12062.3, -5], [23505.8, 12048, -2], [23511.7, 12034.3, 0], [23517, 12016.3, -7],
];
/** The larger villas east of the lane: the middle of their front, turned, and whether two stand side by side. */
const LARGE: [number, number, number, boolean][] = [[23529.6, 12110.5, 24, false], [23543.4, 12089.5, 21, true], [23550.6, 12074.5, 23, true], [23559, 12056.5, 25, true], [23565, 12039, 27, true]];
/** The three white apartment blocks west of the drive: centre, turned. */
const BLOCKS: [number, number, number][] = [[23424.7, 12056, 25], [23431, 12040.8, 25], [23437.2, 12026.2, 26]];

/** The hotel as it stands: south-west and south-east corner, north-east, north-west. */
const HOTEL: P[] = [[23446, 12060], [23465.6, 12068], [23440.8, 12128.7], [23421.2, 12120.7]];

const DRIVE: P[] = [[23465.5, 11996], [23460, 12010], [23443.5, 12051], [23419.5, 12105], [23413.5, 12124], [23404, 12149], [23398, 12166], [23398, 12173], [23394, 12182]];
const EAST_LANE: P[] = [[23564, 11996], [23544, 12040], [23520.6, 12097], [23504, 12137], [23498, 12143]];
const WEST_PATH: P[] = [[23325.5, 12114], [23329.5, 12095], [23335, 12081], [23343, 12056], [23355, 12030], [23361, 12017], [23381, 12017], [23408, 12016], [23421, 12017], [23415, 12031], [23402, 12063], [23392, 12088], [23381, 12116]];

const WEST_POOL: P[] = [[23359.7, 12087.6], [23368.3, 12087], [23362.3, 12101.8], [23358.8, 12102.6], [23356.4, 12100]];
const WEST_DECK: P[] = [[23355.5, 12083], [23371, 12085], [23357.5, 12112.5], [23345.8, 12113]];
const EAST_DECK: P[] = [[23481.7, 12079], [23490, 12077.3], [23499.8, 12081], [23488, 12106], [23478, 12103.4]];
const EAST_POOL: P[] = [[23483.6, 12082], [23495, 12086.6], [23491, 12099], [23480, 12094.8]], EAST_SHALLOW: P[] = [[23479.6, 12096.6], [23489.6, 12100.6], [23487.6, 12104.6], [23478.8, 12102]];
const LAP_POOL: P[] = [[23467.3, 12011.7], [23477.9, 12015], [23471, 12035.7], [23460.7, 12032.3]];
const LAP_DECK: P[] = [[23454.6, 12037.6], [23466, 12007], [23483, 12008], [23484, 12014], [23473, 12043.6]];
const POOL_B: P[] = [[23411.1, 12086.3], [23416.1, 12074], [23418.5, 12073.3], [23420.5, 12072.5], [23422.2, 12074.6], [23423.1, 12077.8], [23418.1, 12089.2]];
const KIDS_POOL: P[] = [[23399.4, 12117], [23404.1, 12106.2], [23411.1, 12109.3], [23406.4, 12120]];
const SLIDE_DECK: P[] = [[23386.6, 12095], [23399, 12096], [23414, 12102], [23416, 12113], [23408, 12122], [23396, 12122], [23386, 12113]];
const COURT: P = [23415, 12159.5], COURT_U: P = [-0.35, 0.937];
const GAZEBO: P = [23459.5, 12154];
/** Older houses and sheds: outline, height of the eaves, wall, roof, and how much a hipped roof rises (0: flat). */
const HOUSES: [P[], number, number, number, number][] = [
  // the bar by the slides
  [[[23389.8, 12127.9], [23394.8, 12116.5], [23406.9, 12121.8], [23401.9, 12133.3]], 3.4, 0xf1ece0, MAROON, 0.18],
  // the theatre's houses: two long wings under maroon, the round-ended one, the stage house
  [[[23366.5, 12162.5], [23370.5, 12153.5], [23378.5, 12157], [23375, 12165.8]], 4.2, 0xf1ece0, MAROON2, 0.14],
  [[[23367.8, 12152], [23377.8, 12143], [23384.6, 12150.6], [23374.4, 12159.4]], 3.6, 0xf1ece0, MAROON, 0.14],
  [[[23376.5, 12160.6], [23389.6, 12164], [23391, 12167], [23377.4, 12166.4]], 3.2, 0xece6da, 0x6b4a52, 0],
  [[[23372.6, 12138.6], [23381, 12137.6], [23383.4, 12145], [23375, 12147.6]], 3, 0xf4f0e8, 0xe9e5da, 0],
  // small old houses in the gardens
  [[[23359.5, 12143], [23366.5, 12143.5], [23366, 12148], [23359, 12147.5]], 2.6, 0xd9c9ae, 0x7d4a40, 0.35],
  [[[23363.8, 12148], [23368.6, 12148.6], [23367.8, 12155], [23363, 12154.4]], 2.4, 0xc9bba4, 0x9c5846, 0.3],
  [[[23385.8, 12134.6], [23391, 12134.6], [23391, 12139.6], [23385.8, 12139.6]], 2.6, 0xe9e2d2, 0x7d4a48, 0.35],
  [[[23487, 12135], [23495, 12133.6], [23496.4, 12140.6], [23488.4, 12142]], 2.9, 0xe6ddcb, 0x6e5047, 0.4],
  // the grey service house north of the lane
  [[[23504.8, 12145.4], [23509, 12134.8], [23519, 12138.8], [23514.8, 12149.4]], 3.8, 0xe6e4de, 0xa9aeae, 0.1],
  // the lane's guard hut
  [[[23552, 12008.5], [23555.4, 12008.5], [23555.4, 12012], [23552, 12012]], 2.5, 0xe9e2d2, 0xa6473a, 0.6],
  // the dark-roofed hut by the lap pool and the green service shed at the north gate
  [[[23480.6, 12010.8], [23484.6, 12008.4], [23488.6, 12015], [23484.6, 12017.4]], 2.6, 0x7a6a5c, 0x4d4a4c, 0],
  [[[23400.8, 12169.6], [23407.6, 12171.8], [23406, 12177], [23399.2, 12174.8]], 3, 0x3f6b58, 0x356150, 0],
  // the long shed with a corrugated roof by the south-western corner
  [[[23357.5, 12005.4], [23392, 12006.8], [23391.8, 12010.4], [23357.3, 12009]], 2.4, 0x9a938a, 0x8f9196, 0.1],
];

/** A tiled roof with two slopes on walls, its ridge along `v` (seen from `o`, `u` across it): the gable ends are wall. */
function gabled(s: Stage, o: P, u: P, v: P, i0: number, i1: number, j0: number, j1: number, z: number, eave: number, rise: number, wall: number, tile: [number, number]) {
  const q = (i: number, j: number): P => [o[0] + u[0] * i + v[0] * j, o[1] + u[1] * i + v[1] * j], mid = (i0 + i1) / 2, half = (i1 - i0) / 2, k = rise / half;
  for (const e of [-1, 1]) {
    const x = o[0] + u[0] * mid, y = o[1] + u[1] * mid;
    s.prism(ccw([q(mid, j0), q(mid + e * half, j0), q(mid + e * half, j1), q(mid, j1)]), z - 0.8, z + eave + rise, { wall: Wall.PLAIN, roof: Roof.SLAB, wc: wall, rc: tile[e > 0 ? 0 : 1], plane: [-e * k * u[0], -e * k * u[1], z + eave + rise + e * k * (u[0] * x + u[1] * y)] });
  }
}

/** One villa, its front towards the south: a wide gable with a turret up the middle that ends in a little roof with a round window, a porch of
 * tiles below, balconies in the attic, two white boxes at the back corners with the solar water heaters on them. */
function villa(s: Stage, at: P, turned: number, st: Style, seed: number, w = 11.8) {
  if (!s.on(at)) return;
  const a = (turned * Math.PI) / 180, u: P = [Math.cos(a), Math.sin(a)], n: P = [-u[1], u[0]], z = s.heightAt(...at), h = w / 2, D = 8.8, E = 5.7, R = 2.1;
  const q = (i: number, j: number): P => [at[0] + u[0] * i + n[0] * j, at[1] + u[1] * i + n[1] * j];
  const bx = (i: number, j: number, l: number, d: number, zb: number, zt: number, c: number, o: Parameters<Stage["box"]>[7] = {}) => s.box(...q(i, j), u, l, d, z + zb, z + zt, { wc: c, rc: c, ...o });
  const pane = (i: number, j: number, l: number, zb: number, zt: number, k: number) => bx(i, j, l, 0.14, zb, zt, GLASS, { airy: true, neon: hash(seed, k, 4101) < 0.34 ? 0xffd48a : undefined });
  gabled(s, at, u, n, -h, h, 0, D, z, E, R, st.wall, st.tile);
  // verges of tiles along the front gable, the ridge, the board under the eaves
  for (const e of [-1, 1]) s.rod(q(e * h, -0.05), z + E + 0.05, q(0, -0.05), z + E + R + 0.05, 0.17, st.tile[1]);
  s.rod(q(0, 0), z + E + R + 0.05, q(0, D), z + E + R + 0.05, 0.16, 0x8c4436);
  // the middle turret, its white gable standing up above the balconies, the round window in it
  gabled(s, at, u, n, -1.3, 1.3, -1.05, 1.2, z, 9, 0.75, st.wall, st.tile);
  bx(0, -1.13, 0.8, 0.12, 7.5, 8.4, 0x3a4450, { airy: true });
  pane(0, -1.13, 1.1, 3.4, 4.8, 1); pane(0, -1.13, 1.3, 0.2, 2.3, 2);
  // ground floor doors, first floor windows, attic doors behind their balconies
  for (const [k, e] of [-1, 1].entries()) {
    pane(e * h * 0.6, -0.07, 1.4, 0.2, 2.3, 3 + k);
    pane(e * h * 0.6, -0.07, 1.25, 3.4, 4.7, 5 + k);
    pane(e * h * 0.42, -0.07, 0.9, 5.7, 7, 9 + k);
    // balcony slab, rail on posts
    const c = (e * (1.15 + h - 0.25)) / 2, l = h - 1.4;
    bx(c, -0.5, l, 1.05, 5.35, 5.6, st.wall);
    bx(c, -0.98, l, 0.12, 6.35, 6.55, st.rail, { airy: true });
    for (let t = -l / 2 + 0.1; t <= l / 2; t += 0.62) bx(c + t, -0.98, 0.2, 0.12, 5.6, 6.4, st.rail, { airy: true });
  }
  // the porch roof of tiles before one half, on two posts
  const porch = seed % 2 ? 1 : -1, k = 0.45 / 1.9;
  s.prism(ccw([q(porch * 1.2, -1.9), q(porch * (h + 0.1), -1.9), q(porch * (h + 0.1), 0), q(porch * 1.2, 0)]), z + 2.45, z + 3.05, { wall: Wall.PLAIN, roof: Roof.SLAB, wc: st.tile[1], rc: st.tile[1], plane: [k * n[0], k * n[1], z + 3.05 - k * (n[0] * at[0] + n[1] * at[1])], airy: true });
  for (const i of [1.35, h - 0.1]) s.rod(q(porch * i, -1.75), z, q(porch * i, -1.75), z + 2.6, 0.1, 0x8a6248);
  // windows of the side that looks towards the front
  const side = u[1] > 0.02 ? -1 : u[1] < -0.02 ? 1 : 0;
  if (side) for (const [k, j] of [2.4, 6].entries()) for (const [f, zb] of [0.9, 3.4].entries()) s.box(...q(side * (h + 0.07), j), n, 1.1, 0.14, z + zb, z + zb + 1.35, plain(GLASS, GLASS, { airy: true, neon: hash(seed, k * 2 + f, 4102) < 0.3 ? 0xffd48a : undefined }));
  // the boxes at the back corners: heaters' panels tilted south, a tank behind them
  for (const e of [-1, 1]) {
    const i = e * (h - 1.15), j = D - 1.25;
    bx(i, j, 2.45, 2.45, 0, 8.45, st.wall, { rc: 0xe7e3da });
    s.prism(ccw([q(i - 1, j - 1), q(i + 1, j - 1), q(i + 1, j + 0.25), q(i - 1, j + 0.25)]), z + 8.45, z + 9.15, { wall: Wall.PLAIN, roof: Roof.SLAB, wc: 0x9aa0a6, rc: SOLAR, plane: [0.45 * n[0], 0.45 * n[1], z + 8.6 - 0.45 * (n[0] * q(i, j - 1)[0] + n[1] * q(i, j - 1)[1])] });
    s.rod(q(i - 0.75, j + 0.75), z + 9.55, q(i + 0.75, j + 0.75), z + 9.55, 0.38, 0xe8eaec);
  }
  // a chimney
  bx(seed % 2 ? h * 0.45 : -h * 0.45, D * 0.6, 0.6, 0.6, E, E + R + 0.5, st.wall);
}

/** One of the white apartment blocks: three floors and a terrace floor set back, a maroon roof, gold tracery on the narrow ends. */
function block(s: Stage, at: P, turned: number, seed: number) {
  if (!s.on(at)) return;
  const a = (turned * Math.PI) / 180, u: P = [Math.cos(a), Math.sin(a)], n: P = [-u[1], u[0]], z = s.heightAt(...at), o: P = [at[0] - n[0] * 4.3, at[1] - n[1] * 4.3];
  const q = (i: number, j: number): P => [o[0] + u[0] * i + n[0] * j, o[1] + u[1] * i + n[1] * j];
  const bx = (i: number, j: number, l: number, d: number, zb: number, zt: number, c: number, extra: Parameters<Stage["box"]>[7] = {}) => s.box(...q(i, j), u, l, d, z + zb, z + zt, { wc: c, rc: c, ...extra });
  const W = 0xf4f2ec;
  // the lower two floors out to the front, the upper set back behind a terrace
  bx(0, 4.3, 15.4, 8.6, -0.8, 6.3, W, { rc: 0xe2ddd2 });
  gabled(s, q(0, 0), n, u, 2.1, 8.9, -7.9, 7.9, z + 6.2, 2.5, 1.2, W, [MAROON, MAROON2]);
  // the ends rise as white walls with flat maroon tops
  for (const e of [-1, 1]) { bx(e * 6.3, 5, 3.3, 7.4, 6, 10, W, { rc: MAROON }); bx(e * 6.3, 5, 2.3, 5.4, 10, 10.15, 0xd9d6cf); }
  // balconies and their doors, the terrace's rail
  for (let f = 0; f < 3; f++) for (let k = 0; k < 4; k++) {
    const i = -5.4 + k * 3.6, j = f < 2 ? -0.07 : 2.03;
    s.box(...q(i, j), u, 2.1, 0.14, z + f * 3.1 + 0.3, z + f * 3.1 + 2.4, plain(GLASS, GLASS, { airy: true, neon: hash(seed, k * 3 + f, 4103) < 0.4 ? 0xffd48a : undefined }));
  }
  for (const k of [1, 2]) { bx(0, -0.55, 14.2, 1.1, k * 3.1 - 0.2, k * 3.1, W); bx(0, -1.05, 14.2, 0.1, k * 3.1 + 0.85, k * 3.1 + 1.02, 0x8d949c, { airy: true }); for (let t = -7; t <= 7.01; t += 1.75) bx(t, -1.05, 0.14, 0.1, k * 3.1, k * 3.1 + 0.9, 0x8d949c, { airy: true }); }
  bx(0, -0.55, 0.5, 1.2, 0, 7.4, W);
  // white parasols and chairs on the terrace
  for (const i of [-4, 3]) { s.turn(...q(i, 0.9), [[z + 6.3, 0.08], [z + 8, 0.08]], 0xe9e2d4); s.turn(...q(i, 0.9), [[z + 8, 1.1], [z + 8.5, 0.12]], 0xfaf8f2); bx(i + 1.8, 0.8, 0.8, 1.6, 6.3, 6.8, 0xfaf8f2); }
  // gold tracery on the west end
  if (u[1] > 0) for (let h = 1; h < 9; h += 0.75) { const d = Math.sin(h * 2.6) * 0.8; s.box(...q(-7.78, 3.2 + d), n, 0.9, 0.12, z + h, z + h + 0.42, plain(0xc2a268, 0xc2a268, { airy: true })); }
  // solar panels and their tanks at the eastern end
  for (const j of [3, 6]) { s.prism(ccw([q(5.2, j), q(7.6, j), q(7.6, j + 1.7), q(5.2, j + 1.7)]), z + 10.2, z + 10.9, { wall: Wall.PLAIN, roof: Roof.SLAB, wc: 0x9aa0a6, rc: SOLAR, plane: [0.4 * n[0], 0.4 * n[1], z + 10.2 - 0.4 * (n[0] * q(5.2, j)[0] + n[1] * q(5.2, j)[1])] }); s.rod(q(5.4, j + 2), z + 11.1, q(7.4, j + 2), z + 11.1, 0.32, 0xe8eaec); }
}

/** A curved balcony: a half-round slab and its rail, on a wall running along `u` and facing `-n`. */
function bow(s: Stage, c: P, u: P, n: P, r: number, z: number) {
  const slab: P[] = Array.from({ length: 9 }, (_, k): P => { const t = Math.PI + (k / 8) * Math.PI, i = Math.cos(t) * r, j = Math.sin(t) * r * 0.55; return [c[0] + u[0] * i + n[0] * j, c[1] + u[1] * i + n[1] * j]; });
  s.prism(ccw(slab), z - 0.28, z, plain(0xf7f5ee, 0xebe7dd, { airy: true }));
  for (let k = 0; k + 1 < slab.length; k++) { s.rod(slab[k], z + 0.95, slab[k + 1], z + 0.95, 0.07, 0x59616a); s.rod(slab[k], z, slab[k], z + 0.95, 0.05, 0x59616a); }
}

/** The white hotel: seven floors, curved balconies on its narrow front, tracery in gold, a low maroon gable with the raised stair house and
 * rows of heaters and skylights on it. */
function hotel(s: Stage) {
  const [S0, S1, , N0] = HOTEL; if (!s.on(S0)) return;
  const u = unit(S0, N0), v = unit(S0, S1), L = Math.hypot(N0[0] - S0[0], N0[1] - S0[1]), B = Math.hypot(S1[0] - S0[0], S1[1] - S0[1]), z = s.heightAt(...S0), E = 21.4, R = 2.7, W = 0xf3f0e7, GOLD = 0xc3a66c;
  const q = (a: number, b: number): P => [S0[0] + u[0] * a + v[0] * b, S0[1] + u[1] * a + v[1] * b];
  const bx = (a: number, b: number, along: number, across: number, zb: number, zt: number, c: number, o: Parameters<Stage["box"]>[7] = {}) => s.box(...q(a, b), u, along, across, z + zb, z + zt, { wc: c, rc: c, ...o });
  gabled(s, S0, v, u, 0, B, 0, L, z, E, R, W, [MAROON, MAROON2]);
  // the eaves' white board and the verge of the front gable
  bx(L / 2, -0.15, L + 0.4, 0.55, E - 0.35, E + 0.1, W);
  for (const [b0, b1] of [[0, B / 2], [B, B / 2]]) s.rod(q(-0.1, b0), z + E + 0.1, q(-0.1, b1), z + E + R + 0.1, 0.3, W);
  const pane = (p: P, along: P, l: number, zb: number, zt: number, k: number, share = 0.45) => s.box(...p, along, l, 0.16, z + zb, z + zt, plain(GLASS, GLASS, { airy: true, neon: hash(k, 4111) < share ? 0xffd48a : undefined }));
  const floor = (f: number) => 3.7 + (f - 1) * 3;
  // the long west front: rooms in bays, each floor a balcony with a dark rail; dark glass along the foot
  for (let i = 0; i < 16; i++) {
    const a = 3 + i * 3.9; if (i === 8) continue;
    pane(q(a, -0.09), u, 2.6, 0.3, 2.8, i * 11, 0.8);
    for (let f = 1; f <= 6; f++) {
      pane(q(a, -0.09), u, 2.1, floor(f) + 0.15, floor(f) + 2.3, i * 11 + f);
      if (f < 6) { bx(a, -0.5, 2.9, 1, floor(f) - 0.2, floor(f), 0xebe7dd); bx(a, -0.98, 2.9, 0.1, floor(f) + 0.85, floor(f) + 1, 0x59616a, { airy: true }); for (const e of [-1.4, 0, 1.4]) bx(a + e, -0.98, 0.12, 0.1, floor(f), floor(f) + 0.9, 0x59616a, { airy: true }); }
    }
  }
  // the yellow strip up the middle of it, gold tracery by the corners
  bx(3 + 8 * 3.9, -0.12, 3, 0.2, 3.4, E - 0.4, 0xd9bd7c, { airy: true });
  for (const a of [1, L - 1.2]) for (let h = 4; h < E - 1; h += 0.8) bx(a + Math.sin(h * 2.4) * 0.5, -0.12, 0.8, 0.16, h, h + 0.45, GOLD, { airy: true });
  // the narrow front: three bays of curved balconies over three floors, straight ones above, the loggia under the gable
  const south = (b: number) => q(0, b), sv: P = v, sn: P = u;
  for (const [k, b] of [B * 0.2, B * 0.5, B * 0.8].entries()) for (let f = 1; f <= 6; f++) {
    pane(q(-0.09, b), sv, 3.2, floor(f) + 0.15, floor(f) + 2.35, 300 + k * 9 + f);
    if (f <= 3) bow(s, q(-0.05, b), sv, sn, 2.3, z + floor(f));
  }
  for (const f of [4, 5, 6]) { s.box(...q(-0.55, B / 2), sv, B - 4, 1.1, z + floor(f) - 0.25, z + floor(f), plain(W)); s.box(...q(-1.08, B / 2), sv, B - 4, 0.12, z + floor(f) + 0.85, z + floor(f) + 1.02, plain(f === 6 ? W : 0x59616a, f === 6 ? W : 0x59616a, { airy: true })); for (let b = 2; b <= B - 2; b += 1.4) s.rod(q(-1.08, b), z + floor(f), q(-1.08, b), z + floor(f) + 0.9, 0.08, 0x59616a); }
  // tracery between the bays and at the corners
  for (const b of [1.1, B * 0.35, B * 0.65, B - 1.1]) for (let h = 4.2; h < (b < 2 || b > B - 2 ? E - 0.6 : 12.4); h += 0.62) for (const e of [-1, 1]) s.box(...south(b + e * Math.abs(Math.sin(h * 2.2)) * 0.55), sv, 0.3, 0.3, z + h, z + h + 0.36, plain(GOLD, GOLD, { airy: true }));
  // the stair house in the middle of the roof
  const house = [q(28, 5.2), q(39, 5.2), q(39, 16), q(28, 16)];
  s.prism(ccw(house), z + E, z + E + R + 2.1, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.3, wc: W, rc: MAROON });
  bx(28 - 0.2, B / 2, 0.4, 11.4, E + R + 1.7, E + R + 2.05, W);
  // two long skylights on the ridge, rows of white heaters and their tanks either side
  const roofZ = (b: number) => E + R * (1 - Math.abs(b - B / 2) / (B / 2));
  for (const [a0, a1] of [[6, 25], [42, 61]]) {
    bx((a0 + a1) / 2, B / 2, a1 - a0, 2.6, E + R - 0.1, E + R + 0.35, 0xb9c4cc, { rc: 0x9fb4c2 });
    for (let a = a0 + 0.5; a < a1; a += 2) bx(a, B / 2, 0.15, 2.7, E + R + 0.35, E + R + 0.45, 0xe9ebea);
    for (const b of [B / 2 - 3.2, B / 2 + 3.2]) for (let a = a0; a < a1; a += 1.5) { bx(a, b, 0.8, 1.7, roofZ(b) - 0.1, roofZ(b) + 0.55, 0xd5d8da); if (Math.round(a) % 3 === 0) s.rod(q(a, b - 0.6), z + roofZ(b) + 0.85, q(a, b + 0.6), z + roofZ(b) + 0.85, 0.25, 0xeef0f0); }
  }
  for (const [a, b] of [[4, 4.6], [13, 3.8], [21, 4.2], [46, 3.9], [55, 4.4], [8, 17], [18, 16.8], [48, 17.2], [58, 16.6]]) bx(a, b, 1.6, 1.1, roofZ(b) - 0.2, roofZ(b) + 0.7, 0xe2e4e5);
  // the low wing before it under a flat maroon roof, its foot glazed
  s.prism(ccw([q(-7.6, -0.4), q(0, -0.4), q(0, B + 0.4), q(-7.6, B + 0.4)]), z - 0.6, z + 4.1, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: W, rc: 0x70474d });
  for (let b = 2; b < B - 1; b += 3.1) pane(q(-7.69, b), v, 2.4, 0.2, 3, 400 + Math.round(b), 0.8);
  // the service porch along the west side, under a strip of maroon
  bx(16, -2.2, 24, 3, 3, 3.3, W, { rc: MAROON2 });
  for (let a = 5; a <= 28; a += 4.6) s.rod(q(a, -3.5), z, q(a, -3.5), z + 3, 0.1, 0xe9e2d4);
}

/** The restaurant's terrace before the hotel: a pale awning roof with a fretted white border on slim posts, the dark tables under and before it. */
function terrace(s: Stage) {
  const u: P = [0.925, 0.377], n: P = [-0.377, 0.925], c: P = [23460.2, 12046.4]; if (!s.on(c)) return;
  const z = s.heightAt(...c), q = (i: number, j: number): P => [c[0] + u[0] * i + n[0] * j, c[1] + u[1] * i + n[1] * j];
  s.prism(ccw([q(-10.6, -2.6), q(10.6, -2.6), q(10.6, 7), q(-10.6, 7)]), z + 3.5, z + 3.75, { roof: Roof.PLAIN, wc: 0xf4f1ea, rc: 0xe9e1cd, airy: true });
  for (const j of [-2.4, 2.2, 6.8]) for (const i of [-10.4, -5.2, 0, 5.2, 10.4]) s.rod(q(i, j), z, q(i, j), z + 3.55, 0.11, 0xf4f1ea);
  // the fret along the open sides, seams in the cloth
  for (let i = -10; i <= 10; i += 1.1) s.box(...q(i, -2.66), u, 0.5, 0.14, z + 2.95, z + 3.5, plain(0xf6f0e0, 0xf6f0e0, { airy: true }));
  for (let i = -5.3; i <= 5.4; i += 5.3) s.box(...q(i, 2.2), n, 9.4, 0.22, z + 3.75, z + 3.82, plain(0xf8f4ea));
  for (const e of [-1, 1]) s.box(...q(e * 8.8, 4.8), u, 3.4, 4, z + 3.75, z + 3.95, plain(0xd9d3c6, 0xb9aa9a));
  // tables in rows out in the open towards the pool
  for (let j = -6.6; j <= -3.5; j += 2.7) for (let i = -8; i <= 9.2; i += 2.6) { const p = q(i, j); if (hash(Math.round(p[0] * 3), Math.round(p[1] * 3), 4121) < 0.86) s.table(p, 0x5d4636, 0.39, 0x3b3330); }
}

/** The gate house over the drive: the booth on the left, coupled columns on the right, a heavy white cornice banded in terracotta, a maroon
 * flat roof; the sign on its pillar beside it and the flags. */
function gate(s: Stage) {
  const u: P = [1, 0], y = 12008.8; if (!s.on([23459.5, y])) return;
  const z = s.heightAt(23459.5, y), W = 0xf4efe4, TERRA = 0xc07a55, GOLD = 0xc3a66c;
  const bx = (x: number, yy: number, l: number, d: number, zb: number, zt: number, c: number, o: Parameters<Stage["box"]>[7] = {}) => s.box(x, yy, u, l, d, z + zb, z + zt, { wc: c, rc: c, ...o });
  // the booth
  bx(23455.1, y, 3.4, 3.6, -0.4, 5.4, W);
  bx(23455.1, y - 1.84, 3.2, 0.12, 0.9, 3.6, 0x8aa6ba, { airy: true, neon: 0xffd48a }); for (const e of [-0.8, 0, 0.8]) bx(23455.1 + e, y - 1.86, 0.18, 0.14, 0.9, 3.6, W, { airy: true });
  bx(23455.1, y - 1.86, 3.5, 0.16, 0, 0.7, TERRA, { airy: true }); bx(23455.1, y - 1.86, 3.5, 0.16, 3.9, 4.4, TERRA, { airy: true });
  // two columns on the right, a second pair behind
  for (const yy of [y - 1.5, y + 1.5]) for (const x of [23463.4, 23464.7]) { s.turn(x, yy, [[z, 0.55], [z + 1.1, 0.55], [z + 1.15, 0.34], [z + 5, 0.3], [z + 5.4, 0.52]], W); s.turn(x, yy, [[z + 4.7, 0.38], [z + 5.05, 0.46]], GOLD); }
  // the arch: stepped shoulders under the beam
  for (let k = 0; k < 4; k++) for (const [x, e] of [[23456.8, 1], [23462.8, -1]]) bx(x + e * k * 0.55, y - 1.6, 0.6, 0.4, 5.4 - (4 - k) * 0.34, 5.5, W);
  // the entablature: a frieze with terracotta squares, a cornice, a row of gilded consoles, the eaves and the flat maroon roof
  bx(23459.6, y, 12.4, 3.8, 5.4, 6.9, W);
  bx(23459.6, y - 1.96, 12.4, 0.12, 5.75, 6.55, TERRA, { airy: true });
  for (let x = 23453.8; x < 23465.6; x += 0.95) bx(x, y - 2.06, 0.4, 0.14, 5.9, 6.4, W, { airy: true });
  bx(23459.6, y, 13.2, 4.4, 6.9, 7.3, W);
  for (let x = 23453.8; x < 23465.6; x += 1.5) bx(x, y - 2, 0.5, 0.35, 7.3, 8.3, TERRA);
  bx(23459.6, y, 12.4, 3.8, 7.3, 8.3, W);
  bx(23459.6, y, 13.6, 4.6, 8.3, 8.7, W, { neon: 0xffc890 });
  bx(23459.6, y + 0.2, 11.8, 3.4, 8.7, 8.85, MAROON);
  // the sign: a grey pillar, the round blue board with the name, a blue fin beside it
  const x = 23467.4, ys = 12006.2;
  bx(x + 0.5, ys, 1, 0.8, 0, 7, 0x9a9da0); bx(x + 1.6, ys, 1.4, 0.3, 4.4, 6.8, 0x2f64a8);
  for (let k = 0; k < 9; k++) { const t = (k + 0.5) / 9, half = 2.2 * Math.sqrt(1 - (2 * t - 1) ** 2); bx(x, ys - 0.5, half * 2, 0.3, 4.3 + k * 0.42, 4.72 + k * 0.42, 0x2f7fae, { neon: 0x3f8fd0 }); }
  s.board(x, ys - 0.7, z + 6.3, "MAYA", 1, 0xffffff, 0x2f7fae, true); s.board(x, ys - 0.72, z + 4.95, "WORLD", 1, 0xffffff, 0x2f7fae, true);
  s.flags([[23471, 12006.4], [23479, 12006.6]], 6, [0xf4f4f0, 0xd0342c, 0x2f5f9e]);
}

/** The white wall with its iron railing along the street. */
function wall(s: Stage, l: P[]) {
  walk(l, 3.2, 0, (x, y, dx, dy) => {
    if (!s.on([x, y])) return;
    const z = s.heightAt(x, y), mid: P = [x + dx * 1.6, y + dy * 1.6];
    s.box(...mid, [dx, dy], 3.2, 0.35, z - 0.4, z + 1.15, plain(0xf2efe8));
    s.box(x, y, [dx, dy], 0.55, 0.55, z, z + 2.35, plain(0xf6f4ee, 0xdedbd2));
    s.rod([x, y], z + 1.95, [x + dx * 3.2, y + dy * 3.2], z + 1.95, 0.08, 0xd8d8d4);
    for (let k = 0.55; k < 3; k += 0.42) s.rod([x + dx * k, y + dy * k], z + 1.15, [x + dx * k, y + dy * k], z + 2.05, 0.05, 0xd8d8d4);
  });
}

/** The open theatre's steps of seats before its stage, blue and white. */
function theatre(s: Stage) {
  const c: P = [23397.5, 12155]; if (!s.on(c)) return;
  const z = s.heightAt(...c);
  for (let k = 0; k < 7; k++) {
    const r0 = 2.6 + k * 1.3, out = arc(c, r0 + 1.3, 135, 215, 10), inner = arc(c, r0, 135, 215, 10);
    for (let i = 0; i < 10; i++) s.prism(ccw([inner[i], inner[i + 1], out[i + 1], out[i]]), z - 0.5, z + 0.35 + k * 0.36, plain(0xeceae4, i % 3 === 1 ? 0x6f9fd0 : k % 2 ? 0xf6f4ee : 0xdcd9d2));
  }
  s.box(23397, 12155, [0, 1], 6.4, 1.6, z, z + 0.6, plain(0xb99a74, 0xc9ab84));
  s.box(23398, 12155, [0, 1], 7, 0.3, z, z + 3.2, plain(0xf4f1ea, MAROON));
}

/** The children's water slides on their white stair tower: a blue and white tube going round, two open lanes in colours. */
function slides(s: Stage) {
  const q: P = [23390.5, 12110]; if (!s.on(q)) return;
  s.tower(q, [0.92, -0.39], 3.2, 4.6, 0, 0xf2f0ea);
  s.tower([23393.4, 12104.2], [0.92, -0.39], 2.4, 3.2, 0, 0xf2f0ea);
  for (const [i, c] of [0x2f7fc8, 0xf4f4f0].entries()) s.slide(s.coil([23396, 12108.5], 4.6 - i * 0.04, 150, -0.75, 5.2, 1.6), c, 1.1, true);
  for (let k = 0; k < 9; k += 2) { const t = k / 9, a = ((150 - t * 270) * Math.PI) / 180, b = ((150 - (t + 1 / 9) * 270) * Math.PI) / 180, z = s.heightAt(...q); s.add({ k: "limb", from: [23396 + Math.cos(a) * 4.6, 12108.5 + Math.sin(a) * 4.6, z + 5.75 - t * 3.6], to: [23396 + Math.cos(b) * 4.6, 12108.5 + Math.sin(b) * 4.6, z + 5.75 - (t + 1 / 9) * 3.6], r0: 0.6, r1: 0.6, c: 0xf4f4f0 }); }
  s.slide([[23391.5, 12107], [23393, 12101.5, 3], [23398.5, 12101.5, 1.2], [23402.5, 12106.5, 0.2]].map((p, i): [number, number, number] => [p[0], p[1], i ? p[2]! : 4.2]), 0x9a58b0, 1.2);
  s.slide([[23392.5, 12106.5, 4], [23395.8, 12102.6, 2.8], [23400, 12104, 1], [23402, 12109, 0.2]], 0x58b848, 1.2);
}

/** Every building's plan, for keeping trees out of them. */
const around = (x: number, y: number, a: number, w: number, d: number): P[] => { const u: P = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; return rect([x - u[1] * d / 2, y + u[0] * d / 2], u, w, d); };
const TAKEN: P[][] = [
  ...[...WEST, ...EAST].map(([x, y, a]) => around(x, y - 1.5, a, 12.6, 12)),
  ...LARGE.map(([x, y, a, two]) => around(x, y - 1, a, two ? 21.6 : 12, 11)),
  ...BLOCKS.map(([x, y, a]) => rect([x, y], [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)], 17, 11)),
  [[23443, 12053], [23467.5, 12063], [23442, 12132], [23417, 12121]], LAP_DECK, rect([23460.5, 12046], [0.925, 0.377], 23, 16), WEST_DECK, EAST_DECK, POOL_B, SLIDE_DECK,
  rect(COURT, COURT_U, 29, 17), rect([23393, 12155], [1, 0], 18, 22), rect(GAZEBO, [1, 0], 10, 10), rect([23431.5, 12159.5], [0.37, -0.93], 40, 8), rect([23443.5, 12163], [0.22, -0.975], 33, 7),
  ...HOUSES.map(h => h[0]), rect([23459.6, 12009], [1, 0], 14, 7),
];

export const sarp: Resort = {
  name: "sarp", zone: ZONES.sarp,
  courts: [{ kind: "tennis", at: COURT, u: COURT_U, l: 28, w: 16, round: C.BARK, inner: C.CLAY, fence: 4 }],
  palms: [
    // among the white villas and along their lane
    [23451, 12108], [23456, 12097], [23478.5, 12112.5], [23489, 12117.5], [23466.5, 12081], [23497, 12092], [23492, 12071], [23486.5, 12057.5], [23495.5, 12055], [23509, 12069], [23505, 12078.5], [23514, 12055], [23491, 12042], [23499, 12040.5], [23519.5, 12041], [23483, 12023], [23508, 12024], [23527, 12022], [23545, 12027], [23524, 12084], [23512, 12101], [23475, 12135], [23530, 12066],
    // among the yellow ones
    [23357, 12128.5], [23353, 12117], [23355, 12075], [23367, 12080], [23350, 12043], [23377, 12128], [23384, 12104], [23390, 12090], [23369, 12037], [23393, 12041], [23374.5, 12022], [23397, 12022],
    // by the hotel's pools
    [23425.5, 12093], [23427.5, 12087], [23409, 12068], [23455, 12014], [23486, 12031],
  ],
  lamps: [
    [[23461, 12016], [23444, 12060], [23422, 12112]], [[23558, 12015], [23508, 12133]],
    // along the gardens' paths
    [[23327, 12113], [23345, 12055], [23362, 12019]], [[23378, 12118], [23396, 12075], [23418, 12021]], [[23466, 12110], [23494, 12028]], [[23490, 12116], [23528, 12022]], [[23450, 12150], [23495, 12146]],
  ],
  ground(g) {
    const zone = ZONES.sarp;
    g.paint(zone, C.LAWN);
    // the rough green outside the walls in the west and north, the dirt along the north road and by the old field
    g.paint([[23304, 12170], [23318, 12100], [23335, 12040], [23348, 12004], [23357, 12004], [23364, 12018], [23350, 12045], [23341, 12065], [23331, 12095], [23322, 12128], [23318, 12142], [23316, 12172]], C.GARDEN);
    g.paint([[23316, 12142], [23360, 12142], [23366, 12172], [23316, 12172]], C.LAWN);
    g.paint([[23300, 12171], [23350, 12174], [23398, 12175], [23398, 12182], [23360, 12183], [23300, 12180]], C.EARTH);
    g.paint([[23350, 12183], [23520, 12182], [23520, 12190], [23350, 12190]], C.GARDEN);
    g.way([[23304, 12170], [23318, 12176]], 5, C.EARTH);
    // the east's rubble north of the lane, the garden with the gazebo
    g.paint([[23494, 12150], [23506, 12150], [23518, 12160], [23515, 12183], [23496, 12182]], C.SOIL);
    g.paint([[23506, 12128], [23520, 12122], [23528, 12128], [23522, 12148], [23508, 12150]], C.EARTH);
    // pavement of red brick along the street, the kerb strip before the walls
    g.paint([[23340, 12000], [23590, 12000], [23590, 12007.4], [23440, 12006.2], [23340, 12006]], C.BRICKS);
    g.paint([[23340, 12000], [23394, 12000], [23394, 12006.5], [23340, 12006]], C.SOIL);
    // drive, lane and paths
    g.way(DRIVE, 6, C.CONCRETE); g.way(EAST_LANE, 4.6, C.CONCRETE);
    g.way([[23463, 12004], [23494, 12030], [23458, 12108], [23449, 12130], [23463, 12138], [23498, 12143]], 2.2, C.PATH);
    g.way([[23449, 12131], [23414, 12124]], 3.4, C.CONCRETE);
    g.way(WEST_PATH, 1.8, C.PATH);
    // paths before each row of villas, stepping stones up the middle of the gardens
    for (const [x, y, a] of [...WEST, ...EAST]) { const u: P = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; g.way([[x - u[0] * 7.4 + u[1] * 3, y - u[1] * 7.4 - u[0] * 3], [x + u[0] * 7.4 + u[1] * 3, y + u[1] * 7.4 - u[0] * 3]], 1.1, C.PATH); g.way([[x, y - 0.5], [x + u[1] * 3, y - u[0] * 3]], 1.3, C.PAVE); }
    for (const [x, y, a] of LARGE) { const u: P = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; g.way([[x - u[0] * 10 + u[1] * 2.6, y - u[1] * 10 - u[0] * 2.6], [x + u[0] * 10 + u[1] * 2.6, y + u[1] * 10 - u[0] * 2.6]], 2.6, C.PAVERS); }
    // the hotel's forecourt and parking north of it, its yard round the pergola
    g.paint([[23399, 12128], [23417, 12120], [23421, 12128.5], [23441, 12137], [23447, 12134], [23450, 12146], [23438, 12150], [23424, 12138], [23406, 12142]], C.CONCRETE);
    g.paint([[23438, 12134], [23448, 12132], [23452, 12141], [23505, 12148], [23503, 12144], [23450, 12131]], C.PATH);
    g.paint([[23446, 12040], [23470, 12049], [23466, 12061], [23442, 12052]], C.PLAZA);
    // pools: decks of pale stone, water with a rim; the lap pool's lane lines
    g.paint(WEST_DECK, C.PAVE); g.paint(EAST_DECK, C.PAVE); g.paint(LAP_DECK, C.PLAZA);
    g.paint([[23405, 12089], [23415, 12093.5], [23428, 12075], [23421, 12068], [23413, 12069]], C.PLAZA);
    g.paint(SLIDE_DECK, C.PLAZA);
    for (const [p, c] of [[WEST_POOL, C.WATER], [EAST_POOL, C.HARD], [EAST_SHALLOW, C.AZURE], [LAP_POOL, C.WATER], [POOL_B, C.WATER], [KIDS_POOL, C.WATER]] as [P[], number][]) { g.ring(ccw(p), 0.9, C.RIM); g.paint(ccw(p), c); }
    const at = (i: number, j: number): P => { const [a, b, , d] = LAP_POOL; return [a[0] + (b[0] - a[0]) * i + (d[0] - a[0]) * j, a[1] + (b[1] - a[1]) * i + (d[1] - a[1]) * j]; };
    g.ring([at(0.22, 0.13), at(0.78, 0.13), at(0.78, 0.87), at(0.22, 0.87)], 0.4, C.COBALT); g.way([at(0.5, 0.33), at(0.5, 0.67)], 0.6, C.COBALT);
    g.ring([[23402.4, 12116], [23405.4, 12109.6], [23408.4, 12111], [23405.4, 12117.4]], 0.35, C.COBALT);
    // the round basins
    for (const [p, r, c] of [[[23354.4, 12102.8], 2.3, C.PAVERS], [[23472.6, 12008.8], 1.8, C.AZURE]] as [P, number, number][]) { g.paint(arc(p, r + 0.6, 0, 340, 16), C.RIM); g.paint(arc(p, r, 0, 340, 16), c); }
    // the round bed on the blocks' lawn
    g.paint(arc([23428, 12013.5], 2.2, 0, 340, 12), C.BEDS);
    g.way([[23411, 12069], [23417, 12058], [23427, 12022], [23433, 12012]], 1.4, C.PAVE);
  },
  shapes(s) {
    const { box, rod, heightAt, on, canopy, slats, car, person, crowd, hedge, lounger, parasol, board, table } = s;
    for (const [i, [x, y, a]] of WEST.entries()) villa(s, [x, y], a, hash(i, 4201) < 0.18 ? { ...YELLOW, tile: OLD_TILES } : YELLOW, 4200 + i);
    for (const [i, [x, y, a]] of EAST.entries()) villa(s, [x, y], a, hash(i, 4301) < 0.22 ? { ...WHITE, tile: OLD_TILES } : WHITE, 4300 + i);
    // the old little house between the two yellow columns, and its garden
    villa(s, [23347.6, 12130], -6, CREAM, 4399, 8);
    // the large villas: two side by side with a lower porch between them
    for (const [i, [x, y, a, two]] of LARGE.entries()) {
      const u: P = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
      for (const e of two ? [-1, 1] : [0]) villa(s, [x + u[0] * e * 5.6, y + u[1] * e * 5.6], a, CREAM, 4400 + i * 2 + (e > 0 ? 1 : 0), two ? 10 : 11);
      if (two && on([x, y])) { const z = heightAt(x, y); s.prism(ccw(rect([x - u[1] * 3.4, y + u[0] * 3.4], u, 3.4, 5.6)), z - 0.5, z + 4.4, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.4, wc: CREAM.wall, rc: CREAM.tile[0] }); }
    }
    for (const [i, [x, y, a]] of BLOCKS.entries()) block(s, [x, y], a, 4500 + i);
    hotel(s); terrace(s); gate(s); theatre(s); slides(s);

    // old houses, sheds, huts
    for (const [p, h, wc, rc, rise] of HOUSES) {
      const q = ccw(p); if (!on(q[0])) continue;
      const z = heightAt(...q[0]);
      s.prism(q, z - 0.6, z + h, { wall: Wall.PLAIN, roof: rise ? Roof.HIP : Roof.PLAIN, slope: rise, wc, rc });
      const u = unit(p[0], p[1]); if (u[0] > 0.1) for (let t = 1.4; t < Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) - 1; t += 2.6) box(p[0][0] + u[0] * t + u[1] * 0.1, p[0][1] + u[1] * t - u[0] * 0.1, u, 1.1, 0.14, z + 0.8, z + 2.1, plain(GLASS, GLASS, { airy: true }));
    }
    // the white skylights of the bar, the four panels of the grey house
    if (on([23398, 12126])) for (const [x, y] of [[23394.6, 12125.6], [23399, 12127.6], [23397.2, 12122.4], [23401.6, 12124.4]]) box(x, y, [0.91, 0.42], 2.4, 2.4, heightAt(x, y) + 3.6, heightAt(x, y) + 4.5, plain(0xf4f4f0));
    for (let k = 0; k < 4; k++) { const x = 23510.4 + k * 1.5, y = 12141 + k * 0.6; if (on([x, y])) box(x, y, [0.92, 0.39], 1.2, 2.6, heightAt(x, y) + 4.3, heightAt(x, y) + 4.55, plain(SOLAR)); }
    // the corrugated shed's ribs
    for (let x = 23358.5; x < 23392; x += 1.2) if (on([x, 12008])) box(x, 12007.2 + (x - 23357) * 0.04, [0.04, 1], 3.8, 0.18, heightAt(x, 12008) + 2.55, heightAt(x, 12008) + 2.75, plain(0x777a7e));

    // the white long shed and the maroon roof over parked cars, east of the court
    canopy(ccw([[23437, 12178], [23442.4, 12179.2], [23449.6, 12148.6], [23444.2, 12147.4]]), 3, 0xf1f0ec);
    canopy(ccw([[23422, 12177.4], [23425.8, 12178.8], [23441.2, 12141.4], [23437.4, 12139.9]]), 2.6, 0x8c5052);
    // the striped loungers put by along the court
    for (let k = 0; k < 14; k++) { const t = k / 14, x = 23428 + 11.5 * t, y = 12172.5 - 27.5 * t; if (on([x, y])) box(x, y, [0.92, 0.385], 2, 1.3, heightAt(x, y), heightAt(x, y) + 0.7, plain(k % 2 ? 0x5f8fc4 : 0xf4f4f0)); }
    // the steel pergola with cars under it at the hotel's north end
    slats(ccw([[23423.4, 12145.6], [23433, 12149.4], [23436, 12141.8], [23426.4, 12138]]), 3, 0xd5d8da, 1.4);
    for (const [x, y, k] of [[23426.5, 12142.3, 1], [23430.5, 12143.9, 2], [23428.5, 12133.5, 3], [23433, 12135.2, 4]]) car(x, y, [-0.37, 0.93], 4600 + k);
    // the basketball hoops at the court's two ends
    for (const e of [-1, 1]) { const q: P = [COURT[0] + COURT_U[0] * e * 13.4, COURT[1] + COURT_U[1] * e * 13.4]; if (on(q)) { const z = heightAt(...q); rod(q, z, q, z + 3.6, 0.13, 0x3a4350); box(...q, [COURT_U[1], -COURT_U[0]], 1.8, 0.14, z + 3, z + 4.1, plain(0xf4f4f0)); } }

    // the gazebo: an octagon of posts under a tiled roof
    if (on(GAZEBO)) {
      const z = heightAt(...GAZEBO), ring = arc(GAZEBO, 4.6, 22, 337, 7);
      s.prism(ccw(ring), z - 0.4, z + 0.35, plain(0xcfc3ad, 0xd9cdb8));
      for (const p of ring) rod(p, z, p, z + 3, 0.16, 0x8a5a3c);
      s.prism(ccw(arc(GAZEBO, 5.1, 22, 337, 7)), z + 2.9, z + 3.15, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.5, wc: 0x7a4a34, rc: 0xb2604a });
      s.turn(...GAZEBO, [[z + 5.5, 0.5], [z + 6.2, 0.08]], 0x8c4436);
    }
    // the dark green cover on the white estate's pool, as it lies in autumn 2026
    if (on(EAST_POOL[0])) { const z = heightAt(...EAST_POOL[0]); s.prism(ccw(EAST_POOL), z - 0.3, z + 0.08, plain(0x25604a, 0x25604a, { airy: true })); }
    // the goal left on the old field
    if (on([23352, 12160])) { const z = heightAt(23352, 12160); for (const x of [23348.5, 23355.8]) { rod([x, 12160], z, [x, 12160], z + 2.3, 0.11, 0xf4f4f0); rod([x, 12162], z, [x, 12160], z + 2.3, 0.07, 0xf4f4f0); } rod([23348.5, 12160], z + 2.3, [23355.8, 12160], z + 2.3, 0.11, 0xf4f4f0); }
    // the sheds and stacked things along the north wall
    for (const [x, y, l, w, h, c] of [[23379, 12173, 8, 3, 2.2, 0xd9d3c4], [23387.5, 12170.5, 5, 4, 1.4, 0xf1efe8], [23368.5, 12174, 3.4, 4, 2.6, 0x8a7d70], [23410, 12176.5, 6, 2.4, 1.3, 0xcac6bc], [23346, 12172, 3, 3, 2.4, 0x7d5a46]]) if (on([x, y])) box(x, y, [1, 0.06], l, w, heightAt(x, y) - 0.2, heightAt(x, y) + h, plain(c, c));
    // vehicles: along the north verge, on the drive, a white van by the gate, one in the lane
    for (const [x, y, ux, uy, k] of [[23413.5, 12179.5, 1, 0.05, 1], [23428, 12180.5, 1, 0.05, 2], [23401.5, 12160.5, -0.3, 0.95, 3], [23457.4, 12019.5, -0.36, 0.93, 4], [23432, 12083, -0.39, 0.92, 5], [23524.5, 12102, -0.37, 0.93, 6]]) if (on([x, y])) car(x, y, unit([0, 0], [ux, uy]), 4650 + k);

    // the walls: along the street before the hotel, round the yellow estate
    wall(s, [[23421, 12006.2], [23453.2, 12006.4]]); wall(s, [[23470, 12005.6], [23496, 12006.2]]);
    wall(s, [[23423.5, 12014], [23416.5, 12033], [23394.5, 12088], [23381.5, 12121]]);
    wall(s, [[23322.5, 12129], [23331, 12095], [23341, 12065], [23350, 12045], [23359, 12027], [23364, 12014.5]]);
    wall(s, [[23364, 12013.5], [23421.5, 12013]]);
    wall(s, [[23394, 12179.5], [23382, 12180.4], [23350, 12177]]); wall(s, [[23400, 12182], [23515, 12182.5]]);
    // hedges: ivy before both estates and along the middle lane, clipped ones round the large villas
    hedge([[23362, 12008.6], [23421, 12008.4]], 0.9, 1.5, 4701); hedge([[23497, 12007.8], [23551, 12008.2]], 0.9, 1.7, 4702);
    hedge([[23541, 12040.5], [23518, 12097], [23501.6, 12137]], 0.8, 1.6, 4703); hedge([[23499, 12143.5], [23463, 12136], [23452, 12133]], 0.7, 1.4, 4704);
    hedge([[23562, 12024], [23571.5, 12050], [23558, 12092], [23541, 12122], [23525, 12131]], 1, 2.2, 4705);
    hedge([[23346, 12114], [23356, 12082.5], [23372.5, 12084]], 0.6, 1.2, 4706);
    // the gate of the white estate with its red name board
    if (on([23492, 12006])) {
      const z = heightAt(23492, 12006);
      for (const x of [23488.6, 23495.4]) rod([x, 12005.8], z, [x, 12005.8], z + 4, 0.16, 0x33373c);
      for (let x = 23489; x < 23495.4; x += 0.6) rod([x, 12005.6], z, [x, 12005.6], z + 2.2, 0.05, 0x33373c);
      rod([23488.6, 12005.6], z + 2.2, [23495.4, 12005.6], z + 2.2, 0.08, 0x33373c);
      board(23492, 12005.4, z + 2.7, "ORKUM SITESI", 1, 0xffffff, 0xc4322b);
    }
    // the yellow estate's pool: pergola at its head, the little pump house, loungers and straw parasols
    slats(ccw([[23346.4, 12113.2], [23358, 12112.6], [23356.8, 12116.4], [23345.4, 12117]]), 2.6, 0xe9dfca, 1.2);
    if (on([23361, 12085])) box(23361, 12085.2, [1, 0.05], 4, 2.2, heightAt(23361, 12085), heightAt(23361, 12085) + 2.2, plain(0xf1ede2, 0xe9e5da));
    for (let k = 0; k < 5; k++) lounger([23350 + k * 1.3, 12103 - k * 3.6], [0.92, 0.39]);
    // the white estate's pool
    for (let k = 0; k < 4; k++) lounger([23497 - k * 2.3, 12083.5 - k * 1], [0.4, -0.92]);
    // the pool among the hotel's lawns: a shade roof along its east side
    canopy(ccw([[23421.6, 12088.8], [23424.6, 12090], [23429, 12079], [23426, 12077.8]]), 2.5, 0xf1e8d6);
    for (let k = 0; k < 5; k++) lounger([23408.4 + k * 2.1, 12085.6 - k * 4], [0.92, 0.39]);
    for (const q of [[23409, 12081], [23413, 12071.5]] as P[]) parasol(q, 0xf6f3ea, 1.4);
    // the shade roof south of the children's pool and loungers round it
    slats(ccw([[23397, 12096.5], [23413, 12103], [23411.8, 12106.2], [23395.8, 12099.8]]), 2.8, 0xf4f1ea, 1.1);
    for (let k = 0; k < 6; k++) lounger([23398.6 + k * 2.4, 12098.6 + k * 0.98], [-0.39, 0.92]);
    for (const q of [[23397, 12119], [23411, 12117]] as P[]) parasol(q, 0x3f6fae, 1.4);
    // loungers in rows either side of the lap pool, a few parasols
    for (let k = 0; k < 14; k++) lounger([23480 - k * 1.45, 12019.4 + k * 1.45 * 1.7 - 2], [0.944, 0.33]);
    for (let k = 0; k < 9; k++) lounger([23462.8 - k * 1.05, 12016.4 + k * 2.55], [-0.944, -0.33], 0xe9e2d4);
    for (const q of [[23479, 12029], [23474.6, 12039.6], [23458.6, 12026]] as P[]) parasol(q, 0xfaf7f0, 1.3);
    // chairs before the booth of the bar and by the theatre
    for (let k = 0; k < 8; k++) { const x = 23408.5 + (k % 4) * 2.2, y = 12128.5 - Math.floor(k / 4) * 2.4 + (k % 4) * 0.9; table([x, y], 0xf4f1ea, k * 0.8, 0x8a5a3c); }
    // swimmers, people on the decks
    for (const [x, y] of [[23464, 12027], [23470, 12019], [23473, 12024.5], [23416, 12082], [23405, 12113], [23362, 12094]]) if (on([x, y])) s.turn(x, y, [[heightAt(x, y), 0.34], [heightAt(x, y) + 0.4, 0.2]], 0x8a5a40);
    crowd(LAP_DECK, 14, 4801); crowd(SLIDE_DECK, 6, 4802); crowd([[23448, 12040], [23470, 12049], [23466, 12056], [23446, 12048]], 8, 4803); crowd(WEST_DECK, 3, 4804);
    for (const [x, y, k] of [[23459, 12003.5, 1], [23492.5, 12004, 2], [23442, 12062, 3], [23418, 12117, 4], [23521, 12090, 5], [23404, 12045, 6], [23351, 12068, 7]]) if (on([x, y])) person(x, y, 4820 + k);
  },
  tree(x, y, r, k) {
    if (TAKEN.some(p => inside(p, x, y))) return null;
    if ([DRIVE, EAST_LANE].some(l => l.some((a, i) => { const b = l[i + 1]; if (!b) return false; const ex = b[0] - a[0], ey = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey))); return Math.hypot(x - a[0] - ex * t, y - a[1] - ey * t) < 3; }))) return null;
    if (y > 12141 && y < 12175 && x > 23316 && x < 23358) return null;
    // the north: tall gums and pines; in the estates mostly small garden trees with palms among them
    if (y > 12140) return k < 0.45 ? "pine" : "leaf";
    if (x < 23340 || y < 12014) return k < 0.3 ? "pine" : "leaf";
    if (r < 1.6) return "bush";
    return k < 0.14 ? "palm" : k < 0.3 ? "cypress" : k < 0.55 ? "bush" : "leaf";
  },
};
