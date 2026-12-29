// Mall of Antalya and Deepo Outlet, one long block by the airport on Serik Caddesi. The mall is the northern half: a flat roof with a
// raised band of hexagonal skylights, its front to the road a grey frame round white panels and a leaning tower of blue glass. Deepo is
// the southern half: an orange front with four white stepped pyramids over chequered bands and white arches, and behind it an eight-sided
// roof court with a glazed cone. Plan off satellite pictures of 2026, fronts off photographs of 2022 and Street View of August 2020.
// The south wall is seen in no picture: it is drawn plain.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside, offset } from "../grid.ts";
import { pick } from "../props.ts";
import { rect, type Resort, type Stage, unit } from "../kundu/resort.ts";
import { C, type Prism, Roof, Tex, Wall } from "../shapes.ts";

const WHITE = 0xf6f5f1, PANEL = 0xe9e7e1, FRAME = 0x85817c, ROOF = 0xdbd3c3, PALE = 0xd9dbda, ORANGE = 0xe86c1c, DARK = 0x2c343c;
/** The block's own axes: s metres along the south wall from its west end, t metres north of it. */
const U: P = [0.893, -0.451], N: P = [0.451, 0.893], F = (s: number, t: number): P => [3961.3 + U[0] * s + N[0] * t, 7203.6 + U[1] * s + N[1] * t];

const MALL = ccw([[3982.1, 7280.4], [3994.5, 7272.7], [4031.5, 7255.5], [4035.9, 7265.6], [4292.8, 7142.2], [4320.6, 7206.3], [4293.5, 7219.2], [4285.6, 7227.2], [4103.7, 7312.7], [4109.8, 7326.7], [4073.4, 7344], [4075.9, 7350.3], [4027.2, 7373.9]]);
const DEEPO = ccw([[4292.8, 7142.2], [4259.8, 7067.7], [4243.6, 7061.1], [3961.3, 7203.6], [3994.5, 7272.7], [4031.5, 7255.5], [4035.9, 7265.6]]);
/** The taller block at the western end of the mall. */
const WEST = ccw([[3956, 7204], [3976, 7279], [4016, 7375], [4066, 7352], [4040, 7296], [4045, 7265], [3999, 7262]]);
const COURT = ccw([[4045, 7247], [4027, 7245], [4015, 7235], [4006, 7218], [4007, 7197], [4014, 7185], [4035, 7179], [4055, 7177], [4072, 7191], [4075, 7209], [4062, 7232]]);
const GLAZED = ccw([[4045.5, 7254.5], [4095.5, 7239], [4090, 7220], [4096, 7205], [4076, 7213], [4067, 7229], [4044.5, 7232]]);
const EBEBEK = ccw([[4288.8, 7263.4], [4296.6, 7279.7], [4362.2, 7248.5], [4354.4, 7232.2]]);
/** Kiosks and sheds of the parks and the waste lot. */
const HUTS: P[][] = [[[3898.2, 7223.7], [3910.1, 7217.8], [3913.5, 7224.6], [3904.9, 7228]], [[4378.3, 7222.3], [4381.4, 7232.9], [4374.7, 7234.8], [4371.6, 7224.2]], [[4207.3, 7270.1], [4214, 7268], [4216, 7274.3], [4209.3, 7276.3]], [[4318.9, 7245.3], [4315.6, 7238.2], [4326.4, 7233.2], [4329.7, 7240.3]], [[4131.9, 7315.9], [4119.9, 7323.5], [4115.6, 7316.7], [4127.5, 7309.1]]];

const zone = ccw([[3841, 7184.6], [3884, 7345.5], [3957.7, 7323.5], [3985.2, 7307.5], [4019.7, 7380.3], [4048.6, 7367.6], [4049.6, 7370.5], [4123.7, 7334.7], [4121.8, 7330.5], [4260, 7269.5], [4270.5, 7295.8], [4392.2, 7242.5], [4376, 7200], [4364, 7170], [4337, 7108], [4305, 7040], [4295.8, 7032.5], [4021.3, 7159.2], [3998.1, 7112], [3897.3, 7165.2]]);

/** A row of parking along the block's axis. */
const row = (s0: number, s1: number, t: number, full = 0.82) => ({ l: [F(s0, t), F(s1, t)], full });
const LOTS = [
  // before the doors, between the fronts and the side road
  ...[[336, 352, 27], [336, 362, 36], [336, 364, 41.2], [336, 362, 52], [335, 366, 57.2], [335, 364, 68], [334, 366, 73.2], [334, 364, 84], [333, 366, 89.2], [333, 364, 100], [333, 364, 105.2], [332, 364, 116], [332, 362, 121.2], [332, 358, 132], [331, 356, 137.2], [331, 352, 148], [330, 350, 153.2]].map(([a, b, t]) => row(a, b, t, 0.88)),
  // the western park
  ...[-48, -36, -30.8, -19, -13.8, -2, 3.2, 15, 20.2, 32, 37.2, 49, 54.2, 66, 71.2, 83].map((t, i) => row(-92 + (i % 3) * 3, -34, t)),
  // south of the service road at the western end
  ...[-54, -42, -36.8, -25, -19.8].map(t => row(-28, 62, t, 0.75)),
  // behind the mall
  row(120, 180, 176, 0.6), row(190, 250, 172, 0.4),
];

export const mallOfAntalya: Resort = {
  name: "Mall of Antalya ve Deepo", zone, lots: LOTS,
  edges: [
    { l: [[4302, 7042], [4336, 7112], [4364, 7172], [4374, 7198]], kind: "hedge", h: 1, w: 1.6 },
    { l: [F(-42, -61), F(72, -63)], kind: "fence", h: 1.6 }, { l: [[4023, 7376], [4123, 7329], [4260, 7265]], kind: "fence", h: 1.6 },
  ],
  lamps: [[F(-64, -40), F(-64, 80)], [F(-25, -30), F(55, -30)], [F(-20, -7), F(320, -7)], [F(333, 30), F(330, 162)], [F(360, 40), F(356, 140)]],
  tree: (x, y, r, k) => ([MALL, DEEPO, WEST, EBEBEK].some(p => inside(p, x, y)) ? null : r < 1.4 ? "bush" : k < 0.2 ? "pine" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.CONCRETE);
    paint(ccw([F(-102, -52), F(-30, -52), F(-30, 90), F(-102, 90)]), C.PARKING);
    paint(ccw([F(-38, -60), F(68, -60), F(68, -12), F(-38, -12)]), C.PARKING);
    paint(ccw([F(329, 8), F(352, 16), F(368, 34), F(368, 130), F(354, 166), F(327, 168)]), C.PARKING);
    way([F(-30, -7), F(330, -7)], 8, C.ASPHALT); way([F(326, -6), F(344, 16)], 6, C.ASPHALT);
    way([F(-31, -10), F(-31, 96)], 6, C.ASPHALT);
    // the pale walks along the fronts, the yard and the waste lot behind, grass by the road
    way([F(330, 10), F(326, 94), F(322, 167)], 9, C.PLAZA);
    paint(ccw([F(62, 166), F(300, 166), F(310, 190), F(150, 192), F(66, 188)]), C.YARD);
    paint(ccw([[4268, 7262], [4392, 7238], [4372, 7196], [4327, 7214], [4266, 7240]]), C.YARD);
    paint(ccw(EBEBEK), C.PAVERS);
    way([F(346, 16), F(372, 40), F(370, 100), F(362, 140), F(352, 170)], 4, C.LAWN);
  },

  shapes(s) {
    const { box, prism, turn, rod, heightAt, plant, solar, board, car, crowd, flags, coach, lamp } = s;
    const g = heightAt(...F(170, 80)), plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const slab = (p: P[], z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => prism(p, g + z0, g + z1, plain(wc, rc, o));
    /** A box in the block's own axes. */
    const flat = (s0: number, s1: number, t0: number, t1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => box(...F((s0 + s1) / 2, (t0 + t1) / 2), U, s1 - s0, t1 - t0, g + z0, g + z1, plain(wc, rc, o));
    /** The upstand round a roof. */
    const parapet = (p: P[], z: number, h: number, c: number, w = 0.6) => p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 1) box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, unit(a, b), l, w, g + z, g + z + h, plain(c, c)); });

    // ---- the walls of the two halves; windows high in the long ones that show
    prism(DEEPO, g - 1, g + 12, { wall: Wall.SLOTS, wc: 0xe4ddcd, rc: PALE, roof: Roof.FLAT, floor: 6, bright: true }); parapet(DEEPO, 12, 0.9, 0xf0ece2);
    // the cream sheet round the court, up to where the white one of the outlet's halls begins
    slab(ccw([F(1, 1), F(120, 1), F(122, 40), F(108, 64), F(52, 76), F(2, 74)]), 12, 12.15, 0xd8cfbd, 0xe2d9c5);
    prism(MALL, g - 1, g + 16, { wall: Wall.SLOTS, wc: 0xe6e2d8, rc: ROOF, roof: Roof.FLAT, floor: 5.3 }); parapet(MALL, 16, 1, 0xf2efe6);
    prism(WEST, g - 1, g + 19, { wall: Wall.SLOTS, wc: 0xded7c8, rc: 0xe2d9c6, roof: Roof.FLAT, floor: 6.3 }); parapet(WEST, 19, 0.9, 0xf2ede0);
    // the south wall: an orange line under the coping, grey piers, loading doors, coolers on brackets
    flat(0, 316, -0.35, 0, 10.6, 11.6, ORANGE);
    for (let a = 8; a < 312; a += 19) flat(a, a + 1.2, -0.5, 0, -0.5, 12, 0xc9c2b2);
    for (let a = 27; a < 300; a += 57) { flat(a, a + 6, -0.3, 0, 0, 4.2, 0x6d757b); flat(a - 0.8, a + 6.8, -1.8, 0, 4.4, 4.8, 0x8f9598); }
    for (let k = 0; k < 40; k++) { const a = 14 + hash(k, 3101) * 290; flat(a, a + 1.4, -0.9, 0, 5.4 + hash(k, 3102) * 3, 6.4 + hash(k, 3102) * 3, 0xc3cacd, 0xe9ebea); }

    // ---- the mall's roof: the raised band with its row of six-sided lights
    const A: P = [4038, 7293], B: P = [4259, 7190], u = unit(A, B), n: P = [-u[1], u[0]], len = Math.hypot(B[0] - A[0], B[1] - A[1]), on = (a: number, d: number): P => [A[0] + u[0] * a + n[0] * d, A[1] + u[1] * a + n[1] * d];
    slab(ccw([on(0, -8.5), on(len, -8.5), on(len, 8.5), on(0, 8.5)]), 16, 17.6, 0xd9d1bf, 0xece5d4);
    for (let a = 9; a < len - 6; a += 8.4) {
      const hex = (w: number, h: number) => ccw([on(a, h), on(a + w, h * 0.45), on(a + w, -h * 0.45), on(a, -h), on(a - w, -h * 0.45), on(a - w, h * 0.45)]);
      slab(hex(2.3, 4.4), 17.6, 17.9, 0xf4efe2); slab(hex(1.8, 3.7), 17.9, 18, 0x4a5c66, 0x56707c, { neon: 0x8a7a50 });
    }
    // plant: north of the band, south of it, thick on the western block
    plant(ccw([F(80, 137), F(300, 140), F(300, 160), F(80, 160)]), g + 16, 26, 3111); plant(ccw([F(108, 96), F(262, 96), F(262, 106), F(108, 106)]), g + 16, 22, 3112);
    plant(ccw([F(36, 138), F(76, 140), F(72, 172), F(36, 174)]), g + 16, 16, 3113); plant(WEST, g + 19, 46, 3114);
    for (const [a, t, l, w] of [[2, 138, 22, 9], [-4, 112, 10, 16], [14, 164, 18, 7], [58, 148, 6, 20], [288, 118, 12, 7]]) flat(a, a + l, t, t + w, a < 30 ? 19 : 16, a < 30 ? 21.4 : 18.4, 0xe9e5da, 0xf3f0e7);
    // the air handlers with their ducts where the satellite shows them in heaps: [x, y, height of the roof]
    for (const [k, [x, y, z]] of [[4023, 7355, 19], [4033, 7352, 19], [4006, 7342, 19], [4017, 7331, 19], [4026, 7309, 19], [4003, 7284, 19], [4015, 7278, 19], [3985, 7287, 19], [4001, 7318, 19], [4014, 7320, 19], [3990, 7268, 19], [4057, 7322, 16], [4068, 7316, 16], [4080, 7308, 16], [4062, 7305, 16], [4092, 7298, 16], [4108, 7216, 12], [4100, 7248, 16]].entries()) {
      box(x, y, U, 5.6, 3.6, g + z, g + z + 1.9, plain(0xc3cacd, k % 3 ? 0xeceeed : 0xb6bdc1)); box(x + 1.4, y - 3.2, U, 7.5, 1, g + z + 0.3, g + z + 1.1, plain(0x8d979c, 0xc9ced0)); box(x - 3.8, y + 1, N, 4.5, 1.2, g + z, g + z + 1, plain(0x9aa2a6, 0xd3d8da));
    }
    // the glazed roof over the outlet's eastern hall: blue-grey strips
    slab(GLAZED, 12, 15.6, 0xc9ced0, 0x9fb0ba);
    for (let a = 2; a < 52; a += 2.6) { const p: P = [4046 + a * 0.95, 7254 - a * 0.3], q: P = [p[0] - 9.6, p[1] - 29], m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; for (const f of [0.25, -0.25, 0.75, -0.75]) { const c: P = [m[0] + (p[0] - m[0]) * f, m[1] + (p[1] - m[1]) * f]; if (inside(offset(GLAZED, -1), ...c)) box(...c, unit(q, p), 7.6, 0.7, g + 15.6, g + 15.85, plain(0xdfe5e8, a % 5.2 < 2.6 ? 0xe2e8ea : 0x7f95a3)); } }

    // ---- the eight-sided court: a wall round it, the round cone with its wheel of glass
    slab(COURT, 12, 13, 0xd8cfbd, 0xe0d7c4); parapet(COURT, 13, 2.2, 0xefe9da, 1.1);
    const o: P = [4044, 7208], ring = (r0: number, r1: number, z0: number, z1: number, c: number) => turn(...o, [[g + z0, r0], [g + z1, r1]], c);
    ring(15.5, 15.5, 13, 14.4, 0xeee8d8); ring(15.5, 6.4, 14.4, 17.4, 0xe9e2d0); ring(6.8, 6.8, 17.4, 18, 0xf8f5ec);
    s.add({ k: "lathe", x: o[0], y: o[1], prof: [[g + 18, 6], [g + 19, 4], [g + 19.6, 0.4]], tex: Tex.PLAIN, c: 0x46606e, seed: 7, neon: 0xc8a868 });
    for (let k = 0; k < 12; k++) { const a = k * 0.5236; rod([o[0] + Math.cos(a) * 6.2, o[1] + Math.sin(a) * 6.2], g + 18, o, g + 19.9, 0.16, 0xdfe6e8); }
    for (const [x, y, l, w, h] of [[4030, 7213, 8, 5, 2.6], [4052, 7231, 10, 4, 2], [4064, 7222, 5, 8, 2.4], [4066, 7197, 6, 5, 2], [4047, 7186, 4, 9, 1.8], [4022, 7194, 4, 4, 1.6]]) box(x, y, U, l, w, g + 13, g + 13 + h, plain(0xd6d0c2, 0xc9ced0));
    for (const [x, y, l, w] of [[3987, 7224, 12, 9], [4000, 7246, 7, 5], [3978, 7206, 6, 6]]) box(x, y, U, l, w, g + 19, g + 21.6, plain(0xe4ddcd, 0xf0eade));
    for (const [x, y, l, w, z] of [[3986, 7312, 14, 11, 19], [3982, 7236, 7, 9, 19]]) box(x, y, U, l, w, g + z, g + z + 2.4, { wall: Wall.GLASS, wc: 0x8ea4ae, rc: 0x66808e, roof: Roof.GLASSHOUSE });

    // ---- the outlet's roof: seams of white sheet, the grey field in squares, its lantern, three strips of panels, small lights
    for (let a = 108; a < 322; a += 13) flat(a, a + 0.25, 1, a < 188 || a > 314 ? 90 : 38, 12, 12.25, 0xbfc4c6);
    flat(190, 312, 39, 84, 12, 12.2, 0xb4b2ab, 0xbab8b1);
    for (let a = 190; a <= 312; a += 7.6) flat(a, a + 0.3, 39, 84, 12.2, 12.4, 0xdcdad4);
    for (let t = 39; t <= 84; t += 11) flat(190, 312, t, t + 0.3, 12.2, 12.4, 0xdcdad4);
    for (let a = 197.6; a < 312; a += 15.2) for (let t = 50; t < 80; t += 22) flat(a - 0.8, a + 0.8, t - 0.8, t + 0.8, 12.2, 13.1, 0x6d7276, 0x8d9296);
    { const r = rect(F(227, 67), U, 24, 13); prism(r, g + 12, g + 15.4, { wall: Wall.PLAIN, wc: 0xd3d5d4, rc: 0xe3e5e4, roof: Roof.HIP, slope: 0.25 }); for (let a = 217; a < 239; a += 3.6) flat(a, a + 0.3, 61, 73, 15.4, 16.9, 0xaeb4b7); }
    for (const [a, b] of [[125, 157], [189, 221], [265, 297]]) { flat(a, b, 25, 33, 12, 12.2, 0x59636e); solar(ccw([F(a, 25), F(b, 25), F(b, 33), F(a, 33)]), g + 12, U, 2.1); }
    for (const [a, t] of [[140, 68], [150, 62], [160, 56], [172, 70], [118, 52]]) { flat(a, a + 3.6, t, t + 3.6, 12, 12.7, 0xeceeed); flat(a + 0.6, a + 3, t + 0.6, t + 3, 12.7, 12.85, 0x66767f); }
    for (const [a, t] of [[174, 10], [247, 14], [60, 6]]) { plant(ccw([F(a - 8, t - 5), F(a + 8, t - 5), F(a + 8, t + 9), F(a - 8, t + 9)]), g + 12, 9, 3120 + a); }
    plant(ccw([F(108, 80), F(186, 78), F(186, 92), F(108, 92)]), g + 12, 14, 3121); plant(ccw([F(4, 8), F(30, 8), F(30, 60), F(4, 60)]), g + 12, 8, 3122);

    front(s, g); outlet(s, g);

    // ---- ebebek's blue shop across the waste lot behind
    prism(EBEBEK, g - 1, g + 6.4, { wall: Wall.PLAIN, wc: 0x2f86c8, rc: 0x9aa4ac, roof: Roof.METAL });
    { const a = EBEBEK[0], b = EBEBEK[1], e = unit(a, b), m: P = [(a[0] + b[0]) / 2 + e[1] * 0.3, (a[1] + b[1]) / 2 - e[0] * 0.3]; box(...m, e, 40, 0.4, g + 1.4, g + 5.6, plain(0x2f86c8, 0x2f86c8, { bright: true, sign: { text: "EBEBEK", colours: [0xffffff], cell: 1.1, rise: 0.7, left: 7, up: 0.4 } })); }
    board(4325, 7256, g + 6.4, "EBEBEK", 2, 0xffffff, 0x8d9aa4);

    // ---- the signs by the road: the mall's leaning mast, the outlet's board
    { const q = F(343, 163), m: P = [q[0] - 4, q[1]];
      for (const e of [-2.2, 2.2]) rod([q[0] + e, q[1]], g - 0.2, [m[0] + e * 1.3, m[1]], g + 19, 0.45, WHITE);
      for (let k = 1; k < 8; k++) { const t = k / 8, x = q[0] - 4 * t, w = 2.2 * (1 + 0.3 * t); if (k > 2) rod([x - w, q[1]], g + 19 * t, [x + w, q[1]], g + 19 * t, 0.14, WHITE); }
      box(m[0], m[1] + 0.3, [1, 0], 13.6, 0.5, g + 18.4, g + 27, plain(WHITE, WHITE, { bright: true }));
      board(m[0], m[1], g + 22.4, "MALL OF", 2, 0xffffff, ORANGE); board(m[0], m[1], g + 18.8, "ANTALYA", 2, 0xffffff, ORANGE); }
    { const x = 4318, y = 7056; for (const e of [-3.4, 3.4]) rod([x + e, y], g - 0.2, [x + e, y], g + 8, 0.3, 0xd9dcdb); box(x, y + 0.2, [1, 0], 11, 0.4, g + 7.6, g + 12.6, plain(ORANGE, ORANGE)); board(x, y, g + 8.2, "DEEPO", 2, 0xffffff, ORANGE); }
    flags([[4301, 7047], [4322, 7092]], 8, [0xe86c1c, 0xf4f4f0, 0xe86c1c, 0xf4f4f0]);
    for (const p of HUTS) prism(ccw(p), g - 1, g + 3, { wall: Wall.PLAIN, wc: 0xd9d6cf, rc: 0xbfc4c6, roof: Roof.METAL });
    // the masts of floodlights in the parks
    for (const [a, t] of [[-63, 24], [-63, -25], [17, -31], [350, 62], [349, 110], [344, 24]]) { const q = F(a, t); turn(...q, [[g, 0.3], [g + 15, 0.18]], 0xb9c1c5); for (const e of [-0.9, 0.9]) box(q[0] + e, q[1], [1, 0], 1.2, 0.7, g + 14.6, g + 15.3, plain(0x8d979c, 0xf4f4f0, { neon: 0xfff2d0 })); lamp(q, 8); }
    // coaches behind, taxis at the door, shoppers on the walks
    for (const a of [262, 268, 274, 281]) coach(...F(a, 174), N, 11, 0xf4f4f2);
    for (let k = 0; k < 5; k++) car(...F(333.5, 118 + k * 6.4), N, 3130 + k, 0xf0c33c);
    crowd(ccw([F(327, 20), F(333, 20), F(329, 160), F(323, 160)]), 40, 3140);
  },
};

/** The mall's front to the road: 70 m from the outlet northwards. */
function front({ box, prism, turn, rod, heightAt, board, parasol }: Stage, g: number) {
  const A: P = [4292.8, 7142.2], e = unit(A, [4320.6, 7206.3]), out: P = [e[1], -e[0]], at = (a: number, d: number): P => [A[0] + e[0] * a + out[0] * d, A[1] + e[1] * a + out[1] * d];
  /** A slab on the wall: from a0 to a1 along it, standing d metres proud. */
  const on = (a0: number, a1: number, d: number, z0: number, z1: number, wc: number, o: Partial<Prism> = {}) => box(...at((a0 + a1) / 2, d / 2), e, a1 - a0, d, g + z0, g + z1, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc: wc, ...o });
  // the ground floor: shop glass, posters between the pillars
  on(0, 70, 0.3, -0.5, 5, DARK);
  for (let a = 1.5, k = 0; a < 68; a += 3.4, k++) if (a < 26 || a > 40) on(a, a + 2.2, 0.45, 0.5, 3.6, a < 26 ? 0x6f8a96 : pick([0xd9486a, 0x2f86c8, 0x3fa89a, 0xf0b23c, 0xe9e7e1], hash(k, 3201)), { bright: true, neon: 0xffd48a });
  // above the doors: white panels in a grey frame whose ends lean
  for (let z = 6.4, k = 0; z < 16; z += 0.8, k++) on(0.4 + k * 0.22, 70 - k * 0.14, 0.6, z, z + 0.8, k % 6 === 5 ? 0xc9c6be : PANEL, { bright: true });
  for (let z = 4.6, k = 0; z < 17; z += 0.8, k++) { const a = k * 0.2, b = 70.6 - k * 0.14; on(a - 0.6, a + 1.5, 1.2, z, z + 0.8, FRAME); on(b - 2, b, 1.2, z, z + 0.8, FRAME); }
  on(2.4, 69, 1.1, 15.6, 18.6, FRAME);
  for (const z of [7.6, 8.5, 9.4, 12.2, 13.1, 14]) on(4, 24, 0.7, z, z + 0.3, 0xa9a6a0, { airy: true });
  on(0, 70, 2.4, 5, 6.3, FRAME);
  for (let a = 2; a < 69; a += 3.2) if (a < 24 || a > 40) on(a, a + 1.1, 2.6, 4.4, 5, WHITE);
  // the outlet's side: beige awnings of the eating places; the other side: red ones
  on(1, 23, 4, 3.4, 3.7, 0xd9c8a4, { airy: true }); for (let a = 1; a <= 23; a += 4.4) rod(at(a, 3.9), g, at(a, 3.9), g + 3.4, 0.12, 0x5b5f63);
  for (let a = 42; a < 68; a += 5.2) on(a, a + 4.6, 3.2, 3.2, 3.7, 0xc8342c, { airy: true });
  for (let k = 0; k < 6; k++) parasol(at(4 + k * 3.6, 6.6), k % 2 ? 0xe9e2d4 : 0x8a8682);
  // the tower that stands out of the front: a grey frame that narrows as it rises, small blue and pale panes in it and down its flanks
  const mid = 32.5, half = (z: number) => 8.6 - (z - 5) * 0.22, pane = (i: number, k: number) => (i + Math.floor(k / 2)) % 2 ? pick([0x2f6fae, 0x24589a, 0x3b88c0], hash(i, k, 3202)) : pick([0x8cc4dc, 0x5f9fc4, 0xc4e2ea], hash(i, k, 3203));
  prism(ccw([at(mid - 3, -3), at(mid + 3, -3), at(mid + 3, 0.6), at(mid - 3, 0.6)]), g + 16, g + 24, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: FRAME, rc: 0x9a968f });
  for (let z = 5.4, k = 0; z < 25; z += 0.6, k++) {
    const h = half(z);
    for (const s of [-1, 1]) on(mid + s * h - (s > 0 ? 1.8 : 0), mid + s * h + (s > 0 ? 0 : 1.8), 5.2, z, z + 0.6, 0xa29d95);
    if (z > 23.8) continue;
    for (let a = mid - h + 1.8, i = 0; a < mid + h - 1.9; a += 0.9, i++) on(a, Math.min(a + 0.9, mid + h - 1.8), 4.6, z, z + 0.6, pane(i, k), { bright: true, neon: 0x3f8fd0 });
    for (let d = 0.8, i = 0; d < 4; d += 0.9, i++) box(...at(mid - h - 0.06, d + 0.45), out, 0.9, 0.14, g + z, g + z + 0.6, { wall: Wall.PLAIN, roof: Roof.PLAIN, wc: pane(i, k), rc: pane(i, k), bright: true, neon: 0x3f8fd0 });
  }
  on(mid - half(25), mid + half(25), 5.2, 25, 26, 0xa29d95);
  // the glass porch with the name over the door
  on(mid - 9, mid + 9, 8, 4.8, 5.3, WHITE, { airy: true }); for (const a of [-8.4, -3, 3, 8.4]) rod(at(mid + a, 7.8), g, at(mid + a, 7.8), g + 4.8, 0.15, 0xd9dcdb);
  { const q = at(mid - 1, 9); board(q[0], q[1], g + 5.3, "MALL OF ANTALYA", 1, 0xffffff, 0x5a6470); }
  // the tenants' names as they hang: Migros and Cinetech above, H&M, LC Waikiki and Koton below
  const name = (a: number, l: number, z: number, h: number, c: number) => { for (let k = 0, x = a; x < a + l - 0.4; k++, x += 1.25) on(x, Math.min(x + 0.9, a + l), 0.9, z + (k % 3 === 1 ? 0.25 : 0), z + h, c, { bright: true, neon: c === 0x23282e ? 0xf4f4f0 : c }); };
  name(42, 9, 11.9, 1.7, 0xe8641c); name(42.6, 4.4, 8.4, 1.8, 0xc8202c); name(48.4, 10, 8.4, 1.7, 0x1f3f8f); name(60, 7, 8.4, 1.8, 0x23282e);
  on(54, 67, 0.85, 11.6, 14.6, 0x1b2027); name(57.4, 8.6, 12.4, 1.4, 0xffffff);
  for (let k = 0; k < 12; k++) { const t = k * 0.5236, a = 55.8 + Math.cos(t) * 1.4, z = 13.1 + Math.sin(t) * 1.4; on(a - 0.4, a + 0.4, 1, z - 0.4, z + 0.4, [0xe0408a, 0xf0b23c, 0x3fa89a, 0x8a4fa8][k % 4], { bright: true }); }
  // the name in big letters on the roof, turned to the reader
  { const q = at(54, -4); for (const s of [-8, 0, 8]) rod([q[0] + s, q[1]], g + 16, [q[0] + s, q[1]], g + 18.4, 0.2, 0x8d979c); board(q[0], q[1], g + 18.2, "MALL OF ANTALYA", 2, 0xffffff, FRAME); }
  turn(...at(72, 3), [[g, 0.6], [g + 1, 0.6]], 0x8a8682);
}

/** The outlet's front: orange, two pairs of towers that stand out of it under white stepped pyramids, a white arch at the foot of each, billboards between. */
function outlet({ box, rod, heightAt, bush }: Stage, g: number) {
  const A: P = [4259.8, 7067.7], e = unit(A, [4292.8, 7142.2]), out: P = [e[1], -e[0]], at = (a: number, d: number): P => [A[0] + e[0] * a + out[0] * d, A[1] + e[1] * a + out[1] * d];
  const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
  const on = (a0: number, a1: number, d: number, z0: number, z1: number, wc: number, o: Partial<Prism> = {}) => box(...at((a0 + a1) / 2, d / 2), e, a1 - a0, d, g + z0, g + z1, plain(wc, wc, o));
  on(0, 81.5, 0.3, -0.5, 12.6, ORANGE, { bright: true }); on(0, 81.5, 0.5, 12.3, 12.8, 0xd45a14);
  { const a: P = [4243.6, 7061.1], w = unit(a, A), l = Math.hypot(A[0] - a[0], A[1] - a[1]), m: P = [(a[0] + A[0]) / 2 + w[1] * 0.25, (a[1] + A[1]) / 2 - w[0] * 0.25]; box(...m, w, l, 0.5, g - 0.5, g + 12.8, plain(ORANGE, 0xd45a14, { bright: true })); for (const z of [2.6, 6.2, 9.4]) box(m[0] + w[1] * 0.2, m[1] - w[0] * 0.2, w, l - 4, 0.4, g + z, g + z + 1.8, plain(0xdfe3e4, 0xdfe3e4, { bright: true })); }
  for (const a of [1.4, 78.4]) for (let z = 1; z < 11.6; z += 1.2) on(a, a + 1.8, 0.45, z, z + 0.8, 0x8d9296);
  // billboards full of names
  for (const [a0, a1] of [[3.8, 13.2], [35, 47], [69, 77.6]]) for (const [z, k] of [[5.4, 0], [8.9, 1]]) {
    on(a0, a1, 0.55, z, z + 2.9, WHITE, { bright: true });
    for (let a = a0 + 0.5, i = 0; a < a1 - 1.4; a += 1.9, i++) for (const h of [0.4, 1.6]) on(a, a + 1.2 + hash(i, k, 3301) * 0.4, 0.65, z + h, z + h + 0.7, pick([0x23282e, 0x1f3f8f, 0xc8202c, 0x23282e, 0x3f7a4a, 0x8d9296], hash(i + h * 9, k + a0, 3302)), { bright: true });
  }
  for (const a of [19, 29, 53, 63]) {
    const body = at(a, -1.6);
    box(...body, e, 9.2, 9.2, g - 0.5, g + 14, plain(ORANGE, 0xd45a14, { bright: true }));
    box(...body, e, 9.6, 9.6, g + 14, g + 16.4, plain(WHITE));
    // the chequers on the two sides that show
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) { const x = -4.2 + i * 1.2; box(...at(a + x, 3.25), e, 1.2, 0.14, g + 14 + j * 1.2, g + 15.2 + j * 1.2, plain(0x23282e)); box(...at(a - 4.85, -1.6 + x), out, 1.2, 0.14, g + 14 + j * 1.2, g + 15.2 + j * 1.2, plain(0x23282e)); }
    // (they are lit pink at night)
    for (let k = 0; k < 7; k++) box(...body, e, 10.4 - k * 1.4, 10.4 - k * 1.4, g + 16.4 + k * 1, g + 17.4 + k * 1, plain(0xc4cbce, k % 2 ? 0xe9e7e1 : 0xfdfdfb, { neon: k % 2 ? 0x8a466f : 0x55294a }));
    rod(body, g + 23.4, body, g + 27, 0.24, WHITE);
    // a white arch round the dark doorway
    for (let x = -3.6; x < 3.6; x += 0.45) { const m = x + 0.22, dark = Math.abs(m) < 2.9 ? 3 + Math.sqrt(8.4 - m * m) : 0; box(...at(a + m, 3.15), e, 0.47, 0.3, g - 0.2, g + 3 + Math.sqrt(Math.max(0, 13 - m * m)), plain(WHITE, WHITE, { bright: true, neon: 0xc8b890 })); if (dark) box(...at(a + m, 3.3), e, 0.47, 0.3, g - 0.2, g + dark, plain(DARK, DARK, { neon: 0x6a5030 })); }
    box(...at(a, 3.3), e, 8.6, 0.3, g + 8.2, g + 12, plain(ORANGE, ORANGE, { bright: true, sign: { text: "DEEPO", colours: [0xffffff], cell: 0.42, rise: 0.62, left: 0.4, up: 0.35 } }));
  }
  // awnings before the eating places between the towers, shrubs along the walk
  for (const [a0, a1, c] of [[2, 13, 0xe0954a], [35.5, 46.5, 0x1f6a48], [70, 79, 0xe0954a]]) on(a0, a1, 3, 3.2, 3.6, c, { airy: true });
  for (let a = 2; a < 80; a += 4.2) { if ([19, 29, 53, 63].some(m => Math.abs(m - a) < 4.4)) continue; bush(...at(a, 7.4), 0.8, Math.round(a)); }
  for (const a of [13.6, 24, 58, 67.6]) rod(at(a, 2.2), heightAt(...at(a, 2.2)), at(a, 2.2), g + 2.4, 0.3, 0x4f7a3a);
}
