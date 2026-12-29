// The Land of Legends' southern car park at the junction of Atatürk and Çamlık Caddesi, measured from the satellite pictures of 2026 (autumn)
// and Street View (February 2024: the iron fence and its hedge, the clipped cones, the black double lanterns, the billboards on the verge).
// Slanting aisles with striped walks, a planted spine, a row of marked bays along the north-east, the west corner's gate huts, the plant house with its
// rows of air handlers and water tanks in the south-west with its walled yard below, and on the corner the park's great picture sign.
import { arc, type Ground, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import { CP, type P, PPM } from "../geo.ts";
import { walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { parkKit } from "./kit.ts";
import { ZONES } from "./zones.ts";

/** The paving of the car park. */
const PAVED: P[] = [[23872, 12170], [23893, 12192], [23918, 12228], [23925, 12221], [23926, 12212], [23936, 12205], [23966.6, 12146], [23968.4, 12136], [23964.5, 12126], [23971.5, 12118], [23962, 12098], [23950, 12073], [23944, 12064], [23935, 12058.5], [23929, 12069], [23921, 12088], [23914, 12101], [23904, 12114], [23893, 12137], [23878, 12166]];
/** The grass island at the spine's south end, and the lawn at the south tip. */
const ISLAND: P[] = [[23951.7, 12114], [23957.7, 12116.3], [23960.3, 12110], [23959.7, 12104], [23956.3, 12096.7], [23951.7, 12101], [23947, 12108], [23948.3, 12112.7]];
const TIP: P[] = [[23935, 12058.5], [23945, 12064.5], [23950, 12062.5], [23943, 12045], [23936, 12048]];
/** The walled yard of pumps and tanks south of the plant house. */
const YARD: P[] = [[23907.7, 12056.7], [23923.7, 12062], [23937.7, 12038], [23929, 12031.5], [23919, 12040]];
/** The iron fence with its hedge, from the north gate round to the south tip. */
const FENCE: P[] = [[23934.5, 12212], [23940, 12205.5], [23953, 12182], [23966, 12158], [23973, 12146], [23973.3, 12131], [23972, 12117], [23966, 12101], [23957, 12081], [23950, 12065], [23944, 12047]];
/** The pavement's outer edge, just inside the kerb of the two streets. */
const KERB: P[] = [[23926, 12220.5], [23945, 12204.3], [23984.4, 12140], [23984.4, 12115.4], [23950.2, 12063.2]];

/** A striped walk from `a` to `b`, `w` wide: pale bars across it. */
function striped(g: Ground, a: P, b: P, w: number) {
  const u = unit(a, b), n: P = [-u[1] * (w / 2), u[0] * (w / 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let d = 0; d < l; d += 1.5) { const p: P = [a[0] + u[0] * d, a[1] + u[1] * d], q: P = [p[0] + u[0] * 0.85, p[1] + u[1] * 0.85]; g.paint([[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]], [q[0] - n[0], q[1] - n[1]], [p[0] - n[0], p[1] - n[1]]], C.PATH); }
}

function ground(g: Ground) {
  g.paint(ZONES.southlot, C.MOWN);
  g.paint(PAVED, C.YARD);
  // the north-east row of bays, on darker tar, white lines off both of its kerbs
  g.paint([[23921.5, 12195], [23936, 12204], [23966.4, 12146], [23958, 12131]], C.SHOULDER);
  const a: P = [23935, 12202.5], b: P = [23965.5, 12145], u = unit(a, b), n: P = [-u[1], u[0]], sw: P = n[0] < 0 ? n : [-n[0], -n[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let d = 2; d < l; d += 2.7) { const p: P = [a[0] + u[0] * d, a[1] + u[1] * d]; g.way([[p[0] + sw[0] * 0.6, p[1] + sw[1] * 0.6], [p[0] + sw[0] * 5.4, p[1] + sw[1] * 5.4]], 0.2, C.LINE); if (d > 26 && d < l - 6) g.way([[p[0] + sw[0] * 10, p[1] + sw[1] * 10], [p[0] + sw[0] * 14.2, p[1] + sw[1] * 14.2]], 0.2, C.LINE); }
  // the striped walks: down each aisle, and across the head of the lot and the gate
  striped(g, [23888.3, 12173.8], [23944.8, 12078.5], 2.6); striped(g, [23920.3, 12193.5], [23958.4, 12128.5], 2.6);
  striped(g, [23894, 12180.5], [23935.5, 12205.5], 2.8); striped(g, [23907.5, 12196.5], [23918, 12203], 4); striped(g, [23909.5, 12219], [23918, 12206], 4.4);
  // the spine between the two aisles: pale kerbs, a bed of earth, and the grass it ends in
  g.way([[23911, 12172], [23945, 12113], [23953, 12100], [23958.5, 12091]], 4.6, C.PLAZA); g.way([[23912, 12170], [23947, 12110]], 1.7, C.MOWN);
  for (let k = 0; k < 2; k++) g.way([[23913.2 - k * 5, 12165.5 - k * 3], [23945 - k * 5, 12111.5 - k * 3]], 0.25, C.LINE);
  g.paint(ISLAND, C.MOWN); g.paint(TIP, C.MOWN);
  // a white line that loops at the foot of the western aisle
  g.way([[23931.7, 12117.3], [23925, 12102], [23925, 12095.3], [23931, 12085.3], [23935.5, 12080], [23942.3, 12079.3], [23948.3, 12086.7], [23948.3, 12093], [23940, 12104]], 0.22, C.LINE);
  // the yard of the plant, the pavement along the streets with its yellow strip for the blind
  g.paint(YARD, C.APRON);
  g.way(KERB.map(([x, y]): P => [x, y]), 3.4, C.SIDEWALK);
  g.way(KERB, 0.4, C.AMBER);
}

/** A black post with two lanterns, as they stand round the lot. */
function lantern(s: Stage, q: P) {
  if (!s.on(q)) return;
  const g = s.heightAt(...q);
  s.lamp(q, 5.2);
  s.turn(...q, [[g, 0.24], [g + 0.5, 0.12], [g + 4.8, 0.1], [g + 5.6, 0.05]], 0x20242a); s.box(...q, [1, 0], 1.7, 0.12, g + 4.6, g + 4.75, plain(0x20242a));
  for (const e of [-0.8, 0.8]) { s.box(q[0] + e, q[1], [1, 0], 0.45, 0.45, g + 4.75, g + 5.3, plain(0xf3e3b0, 0x20242a, { neon: 0xffd48a })); s.box(q[0] + e, q[1], [1, 0], 0.62, 0.62, g + 5.3, g + 5.42, plain(0x20242a)); }
}

/** The park's picture sign on the corner: a painted board on a white steel frame, its sights standing out of it — the castle with its flag,
 * the striped balloon, white domes, the golden ring, the rock and the loops of a coaster. */
function billboard(s: Stage) {
  const { box, turn, rod, heightAt, on } = s, { coaster } = parkKit(s), from: P = [23975, 12147.5], to: P = [23978.4, 12122.5], u = unit(to, from), n: P = [u[1], -u[0]], l = Math.hypot(from[0] - to[0], from[1] - to[1]);
  if (!on(from) && !on(to)) return;
  const g = heightAt(...from), at = (a: number, out = 0): P => [to[0] + u[0] * a + n[0] * out, to[1] + u[1] * a + n[1] * out];
  // the frame: posts, rails and the struts that brace it from behind
  for (let a = 0.4; a < l; a += 4) { rod(at(a, -0.3), g, at(a, -0.3), g + 9, 0.16, 0xe9ebea); rod(at(a, -3.2), g, at(a, -0.4), g + 6.5, 0.13, 0xe9ebea); rod(at(a, -3.2), g, at(a, -0.4), g + 1.5, 0.1, 0xe9ebea); }
  for (const z of [1.5, 3.4, 9.2]) rod(at(0, -0.3), g + z, at(l, -0.3), g + z, 0.12, 0xe9ebea);
  // the board: the dark end with the name to the south, then sky over sea and green
  box(...at(2.8), u, 5.6, 0.5, g + 3.4, g + 8.4, plain(0x222b3a, 0xd9dcdb, { neon: 0x3a5a9a }));
  for (const [a, z, h, c] of [[5.6, 3.4, 1.2, 0x2f8fc4], [5.6, 4.6, 1.5, 0x6fa85a], [5.6, 6.1, 3, 0x8fc6e6]] as const) box(...at(a + (l - a) / 2), u, l - a, 0.5, g + z, g + z + h, plain(c, 0xf4f4f0, { neon: c }));
  for (const [z, w] of [[7, 3.4], [6, 4.2], [5, 2.6]]) box(...at(2.8, 0.3), u, w, 0.14, g + z, g + z + 0.45, plain(0xf6f6f2, 0xf6f6f2, { neon: 0xfff2cc }));
  // the castle: cream towers under blue spires, the flag on the tallest
  for (const [a, h, r] of [[12.2, 11.2, 0.7], [13.4, 13.4, 0.85], [14.7, 10.4, 0.7], [11.3, 9.6, 0.5], [15.7, 9, 0.5]]) { const q = at(a, 0.6); turn(...q, [[g + 5, r], [g + h - 2.6, r * 0.82]], 0xeee6d2); turn(...q, [[g + h - 2.6, r * 1.2], [g + h, 0.06]], 0x3f6f9e); }
  rod(at(13.4, 0.6), g + 13.4, at(13.4, 0.6), g + 15.6, 0.07, 0xd9dcdb); box(...at(13.9, 0.6), u, 1, 0.08, g + 14.7, g + 15.5, plain(0xc8372d, 0xc8372d, { airy: true }));
  // the balloon at the north end, striped blue and white, and a smaller one
  for (const [a, z, r] of [[22.8, 10.4, 1.7], [17.4, 10, 0.6]]) { const q = at(a, 0.6); s.add({ k: "lathe", x: q[0], y: q[1], prof: [[g + z - r, r * 0.25], [g + z - r * 0.4, r * 0.85], [g + z + r * 0.35, r], [g + z + r, r * 0.55], [g + z + r * 1.2, 0.08]], tex: 0, c: 0x3f7fc4, gores: [0x3f7fc4, 0xf4f4f0], seed: Math.round(a) }); rod(q, g + z - r - 1.4, q, g + z - r, 0.08, 0x8a6242); }
  // a drop tower, white domes, the golden ring, the red rock and the coaster's loop
  { const q = at(18.8, 0.7); turn(...q, [[g + 5, 0.3], [g + 12.6, 0.22]], 0xe9ebea); for (const z of [10.4, 12.6]) turn(...q, [[g + z, 1], [g + z + 0.4, 0.9], [g + z + 0.7, 0.15]], 0xd9b25a); }
  for (const [a, r] of [[16.8, 1.3], [20.6, 1.1]]) { const q = at(a, 0.7); turn(...q, [[g + 4.5, r], [g + 6.2, r]], 0xf4f2ea); turn(...q, [[g + 6.2, r], [g + 6.9, r * 0.85], [g + 7.4, r * 0.5], [g + 7.7, 0.1]], 0xa9d4ea); }
  for (const [a, z, r] of [[8.6, 7.4, 2], [9.4, 7, 1.2]]) { const ring = arc([0, 0], r, 0, 360, 14); for (let i = 0; i < 14; i++) rod(at(a + ring[i][0], 0.6), g + z + ring[i][1], at(a + ring[i + 1][0], 0.6), g + z + ring[i + 1][1], 0.2, 0xd9b25a); }
  for (const [a, h, r] of [[6.6, 7.4, 1.1], [7.8, 6, 1.4], [10.4, 5.6, 1], [21.6, 5.4, 1.2]]) turn(...at(a, 0.6), [[g + 2.8, r], [g + h - 1, r * 0.7], [g + h, r * 0.2]], 0x9a7a5a);
  coaster([3, 4.6, 6, 7.4, 9].map((a, i): [number, number, number] => [...at(a, 0.8), [6.4, 9.4, 11.4, 9.4, 6.4][i]]), { rail: 0xf4f4f0, beam: "none", gauge: 0.6, r: 0.1 });
}

function shapes(s: Stage) {
  const { box, prism, turn, rod, tree, hedge, car, coach, on, person } = s, { bar } = parkKit(s), z = 9.4;
  // lanterns first, then everything that would else stand in their light's way
  for (const q of [[23968.5, 12122], [23959, 12099], [23949, 12076], [23925.5, 12147.5], [23938.5, 12125], [23884, 12156], [23899, 12126], [23952, 12177], [23940, 12199], [23921, 12083], [23912, 12185], [23962, 12155]] as P[]) lantern(s, q);
  // floodlights at the foot of the picture sign and the billboard
  for (const q of [[23979.6, 12141], [23980.4, 12128], [23975, 12159]] as P[]) s.lamp(q, 2.4, false);
  // the few cars, set before the trees that would else stand in their way: by the spine and the west side, a few more in the bays by the gate
  for (const [i, [x, y, ux, uy, c]] of ([[23902.8, 12171.6, 0.87, 0.5, 0xf4f4f2], [23911, 12159.4, 0.87, 0.5, 0x9a2f2c], [23920.6, 12144.2, 0.87, 0.5, 0xf4f4f2], [23899.2, 12129, 0.87, 0.5, 0xf4f4f2], [23906.2, 12114.6, 0.87, 0.5, 0x8d979c], [23913.8, 12178.8, 0.87, 0.5, 0x2c333b],
    [23934.5, 12196.5, 0.87, 0.48, 0xf4f4f2], [23940.3, 12185.5, 0.87, 0.48, 0x3f5f86], [23945, 12177, 0.87, 0.48, 0xd9dcdb]] as [number, number, number, number, number][]).entries()) car(x, y, [ux, uy], 8900 + i, c);
  // the bays' white kerb blocks and the low stops at their heads
  walk([[23936, 12204.5], [23967, 12145.6], [23968.8, 12136]], 1.9, 0.9, (x, y, dx, dy) => box(x, y, [dx, dy], 1.3, 0.7, z, z + 0.3, plain(0xe9e6de, 0xf6f4ee)));
  // the fence, black iron on posts, the clipped hedge inside it
  walk(FENCE, 3, 0, (x, y, dx, dy) => { if (!on([x, y])) return; rod([x, y], z, [x, y], z + 2.2, 0.09, 0x2b3036); for (const h of [0.45, 2]) rod([x, y], z + h, [x + dx * 3, y + dy * 3], z + h, 0.06, 0x2b3036); for (const k of [0.75, 1.5, 2.25]) rod([x + dx * k, y + dy * k], z, [x + dx * k, y + dy * k], z + 2.05, 0.045, 0x3a4046); });
  hedge(FENCE.slice(1).map(([x, y]): P => [x - 1.2, y]), 0.6, 0.9, 8100);
  // the verge: clipped cones, a few young trees, concrete poles with their wires
  const cone = (q: P, h: number) => { if (on(q)) turn(...q, [[z, 0.85], [z + 0.9, 1.2], [z + h * 0.65, 0.8], [z + h, 0.12]], 0x4f7f34); };
  for (const q of [[23981.6, 12137], [23980, 12106], [23972.5, 12095], [23958.5, 12070], [23947.5, 12196], [23956.5, 12182]] as P[]) cone(q, 4.6);
  for (const [i, q] of ([[23978, 12113], [23968, 12087], [23952, 12193], [23961, 12175], [23979, 12143]] as P[]).entries()) tree(q, 1.6, "leaf", 8200 + i, 4.6);
  const poles: P[] = [[23982.5, 12146], [23983, 12118], [23968, 12091], [23953.5, 12069]];
  for (const q of poles) if (on(q)) { turn(...q, [[z, 0.28], [z + 11, 0.16]], 0x9a9a94); box(...q, [1, 0], 1.8, 0.16, z + 10.3, z + 10.5, plain(0x8d8f8a)); }
  for (let i = 0; i + 1 < poles.length; i++) for (const e of [-0.8, 0.8]) rod([poles[i][0] + e, poles[i][1]], z + 10.5, [poles[i + 1][0] + e, poles[i + 1][1]], z + 10.5, 0.03, 0x4b5058);
  billboard(s);
  // the hoardings on the corner: three framed posters on legs
  { const u = unit([23973.8, 12148.6], [23983, 12151.6]);
    for (const [i, c] of [0x2b4a8a, 0xf4f4f0, 0xf4f4f0].entries()) { const q: P = [23975.4 + u[0] * i * 3.4, 12149 + u[1] * i * 3.4]; if (!on(q)) continue; for (const e of [-1.4, 1.4]) rod([q[0] + u[0] * e, q[1] + u[1] * e], z, [q[0] + u[0] * e, q[1] + u[1] * e], z + 3.8, 0.1, 0xb9bec1); box(...q, u, 3.2, 0.24, z + 1, z + 3.7, plain(0xf4f4f0, 0xb9bec1)); box(q[0] + u[1] * 0.16, q[1] - u[0] * 0.16, u, 2.9, 0.08, z + (i ? 1.3 : 2.8), z + (i ? 2.3 : 3.5), plain(i ? 0xc8473c : c)); } }
  // the old town's billboard on two white legs
  { const q: P = [23971.8, 12164.2], u = unit([23969, 12161.6], [23975, 12167]), cell = 1.5 / PPM, rise = 1.5 / PPM / CP;
    if (on(q)) {
      for (const e of [-1.9, 1.9]) turn(q[0] + u[0] * e, q[1] + u[1] * e, [[z, 0.42], [z + 4.4, 0.36]], 0xf4f4f0);
      box(...q, u, 8.4, 0.9, z + 4.4, z + 9.6, plain(0xf4f4f0, 0xfbfbf8));
      for (const [text, at, k] of [["KADRIYE", 7.4, 1], ["OLD BAZAAR", 5.2, 0.68]] as const) box(q[0] + u[1] * 0.5, q[1] - u[0] * 0.5, u, 8.2, 0.08, z + at, z + at + rise * k * 6.4, plain(0xf4f4f0, 0xf4f4f0, { sign: { text, colours: [0x2b3040], cell: cell * k, rise: rise * k, left: k < 1 ? 0.7 : 0.6, up: rise * k * 0.7 }, bright: true, neon: 0x9a9a96 }));
    } }
  // the round planter in the fork by the north gate (the gate house itself is drawn with Marinart's forecourt)
  turn(23922.2, 12204, [[z, 1.7], [z + 0.5, 1.6]], 0xd9d3c6); tree([23922.2, 12204], 1.3, "bush", 8300, 1.8);
  // two little red-roofed gate huts at the west corner, and the long white shelter beside them
  for (const [i, [q, l, w]] of ([[[23868.8, 12171.4], 4.6, 4.2], [[23874.2, 12167.2], 5, 3.8]] as [P, number, number][]).entries()) { box(...q, [0.77, -0.64], l, w, z, z + 2.7, { wall: Wall.FLATS, floor: 2.7, wc: 0xf1ece0, rc: 0xe9e2d4 }); box(...q, [0.77, -0.64], l + 0.5, w + 0.5, z + 2.7, z + 2.9, { roof: Roof.HIP, slope: 0.5, wc: 0x8a4a42, rc: 0x8f4f46 }); person(q[0] + 3, q[1] - 2 - i, 8320 + i); }
  { const a: P = [23876.4, 12164], b: P = [23892, 12139.4], u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let d = 0; d + 3.4 < l; d += 3.65) { const q: P = [a[0] + u[0] * (d + 1.8), a[1] + u[1] * (d + 1.8)]; if (!on(q)) continue; box(...q, u, 3.4, 3, z + 2.5, z + 2.8, plain(0xf4f4f0, 0xf9f9f6)); for (const e of [-1.55, 1.55]) for (const f of [-1.3, 1.3]) rod([q[0] + u[0] * e - u[1] * f, q[1] + u[1] * e + u[0] * f], z, [q[0] + u[0] * e - u[1] * f, q[1] + u[1] * e + u[0] * f], z + 2.55, 0.08, 0xd9dcdb); } }
  // the trees: the clump at the head of the lot, the spine's (broad at its north end, then shrubs), the island's, and those along the west side
  for (const [i, [x, y, r]] of [[23890.5, 12185.5, 2.8], [23894.5, 12183, 3], [23896.5, 12188.5, 3.2], [23901, 12187, 3], [23901.5, 12192.5, 3], [23906, 12192, 2.8], [23909.5, 12196, 2.6], [23905, 12196.5, 2.4], [23894, 12191, 2.2], [23903.5, 12176.5, 2.6], [23907, 12174, 2.8], [23909.5, 12170, 2.6], [23911, 12167, 2.2], [23928.5, 12207, 2.6], [23931.5, 12203, 2.2]].entries()) tree([x, y], r, "leaf", 8400 + i, r * 1.7 + 1.6);
  for (let d = 0, i = 0; d < 62; d += 3.1, i++) { const t = d / 68.6, q: P = [23913.6 + 34.6 * t, 12163 - 59.4 * t]; if (i % 7 === 3) tree(q, 1.7, "leaf", 8500 + i, 4.4); else { tree(q, 0.95, "bush", 8500 + i, 1.4); tree([q[0] + 0.9, q[1] - 1.6], 0.7, "bush", 8540 + i, 1); } }
  for (const [i, [x, y, r]] of [[23949.3, 12111.5, 2.4], [23951, 12105.5, 2.6], [23953.6, 12099.6, 2.2], [23957.6, 12113.6, 1.1]].entries()) tree([x, y], r, "leaf", 8600 + i, r * 1.5 + 1.4);
  for (const [i, [x, y, r]] of [[23886.8, 12143, 2.4], [23890.5, 12135.5, 2.8], [23893.6, 12129, 2.2], [23896, 12123, 2.6], [23899, 12117.5, 2.4], [23888, 12150, 2.2], [23944.5, 12204.5, 1.4], [23969.5, 12126, 1.6], [23967, 12118.5, 1.4]].entries()) tree([x, y], r, "leaf", 8700 + i, r * 1.7 + 1.6);
  // the araucaria among the trees by the gate
  { const q: P = [23932.5, 12207.5]; if (on(q)) { turn(...q, [[z, 0.3], [z + 10.5, 0.06]], 0x6a5040); for (let k = 0; k < 6; k++) { const h = z + 2.2 + k * 1.45, r = 2.3 - k * 0.34; turn(...q, [[h - 0.2, r * 0.25], [h, r], [h + 0.35, r * 0.3]], 0x35623a); } } }
  // the plant house: a cream block under a tan roof with three water tanks along its west edge
  const house: P[] = [[23900, 12105], [23910.8, 12109], [23915.4, 12097.4], [23904, 12093]];
  prism(ccw(house), z, z + 6.4, { wall: Wall.FLATS, floor: 3.1, roof: Roof.FLAT, wc: 0xefe6d4, rc: 0xd9b698 });
  for (let k = 0; k < 3; k++) { const q: P = [23901.6 + k * 0.5, 12102.6 - k * 2.3]; bar([q[0] - 0.9, q[1] - 0.35, z + 7.5], [q[0] + 0.9, q[1] + 0.35, z + 7.5], 0.5, 0xf4f4f0); box(q[0] + 1.6, q[1] + 0.2, [0.36, -0.93], 1.6, 1.4, z + 6.4, z + 6.75, plain(0x39424c, 0x2b3a55)); }
  box(23912, 12101, [0.93, 0.36], 1.6, 1.6, z + 6.4, z + 7.4, plain(0xd9dcdb, 0xc3cacd));
  // its yard of air handlers: a white steel deck on legs, four rows of two, each with its two fans
  const deck: P[] = [[23898.8, 12091.6], [23915.6, 12098], [23922, 12076.6], [23905.2, 12070]], across: P = [0.93, 0.36];
  prism(ccw(deck), z + 2.6, z + 2.9, { roof: Roof.FLAT, wc: 0xf1efe8, rc: 0x7d8288 });
  for (let i = 0; i < 4; i++) { const [a, b] = [deck[i], deck[(i + 1) % 4]]; walk([a, b], 4.3, 0, (x, y) => rod([x, y], z, [x, y], z + 4.2, 0.13, 0xe9ebea)); rod(a, z + 4.2, b, z + 4.2, 0.09, 0xf4f4f0); }
  for (const [i, [x, y]] of [[23903.6, 12090.4], [23910.2, 12092.9], [23906.6, 12084.8], [23913.2, 12087.4], [23908.5, 12080], [23915.1, 12082.6], [23910.4, 12075.2], [23917, 12077.8]].entries()) {
    box(x, y, across, 5.8, 3.7, z + 2.9, z + (i < 2 ? 3.9 : 5), plain(0xc3cacd, 0xd9dcdb));
    for (const e of [-1.45, 1.45]) { const q: P = [x + across[0] * e, y + across[1] * e], top = z + (i < 2 ? 3.9 : 5); turn(...q, [[top, 1.15], [top + 0.25, 1.1]], 0x8d979c); turn(...q, [[top + 0.25, 0.8], [top + 0.3, 0.75]], 0x39424c); }
  }
  // the dark-roofed shed west of it
  box(23893, 12103.6, [0.93, 0.36], 7.6, 5.4, z, z + 2.8, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.4, wc: 0xe9e4da, rc: 0x7a4a46 });
  for (const [i, [x, y]] of [[23906, 12066], [23910.5, 12066.5], [23915, 12064.5], [23919, 12068], [23923, 12069.5], [23913, 12069], [23941, 12043], [23939.5, 12050]].entries()) tree([x, y], 2.3 + (i % 3) * 0.3, "leaf", 8800 + i, 5.6);
  // the walled yard: white wall, a pump house, tanks and pipes, a white stack
  walk([...YARD, YARD[0]], 2, 1, (x, y, dx, dy) => box(x, y, [dx, dy], 2.05, 0.35, z, z + 1.9, plain(0xe9e6de, 0xf6f4ee)));
  box(23929.6, 12042, [0.93, 0.36], 6.4, 5.2, z, z + 3.2, plain(0xf1efe8, 0xfafaf6));
  for (const [x, y, r, h] of [[23919.5, 12050, 1.4, 2.6], [23922.6, 12046, 1.1, 2.2], [23926, 12036.5, 1.6, 3]]) turn(x, y, [[z, r], [z + h, r], [z + h + 0.4, r * 0.4]], 0xd9dcdb);
  for (const [a, b, h] of [[[23916.5, 12055], [23925, 12052.5], 1.1], [[23920, 12052], [23924, 12040], 0.8], [[23918, 12048.5], [23928, 12047], 1.6]] as [P, P, number][]) bar([...a, z + h], [...b, z + h], 0.28, 0xb9bec1);
  box(23927.6, 12061, [0.5, -0.87], 8, 2.4, z, z + 3, plain(0xe9ebea, 0xf6f6f3)); box(23927.6, 12061, [0.5, -0.87], 8.05, 2.45, z + 2, z + 2.3, plain(0xc8372d));
  box(23932.6, 12054.4, [0.5, -0.87], 4.6, 0.7, z, z + 7, plain(0xf4f4f0, 0xf9f9f6));
  // the little dark booth at the foot of the lot
  box(23949.6, 12071, [0.5, 0.87], 3.4, 2.6, z, z + 2.6, plain(0x39424c, 0x2c333b));
  // the coach drawn up by the sign
  coach(23968.4, 12131.8, [0.9, 0.43], 7.6, 0xf4f4f0);
  for (const [i, q] of ([[23918, 12154], [23930, 12135], [23941, 12168], [23905, 12190]] as P[]).entries()) person(...q, 8950 + i);
}

export const southlot: Resort = {
  name: "southlot", zone: ZONES.southlot, ground, shapes,
  // every tree is set by hand above
  tree: () => null,
};
