// The bus depot south of Girne Koleji (Antobüs): a wide asphalt yard full of Antalya's blue-and-white city buses parked in ranks, the long white-roofed
// hall by 3021 Sokak with its lean-to, the white workshops and offices, a lattice radio mast near Fikri Erten Caddesi and a chain fence round it all.
// Halls and every rank of buses from the satellite picture of 2026, buses, fence and mast from Street View (July 2020).
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, walk } from "../grid.ts";
import type { Resort, Stage } from "../kundu/resort.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { windows } from "./park-walls.ts";

/** A point read off the enlarged satellite picture of the yard. */
const at = (x: number, y: number): P => [-3993.5 + x * 0.1247, 833.5 - y * 0.1247];
const poly = (...q: number[]) => ccw(Array.from({ length: q.length / 2 }, (_, i) => at(q[2 * i], q[2 * i + 1])));
const ZONE: P[] = ccw([[-3994, 724], [-3975, 711], [-3950, 696], [-3918, 675], [-3900, 660], [-3888, 653], [-3881, 660], [-3840, 726], [-3830, 728.5], [-3956, 808.5], [-3968, 800], [-3993.5, 779]]);
/** Ranks of buses: the first and the last one's middle, how many; `across`: they stand along the yard's NW-SE axis instead of across it. */
const RANKS: [number, number, number, number, number, boolean?][] = [
  [690, 515, 1058, 738, 17], [503, 628, 632, 727, 7], [645, 780, 885, 945, 13], [530, 885, 690, 965, 8], [702, 975, 752, 1000, 3], [762, 1050, 815, 1065, 3],
  [660, 1230, 800, 1330, 8], [840, 1340, 1000, 1085, 9, true], [1012, 1060, 1140, 910, 7, true], [1042, 815, 1075, 835, 2],
];
/** Buses standing alone: middle, and whether across. */
const LOOSE: [number, number, boolean][] = [[548, 590, true], [668, 675, true], [730, 725, true], [762, 640, true], [845, 690, true], [935, 745, true], [445, 902, true], [578, 990, false], [858, 1042, false], [520, 1112, true], [590, 1160, true], [770, 1240, true]];
const BLUE = 0x2a82a8;

/** A white metal shed, its roof barely pitched, roller doors along its visible sides. */
function shed(s: Stage, z: number, p: P[], h: number, rc = 0xe9e9e4) {
  s.prism(p, z - 1, z + h, { wall: Wall.PLAIN, roof: Roof.METAL, wc: 0xdfe0dc, rc });
  windows(s, p, z, h > 5 ? { sill: 0.1, h: 3.8, w: 3.6, step: 6, pane: 0x5d666d } : { sill: 1, h: 1.3, w: 1.2, step: 3.4 });
}

function mast(s: Stage, x: number, y: number) {
  const z = s.heightAt(x, y), H = 34;
  const corner = (k: number, h: number): P => { const r = 2.4 - (1.9 * h) / H; return [x + (k & 1 ? r : -r), y + (k & 2 ? r : -r)]; };
  for (let k = 0; k < 4; k++) s.rod(corner(k, 0), z - 0.4, corner(k, H), z + H, 0.14, 0x8d9096);
  for (let h = 3; h < H; h += 3.4) for (const [a, b] of [[0, 1], [1, 3], [3, 2], [2, 0]]) {
    s.rod(corner(a, h), z + h, corner(b, h), z + h, 0.07, 0xa9aeb2);
    s.rod(corner(a, h - 3), z + h - 3, corner(b, h), z + h, 0.06, 0xa9aeb2);
  }
  for (const e of [-1, 1]) s.box(x + e * 0.9, y, [1, 0], 0.5, 0.3, z + H - 2.6, z + H, s.plain(0xf4f4f0, 0xd9dcdb, { airy: true }));
  s.rod([x, y], z + H, [x, y], z + H + 3, 0.09, 0xd23b2e);
}

export const busDepot: Resort = {
  name: "Antobüs otobüs garajı",
  zone: ZONE,
  decks: [{ p: ZONE, out: 6 }],
  ground(g) {
    g.paint(ZONE, C.ASPHALT);
    // the trodden verge along the north-eastern fence and the sandy corner by the mast
    g.way([[-3952, 805.5], [-3836, 731.5]], 2.2, C.SOIL);
    g.paint(poly(1045, 720, 1140, 735, 1135, 790, 1060, 780), C.SOIL);
  },
  edges: [{ l: [...ZONE, ZONE[0]], kind: "fence", h: 2.2, c: 0x8d9498 }],
  shapes(s) {
    const z = s.heightAt(-3930, 730);
    // the great hall by the street, its lean-to; the sheds at the northern corner and along the north-eastern fence
    shed(s, z, poly(215, 408, 358, 490, 200, 732, 62, 648), 7.6, 0xdcdbd5);
    for (const k of [0.33, 0.66]) s.box(...at(215 - 153 * k + 72, 408 + 240 * k + 41), [0.87, -0.5], 20.4, 0.4, z + 7.6, z + 8, s.plain(0xf4f4f0));
    shed(s, z, poly(196, 345, 228, 362, 40, 642, 10, 622), 4.6);
    shed(s, z, poly(345, 262, 402, 296, 340, 388, 284, 352), 5.2);
    shed(s, z, poly(312, 215, 410, 270, 395, 292, 300, 236), 3.2);
    shed(s, z, poly(463, 283, 624, 378, 606, 402, 447, 308), 3.2);
    shed(s, z, poly(598, 408, 692, 462, 676, 486, 582, 432), 3);
    // the workshops in the middle of the yard, the offices and stores along 3028 Sokak
    shed(s, z, poly(425, 560, 476, 592, 440, 665, 582, 772, 545, 818, 325, 690), 5.6, 0xe4e3dd);
    shed(s, z, poly(262, 990, 298, 944, 396, 1010, 358, 1068), 4);
    shed(s, z, poly(376, 1118, 414, 1082, 486, 1134, 452, 1176), 3.4);
    shed(s, z, poly(456, 1180, 494, 1136, 640, 1240, 604, 1288), 4.2);
    // the buses in their ranks
    let n = 0;
    const bus = (x: number, y: number, across: boolean) => { const u: P = across ? [0.87, -0.49] : [0.52, 0.855]; s.coach(...at(x, y), hash(n, 1, 65) < 0.5 ? u : [-u[0], -u[1]], across && x > 830 && y > 850 ? 9.6 : 11.4, hash(n, 2, 65) < 0.86 ? BLUE : 0xe9ebea); n++; };
    for (const [x0, y0, x1, y1, k, across = false] of RANKS) for (let i = 0; i < k; i++) bus(x0 + ((x1 - x0) * i) / (k - 1), y0 + ((y1 - y0) * i) / (k - 1), across);
    for (const [x, y, across] of LOOSE) bus(x, y, across);
    // minibuses by the fence, the fitters' cars by the workshop, men about
    for (let i = 0; i < 7; i++) s.coach(...at(1055 + i * 29, 795 + i * 7), [0.52, 0.855], 6, 0xf4f4f0);
    for (let i = 0; i < 5; i++) s.car(...at(300 + i * 21, 765 + i * 6), [0.52, 0.855], 6500 + i);
    for (let i = 0; i < 9; i++) s.person(...at(330 + hash(i, 3, 65) * 620, 780 + hash(i, 4, 65) * 380), 6510 + i);
    mast(s, ...at(1092, 752));
    walk([[-3988, 728], [-3892, 663], [-3842, 730], [-3955, 803]], 18, 8, (x, y) => s.lamp([x, y], 9));
    for (const q of [[380, 640], [640, 560], [880, 690], [700, 880], [460, 1000], [920, 900], [720, 1140], [300, 830]]) s.lamp(at(q[0], q[1]), 10);
    for (const [i, [x, y]] of ([[1215, 880], [1190, 940], [1170, 990], [1100, 1130], [1075, 1170]] as const).entries()) s.tree(at(x + 6, y), 2.4, "leaf", 6520 + i);
  },
  tree: () => null,
};
