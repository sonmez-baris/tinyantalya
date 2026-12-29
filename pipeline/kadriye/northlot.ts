// The Land of Legends' big car park by the north gate, measured from the satellite pictures of 2026 (autumn), Street View of Atatürk Caddesi
// (February 2024: the iron fence, the young trees, the floodlight masts, the red posts in the drive) and a night photograph of its south end.
// Fourteen planted rows run slantwise, a hundred metres each, a long white tent along the north-west, six floodlight masts, the drive with its
// gate house to the north, a strip of the boulevard, the walk-in buildings at the south end, and the bare oval where the Chapito circus tent stood.
// The car park is laid out in its own frame: s along the rows (to the north-east), t across them (to the south-east).
import { ccw } from "../craft.ts";
import { plain } from "../dumlupinar.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { pick } from "../props.ts";
import { C, Roof, Wall } from "../shapes.ts";
import type { Ground, Resort, Stage } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const U: P = [0.7133, 0.7009], N: P = [0.7009, -0.7133];
const st = (s: number, t: number): P => [23000 + U[0] * s + N[0] * t, 13100 + U[1] * s + N[1] * t];
const slab = (s0: number, s1: number, t0: number, t1: number): P[] => [st(s0, t0), st(s1, t0), st(s1, t1), st(s0, t1)];
const line = (...q: [number, number][]) => q.map(([s, t]) => st(s, t));

/** The planted rows (t of each), and where their hedges are broken. */
const ROWS = [42, 60, 78, 96, 114, 132, 150, 167.5, 186, 204, 221.5, 239.5, 258];
const HEDGES: [number, number][] = [[12.7, 36], [37.6, 51], [52.8, 82], [83.8, 97], [98.6, 120.5]];
const spans = (t: number): [number, number][] => (t === 258 ? [[47, 85], [92, 120]] : t > 190 ? [[12.7, 43], [47.4, 86.4], [91, 120.5]] : HEDGES);

/** Young trees in the rows, [s, crown radius], read off the pictures' crowns and shadows. */
const PLANTED: [number, [number, number][]][] = [
  [21.5, [[15, 2.3], [21, 1.8], [27, 2.4], [31, 2.2], [42.5, 2], [48, 1.9], [53, 1.7], [59, 1.6], [65, 1.2], [70, 1.1], [76, 1.2], [81, 1.5], [92, 1.2], [97, 1], [102, 1.1], [108, 1], [113, 1.3], [118, 2.8]]],
  [42, [[31, 1.9], [54, 1.8], [65, 0.9], [71, 2], [87, 1.2], [93, 1.1], [103.5, 2.8], [113, 1.5], [117.5, 3]]],
  [78, [[115, 1.6]]],
  [96, [[15, 1.8], [20.5, 1.8], [28, 1.4], [52, 0.9], [86, 0.8], [97, 1.1], [102, 0.9], [107, 0.9], [113, 1], [119, 1.2]]],
  [114, [[15, 1.1], [20.5, 1], [37, 1.1], [42, 1.1], [48, 1], [53, 0.9], [97, 1], [118.5, 1.4]]],
  [132, [[14.5, 2.2], [20, 2.2], [26, 1.8], [32, 1.5], [42.5, 1.5], [48, 1.1], [53, 1], [72, 2.8], [85.5, 0.9], [91, 1], [97.5, 2], [103, 1.6], [109, 1.7], [114, 1.4], [119, 1.9]]],
  [150, [[15, 1.1], [18.5, 0.9], [22, 1], [40, 0.8], [96, 0.6], [103, 0.6], [110, 0.6]]],
  [167.5, [[15.5, 2.2], [20, 1.2], [65, 1.1], [70, 0.9], [76, 0.9], [86, 1.4], [92, 1.7], [115, 2]]],
  [186, [[15, 1.4], [20.5, 1.1], [26, 1.1], [32, 1.2], [37, 0.8], [42, 0.8], [48, 1.2], [54, 1], [81, 1.6], [87, 1.1], [92, 1.3], [97, 1.2], [103, 1.9], [108, 1.3], [113, 1.3], [119, 1.8]]],
  [204, [[15, 2.6], [20, 2], [26, 2], [32, 1.9], [37, 1.7], [43, 1.8], [49, 1.6], [54, 2.1], [59, 1.6], [65, 0.9], [76, 2.3], [82, 1.5], [87, 1.7], [98, 2.1], [104, 1.5], [108, 1.6], [114, 1.6], [119, 2.4]]],
  [221.5, [[15, 1.4], [22, 1], [31, 1.8], [38.6, 2.8], [53, 2.2], [101, 1.9], [107, 2.2], [112, 1.8]]],
  [239.5, [[15, 0.9], [20, 1.3], [26, 0.9], [31, 1.3], [37, 1.2], [42, 1.2], [48, 1.1], [53, 0.8], [58, 0.8], [64, 0.8], [69, 0.8], [75, 0.8], [80, 0.8], [86, 0.8], [92, 1.4], [97, 1.1], [103, 1.8], [108, 1.1], [113, 1.4], [119, 1.8]]],
  [258, [[15, 2.8], [19, 2.2], [25, 1.3], [31, 1], [35, 1.2], [42, 1.8], [53, 0.8], [74, 0.8], [80, 0.9], [96, 2.1], [101, 1.7], [107, 2], [112, 1.4], [118, 2.6]]],
];

/** Where cars stood: [s, t, heading (1: along the rows), colour]. */
const WHITE = 0xf1f2ee, DARK = 0x2c333b, CARS: [number, number, 0 | 1, number][] = [
  [94.5, 172, 0, WHITE], [97.2, 172, 0, DARK], [99.9, 172, 0, DARK], [102.6, 172, 0, 0x3a4652], [105.3, 172, 0, DARK], [108, 172, 0, WHITE],
  [15, 189.5, 0, WHITE], [113, 199.5, 0, WHITE], [82, 225, 0, WHITE], [77, 243.6, 0, DARK], [99, 243, 0, DARK], [114, 243.6, 0, WHITE], [119, 243.6, 0, WHITE],
  [4.5, 245, 0, WHITE], [30.5, 235, 0, 0xd9dcdb], [104, 254, 1, WHITE], [128.8, 212, 0, DARK],
];

/** How far out along s my ground goes at t: the zone's edge along the boulevard. */
const EDGE: [number, number][] = [[-31, 200], [-30, 200], [41, 184], [122, 167], [212, 159], [266, 159]];
const lim = (t: number) => { let i = 0; while (i + 2 < EDGE.length && t > EDGE[i + 1][0]) i++; const [a, b] = [EDGE[i], EDGE[i + 1]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); };

/** The drive and the strips beside it, bent towards the gate at the north end: s of each edge at t. */
const bend = (pts: [number, number][]) => (t: number) => { let i = 0; while (i + 2 < pts.length && t > pts[i + 1][0]) i++; const [a, b] = [pts[i], pts[i + 1]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); };
const driveIn = bend([[0, 141], [40, 139.6], [80, 139.2], [300, 139.2]]), driveOut = bend([[-20, 168], [0, 160], [20, 156], [40, 153.6], [80, 152], [300, 152]]);
const fenceOut = bend([[-20, 182], [0, 172], [20, 167], [40, 164], [80, 162.4], [300, 162.4]]), roadIn = bend([[-30, 184], [-20, 180], [10, 173.7], [40, 168.6], [80, 165.6], [300, 165.6]]), roadOut = bend([[-30, 192], [-20, 188], [10, 182], [40, 177], [80, 173.7], [300, 173.7]]);

/** The chapito ground, from the pictures' own pixels (10 a metre). */
const px = (...q: [number, number][]) => q.map(([a, b]): P => [23060 + a / 10, 12970 - b / 10]);
const OVAL = px([330, 140], [410, 103], [505, 105], [590, 165], [650, 270], [700, 330], [770, 405], [732, 450], [735, 500], [775, 562], [860, 520], [940, 590], [1000, 620], [1008, 700], [970, 780], [890, 860], [790, 892], [710, 875], [645, 815], [590, 735], [545, 690], [480, 620], [400, 545], [330, 480], [270, 410], [232, 335], [232, 270], [262, 195]);

function ground(g: Ground) {
  g.paint(ZONES.northlot, C.MOWN);
  // the paving of the car park, the north-west lane and the drive to the gate
  g.paint(line([-0.6, 13], [12, 13], [17, 7], [121, 7], [121, 3], [139, 3], [139, 41], [132.5, 43], [130, 49], [130, 240], [127, 250], [121, 279.6], [17, 279.6], [0, 264], [-0.6, 250]), C.APRON);
  g.paint(line([-4, -9], [141, -9], [139.5, 3], [17, 3], [13, 12], [2, 17], [-5, 8]), C.SHOULDER);
  g.paint([[23072, 13244.5], [23083, 13250], [23101, 13252.5], [23112.5, 13240], [23110, 13229], [23113, 13219], [23108, 13209], [23091, 13206], [23090, 13219], [23082, 13231]], C.SHOULDER);
  for (const [s0, s1, t0, t1] of [[121, 139.5, 3.6, 4.4], [121, 138, 10.4, 11]]) g.paint(slab(s0, s1, t0, t1), C.PLAZA);
  g.paint(slab(121, 138, 4.4, 10.4), C.MOWN);
  // the drive beside the car park, its pale kerbs, the grass with the fence, the pavement and the boulevard's near lanes
  const band = (a: (t: number) => number, b: (t: number) => number, t0: number, t1: number, c: number) => { for (let t = t0; t < t1; t += 8) { const e = Math.min(t1, t + 8), p = [[a(t), t], [Math.min(b(t), lim(t)), t], [Math.min(b(e), lim(e)), e], [a(e), e]] as [number, number][]; if (a(t) < lim(t) && a(e) < lim(e)) g.paint(line(...p), c); } };
  band(t => driveIn(t) - 0.6, t => driveOut(t) + 0.6, -16, 262, C.PLAZA); band(driveIn, driveOut, -16, 262, C.PAVERS);
  band(fenceOut, t => fenceOut(t) + 3.2, -24, 260, C.SIDEWALK);
  band(t => roadIn(t) - 0.6, roadOut, -28, 200, C.PLAZA); band(roadIn, roadOut, -28, 200, C.ASPHALT);
  for (let t = 92; t < 130; t += 4.6) if (roadIn(t) + 1 < lim(t)) g.way(line([roadIn(t) + 0.6, t], [Math.min(roadOut(t) - 0.6, lim(t)), t]), 0.35, C.LINE);
  for (let t = -20; t < 90; t += 7) if (roadIn(t) + 4.2 < lim(t)) g.way(line([roadIn(t) + 4, t], [roadIn(t + 3) + 4, t + 3]), 0.25, C.LINE);
  // the south end of the tree strip: two islands of grass in the paving
  g.paint(line([131, 254], [136, 252], [139, 256], [138, 263], [133, 265], [130, 261]), C.MOWN);
  // rows: a kerbed bed under each hedge, and the drain grates and channels the pictures show in every aisle
  for (const [i, t] of [24, ...ROWS].entries()) for (const [s0, s1] of i ? spans(t) : [[12.7, 115] as [number, number]]) { g.paint(slab(s0, s1, t - 1.25, t + 1.25), C.PLAZA); g.paint(slab(s0 + 0.3, s1 - 0.3, t - 0.8, t + 0.8), C.SOIL); }
  for (const t of ROWS) { for (const e of [-2, 2.1]) for (let s = 14; s < 120; s += 2.7) if (t + e < 262 && (t < 190 || (Math.abs(s - 45) > 3 && Math.abs(s - 88.6) > 3))) g.paint(slab(s, s + 0.3, t + e - 0.7, t + e + 0.7), C.SHOULDER); for (const s of [6.4, 9, 122.6, 125]) g.paint(slab(s, s + 0.9, t - 1.6, t + 1.6), C.TARTAN); }
  for (const t of [24, ...ROWS.slice(0, -1)]) {
    for (const s of [16.7, 50, 84.5, 117]) if (!(t > 186 && s === 50)) for (const e of [-0.6, 0.6]) g.paint(slab(s - 1.5, s + 1.5, t + 9 + e - 0.3, t + 9 + e + 0.3), C.TARTAN);
    for (const [s, a, b] of [[13.2, 5, 13], [37.3, 10, 17], [52, 1.5, 16.5], [66.8, 6, 13], [82.8, 1.5, 9], [97.5, 10, 17], [120.6, 5, 13]]) if (t < 186 || (s !== 82.8 && s !== 97.5)) g.way(line([s, t + a], [s, t + b]), 0.3, C.TARTAN);
  }
  // two walks striped pale yellow across the southern rows, and the blue bays for the disabled
  for (const s of [45, 88.6]) { g.paint(slab(s - 2.1, s + 2.1, 190, 278), C.PLAZA); for (let t = 190.4; t < 278; t += 1.3) g.paint(slab(s - 2.1, s + 2.1, t, t + 0.65), C.PATH); }
  g.paint(slab(102, 112.6, 259.6, 264.4), C.COBALT); for (let s = 102; s <= 112.7; s += 2.65) g.way(line([s, 259.6], [s, 264.4]), 0.22, C.LINE);
  // the little round island with its kerb, by the tent's north end
  const [cx, cy] = st(133.4, 25), round = (r: number): P[] => Array.from({ length: 20 }, (_, k): P => [cx + Math.cos(k * 0.314) * r, cy + Math.sin(k * 0.314) * r]);
  g.paint(round(4.8), C.PLAZA); g.paint(round(3.8), C.MOWN);
  // south-west: the service road (dark, then pale towards the circus ground), its kerbs, bare earth at the fence
  g.paint(line([-27.5, 2], [-23, 2], [-23, 111], [-25, 140], [-28, 140]), C.SOIL);
  g.paint(line([-23.6, -5], [-13.6, -5], [-13.6, 111], [-23.6, 111]), C.PLAZA);
  g.paint(slab(-23, -14.4, -5, 111), C.ASPHALT);
  g.paint([st(-23.6, 111), st(-14.2, 111), st(-14.2, 216), ...px([910, 330], [960, 440], [1010, 420], [1040, 440], [975, 500]), [23159, 12917], [23165, 12911], [23178, 12911], [23184, 12912], [23172, 12890], [23180, 12862], [23165, 12858], [23120, 12868], [23085, 12905], [23066, 12920], [23080, 12978]], C.SHOULDER);
  g.paint([[23157.5, 12920], [23165, 12926.5], [23173, 12922], [23183, 12911], [23175, 12910], [23165, 12913], [23159, 12917]], C.MOWN);
  // the circus ground: the dark oval the big top stood on, patched where tar was laid and worn off, its round and square pads, cable channels and marks
  g.paint(OVAL, C.TARTAN);
  for (let k = 0; k < 190; k++) {
    const a = (hash(k, 71) - 0.45) * 84, b = (hash(k, 72) - 0.5) * 62, c: P = [23112 + U[0] * a + N[0] * b, 12924 + U[1] * a + N[1] * b], r = 0.5 + hash(k, 73) * 1.7;
    g.paint(Array.from({ length: 7 }, (_, i): P => { const p = Math.cos(i * 0.898) * r * (0.6 + hash(k, i, 74)) * 1.6, q = Math.sin(i * 0.898) * r * (0.6 + hash(k, i, 75)) * 0.8; return [c[0] + U[0] * p + N[0] * q, c[1] + U[1] * p + N[1] * q]; }), a > -8 && k % 9 === 0 ? C.PARKING : C.ASPHALT, o => o === C.TARTAN);
  }
  g.paint(px([840, 780], [960, 640], [1000, 700], [940, 820]), C.PARKING, o => o === C.TARTAN || o === C.ASPHALT);
  g.paint(Array.from({ length: 24 }, (_, k): P => [23097.5 + Math.cos(k * 0.262) * 8, 12945.5 + Math.sin(k * 0.262) * 8]), C.SHOULDER);
  for (const p of [px([460, 362], [515, 335], [550, 385], [495, 420]), px([732, 448], [780, 415], [850, 515], [775, 560]), px([592, 718], [680, 655], [765, 750], [705, 800]), px([840, 700], [890, 660], [920, 700], [870, 740])]) g.paint(p, C.SHOULDER);
  for (let k = -7; k <= 9; k++) { const a: P = [23110 + N[0] * k * 3.6, 12920 + N[1] * k * 3.6]; for (let d = -34; d < 34; d += 2) { const p: P = [a[0] + U[0] * d, a[1] + U[1] * d], q: P = [p[0] + U[0] * 2, p[1] + U[1] * 2]; if (inside(OVAL, ...p) && inside(OVAL, ...q) && (k + d / 2) % 5) g.way([p, q], 0.22, C.PARKING); } }
  g.way(px([600, 885], [690, 925], [800, 932], [900, 900], [985, 815], [1040, 705], [1046, 575]), 0.3, C.TARTAN);
  g.way(px([830, 340], [920, 470], [990, 545], [1050, 590], [1150, 605], [1330, 590]), 0.35, C.PLAZA);
}

/** Red and white barrier arm from a post. */
function barrier(s: Stage, a: P, b: P) {
  const g = s.heightAt(...a), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  s.box(...a, u, 0.6, 0.6, g, g + 1.2, plain(0xd9dcdb, 0x5b6167));
  for (let k = 0; k < l; k += 0.9) s.box(a[0] + u[0] * (k + 0.45), a[1] + u[1] * (k + 0.45), u, 0.9, 0.18, g + 1, g + 1.2, plain(k % 1.8 < 0.9 ? 0xc8372d : 0xf4f4f0, undefined, { airy: true }));
}

function shapes(s: Stage) {
  const { box, prism, turn, rod, heightAt, hedge, tree, palm, lamp, car, coach, on, person } = s, z = 9.4;
  const plant = (q: P, r: number, seed: number, h = r * 2 + 1.6, kind: "leaf" | "cypress" = "leaf") => tree(q, r, kind, seed, h);
  const MASTS: P[] = [35, 99].flatMap(a => [42, 132, 221.5].map(t => st(a + 0.4, t)));
  for (const q of MASTS) lamp(q, 20, false);   // their light, set before anything stands where they do
  // the clipped hedges of the rows and their young trees
  hedge(line([12.7, 24], [115, 24]), 0.9, 0.9, 4100);
  for (const [i, t] of ROWS.entries()) for (const [s0, s1] of spans(t)) hedge(line([s0 + 0.5, t], [s1 - 0.5, t]), 0.85, 0.85, 4200 + i * 97 + Math.round(s0));
  for (const [i, [t, l]] of PLANTED.entries()) for (const [a, r] of l) plant(st(a, t - 0.3), r, 4700 + i * 37 + Math.round(a));
  // the two rows of pointed trees either side of the north-west lane
  for (const [i, a] of [20, 25, 29, 32.5, 37, 42, 47, 50.5, 55, 59, 64, 69, 73, 77, 80.5, 85, 90, 94.5, 99, 108, 113, 117, 121.5, 129, 133.5].entries()) plant(st(a, 4.4), 1.25 + (i % 3) * 0.15, 5100 + i, 5.6 + (i % 4) * 0.5, "cypress");
  for (let a = 26, i = 0; a < 142; a += 2.7 + (i % 3) * 0.6, i++) plant(st(a, -10.8 - (i % 2) * 0.7), 1.4, 5200 + i, 5.5 + (i % 5) * 0.5, "cypress");
  for (let t = 14; t < 30; t += 5) plant(st(-0.4, t), 1.2, 5300 + t, 3.6);
  // the dense rows of trees and hedge down the south-west side, and young ones in the grass beyond
  for (let t = 14, i = 0; t < 262; t += 3.1, i++) plant(st(-0.8 - (i % 2) * 0.5, t), 1.25 + ((i * 7) % 4) * 0.12, 5400 + i, 3.8 + ((i * 3) % 5) * 0.35);
  hedge(line([-1.6, 8], [-1.6, 262]), 0.8, 1.1, 5600);
  for (const [i, t] of [3.5, 34, 42, 50.5, 58, 68, 75.5, 82, 91, 98, 105, 115, 124, 132, 138, 145.5, 154, 162, 168.5, 175.5, 182, 187.5, 194, 200].entries()) plant(st(-11.3, t), i % 6 === 5 ? 1.3 : 0.75, 5700 + i, 2.4);
  plant(st(-9, 209), 2.4, 5750);
  // the broad strip of trees between the aisle and the drive: two staggered rows, the outer one over a clipped hedge
  for (let t = 46, i = 0; t < 238; t += 3.3, i++) { plant(st(132.4 + (i % 3) * 0.3, t), 1.7 + ((i * 5) % 3) * 0.2, 5800 + i, 5.4 + ((i * 7) % 4) * 0.4); plant(st(136.4 - (i % 2) * 0.4, t + 1.6), 1.6, 5900 + i, 5 + (i % 3) * 0.5); }
  hedge(line([138.4, 46], [138.4, 236]), 0.7, 1, 6000);
  for (const [a, t, r] of [[134, 41, 2.2], [132.5, 45, 2.4], [134, 258, 2.8], [137, 243, 1.8], [133, 12, 1.6]]) plant(st(a, t), r, 6100 + t);
  // the verge between the drive and the boulevard: the iron fence with its hedge, clipped cones and a few trees
  const fence = (l: P[]) => walk(l, 3, 0, (x, y, dx, dy) => { if (!on([x, y])) return; const g = heightAt(x, y); rod([x, y], g, [x, y], g + 2.1, 0.09, 0x3a4046); rod([x, y], g + 1.9, [x + dx * 3, y + dy * 3], g + 1.9, 0.06, 0x3a4046); rod([x, y], g + 0.5, [x + dx * 3, y + dy * 3], g + 0.5, 0.06, 0x3a4046); for (const k of [0.75, 1.5, 2.25]) rod([x + dx * k, y + dy * k], g, [x + dx * k, y + dy * k], g + 1.9, 0.045, 0x4b535b); });
  const rail: P[] = []; for (let t = 24; t <= 260; t += 8) rail.push(st(Math.min(driveOut(t) + 2.6, lim(t) - 0.6), t));
  fence(rail); hedge(rail.map((q): P => [q[0] - U[0] * 1.1, q[1] - U[1] * 1.1]), 0.55, 0.8, 6200);
  for (const [a, t, r, k] of [[161, 101, 1, 0], [161, 121, 1, 0], [160.6, 143, 1, 0], [165, 44.5, 2.6, 1], [168.6, 50, 1.8, 1], [163, 66, 2.6, 1], [166, 71, 1.7, 1], [170, 24, 2.6, 1], [171.5, 30, 2, 1], [156, 63, 0.9, 0], [159, 188, 2.8, 1], [158, 196, 1.8, 1]]) if (a < lim(t)) plant(st(a, t), r, 6300 + t, k ? 6 : 3.4, k ? "leaf" : "cypress");
  // red posts that part the drive, and its lamps
  for (let t = 46; t < 236; t += 4.5) { const q = st(150.4, t), g = heightAt(...q); if (on(q)) { turn(...q, [[g, 0.16], [g + 0.45, 0.14]], 0xc8372d); turn(...q, [[g + 0.45, 0.14], [g + 0.62, 0.12]], 0xf4f4f0); turn(...q, [[g + 0.62, 0.12], [g + 0.85, 0.07]], 0xc8372d); } }
  for (let t = 48; t < 260; t += 16) lamp(st(139.7, t), 5);
  // six floodlight masts, four lamps on a cross-arm at twenty metres
  for (const q of MASTS) {
    const g = heightAt(...q); if (!on(q)) continue;
    turn(...q, [[g, 0.34], [g + 0.5, 0.3], [g + 10, 0.2], [g + 20, 0.14]], 0x8d979c); box(...q, [1, 0], 2.6, 0.2, g + 19.4, g + 19.65, plain(0x6b7278));
    for (const e of [-1.1, -0.4, 0.4, 1.1]) box(q[0] + e, q[1] - 0.15, [1, 0], 0.55, 0.4, g + 19.65, g + 20.25, plain(0xd9dcdb, 0x8d979c, { neon: 0xfff2cc }));
  }
  // the long white tent: a boarded back wall to the lane, poles along the open front with a scalloped valance, a low pitched roof
  const tent = slab(19, 120, 7.7, 16.8);
  prism(ccw(tent), z + 2.9, z + 3.25, { roof: Roof.HIP, slope: 0.36, wc: 0xf6f6f2, rc: 0xfbfbf8, neon: 0x8c7c60 });
  box(...st(69.5, 7.95), U, 101, 0.3, z, z + 2.95, { wall: Wall.PLAIN, wc: 0xe9ebe8, rc: 0xf4f4f0 });
  for (let a = 19; a <= 120.1; a += 2.8) { for (const t of [8.2, 16.6]) rod(st(a, t), z, st(a, t), z + 3, 0.09, 0xf4f4f0); if (a < 119) box(...st(a + 1.4, 16.75), U, 2.3, 0.12, z + 2.55, z + 2.95, plain(0xf4f4f0)); }
  for (const a of [19.1, 49, 89, 119.9]) box(...st(a, 12.2), N, 8.9, 0.22, z, z + 2.9, plain(0xe9ebe8, 0xf4f4f0));
  for (let a = 24, i = 0; a < 116; a += 6.5, i++) { box(...st(a, 10.6), U, 2.2, 1, z, z + 1, plain(pick([0xd9c7a8, 0xc8d2da, 0xe2ddd1], (i * 0.37) % 1))); if (i % 3 === 0) person(...st(a + 2.4, 18), 6400 + i); }
  // the gate at the north end: the guard house with its hipped brown roof between the two lanes, grass islands, barriers, height bars
  const way: P = [0.53, -0.848], across: P = [0.848, 0.53], at = (q: P, a: number, b: number): P => [q[0] + way[0] * a + across[0] * b, q[1] + way[1] * a + across[1] * b];
  const house: P = [23098.6, 13229.8], hg = heightAt(...house);
  if (on(house)) {
    box(...house, way, 5.4, 5.2, hg, hg + 3.6, { wall: Wall.FLATS, floor: 3.4, wc: 0xf1ece0, rc: 0xe9e2d4 });
    box(...house, way, 6.2, 6, hg + 3.5, hg + 3.9, plain(0xf6f3ea));
    box(...house, way, 5.2, 5, hg + 3.9, hg + 4.1, { roof: Roof.HIP, slope: 0.62, wc: 0xa57459, rc: 0xa9785a });
    for (const [a, b, c] of [[0, -0.5, 0.45], [-7, 0.4, 0.3]] as const) person(...at(house, a, b + 4 + c), 6500 + Math.round(a));
  }
  const island = (p: P[]) => { s.prism(ccw(p), z - 0.3, z + 0.18, { roof: Roof.PLAIN, wc: 0xd6d2c6, rc: 0xd6d2c6 }); };
  const isles: P[][] = [
    [[23083.6, 13249], [23088.4, 13249], [23094, 13236.6], [23091, 13235], [23087.8, 13239], [23083.6, 13246.4]],
    [[23098.6, 13250], [23106, 13253.4], [23112.6, 13252], [23118.6, 13241], [23115.4, 13233.6], [23110, 13233.6], [23104, 13242]],
    [[23098, 13223.6], [23102, 13224.4], [23106, 13218], [23105.6, 13214.4], [23102, 13213.6], [23099.6, 13218.6]],
  ];
  for (const [i, p] of isles.entries()) {
    island(p); const m: P = [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length], in_ = p.map((q): P => [m[0] + (q[0] - m[0]) * 0.7, m[1] + (q[1] - m[1]) * 0.8]);
    prism(ccw(in_), z, z + 0.24, { roof: Roof.PLAIN, wc: 0x6f9e44, rc: 0x6fa542 });
    plant(i === 1 ? [23112, 13240] : m, i === 1 ? 2.6 : 0.8, 6600 + i, i === 1 ? 6 : 1.8);
  }
  plant([23100.8, 13225], 1.6, 6610, 4.6); plant([23116.4, 13239], 2.8, 6611, 6.5); plant([23123.6, 13234], 2.2, 6612, 5.5);
  barrier(s, [23091.4, 13218.8], [23083.8, 13223.8]); barrier(s, [23103.2, 13226.4], [23111.2, 13231.4]);
  for (const [a, b] of [[[23084.4, 13228], [23094, 13233]], [[23099, 13234.6], [23108.4, 13240]]] as [P, P][]) { for (const q of [a, b]) rod(q, z, q, z + 3.3, 0.12, 0xf0c33c); rod(a, z + 3.3, b, z + 3.3, 0.14, 0xf0c33c); }
  for (const q of [[23116, 13235], [23119, 13227.5], [23123, 13220], [23127.5, 13212]] as P[]) lamp(q, 3.6);
  { const q: P = [23115.2, 13198.6]; turn(...q, [[z, 0.8], [z + 0.3, 0.7]], 0xe9e4da); turn(...q, [[z + 0.3, 0.2], [z + 2.6, 0.14]], 0x5b6167); box(q[0], q[1], across, 1.4, 0.2, z + 1.8, z + 2.6, plain(0x2f5f9e, 0xf4f4f0)); }
  // the triangle of lawn west of the gate is edged with a kerb and cypresses on its south-east side
  for (let k = 0; k < 9; k++) plant([23062 + k * 3.7, 13178 + k * 3.9], 1.3, 6700 + k, 6, "cypress");
  // the north-west lane's gate posts at its south-west end
  barrier(s, st(10, -8), st(10, -1)); barrier(s, st(21, -8), st(21, -2));
  // the kiosk between the car park and the circus ground: a paved forecourt, white flat roofs
  prism(ccw(slab(-14.5, -1.8, 216, 222)), z - 0.3, z + 0.12, { roof: Roof.SLAB, wc: 0xe0c9b8, rc: 0xe6d0c0, plane: [0, 0, z + 0.12] });
  box(...st(-7.6, 229.4), U, 10.4, 9, z, z + 0.25, plain(0x8d8f91));
  box(...st(-7.2, 229.4), U, 7.2, 7.4, z, z + 3.1, { wall: Wall.BALCONY, floor: 3, wc: 0xece7da, rc: 0xf1efe6 });
  for (const e of [-1.7, 1.7]) box(...st(-7.2, 229.4 + e), U, 7.6, 3, z + 3.1, z + 3.45, plain(0xf6f4ea));
  // the walk-in buildings at the south end: a long dark-roofed shelter, the white hall with its sign, a booth and a curved white wall
  box(...st(33, 259.6), U, 21, 4.6, z + 2.6, z + 2.9, { roof: Roof.SOLAR, wc: 0x39424c, rc: 0x3f4a5a }); for (let a = 23; a <= 43.2; a += 4) for (const t of [257.8, 261.4]) rod(st(a, t), z, st(a, t), z + 2.65, 0.12, 0xd9dcdb);
  box(...st(31.7, 271.5), U, 24, 8.8, z, z + 3.4, { wall: Wall.GLASS, floor: 3.2, wc: 0xf4f2ea, rc: 0xfafaf6, neon: 0xffd48a });
  box(...st(31.7, 271.5), U, 24.6, 9.4, z + 3.4, z + 3.7, plain(0xf6f4ee, 0xfbfbf7));
  box(...st(34.8, 266.9), U, 15.4, 2.2, z + 3.7, z + 4.2, { roof: Roof.SOLAR, wc: 0x2b3a55, rc: 0x2b3a55 });
  box(...st(12.8, 268), U, 5.4, 3.6, z, z + 2.8, plain(0xf1efe8, 0xfafaf6));
  { const arc = line([0.4, 263.4], [1.6, 260], [5.2, 260.4], [6, 264], [7.4, 268.4], [11, 271.4], [17.4, 272.4]); walk(arc, 0.8, 0.4, (x, y, dx, dy) => box(x, y, [dx, dy], 0.9, 0.45, z, z + 1.3, plain(0xf4f2ea, 0xfbfaf6))); }
  for (let k = 0; k < 9; k++) person(...st(24 + ((k * 7.3) % 22), 248 + ((k * 5.7) % 34 > 17 ? 30.5 : 2)), 6800 + k);
  // pointed trees along the south end, over its kerb
  for (let a = 20, i = 0; a < 126; a += 3.9, i++) if (Math.abs(a - 45) > 2.6 && Math.abs(a - 88.6) > 2.6) plant(st(a, 276.6 - (i % 2) * 0.8), 1.15 + (i % 3) * 0.2, 6900 + i, 4.4 + (i % 4) * 0.4, "cypress");
  walk(line([17, 279.4], [128, 279.4]), 2, 0, (x, y, dx, dy) => { if (on([x, y])) box(x, y, [dx, dy], 2.05, 0.35, z - 0.3, z + 0.35, plain(0xe9e4da, 0xf4f1ea)); });
  // the few cars, and the coaches drawn up along the trees
  for (const [i, [a, t, h, c]] of CARS.entries()) car(...st(a, t), h ? U : N, 7000 + i, c);
  coach(...st(129, 124), N, 12.5, 0xf4f4f0); coach(...st(129, 151), N, 8, 0xf4f4f0); coach(...st(128.8, 170.6), N, 8, 0xe9ebea);
  coach(...st(60, 153.2), U, 8, 0xf4f4f0); coach(...st(53, 219), U, 6.5, 0xf4f4f0); coach(...st(92.6, 225), N, 5.6, 0xf4f4f0); coach(...st(110, 246.4), N, 5.6, 0xe9ebea);
  // the circus ground: six white cabins in a row, the long brown-roofed shed by the fence, sheds, vans, two dark cars
  for (const [i, a] of [-36.6, -33.8, -31, -28.2, -25.4, -22.6].entries()) { const q = st(a, 237.8); box(...q, N, 6.4, 2.25, z + 0.4, z + 2.9, plain(0xe9ebea, 0xf6f6f2)); box(...q, N, 6, 1.9, z, z + 0.4, plain(0x39424c)); box(...q, N, 1.1, 1.1, z + 2.9, z + 3.1, plain(0x8d979c, 0x5b6167)); box(...st(a, 234.5), N, 0.3, 1.4, z + 0.4, z + 2.3, plain(i % 2 ? 0x5b6167 : 0x3f5f86)); }
  prism(ccw([[23098.4, 12895], [23102.8, 12898], [23121.6, 12877.6], [23117.4, 12873.6]]), z, z + 3.4, { roof: Roof.METAL, wall: Wall.PLAIN, wc: 0x8f8a82, rc: 0x6e625c });
  prism(ccw([[23119, 12875.6], [23121.8, 12878], [23123.6, 12875.6], [23120.8, 12873]]), z, z + 3, { roof: Roof.FLAT, wc: 0xf4f4f0, rc: 0xd9dcdb });
  for (const [q, l, w, h, c, r] of [[[23071.6, 12916.6], 8.5, 7.5, 3, 0xe9e4da, 0xc7ad92], [[23078.6, 12911], 7, 4, 2.8, 0x7a7e84, 0x565b62], [[23085.8, 12904.4], 6.5, 3.6, 2.6, 0x8d9298, 0x4b5058], [[23108, 12883], 6, 2.6, 2.6, 0x5b6167, 0x3f454c]] as [P, number, number, number, number, number][]) box(...q, [0.66, -0.75], l, w, z, z + h, plain(c, r));
  coach(23092.6, 12907, U, 6.5, 0xf4f4f0); coach(23099.2, 12911.6, U, 5.4, 0xf4f4f0); coach(23101.8, 12908, U, 5.4, 0xe9ebea);
  car(23155.6, 12881.6, [0.4, -0.92], 7100, DARK); car(23166.4, 12868.4, [0.66, 0.75], 7101, DARK);
  for (const q of [[23150, 12890], [23141, 12878], [23078, 12968], [23112, 12958]] as P[]) person(...q, 7200 + q[0]);
  // the circus's traces: cable drums and stakes left round the oval
  for (const [i, q] of (px([345, 180], [640, 300], [300, 470], [560, 660], [880, 760], [930, 640]) as P[]).entries()) turn(...q, [[z, 0.5], [z + 0.7, 0.45]], i % 2 ? 0x8a6242 : 0x5b6167);
  // a young palm each side of the drive's kiosk, as at the other gates
  palm([23150.6, 12933], 6.5, 7300); palm([23161, 12915], 6.5, 7301);
  // people walking to the entrance from their cars
  for (let k = 0; k < 14; k++) person(...st(14 + ((k * 37) % 104), 186 + ((k * 29) % 80) + 8), 7400 + k);
}

export const northlot: Resort = {
  name: "northlot", zone: ZONES.northlot, ground, shapes,
  // every tree is set by hand above
  tree: () => null,
};
