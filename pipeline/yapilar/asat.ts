// The city's service yards on Hürriyet Caddesi at Pınarbaşı: the fire brigade's headquarters (a long rust-roofed engine house round a
// wide yard of red engines, the red gate beam on the avenue) beside ASAT's water repair centre (white metal sheds and a long green-roofed
// workshop round a yard of white vans), and on their western corner the TÜRGEV girls' dormitory, two beige blocks of six storeys.
// Plan off satellite images of 2026; looks from Street View (Sep 2024).
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import { type Resort, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide as breadth } from "../signs.ts";

const GARAGE: P[] = [[-5742, -1010.4], [-5675.6, -972], [-5682.8, -961.6], [-5750, -999.2]];
const NORTH: P[] = [[-5806.3, -1037.9], [-5759.6, -1016.8], [-5767.6, -1001.6], [-5812.4, -1026.9]];
const CORNER: P[] = [[-5767.6, -1001.6], [-5750.8, -1029], [-5736.9, -1021.6], [-5755, -995.5]];
const EAST: P[] = [[-5750.8, -1029.6], [-5712.4, -1091.5], [-5701.2, -1085.6], [-5738, -1022.7]];
const WORKSHOP: P[] = [[-5818.8, -1066.4], [-5746.5, -1106.4], [-5738.8, -1094.4], [-5810.5, -1054]];
const NOOK: P[] = [[-5825.2, -1057.6], [-5812.4, -1040], [-5823.6, -1032], [-5836.4, -1046.4]];
const WEST: P[] = [[-5842.8, -1104], [-5819, -1058], [-5835.6, -1048.8], [-5860.4, -1094.4]];
const DORM_A: P[] = [[-5836.4, -1090.4], [-5808.4, -1109.6], [-5798.8, -1092.8], [-5827.6, -1074.4]];
const DORM_B: P[] = [[-5800.4, -1111.2], [-5771.6, -1126.4], [-5761.2, -1109.6], [-5791.6, -1096.8]];
const OFFICE: P[] = [[-5689.2, -1064], [-5704.4, -1040], [-5717.2, -1046.4], [-5702, -1071.2]];
const FAR: P[] = [[-5647.6, -986], [-5641.2, -1006.4], [-5630, -1001.6], [-5636.4, -978]];
const BUILT = [GARAGE, NORTH, CORNER, EAST, WORKSHOP, NOOK, WEST, DORM_A, DORM_B, OFFICE, FAR];

const zone = ccw([[-5829.5, -1033], [-5808, -1019], [-5760, -992], [-5708, -963], [-5683, -954], [-5652, -965], [-5628, -985], [-5630, -1031], [-5670, -1064], [-5710, -1101], [-5748, -1137], [-5755, -1147], [-5770, -1149], [-5815, -1125], [-5866, -1093]]);
/** A rectangle by its axis (pointing right), its middle, how long and how wide; the plans above begin with a long side. */
interface Laid { u: P; x: number; y: number; l: number; w: number }
const RED = 0xc62a22, WHITE = 0xf0f1ee, TIN = 0xe3e6e6, RUST = 0xb06a5c, MOSS = 0x8c9884, CREAM = 0xe5ddc8, BEIGE = 0xcdb598, TEAL = 0x3f9aa4;

export const asat: Resort = {
  name: "ASAT Su Ariza Merkezi, Itfaiye", zone,
  lamps: [[[-5700, -1088], [-5640, -1036]], [[-5806, -1045], [-5737, -1090]], [[-5737, -1017], [-5683, -986]], [[-5668, -990], [-5662, -1038]]],
  // the finder takes the sheds' shadows and the vans for crowns
  tree: (x, y, r, k) => (BUILT.some(p => inside(p, x, y)) || inside([[-5812, -1038], [-5752, -1030], [-5712, -1096], [-5745, -1096], [-5806, -1056]], x, y) || inside([[-5742, -1014], [-5678, -976], [-5660, -1004], [-5672, -1052], [-5700, -1044], [-5722, -1036]], x, y) ? null : r < 1.6 ? "bush" : k < 0.2 ? "pine" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.GRAVEL);
    // ASAT's yard of worn concrete, the brigade's of dark asphalt
    paint(ccw([[-5815, -1040], [-5752, -1028], [-5712, -1093], [-5737, -1112], [-5747, -1094], [-5810, -1056]]), C.PARKING);
    paint(ccw([[-5744, -1013], [-5677, -974], [-5668, -962], [-5650, -986], [-5656, -1046], [-5662, -1054], [-5678, -1066], [-5692, -1066], [-5706, -1040], [-5722, -1040], [-5735, -1022]]), C.PARKING);
    way([[-5674, -1059], [-5663, -1070]], 12, C.PARKING);
    paint(ccw([[-5737, -1027], [-5722, -1042], [-5715, -1047], [-5700, -1074], [-5704, -1086]]), C.LAWN);
    paint(ccw([[-5831, -1090], [-5806, -1111], [-5773, -1128], [-5766, -1141], [-5815, -1122], [-5848, -1098]]), C.LAWN);
    way([[-5720, -1103], [-5750, -1083], [-5800, -1055]], 3, C.PAVERS);
    // bays of the brigade's yard
    for (let k = 0; k < 7; k++) way([[-5737 + k * 5.2, -1014 + k * 3], [-5732 + k * 5.2, -1022.6 + k * 3]], 0.25, C.LINE);
  },

  shapes(s) {
    const { box, rod, heightAt, car, coach, bush, tree, clear, person, flags, solar, plant, rooms } = s;
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** A block over a plan whose first side is one of its long ones: its axis, middle, length and width. */
    const lay = ([a, b, c]: P[]): Laid => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = unit(a, b); return { u: u[0] < 0 ? [-u[0], -u[1]] : u, x: (a[0] + c[0]) / 2, y: (a[1] + c[1]) / 2, l, w: Math.hypot(c[0] - b[0], c[1] - b[1]) }; };
    /** Walls and a low gable of metal with its ridge along the long side, the eaves a little proud. */
    const shed = (p: P[], h: number, wc: number, rc: number, o: Partial<Prism> = {}, pitch = 0.22) => {
      const m = lay(p), g = heightAt(m.x, m.y);
      box(m.x, m.y, m.u, m.l, m.w, g - 1, g + h, { wall: Wall.PLAIN, wc, rc, roof: Roof.FLAT, ...o });
      box(m.x, m.y, m.u, m.l + 0.8, m.w + 0.8, g + h, g + h + 0.25, { wall: Wall.PLAIN, wc: rc, rc, roof: Roof.HIP, slope: pitch });
      rod([m.x - (m.u[0] * (m.l - m.w)) / 2, m.y - (m.u[1] * (m.l - m.w)) / 2], g + h + 0.35 + (m.w / 2) * pitch, [m.x + (m.u[0] * (m.l - m.w)) / 2, m.y + (m.u[1] * (m.l - m.w)) / 2], g + h + 0.35 + (m.w / 2) * pitch, 0.16, 0xf4f4f0);
      return { ...m, g };
    };
    /** Openings along the side of a block that looks south: every `step` metres, from z0 to z1. */
    const openings = (m: Laid & { g: number }, z0: number, z1: number, step: number, wide: number, c: number, out = 0.05) => { const n: P = [m.u[1], -m.u[0]]; for (let t = -m.l / 2 + step * 0.7; t < m.l / 2 - step * 0.4; t += step) box(m.x + m.u[0] * t + n[0] * (m.w / 2 + out), m.y + m.u[1] * t + n[1] * (m.w / 2 + out), m.u, wide, 0.12, m.g + z0, m.g + z1, flat(c, c)); };
    // ---- the engine house: cream walls, a rust-red roof, the doors open on the yard with engines in them
    const house = shed(GARAGE, 5.6, CREAM, RUST, {}, 0.24);
    openings(house, 0, 4.4, 5.4, 4.2, 0x2b2f33); openings(house, 0.5, 2.6, 5.4, 2.6, RED, 0.2); openings(house, 2.6, 3.2, 5.4, 2.4, 0x3b4a57, 0.22); openings(house, 4.4, 4.8, 5.4, 4.6, 0xf4f2ec, 0.2);
    // ---- ASAT's white sheds, windows high up; the long eastern one is three storeys of offices and stores
    openings(shed(NORTH, 7, 0xc9cdcb, TIN), 4.4, 5.8, 5.6, 2, 0x40525e);
    openings(shed(CORNER, 7.6, 0xc9cdcb, TIN), 4.8, 6.2, 4.8, 1.8, 0x40525e);
    { const m = shed(EAST, 9.4, 0xe2ded2, TIN, { wall: Wall.SCHOOL, floor: 3.4 }, 0.18); solar([EAST[0], EAST[1], EAST[2], EAST[3]], m.g + 11.2, m.u, 30); }
    // ---- the long workshop under its green roof, the small huts, the western store behind its ivy wall
    openings(shed(WORKSHOP, 4.2, CREAM, MOSS, {}, 0.24), 1.2, 2.8, 4.4, 2.2, 0x40525e);
    openings(shed(NOOK, 3.8, CREAM, MOSS), 1.1, 2.6, 4, 1.8, 0x40525e);
    openings(shed(WEST, 3.8, CREAM, MOSS), 1.1, 2.6, 5, 2, 0x40525e);
    { const g = heightAt(-5784, -1086); box(-5784, -1076, unit([-5818, -1056], [-5746, -1096]), 8, 6, g + 4.2, g + 5.6, flat(CREAM, MOSS)); }
    openings(shed(OFFICE, 6.4, 0xd9cfba, 0x6e5248, {}, 0.3), 1, 2.4, 3.6, 1.6, 0x40525e); openings(shed(FAR, 6.4, 0xd9cfba, 0x6e5248, {}, 0.3), 3.8, 5.2, 3.6, 1.6, 0x40525e);
    // ---- the dormitory: beige floors with balconies of teal glass, a white top storey, a turfed terrace to the south
    for (const [i, p] of [DORM_A, DORM_B].entries()) {
      const m = lay(p), g = heightAt(m.x, m.y), n: P = [m.u[1], -m.u[0]], end: P = [-m.u[0], -m.u[1]];
      box(m.x, m.y, m.u, m.l, m.w, g - 1, g + 17, { wall: Wall.CUBES, wc: BEIGE, rc: 0xd8d2c4, roof: Roof.FLAT, floor: 3.4, seed: 3400 + i });
      for (let f = 1; f <= 5; f++) { box(m.x, m.y, m.u, m.l + 0.5, m.w + 0.5, g - 1 + f * 3.4, g - 0.75 + f * 3.4, flat(f % 2 ? 0x9a7f66 : 0xe9dfcc)); for (let t = -m.l / 2 + 3; t < m.l / 2 - 2; t += 5.4) box(m.x + m.u[0] * t + n[0] * (m.w / 2 + 0.55), m.y + m.u[1] * t + n[1] * (m.w / 2 + 0.55), m.u, 2.8, 0.14, g - 0.75 + f * 3.4, g + 0.25 + f * 3.4, flat(TEAL, TEAL, { airy: true })); }
      box(m.x, m.y, m.u, m.l - 2.4, m.w - 2.4, g + 17, g + 20.2, { wall: Wall.GLASS, wc: 0x9fc2c6, rc: 0xe3ddd0, roof: Roof.FLAT, floor: 3.2 }); box(m.x, m.y, m.u, m.l - 0.8, m.w - 0.8, g + 20.2, g + 20.6, flat(0xf6f3ea, 0xded8ca));
      box(m.x - m.u[0] * 4, m.y - m.u[1] * 4, m.u, 6, 5, g + 20.6, g + 23, flat(0xf1ede2, 0xcfc9ba)); plant(p, g + 20.6, 3, 3410 + i);
      box(m.x + n[0] * (m.w / 2 + 3.6), m.y + n[1] * (m.w / 2 + 3.6), m.u, m.l - 2, 6.4, g - 1, g + 3.6, flat(0xe9e2d0, 0x5d9465)); box(m.x + n[0] * (m.w / 2 + 6.7), m.y + n[1] * (m.w / 2 + 6.7), m.u, m.l - 2, 0.2, g + 3.6, g + 4.6, flat(TEAL, TEAL, { airy: true }));
      rooms([[m.x + n[0] * (m.w / 2 + 0.3) + end[0] * (m.l / 2 - 1), m.y + n[1] * (m.w / 2 + 0.3) + end[1] * (m.l / 2 - 1)], [m.x + n[0] * (m.w / 2 + 0.3) - end[0] * (m.l / 2 - 1), m.y + n[1] * (m.w / 2 + 0.3) - end[1] * (m.l / 2 - 1)]], g + 3, 4, 3.4, 3.6, 0.35);
    }
    // ---- the brigade's engines, parked in rows, and the men's red cars
    const engine = (x: number, y: number, u: P, long = 7.4) => {
      const g = heightAt(x, y), n: P = [-u[1], u[0]], part = (a: number, l: number, w: number, z0: number, z1: number, c: number, rc = c) => box(x + u[0] * a, y + u[1] * a, u, l, w, g + z0, g + z1, flat(c, rc));
      for (const a of [-long * 0.3, long * 0.3]) for (const e of [-1, 1]) box(x + u[0] * a + n[0] * e, y + u[1] * a + n[1] * e, u, 1.1, 0.45, g, g + 0.9, flat(0x202328));
      part(-1.1, long - 2.2, 2.5, 0.7, 2.6, RED, 0xa81f1a); part(long / 2 - 1, 2, 2.5, 0.7, 2.2, RED); part(long / 2 - 1.1, 1.8, 2.45, 2.2, 3, 0x26323d, RED); part(-1.1, long - 2.1, 2.56, 1.3, 1.55, 0xf4f4f0);
      for (const e of [-0.55, 0.55]) box(x + u[0] * -1 + n[0] * e, y + u[1] * -1 + n[1] * e, u, long - 1.8, 0.18, g + 2.75, g + 2.95, flat(0xc9ced1)); for (let a = -long / 2 + 0.4; a < long / 2 - 2; a += 0.7) box(x + u[0] * a, y + u[1] * a, n, 1.3, 0.12, g + 2.75, g + 2.9, flat(0xc9ced1));
    };
    const along: P = [0.87, 0.49];
    for (const [x, y] of [[-5680.5, -984.5], [-5678.6, -989], [-5676.8, -993.5], [-5675, -998], [-5673, -1002.5], [-5671, -1007]]) engine(x, y, along);
    for (const [x, y] of [[-5691.5, -1001.5], [-5689.5, -1006], [-5687, -1010.5]]) engine(x, y, along, 8.4);
    for (const [x, y] of [[-5728, -1009.5], [-5724.9, -1007.7]]) engine(x, y, [-0.5, 0.866]);
    for (const [x, y] of [[-5663, -1044], [-5660, -1047]]) engine(x, y, along, 6);
    for (const [x, y] of [[-5718, -1020], [-5709, -1032], [-5687, -1057]]) car(x, y, [0.5, -0.866], Math.round(x), RED);
    for (const [x, y] of [[-5657, -1030], [-5653, -1028], [-5681, -1016]]) car(x, y, along, Math.round(y));
    // ---- ASAT's white vans: by the northern shed, in the middle of the yard, along the planted line and by the gate
    const van = (x: number, y: number, u: P, k: number) => { if (clear(x, y, 1.6)) { if (hash(k, 3420) < 0.65) coach(x, y, u, 5.4, WHITE); else car(x, y, u, k, WHITE); } };
    const file = (a: P, b: P, n: number, u: P, seed: number, full = 0.85) => { for (let k = 0; k < n; k++) if (hash(seed, k, 3421) < full) van(a[0] + ((b[0] - a[0]) * k) / (n - 1), a[1] + ((b[1] - a[1]) * k) / (n - 1), u, seed + k); };
    const across: P = [0.88, 0.47];
    file([-5781, -1035], [-5764, -1026], 5, [0.47, -0.88], 3500); file([-5773, -1040], [-5761, -1033], 4, across, 3520); file([-5767, -1046], [-5756, -1040], 3, across, 3540);
    file([-5797, -1045], [-5780, -1054], 6, across, 3560); file([-5794, -1051], [-5783, -1056], 3, across, 3580);
    file([-5754, -1061], [-5744, -1067], 4, across, 3600); file([-5738, -1066], [-5724, -1076], 5, across, 3620); file([-5746, -1074], [-5730, -1083], 5, across, 3640);
    file([-5737, -1106], [-5717, -1098], 7, [0.5, -0.866], 3660);
    // the planted line down the yard
    for (let k = 0; k < 18; k++) tree([-5793 + k * 3.9, -1040.5 - k * 2.45], 1.1, "leaf", 3700 + k);
    // ---- the gates on the avenue: the brigade's red beam with its name, ASAT's pylon and hut
    { const u: P = [0.766, 0.643], c: P = [-5668, -1059.5], g = heightAt(...c);
      for (const t of [-10, 10]) box(c[0] + u[0] * t, c[1] + u[1] * t, u, 0.9, 0.9, g - 0.5, g + 6.2, flat(RED));
      const size = 1.4, cell = size / PPM / u[0];
      box(c[0], c[1], u, 22, 0.5, g + 6.2, g + 8.6, flat(RED, RED, { bright: true, sign: { text: "ANTALYA ITFAIYE", colours: [0xffffff], cell, rise: size / PPM / CP, left: (22 - breadth("ANTALYA ITFAIYE") * cell) / 2, up: 0.3 } }));
      box(c[0] + 12, c[1] + 4, u, 3.4, 3.4, g - 0.5, g + 3.2, flat(WHITE, RUST)); flags([[c[0] - 15, c[1] - 9], [c[0] - 11, c[1] - 5.6]], 2); }
    { const c: P = [-5733, -1112], g = heightAt(...c), size = 1.3, cell = size / PPM;
      box(...c, [1, 0], 7, 0.8, g - 0.5, g + 5.4, flat(WHITE, 0x2f6fc0, { bright: true, sign: { text: "ASAT", colours: [0x1f5fae], cell, rise: size / PPM / CP, left: (7 - breadth("ASAT") * cell) / 2, up: 2.6 } }));
      box(-5742, -1116, [0.766, 0.643], 6, 4, g - 0.5, g + 3.2, { wall: Wall.GLASS, wc: 0x6f95aa, rc: 0x3f7fc0, roof: Roof.HIP, slope: 0.3, floor: 3 }); }
    // ---- masts, walls with railings, the tent, trees along the avenue and round the dormitory
    { const g = heightAt(-5656, -1002); box(-5656, -1002, along, 9, 6.4, g + 2.8, g + 3, { wall: Wall.PLAIN, roof: Roof.HIP, slope: 0.3, wc: WHITE, rc: WHITE }); for (const e of [-4, 4]) for (const f of [-2.8, 2.8]) rod([-5656 + e * 0.87 - f * 0.49, -1002 + e * 0.49 + f * 0.87], g, [-5656 + e * 0.87 - f * 0.49, -1002 + e * 0.49 + f * 0.87], g + 2.9, 0.09, 0xd9dcdb); }
    rod([-5699, -1076], heightAt(-5699, -1076), [-5699, -1076], heightAt(-5699, -1076) + 18, 0.2, 0xb9bec1);
    for (let i = 0; i < zone.length; i++) {
      const p = zone[i], q = zone[(i + 1) % zone.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), d: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = Math.round(l / 3);
      for (let k = 0; k < n; k++) { const x = p[0] + d[0] * (l * (k + 0.5) / n), y = p[1] + d[1] * (l * (k + 0.5) / n), z = heightAt(x, y); if (Math.hypot(x + 5668, y + 1059.5) < 11 || Math.hypot(x + 5732, y + 1120) < 9 || BUILT.some(b => inside(b, x, y))) continue; box(x, y, d, l / n + 0.05, 0.3, z - 0.5, z + 0.9, flat(0xd9d4c8, 0xe9e5da)); rod([x - d[0] * 1.5, y - d[1] * 1.5], z + 1.8, [x + d[0] * 1.5, y + d[1] * 1.5], z + 1.8, 0.05, 0x2f5f9e); rod([x, y], z + 0.9, [x, y], z + 1.9, 0.05, 0x2f5f9e); if (x < -5800 && hash(i, k, 3430) < 0.6) bush(x, y, 0.8, 3720 + k + i * 40, z + 0.7); }
    }
    for (let k = 0; k < 13; k++) { const x = -5708 + k * 6.2, y = -1095 + k * 5.2; if (Math.hypot(x + 5668, y + 1059.5) > 14) tree([x, y], 2.3 + hash(k, 3431), "leaf", 3760 + k); }
    for (let k = 0; k < 34; k++) { const x = -5848 + hash(k, 3432) * 90, y = -1145 + hash(k, 3433) * 50; if (inside(zone, x, y) && clear(x, y, 2.6) && y < -1096 - (x + 5830) * 0.5) tree([x, y], 1.8 + hash(k, 3434) * 1.8, k % 3 ? "pine" : "leaf", 3780 + k); }
    // the old trees of the brigade's yard
    for (const [k, [x, y, r]] of ([[-5721, -1032, 3.2], [-5726, -1037, 3], [-5718, -1039, 2.6], [-5731, -1031, 2.4], [-5675, -1024, 3.6], [-5674, -1032, 3], [-5670, -1029, 2.4], [-5672, -984, 3], [-5668, -993, 2.4], [-5650, -1002, 2.8], [-5663, -1004, 2.2], [-5646, -1012, 3], [-5641, -1022, 3.2], [-5710, -1064, 2.6], [-5707, -1072, 2.8], [-5700, -1078, 2.4], [-5680, -1062, 3], [-5637, -1013, 2.6]] as [number, number, number][]).entries()) tree([x, y], r, k % 4 ? "leaf" : "pine", 3790 + k);
    for (let k = 0; k < 9; k++) person(-5705 + hash(k, 3435) * 30, -1030 + hash(k, 3436) * 20, 3800 + k);
  },
};
