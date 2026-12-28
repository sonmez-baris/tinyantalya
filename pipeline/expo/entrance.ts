// The Blue Zone's southern part as it stood at COP31: the registration hall A with its red portals and canopies, pavilion halls B1 and B2, the glass dome of the
// butterfly garden with its pond, the green-roofed restaurant, the zero-waste depot, the pick-up loop, the fence and the gates from the footbridges. Read off the aerial
// photograph of November 2026, the satellite of summer 2026, the official Blue Zone map and the architects' photographs.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, walk } from "../grid.ts";
import { C, Roof, Wall } from "../shapes.ts";
import { arc, rect, type Resort, unit } from "../kundu/resort.ts";
import { ZONES } from "./zones.ts";

const WALL = 0xf0eee8, WHITE = 0xf6f5f0, GREY = 0x9ba1a5, BLUE = 0x2c56a6, RED = 0xc8261e, STEEL = 0xb9bec1;
const U: P = [0.906, 0.423];
/** Hall A: `s` metres from its north end towards the highway, `d` metres from its west wall towards the forecourt. */
const AV: P = [0.489, -0.872], AW: P = [0.872, 0.489];
const A = (s: number, d: number): P => [9772 + AV[0] * s + AW[0] * d, 13861 + AV[1] * s + AW[1] * d];
const bay = (f: (s: number, t: number) => P, s0: number, s1: number, t0: number, t1: number) => ccw([f(s0, t0), f(s1, t0), f(s1, t1), f(s0, t1)]);
/** Hall B1: `s` from the Peaceway towards the highway, `t` from its west wall eastwards. */
const BV: P = [0.527, -0.85], BW: P = [0.85, 0.527];
const B = (s: number, t: number): P => [9919 + BV[0] * s + BW[0] * t, 13847 + BV[1] * s + BW[1] * t];
const B2 = ccw([[10010, 13899], [10016, 13880], [10049, 13826], [10082, 13846], [10089, 13832], [10054, 13811], [10099, 13739], [10252, 13824], [10210, 13897], [10175, 13878], [10166, 13895], [10200, 13914], [10161, 13982]]);
const NOTCHES: P[][] = [[[10049, 13826], [10054, 13811], [10089, 13832], [10082, 13846]], [[10166, 13895], [10175, 13878], [10210, 13897], [10200, 13914]]];
/** The restaurant's two wings under their green roof, the white service tent beside it, the depot by the highway. */
const RESTAURANT = ccw([[9982, 13752], [9968, 13737], [10001, 13704], [10036, 13739], [10028, 13747], [10024, 13743], [10017, 13750], [10004, 13737], [9999, 13736]]);
const SERVICE = rect([10062, 13730], U, 40, 16), DEPOT = ccw([[10167, 13721], [10208, 13740], [10198, 13763], [10156, 13744]]);
/** The broad white roof from the bistro's marquees across to B2. */
const PAVILION = rect([10053, 13764], U, 36, 22);
/** The low flat buildings round the pick-up loop, from the west round to the east. */
const LOW: P[][] = [
  [[9840, 13672], [9849, 13653], [9867, 13662], [9857, 13679]], [[9860, 13639], [9872, 13618], [9885, 13629], [9875, 13645]], [[9875, 13618], [9892, 13606], [9908, 13606], [9930, 13615], [9924, 13633], [9901, 13624], [9885, 13628]],
  [[9932, 13634], [9940, 13618], [9971, 13632], [9965, 13648]], [[9966, 13648], [9971, 13634], [10002, 13648], [9998, 13662]], [[9999, 13662], [10003, 13649], [10018, 13656], [10012, 13670]],
];
const DOME: P = [9916, 13712], STAR: P = [9877.5, 13840];
const POND: P[] = [[9899, 13836], [9910, 13832], [9913, 13800], [9913, 13775], [9911, 13761], [9896, 13757], [9878, 13746], [9863, 13720], [9850, 13720], [9837, 13711], [9831, 13719], [9851, 13728], [9862, 13746], [9860, 13761], [9875, 13765], [9890, 13765], [9901, 13783], [9902, 13803], [9892, 13822], [9893, 13832]];
/** The white marquees of the bistro between B1 and the restaurant. */
const TENTS: P[] = [B(100, 20), B(101, 34), B(101, 48), B(102, 62), B(114, 40), B(115, 54), B(115, 68)];
/** The inner drive along the canal, the ring from the depot to the forecourt, the way out past the dome, the loop of the pick-up zone. */
const CANAL: P[] = [[9678, 13916], [9700, 13884], [9750, 13800], [9790, 13732], [9818, 13685], [9846, 13633], [9864, 13605], [9886, 13593]];
const RING: P[] = [[10290, 13821], [10252, 13801], [10196, 13775], [10162, 13759], [10067, 13712], [10040, 13696], [10015, 13690], [9992, 13691], [9970, 13706], [9950, 13740], [9924, 13757], [9922, 13794], [9914, 13837], [9906, 13848]];
const EXIT: P[] = [[9816, 13680], [9838, 13695], [9866, 13706], [9884, 13726], [9897, 13744], [9922, 13756]];
const LOOP: P[] = [[9895, 13650], [9903, 13654], [9918, 13641], [9946, 13656], [9981, 13672], [10008, 13683], [10036, 13688], [10040, 13678], [10012, 13672], [9982, 13659], [9950, 13644], [9921, 13632], [9901, 13625], [9890, 13632]];
const WALKS: P[][] = [
  [[9886, 13866], [9878, 13861], [9860, 13850], [9842, 13826], [9836, 13800]], [[9906, 13848], [9892, 13868], [9872, 13884], [9850, 13902]], [[9878, 13822], [9884, 13800], [9880, 13775], [9858, 13766], [9844, 13746], [9830, 13732], [9816, 13722]],
  [[9838, 13695], [9852, 13692], [9876, 13690], [9892, 13686], [9916, 13681], [9940, 13690], [9960, 13699]], [[9924, 13758], [9940, 13765], [9962, 13757], [9980, 13757]], [[9830, 13745], [9812, 13750], [9800, 13744]],
];
const FLAGS = [0xd23b2e, 0x2f5f9e, 0xf4f4f0, 0x3f9a4f, 0x2c7ac8, 0xf0c33c];
/** Tall lamps of the yards: before the halls' doors, round the forecourt, along the kerbs of the pick-up zone. */
const YARDS: P[][] = [[A(0, -26), A(116, -26)], [A(6, 60), A(110, 60)], [A(8, 90), A(96, 90)], [B(97, 0), B(97, 90)], [[10016, 13876], [10052, 13812], [10096, 13735], [10250, 13820]], [[9896, 13646], [9940, 13658], [9980, 13676], [10030, 13690]], [[10156, 13714], [10212, 13739]]];
const BUILT: P[][] = [bay(A, 0, 118, -23, 51), bay(B, 0, 93, 0, 96), B2, RESTAURANT, SERVICE, PAVILION, DEPOT, ...LOW, arc(DOME, 27, 0, 340, 17)];

export const entrance: Resort = {
  name: "entrance", zone: ZONES.entrance,
  pools: [{ p: POND, c: C.POND, bathers: false }],
  lots: [{ l: [[9675, 13912], [9752, 13778]], full: 0.3 }],
  edges: [{ l: [[9642, 13947], [9852, 13581], [9889, 13588], [10298, 13777]], kind: "fence", h: 2.4, c: 0x8d979c }],
  lamps: [...WALKS, ...YARDS, CANAL, RING, EXIT],
  tree: (x, y, r, k) => (BUILT.some(p => inside(p, x, y)) ? null : y < 13780 && x < 9960 ? (k < 0.45 ? "palm" : k < 0.7 ? "pine" : "leaf") : k < 0.2 && r < 3 ? "palm" : k < 0.5 ? "pine" : "leaf"),

  ground({ paint, way, ring }) {
    paint(ccw(ZONES.entrance), C.LAWN);
    // paving round the halls: the forecourt, the yard of the bistro, the aisle between B1 and B2, the service strip
    paint(ccw([A(-6, -2), A(104, -2), A(104, 52), [9890, 13808], [9910, 13840], [9896, 13862], [9868, 13884], [9826, 13908], [9806, 13893]]), C.PLAZA);
    paint(ccw([B(-6, -5), B(94, -5), B(122, 14), [10040, 13756], [10036, 13752], [10086, 13752], [10099, 13736], [10254, 13822], [10236, 13868], [10206, 13928], [10168, 13987], [10006, 13903]]), C.PLAZA);
    paint(ccw([[10040, 13712], [10088, 13722], [10150, 13738], [10212, 13738], [10204, 13768], [10156, 13752], [10090, 13742], [10040, 13744]]), C.CONCRETE);
    // the main entrance from the road: pale slabs crossed by dotted grey bands
    paint(bay(A, 6, 112, -34, -12), C.PLAZA); for (let s = 14; s < 108; s += 14) paint(bay(A, s, s + 4.6, -34, -12), C.PAVERS);
    // the round paved plaza with its many-pointed star
    paint(arc(STAR, 18, 0, 348, 30), C.KORDON); paint(arc(STAR, 16, 0, 348, 30), C.PLAZA);
    for (let k = 0; k < 16; k++) { const a = (k / 16) * 360; for (const [r0, r1, w, c] of [[8.6, 15, 8, C.SLATE], [3.4, 9.6, 9, C.PAVERS]]) { const t = c === C.SLATE ? a : a + 11.25, q = (r: number, e: number): P => [STAR[0] + Math.cos(((t + e) * Math.PI) / 180) * r, STAR[1] + Math.sin(((t + e) * Math.PI) / 180) * r]; paint(ccw([q(r0, 0), q((r0 + r1) / 2, -w), q(r1, 0), q((r0 + r1) / 2, w)]), c); } }
    paint(arc(STAR, 3, 0, 340, 16), C.PAVE);
    // the fountain's basin and the bed of burnt earth before the hall's east front
    paint(bay(A, 68, 96, 56, 61), C.WATER); ring(bay(A, 68, 96, 56, 61), 0.8, C.MARBLE); paint(bay(A, 70, 94, 63.5, 68.5), C.SOIL);
    // the drives, the pick-up loop with its oval island
    way(CANAL, 7, C.TARMAC); way(RING, 7, C.TARMAC); way(EXIT, 5.4, C.TARMAC);
    paint(ccw(LOOP), C.TARMAC); way([[10030, 13683], [10046, 13694]], 8, C.TARMAC); const island = arc([0, 0], 1, 0, 340, 17).map(([x, y]): P => [9901 + x * 8 * 0.91 - y * 4 * 0.42, 13640 + x * 8 * 0.42 + y * 4 * 0.91]); paint(island, C.LAWN); ring(island, 0.6, C.RIM);
    way([[9828, 13668], [9848, 13655], [9872, 13652], [9894, 13652]], 4, C.PAVERS); way([[9856, 13582], [9860, 13598], [9872, 13602]], 6, C.PAVERS);
    // the garden round the dome, walks of the park
    paint(arc(DOME, 30, 0, 348, 30), C.KORDON); paint(arc(DOME, 26.4, 0, 348, 30), C.PLAZA);
    for (const l of WALKS) way(l, 3, C.KORDON);
    way([[9866, 13679], [9872, 13668], [9890, 13662], [9940, 13668], [9972, 13680]], 2.2, C.KORDON); way([[9800, 13744], [9793, 13716], [9806, 13700], [9822, 13700], [9838, 13695]], 2.2, C.KORDON);
  },

  shapes(s) {
    const { prism, turn, box, rod, block, table, board, heightAt, tree, lamp, clear, person, crowd, flags, fountain, coach, plain, add, on, palm } = s;
    const g = heightAt(9815, 13825);
    const slab = (p: P[], c: number, b: number, t: number, o = {}) => prism(p, b, t, plain(c, c, o));
    /** A roof or wall top that rises from height `z0` on the line through `q`, `k` metres for every metre along `n`. */
    const pitch = (n: P, q: P, z0: number, k: number): [number, number, number] => [n[0] * k, n[1] * k, z0 - k * (n[0] * q[0] + n[1] * q[1])];
    const seam = (p: P[], b: number, t: number, plane: [number, number, number], rc = WHITE, wc = WALL) => prism(p, b, t, { wall: Wall.PLAIN, roof: Roof.SEAM, wc, rc, plane });
    const glow = (q: P, u: P, l: number, z: number, c = 0xffd48a) => box(q[0], q[1], u, l, 0.2, z, z + 0.3, plain(0xf4f1e6, 0xf4f1e6, { airy: true, neon: c }));

    // ---- hall A: the box under its flat grey roof, six white lanterns in a row
    prism(bay(A, 0, 118, 0, 39.2), g - 1, g + 12, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WALL, rc: GREY });
    for (let k = 0; k < 6; k++) { const q = A(7 + k * 20, 20); box(...q, AV, 4.2, 3.6, g + 12, g + 13, plain(WHITE, WHITE, { neon: 0xc8bc98 })); prism(rect(q, AV, 3.8, 3.2), g + 13, g + 13.1, { roof: Roof.HIP, slope: 0.8, wc: WHITE, rc: WHITE, neon: 0xc8bc98 }); }
    // the walls washed with light from their feet
    for (const [a, b] of [[[0, 39.3], [118, 39.3]], [[118.1, 39.2], [118.1, 0]]]) for (let k = 0; k < 8; k++) { const z = a[0] + ((b[0] - a[0]) * (k + 0.5)) / 8, d = a[1] + ((b[1] - a[1]) * (k + 0.5)) / 8; glow(A(z, d), a[0] === b[0] ? AW : AV, 3.4, g + 9.6, 0xffcf8a); }
    // the south end: rows of windows and a door; the west front: the perforated screen's ribs
    for (let d = 4; d < 36; d += 3.4) { const q = A(118.15, d); for (const z of [2.2, 5.6]) box(...q, AW, 2.4, 0.25, g + z, g + z + 2.2, plain(0x4a6272, 0x4a6272, { neon: hash(d * 7, z, 41) < 0.6 ? 0xd9b070 : undefined })); }
    box(...A(118.3, 8), AW, 5, 0.4, g, g + 3.4, plain(0x33434f));
    for (let z = 2; z < 118; z += 3) box(...A(z, -0.2), AV, 0.5, 0.3, g, g + 11, plain(0xe3e0d8));
    // the two red portals with the glass of their doors: the Blue Zone's way in from the road, the way out to the grounds
    for (const [d, e] of [[-0.9, -1], [40.1, 1]]) { box(...A(59, d), AV, 23, 1.8, g, g + 9.4, plain(RED)); box(...A(59, d + e * 0.95), AV, 19, 0.3, g, g + 7.8, plain(0x9fb3bc, 0x9fb3bc, { neon: 0xe0c080 })); box(...A(59, d + e * 1.15), AV, 19.4, 0.3, g + 3.4, g + 3.9, plain(RED)); }
    // the roofed aisle on the west: a shallow gable on white columns, then the wing of glazed lattice that rises over the forecourt
    for (let z = 0; z < 117; z += 14.8) { const z1 = Math.min(118, z + 14.6); for (const [d0, d1, from, k] of [[-6.25, 0, 0, -0.3], [-12.5, -6.25, -12.5, 0.3]]) prism(bay(A, z, z1, d0, d1), g + 11.6, g + 14.2, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: WALL, rc: WHITE, plane: pitch(AW, A(0, from), g + 12.1, k), neon: 0x6a5a3c }); }
    const up = (d: number) => g + 12.2 + (-12.5 - d) * 0.34;
    for (let z = 0; z <= 118; z += 2.95) rod(A(z, -12.5), up(-12.5), A(z, -23), up(-23), z % 14.75 < 0.1 ? 0.28 : 0.13, WHITE);
    for (let d = -13.7; d > -22.6; d -= 1.3) rod(A(0, d), up(d), A(118, d), up(d), 0.11, 0xdfe6e8); rod(A(0, -23), up(-23), A(118, -23), up(-23), 0.34, WHITE);
    for (let z = 1; z <= 118; z += 14.6) { const q = A(z, -12.5); rod(q, heightAt(...q) - 0.3, q, g + 12.2, 0.42, WHITE); glow(A(z + 0.2, -11.8), AV, 1.4, g + 4); }
    // the canopy on the east, flat, on its own thin columns
    for (let z = 0; z < 117; z += 14.8) prism(bay(A, z + 0.2, Math.min(118, z + 14.6), 39.2, 50.6), g + 12.4, g + 13.4, { wall: Wall.PLAIN, roof: Roof.SEAM, wc: WHITE, rc: 0xeef0ee, plane: pitch(AW, A(0, 39.2), g + 12.6, 0.05), neon: 0x5a4c34 });
    for (let z = 1; z <= 118; z += 14.6) { const q = A(z, 49.6); rod(q, heightAt(...q) - 0.3, q, g + 13, 0.34, WHITE); glow(A(z, 48.6), AV, 1.6, g + 5); }
    for (let z = 2; z < 118; z += 2.9) rod(A(z, 50.9), g + 13.1, A(z + 0.02, 52), g + 13.1, 0.14, WHITE);

    // ---- at the main entrance: blue totems, the zone's name on two boards, queue posts, the screening tents by the road
    for (const z of [40, 79]) { const q = A(z, -28); box(...q, AW, 2.2, 0.5, heightAt(...q), heightAt(...q) + 5.6, plain(BLUE, BLUE, { neon: 0x1c3f86 })); box(...A(z - 0.35, -28), AW, 1.6, 0.1, heightAt(...q) + 3.6, heightAt(...q) + 4.6, plain(WHITE)); }
    for (const z of [24, 92]) { const q = A(z, -30); board(...q, heightAt(...q) + 1.2, "BLUE ZONE", 1.2, WHITE, BLUE); }
    for (const z of [50, 56, 62, 68]) for (let d = -30; d < -24; d += 1.6) { const q = A(z, d), h = heightAt(...q); rod(q, h, q, h + 1.1, 0.06, 0x3a4350); }
    for (const z of [18, 100]) prism(rect(A(z, -29), AV, 7, 6), g + 2.8, g + 3, { roof: Roof.TENT, slope: 0.45, wc: WHITE, rc: WHITE });
    for (const z of [18, 100]) for (const e of [-3.3, 3.3]) for (const f of [-2.8, 2.8]) { const q = A(z + e, -29 + f); rod(q, heightAt(...q), q, g + 2.9, 0.1, STEEL); }
    for (let z = 2; z <= 116; z += 9.5) { const q = A(z, -25.5); tree(q, 1.5, "leaf", 5100 + Math.round(z)); }

    // ---- the forecourt: jets in the basin, scorched chairs set out as a work of art, the rusted steel room, a twisted column of steel, masts of spotlights
    for (let z = 70; z <= 94; z += 3) fountain(A(z, 58.5), 1);
    for (let z = 71; z < 94; z += 3.3) for (const [d, c] of [[54, 0xd9b98a], [66, 0x6a4a34]]) { const q = A(z, d), h = heightAt(...q); box(...q, AV, 0.7, 0.7, h + 0.45, h + 0.6, plain(c)); box(q[0] + AW[0] * 0.3, q[1] + AW[1] * 0.3, AV, 0.7, 0.12, h + 0.6, h + 1.5, plain(c)); for (const e of [-0.28, 0.28]) rod([q[0] + AV[0] * e, q[1] + AV[1] * e], h, [q[0] + AV[0] * e, q[1] + AV[1] * e], h + 0.5, 0.06, 0x6d4a30); }
    { const h = heightAt(...A(34, 60)), rust = 0x8a4a2c; seam(bay(A, 26, 42, 56, 57), h - 0.4, h + 6.4, pitch(AV, A(26, 56), h + 6.2, -0.14), 0xa35a34, rust); seam(bay(A, 30, 41, 63, 64), h - 0.4, h + 5.4, pitch(AV, A(30, 63), h + 3.2, 0.2), 0xa35a34, rust); slab(bay(A, 41, 42, 57, 63), 0x9a5a36, h - 0.4, h + 4.6); }
    { const q = A(52, 66), h = heightAt(...q); slab(rect(q, U, 2.6, 2.6), 0x4b5258, h - 0.2, h + 0.4); for (let k = 0; k < 14; k++) { const a = k * 0.5; box(...q, [Math.cos(a), Math.sin(a)], 2.2 - k * 0.08, 0.45, h + 0.4 + k * 0.55, h + 0.9 + k * 0.55, plain(k % 2 ? 0xdfe4e8 : 0xaab4bd)); } }
    for (const [z, d] of [[20, 70], [62, 74], [100, 70]]) { const q = A(z, d), h = heightAt(...q); rod(q, h, q, h + 15, 0.18, 0x3a4350); for (let k = 0; k < 6; k++) box(q[0] + (k % 2 ? 0.55 : -0.55), q[1], [1, 0], 0.7, 0.5, h + 11 + k * 0.7, h + 11.45 + k * 0.7, plain(0x39424c, 0x39424c, { neon: 0xfff0c8, airy: true })); lamp(q, 9, false); }
    // the nations' flags in a row, the exit signs, olive trees in planters
    flags([A(-8, 52), A(20, 84)], 24, FLAGS); flags([A(-13, 55), A(10, 82)], 18, [0x2f5f9e, 0xd23b2e, 0xf4f4f0, 0x2c7ac8]);
    for (const [z, d] of [[44, 54], [76, 70]]) { const q = A(z, d), h = heightAt(...q); box(...q, [1, 0], 1.3, 0.4, h, h + 3.4, plain(BLUE, BLUE, { neon: 0x1c3f86 })); board(q[0], q[1] - 0.3, h + 2.2, "EXIT", 0.5, WHITE, BLUE, true); }
    for (const [z, d] of [[12, 56], [20, 56], [46, 56], [104, 56], [98, 66], [40, 70], [84, 76], [56, 88]]) { const q = A(z, d), h = heightAt(...q); slab(rect(q, AV, 2.6, 2.6), 0x6d7377, h - 0.2, h + 0.6); tree(q, 1.3, "citrus", 5200 + z, 3.6); }
    for (const [x, y] of arc(STAR, 20, 195, 345, 7)) palm([x, y], 7);
    crowd(bay(A, 30, 100, 53, 92), 70, 71); crowd(bay(A, 36, 82, -33, -13), 34, 72); crowd(arc(STAR, 16, 0, 340, 17), 18, 73);

    // ---- hall B1: two long white gables side by side, their ends towards the highway ribbed in red
    for (const t0 of [0, 48]) {
      const h = heightAt(...B(46, t0 + 24));
      seam(bay(B, 0, 93, t0, t0 + 24), h - 1, h + 15.1, pitch(BW, B(0, t0), h + 11, 4 / 24)); seam(bay(B, 0, 93, t0 + 24, t0 + 47.8), h - 1, h + 15.1, pitch(BW, B(0, t0 + 24), h + 15, -4 / 24));
      for (let t = 3; t < 46; t += 7) glow(B(93.4, t0 + t), BW, 3.4, h + 9.4, 0xffcf8a); for (let z = 6; z < 92; z += 12) glow(B(z, t0 ? 96.1 : -0.3), BV, 3, h + 9.4, 0xffcf8a);
      rod(B(0, t0 + 24), h + 15.2, B(93, t0 + 24), h + 15.2, 0.4, 0xd9dcda); for (let z = 15.5; z < 90; z += 15.5) { rod(B(z, t0 + 0.4), h + 11.2, B(z, t0 + 24), h + 15.2, 0.16, 0xd4d8d8); rod(B(z, t0 + 24), h + 15.2, B(z, t0 + 47.4), h + 11.2, 0.16, 0xd4d8d8); }
      for (const t of [8, 17, 30, 39]) { const top = 11.6 + (24 - Math.abs(t - 23.9)) / 6; let last: [P, number] | null = null; for (let k = 0; k <= 10; k++) { const a = (k / 10) * 3.1416, q = B(93.3, t0 + t - Math.cos(a) * 3.4), z = h + 6 + Math.sin(a) * (top - 7.2); if (last) rod(last[0], last[1], q, z, 0.18, 0xb9604a); last = [q, z]; } for (const e of [-3.4, 3.4]) rod(B(93.3, t0 + t + e), h, B(93.3, t0 + t + e), h + 6, 0.14, 0xb9604a); }
      for (const t of [12, 36]) { box(...B(93.25, t0 + t), BW, 7, 0.3, h, h + 3.6, plain(0x4a5a66, 0x4a5a66, { neon: 0xd9b070 })); glow(B(93.6, t0 + t), BW, 7.6, h + 4); }
    }
    for (let z = 6; z < 90; z += 8) box(...B(z, -0.15), BV, 0.5, 0.3, heightAt(...B(z, 0)), heightAt(...B(z, 0)) + 10, plain(0xe3e0d8));

    // ---- hall B2: white walls, two wide grey roofs with their rows of white lanterns and little roof lights, white sloped bays along the Peaceway
    { const h = heightAt(10130, 13830);
      prism(B2, h - 1, h + 13, { wall: Wall.PLAIN, roof: Roof.FLAT, wc: WALL, rc: GREY });
      const lantern = (q: P, z: number) => { box(...q, U, 5.6, 3.4, z, z + 1, plain(0xe9eae8, 0xe9eae8, { neon: 0xc8bc98 })); for (const e of [-1, 1]) prism(rect([q[0] + e * 1.3, q[1] + e * 0.6], U, 3, 3), z + 1, z + 1.1, { roof: Roof.HIP, slope: 1, wc: WHITE, rc: WHITE, neon: 0xc8bc98 }); };
      for (let t = 4; t < 174; t += 8) glow([10099 + 0.874 * t + 0.29, 13739 + 0.486 * t - 0.52], [0.874, 0.486], 3.4, h + 10.4, 0xffcf8a);
      for (let k = 0; k < 6; k++) { lantern([10044 + k * 24.6, 13872 + k * 14.2], h + 13); lantern([10096 + k * 24.6, 13787 + k * 14], h + 13); }
      for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) { const q: P = [10030 + i * 19 - j * 8, 13760 + i * 9 + j * 19]; if (inside(B2, q[0] - 3, q[1] - 3) && inside(B2, q[0] + 3, q[1] + 3)) box(...q, U, 1.5, 1.5, h + 13, h + 13.45, plain(0xd9dcdb, 0xf4f4f0)); }
      // the bays of the north roof rise towards the Peaceway
      const e: P = [0.875, 0.484], n: P = [-0.484, 0.875], F = (z: number, d: number): P => [10010 + e[0] * z - n[0] * d, 13899 + e[1] * z - n[1] * d];
      for (let z = 1; z < 168; z += 16.8) seam(bay(F, z, Math.min(171, z + 16.3), 0.6, 11.5), h + 13, h + 15.6, pitch(n, F(0, 11.5), h + 13.4, 0.19));
      for (const p of NOTCHES) { block(ccw(p), 7, WALL, 0xf4f3ee, { roof: Roof.METAL }); }
      for (let t = 6; t < 170; t += 11) { const q: P = [10099 + 0.874 * t + 0.29, 13739 + 0.486 * t - 0.52]; box(...q, [0.874, 0.486], 0.5, 0.3, h, h + 12, plain(0xe3e0d8)); if (t % 33 === 6) { box(q[0] + 4, q[1] + 2.1, [0.874, 0.486], 4, 0.3, h, h + 3.6, plain(0x4a5a66, 0x4a5a66, { neon: 0xd9b070 })); glow([q[0] + 4.1, q[1] + 1.9], [0.874, 0.486], 4.4, h + 4); } } }

    // ---- the butterfly garden: a faceted cone of teal glass, a flat crown, white ribs, a white strip towards the south-west, porches round its foot
    { const [x, y] = DOME, h = heightAt(x, y), gores = Array.from({ length: 32 }, (_, k) => (k % 2 ? 0x1f6570 : 0x2a7680)), glass = (b: number, r0: number, t: number, r1: number, c: number, neon = 0x175a66) => add({ k: "lathe", x, y, prof: [[b, r0], [t, r1]], tex: 0, c, seed: 3, neon, gores: c === gores[0] ? gores : undefined });
      turn(x, y, [[h - 0.6, 26], [h + 1.6, 26], [h + 1.8, 25]], 0xd4d9d8);
      glass(h + 1.8, 25.2, h + 9, 21.4, gores[0]); glass(h + 9, 21.6, h + 10.4, 20.8, 0x57a5a8, 0x55b0b4); glass(h + 10.4, 20.7, h + 18, 13, gores[0]);
      turn(x, y, [[h + 18, 13.6], [h + 18.8, 13.6]], 0xaebfc0); glass(h + 18.8, 12.6, h + 19.8, 11.4, 0x58aeb6, 0x328a92); glass(h + 19.8, 11.4, h + 20.3, 0.3, 0x6fbcc0, 0x328a92);
      const at = (a: number, r: number): P => [x + Math.cos(a) * r, y + Math.sin(a) * r];
      for (let k = 0; k < 16; k++) { const a = k * 0.3927 + 0.2; rod(at(a, 25.3), h + 1.8, at(a, 21.6), h + 9.6, 0.16, 0x9fc4c4); rod(at(a, 21.2), h + 10, at(a, 13.2), h + 18, 0.16, 0x9fc4c4); }
      for (const d of [-0.05, 0, 0.05]) { rod(at(4.12 + d, 25.4), h + 2, at(4.12 + d, 21.7), h + 9.6, 0.5, 0xeef4f2); rod(at(4.12 + d, 21.3), h + 10, at(4.12 + d * 0.7, 13.4), h + 18, 0.42, 0xeef4f2); }
      for (const [a, r] of [[1, 3], [2.6, 2], [4.2, 2.4]]) box(...at(a, r * 2), [1, 0], 3, 2.2, h + 19.4, h + 20.6, plain(STEEL));
      for (const a of [3.14, 3.9, 4.75, 5.4]) { const q = at(a, 26.6); box(...q, [-Math.sin(a), Math.cos(a)], 4.6, 3, h, h + 3.2, plain(WALL, 0xf8f7f2)); box(...at(a, 28.2), [-Math.sin(a), Math.cos(a)], 2.4, 0.3, h, h + 2.5, plain(0x33525a, 0x33525a, { neon: 0x8fd8d0 })); } }
    // the little gabled house west of it
    { const u: P = [0.5, -0.866], h = block(rect([9863, 13681], u, 16, 7), 3.4, WALL, WHITE, { roof: Roof.METAL }); box(9863, 13681, u, 16.4, 1.6, h + 3.4, h + 4.2, plain(0xd9dcda, WHITE)); }
    // bridges and stones of the pond
    for (const [a, b] of [[[9866, 13757], [9880, 13742]], [[9887, 13806], [9914, 13799]]] as P[][]) { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), h = heightAt(...a); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l, 2.6, h + 0.5, h + 0.75, plain(0xb98a5c, 0xc6a075)); for (const e of [-1.3, 1.3]) rod([a[0] - u[1] * e, a[1] + u[0] * e], h + 1.6, [b[0] - u[1] * e, b[1] + u[0] * e], h + 1.6, 0.08, WHITE); }
    for (let k = 0; k < 40; k++) { const i = Math.floor(hash(k, 5300) * POND.length), a = POND[i], b = POND[(i + 1) % POND.length], t = hash(k, 5301), q: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; if (clear(...q, 0.5)) s.boulder(...q, 0.5 + hash(k, 5302) * 0.7, 5310 + k, [0xd9cfba, 0xc9bda4, 0xe3dccb]); }

    // ---- the restaurant: glass walls, a green roof edged in white, tables under parasols in the fold of its wings
    { const h = block(RESTAURANT, 5.6, WHITE, 0x4f8f6c, { wall: Wall.GLASS, floor: 5 }); for (const [i, a] of RESTAURANT.entries()) { const b = RESTAURANT[(i + 1) % RESTAURANT.length]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.8, 1.5, h + 5.6, h + 6.1, plain(WHITE)); } for (const q of [[9990, 13728], [10012, 13725]] as P[]) box(...q, U, 4, 3, h + 6.4, h + 7.4, plain(STEEL, 0xd9dcdb)); }
    for (const [i, [x, y]] of ([[9997, 13746], [10004, 13750], [10011, 13752], [10019, 13757], [9991, 13757], [9999, 13758], [10009, 13761], [10036, 13752], [10033, 13760]] as P[]).entries()) { table([x, y], 0xf4f1ea, i); if (i % 2 === 0) s.parasol([x, y], i % 4 ? 0xf4f1ea : 0xd9cdb8, 2); }
    // the bistro's white marquees, the service tent with its doors, the generators behind
    for (const [i, q] of TENTS.entries()) { const h = heightAt(...q); prism(rect(q, BW, 10.4, 10.4), h + 3, h + 3.3, { roof: Roof.TENT, slope: 0.4, wc: WHITE, rc: i % 3 ? WHITE : 0xefeee8 }); for (const e of [-5, 5]) for (const f of [-5, 5]) { const w: P = [q[0] + BW[0] * e - BW[1] * f, q[1] + BW[1] * e + BW[0] * f]; rod(w, h, w, h + 3.1, 0.12, STEEL); } table(q, 0xf4f1ea, i); table([q[0] + 3, q[1] - 2.4], 0x2f5f9e, i + 2); glow([q[0], q[1] - 5.3], BW, 9, h + 2.8); }
    crowd(ccw([B(95, 10), B(95, 72), B(122, 72), B(122, 10)]), 36, 74);
    { const h = block(SERVICE, 4, WALL, 0xf8f7f2, { roof: Roof.METAL }); for (let k = -2; k <= 2; k++) { const q: P = [10062 + U[0] * k * 7.4 + U[1] * 8.2, 13730 + U[1] * k * 7.4 - U[0] * 8.2]; box(...q, U, 2, 0.3, h, h + 2.5, plain(k % 2 ? BLUE : 0x4a5a66)); } for (let k = -1; k <= 1; k++) box(10062 + U[0] * k * 12, 13730 + U[1] * k * 12, U, 3, 2, h + 4, h + 4.8, plain(STEEL, 0xd9dcdb)); }
    { const h = heightAt(10053, 13764), n: P = [-U[1], U[0]]; for (const e of [-1, 1]) { const q: P = [10053 + n[0] * e * 5.5, 13764 + n[1] * e * 5.5]; seam(rect(q, U, 36, 11), h - 1, h + 6, pitch(n, [10053, 13764], h + 5.8, -e * 0.14)); } }
    for (const [x, y] of [[10110, 13716], [10119, 13720]] as P[]) { const h = heightAt(x, y); box(x, y, U, 6, 2.6, h, h + 2.6, plain(0xd9dcdb, 0xc3cacd)); box(x, y, U, 1.4, 1.4, h + 2.6, h + 3.4, plain(0x5b6167)); }

    // ---- the zero-waste depot and compost centre: a long white shed, its doors, containers and sorting bins in their colours, a compost yard
    { const c: P = [10182, 13742], u: P = [0.91, 0.415], n: P = [-0.415, 0.91], at = (a: number, b: number): P => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b], h = block(DEPOT, 5, WALL, WHITE);
      for (const e of [1, -1]) seam(ccw([at(-23, 0), at(23, 0), at(23, e * 12.8), at(-23, e * 12.8)]), h + 5, h + 6.9, pitch(n, c, h + 6.8, -e * 0.13), WHITE);
      for (let a = -19; a <= 19; a += 7.6) { box(...at(a, -12.7), u, 4.6, 0.3, h, h + 3.6, plain(0x5b6b74)); glow(at(a, -13), u, 4.8, h + 3.8); }
      board(...at(-4, -14), h + 1.6, "SIFIR ATIK", 1.2, WHITE, 0x1f7a46);
      // the sorting bins at its west end, the skips and the compost heaps at its east end
      for (let k = 0; k < 10; k++) { const q = at(-25.6, -9 + k * 1.8); box(...q, n, 1.3, 1.2, heightAt(...q), heightAt(...q) + 1.4, plain([BLUE, 0xf0c33c, 0x3f9a4f, 0x8a8f94, 0xc8572d][k % 5])); }
      for (const [b, col] of [[-6, 0x3f9a4f], [1, 0x2f6fae]]) { const q = at(26.6, b); box(...q, n, 5.6, 2.4, heightAt(...q), heightAt(...q) + 2.4, plain(col)); }
      for (let k = 0; k < 4; k++) { const q = at(32 + (k % 2) * 4, -2 + k * 3); turn(...q, [[heightAt(...q), 1.9], [heightAt(...q) + 1.3, 0.3]], k % 2 ? 0x6d4f34 : 0x5a6a34); } }
    // a round white tank and a bicycle shelter beside the drive, the toilet cabins behind their low wall at the eastern end
    { const h = heightAt(10236, 13784); turn(10236, 13784, [[h - 0.3, 3.4], [h + 3, 3.4], [h + 3.6, 1.4]], 0xeeeee9); turn(10236, 13784, [[h + 3.62, 1.3], [h + 3.7, 1.3]], 0x3a4350); }
    { const u: P = [0.9, 0.435], h = heightAt(10278, 13795); for (const [k, q] of ([[10272, 13792], [10283, 13797.3]] as P[]).entries()) { box(...q, u, 9.6, 4.6, h - 0.3, h + 3, plain(WALL, 0xfaf9f5)); for (let d = -3; d <= 3; d += 2) box(q[0] + u[0] * d + u[1] * 2.35, q[1] + u[1] * d - u[0] * 2.35, u, 0.9, 0.2, h, h + 2.2, plain(k ? 0x2c56a6 : 0x6a7378)); } board(10272, 13786, h + 3.2, "WC", 0.7, WHITE, BLUE);
      const a: P = [10261, 13796], b: P = [10293, 13811.5]; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5, h - 0.4, h + 1.6, plain(0xd9d6ce, 0xeeece6)); }
    for (const [a, b] of [[[10078, 13704], [10090, 13709]], [[10078, 13704], [10083, 13694]]] as P[][]) { const u = unit(a, b), h = heightAt(...a); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, Math.hypot(b[0] - a[0], b[1] - a[1]) + 1, 3, h + 2.5, h + 2.7, plain(WHITE)); for (const q of [a, b]) rod(q, h, q, h + 2.6, 0.12, STEEL); }

    // ---- the pick-up zones: low cream buildings with flat roofs round the loop, a white roof over the kerb, electric shuttles waiting, signs
    for (const [i, p] of LOW.entries()) { const h = block(ccw(p), 4.2, 0xe9e2d2, 0xd3c8b4, { wall: Wall.PLAIN }); const m = p.reduce((a, q): P => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0] as P); for (let k = 0; k < 3; k++) box(m[0] + (k - 1) * 4.6, m[1] + (hash(i, k, 5400) - 0.5) * 3, U, 2, 1.4, h + 4.2, h + 4.9, plain(STEEL, 0xd9dcdb)); walk([...ccw(p), ccw(p)[0]], 5, 2, (x, y, dx, dy) => { if (dx > 0.3) { box(x + dy * 0.2, y - dx * 0.2, [dx, dy], 1.6, 0.3, h + 0.2, h + 2.6, plain(0x4a5a66, 0x4a5a66, { neon: hash(x, y, 5401) < 0.5 ? 0xd9b070 : undefined })); } }); }
    for (const [a, b] of [[[9906, 13659], [9940, 13675]], [[9952, 13667], [9986, 13683]]] as P[][]) { const u = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), h = heightAt(...a); box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, u, l, 3.6, h + 3.1, h + 3.35, plain(WHITE)); for (let t = 1; t < l; t += 6.5) { const q: P = [a[0] + u[0] * t, a[1] + u[1] * t]; rod(q, h, q, h + 3.2, 0.14, STEEL); glow(q, u, 2.4, h + 2.9); person(q[0] + 1.6, q[1] + 0.8, 5500 + t); person(q[0] + 3.2, q[1] - 0.6, 5600 + t); } }
    const shuttle = (x: number, y: number, u: P) => { coach(x, y, u, 8, 0xf2f4f2); box(x, y, u, 7.6, 2.16, heightAt(x, y) + 0.75, heightAt(x, y) + 1.05, plain(0x2f9a6a, 0x2f9a6a, { airy: true })); };
    for (const [x, y, ux, uy] of [[9914, 13646, 0.9, 0.44], [9930, 13653, 0.9, 0.44], [9961, 13653, 0.91, 0.42], [9976, 13661, 0.91, 0.42], [10006, 13675, 0.95, 0.3]]) shuttle(x, y, [ux, uy]);
    for (const [x, y] of [[9900, 13662], [9946, 13660]] as P[]) { const h = heightAt(x, y); box(x, y, [1, 0], 2.6, 0.4, h, h + 3.6, plain(BLUE, BLUE, { neon: 0x1c3f86 })); box(x, y - 0.24, [1, 0], 1.8, 0.1, h + 1.9, h + 2.9, plain(WHITE)); }
    // the turnstiles of the way out, under a red roof
    { const q: P = [9840, 13704], h = heightAt(...q), u: P = [0.57, -0.82]; box(...q, u, 9, 4, h + 3.2, h + 3.5, plain(RED, 0xd0463a)); for (const e of [-4, -1.4, 1.4, 4]) { const w: P = [q[0] + u[0] * e, q[1] + u[1] * e]; rod(w, h, w, h + 3.3, 0.14, STEEL); box(w[0], w[1], [-u[1], u[0]], 2.4, 0.3, h, h + 1.1, plain(0x5b6167)); } board(q[0], q[1] - 3.6, h + 3.6, "EXIT", 1.2, WHITE, RED); }

    // ---- blue banner strips on the fence, the gates where one comes down from the two footbridges, a security tent behind each
    walk([[9642, 13947], [9852, 13581]], 6.4, 3, (x, y, dx, dy, at) => { if (on([x, y])) box(x, y, [dx, dy], 3.2, 0.16, heightAt(x, y) + 0.7, heightAt(x, y) + 2.1, plain(Math.round(at / 6.4) % 4 ? BLUE : 0xf0eee8)); });
    walk([[9889, 13588], [10298, 13777]], 6.4, 3, (x, y, dx, dy, at) => { if (on([x, y])) box(x, y, [dx, dy], 3.2, 0.16, heightAt(x, y) + 0.7, heightAt(x, y) + 2.1, plain(Math.round(at / 6.4) % 4 ? BLUE : 0xf0eee8)); });
    for (const [a, b, tent] of [[[9853, 13583], [9868, 13588], [9866, 13598]], [[9966, 13624], [9981, 13631], [9970, 13636]]] as P[][]) {
      const h = heightAt(...a), u = unit(a, b), m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      for (const q of [a, b]) box(...q, u, 1.2, 1.2, h, h + 4.6, plain(BLUE)); box(...m, u, 17, 1, h + 4.6, h + 5.6, plain(BLUE, BLUE, { neon: 0x1c3f86 })); board(m[0], m[1] - 1.4, h + 4.4, "BLUE ZONE", 1.2, WHITE, BLUE);
      prism(rect(tent, U, 8, 5), h + 3, h + 3.2, { roof: Roof.TENT, slope: 0.4, wc: WHITE, rc: WHITE }); for (const e of [-3.6, 3.6]) for (const f of [-2.1, 2.1]) { const q: P = [tent[0] + e * U[0] - f * U[1], tent[1] + e * U[1] + f * U[0]]; rod(q, h, q, h + 3.1, 0.1, STEEL); }
    }

    // ---- new saplings on the lawns of the summit, in loose rows
    for (const [x0, y0, x1, y1, step] of [[9668, 13852, 9772, 13914, 9], [9700, 13800, 9748, 13850, 9], [9790, 13700, 9844, 13752, 10], [9868, 13660, 9992, 13686, 9], [9940, 13700, 9966, 13760, 8], [10040, 13660, 10290, 13775, 11], [10212, 13776, 10288, 13812, 8]]) {
      for (let x = x0, i = 0; x < x1; x += step, i++) for (let y = y0, j = 0; y < y1; y += step, j++) { const q: P = [x + (hash(i, j, x0) - 0.5) * step * 0.7, y + (hash(j, i, y0) - 0.5) * step * 0.7]; if (hash(i, j, y0 + 1) < 0.7 && inside(ZONES.entrance, ...q) && s.classAt(...q) === C.LAWN && clear(...q, 1.6) && !BUILT.some(p => inside(p, ...q))) tree(q, 1.1 + hash(i, j, 5800) * 0.9, hash(i, j, 5801) < 0.2 ? "pine" : "leaf", 6000 + i * 37 + j + x0); }
    }
    // palms along the dome's ring and the drive to the forecourt
    for (const [x, y] of arc(DOME, 33, 150, 390, 14)) if (s.classAt(x, y) === C.LAWN && clear(x, y, 1.2)) palm([x, y], 6 + hash(x, y, 5900) * 3);
    crowd(ccw([[9878, 13680], [9950, 13680], [9950, 13694], [9878, 13694]]), 16, 75); crowd(ccw([[9912, 13760], [9932, 13760], [9932, 13840], [9914, 13840]]), 20, 76); crowd(ccw([[9900, 13630], [10000, 13668], [9996, 13680], [9896, 13644]]), 16, 77);
  },
};
