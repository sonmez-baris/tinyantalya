// Hampton by Hilton Antalya Airport on Serik Caddesi: a slab of thirteen storeys in dark grey, columns of blue glass and black slits up
// its long side, the red name at the top; under it a two-storey base of glass between dark piers, a porch on folded columns to the west,
// solar water heaters on the roof. Plan off satellite pictures of 2026, fronts off photographs of the hotel and Street View of March 2024.
import { ccw } from "../craft.ts";
import type { P } from "../geo.ts";
import { hash, inside } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";

const GREY = 0x77716e, DARK = 0x393b40, SLIT = 0x26282d, GLASS = 0x5a7d9a, RED = 0xe0342c, BLUE = 0x1f4f9a, WHITE = 0xf2f1ec, WOOD = 0xb9854e;
/** The hotel's axes: s metres east along its front from the base's south-western corner, t metres north of it. */
const U: P = [0.998, -0.062], N: P = [0.062, 0.998], F = (s: number, t: number): P => [3478.2 + U[0] * s + N[0] * t, 5129.8 + U[1] * s + N[1] * t];
const rect = (s0: number, s1: number, t0: number, t1: number) => ccw([F(s0, t0), F(s1, t0), F(s1, t1), F(s0, t1)]);
const BASE = rect(0, 50, 0, 31.5), ANNEX = rect(50, 59.5, 4, 29), TOWER = rect(3, 47, 9, 25);
const zone = ccw([[3470, 5083], [3532, 5081], [3546, 5106], [3546, 5120.5], [3546, 5168], [3541, 5196], [3478, 5198], [3470, 5170]]);
/** The hire company's sheet-roofed cabin in the car park before the hotel. */
const CABIN = ccw([[3478.6, 5111.9], [3493.1, 5115.4], [3495.2, 5106.8], [3480.7, 5103.2]]);

export const hampton: Resort = {
  name: "Hampton by Hilton Antalya Airport", zone,
  lots: [
    { l: [[3506, 5171], [3533, 5170]], full: 0.95 }, { l: [[3507, 5176.4], [3534, 5175.4]], full: 0.95 },
    // the full car park to the south: along the hotel's wall, down its western edge, four slanting rows
    { l: [[3497, 5119], [3544, 5117.5]], full: 0.9 }, { l: [[3476.5, 5084], [3477, 5101]], full: 0.8 },
    { l: [[3501, 5084], [3511, 5112]], full: 0.85 }, { l: [[3506.4, 5084], [3516.4, 5112]], full: 0.8 }, { l: [[3519, 5084], [3529, 5111]], full: 0.85 }, { l: [[3524.4, 5084], [3534.4, 5111]], full: 0.6 },
  ],
  edges: [{ l: [[3473, 5125], [3545, 5121.6]], kind: "wall", h: 1.6, c: 0x4a4c50 }, { l: [[3470.5, 5168], [3479, 5196], [3540, 5193]], kind: "wall", h: 1.2, c: 0xb9b2a4 }],
  lamps: [[[3472, 5132], [3471, 5164]]],
  tree: (x, y, r) => (inside(BASE, x, y) || inside(ANNEX, x, y) || inside(CABIN, x, y) || (y < 5182 && x > 3474) ? null : r < 1.4 ? "bush" : "leaf"),

  ground({ paint, way }) {
    paint(zone, C.EARTH);
    paint(ccw([[3473, 5083], [3532, 5081], [3546, 5106], [3546, 5120.5], [3473, 5122.5]]), C.YARD);
    paint(ccw([[3470, 5124], [3546, 5120.5], [3546, 5167], [3470, 5170]]), C.PAVERS);
    paint(ccw([[3500, 5166], [3540, 5164], [3540, 5180], [3500, 5181]]), C.ASPHALT);
    way([F(-7, -2), F(-7, 34)], 7, C.PLAZA); way([F(0, -2.6), F(62, -2.6)], 3.4, C.TERRACE); way([F(-2, 36), F(62, 36)], 6, C.ASPHALT);
    paint(rect(-9, -1, 24, 34), C.LAWN);
  },

  shapes(s) {
    const { box, prism, rod, heightAt, board, flags, car, coach, hedge, palm, plant, turn, add } = s, g = heightAt(...F(25, 15));
    const plain = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    const flat = (s0: number, s1: number, t0: number, t1: number, z0: number, z1: number, wc: number, rc = wc, o: Partial<Prism> = {}) => box(...F((s0 + s1) / 2, (t0 + t1) / 2), U, s1 - s0, t1 - t0, g + z0, g + z1, plain(wc, rc, o));
    /** A strip standing `proud` of the tower's long south face. */
    const face = (s0: number, s1: number, z0: number, z1: number, wc: number, proud = 0.2, o: Partial<Prism> = {}) => flat(s0, s1, 9 - proud, 9, z0, z1, wc, wc, { bright: true, ...o });

    // ---- the base: glass two storeys high between dark piers, a dark brim, the terrace on it
    prism(BASE, g - 1, g + 8.4, { wall: Wall.PLAIN, wc: DARK, rc: 0xc9b497, roof: Roof.FLAT });
    for (let a = 1.5, k = 0; a < 47; a += 4.1, k++) { flat(a, a + 3, -0.25, 0, 0, 7, hash(k, 4501) < 0.7 ? 0x8fa3ab : 0x6f8590, WHITE, { bright: true, neon: 0xffd48a }); flat(a + 1.4, a + 1.6, -0.35, 0, 0, 7, DARK); flat(a, a + 3, -0.35, 0, 3.4, 3.8, DARK); flat(a + 3.3, a + 3.9, -0.8, 0, -0.5, 7.4, 0x4a4c52, 0x4a4c52, { bright: true }); }
    flat(-0.4, 50.4, -0.9, 0.2, 7.4, 9.2, SLIT);
    for (let a = 1; a < 50; a += 1.2) flat(a, a + 0.12, 0.3, 0.42, 9.2, 10.3, 0x9fbcc0, 0x9fbcc0, { airy: true }); flat(0.5, 49.5, 0.3, 0.42, 10.2, 10.35, 0xd5e8ea, 0xd5e8ea, { airy: true });
    flat(15, 33, 1, 8, 8.4, 11, 0x5d5f66, 0x808288);
    for (const [a, b] of [[5, 12], [37, 46]]) flat(a, b, 2, 3.4, 8.4, 9.3, 0x6a5a48, 0x5a8a4a);
    plant(rect(34, 49, 26, 31), g + 8.4, 6, 4502);
    // the low annex at the eastern end
    prism(ANNEX, g - 1, g + 7.6, { wall: Wall.PLAIN, wc: 0x8a8a8c, rc: 0x7d7f84, roof: Roof.METAL });
    for (let a = 51; a < 59; a += 2.6) flat(a, a + 1.4, 3.8, 4, 1, 3, SLIT);

    // ---- the tower: grey, two columns of glass of three panes each, two black slits
    prism(TOWER, g + 8, g + 49, { wall: Wall.PLAIN, wc: GREY, rc: 0x8c8b88, roof: Roof.FLAT, bright: true });
    for (const [s0, s1] of [[4.2, 14.4], [36.4, 45]]) {
      face(s0, s1, 10, 46.6, GLASS);
      for (let f = 0; f < 11; f++) for (let k = 0; k < 3; k++) { const w = (s1 - s0) / 3, a = s0 + k * w, z = 10 + f * 3.33; face(a + 0.3, a + w - 0.3, z + 0.9, z + 3, hash(f, k + s0, 4503) < 0.5 ? 0x6f95b0 : 0x46677f, 0.32, hash(k, f + s0, 4504) < 0.35 ? { neon: 0xffd48a } : {}); }
      for (let k = 0; k <= 3; k++) { const a = s0 + (k * (s1 - s0)) / 3; face(a - 0.12, a + 0.12, 10, 46.6, 0xb9c6cc, 0.45); }
    }
    for (const [s0, s1] of [[19, 22], [29.5, 32]]) { face(s0, s1, 10, 47, SLIT, 0.35); for (let f = 0; f < 11; f++) face(s0 + 1.2, s0 + 1.5, 11 + f * 3.33, 13.4 + f * 3.33, 0xc9a870, 0.42, { neon: f % 2 ? 0xffc870 : 0x6a5030 }); }
    face(2.8, 47.2, 47.2, 47.6, DARK, 0.3);
    // the eastern end wall
    for (let t = 11; t < 23; t += 4) flat(47, 47.2, t, t + 2, 10, 46.6, GLASS);
    // the coping and the rail on the roof
    for (const [a, b, c, d] of [[3, 47, 9, 9.6], [3, 47, 24.4, 25], [3, 3.6, 9, 25], [46.4, 47, 9, 25]]) flat(a, b, c, d, 49, 49.9, DARK, 0x55575c);
    // solar water heaters in rows: a tilted collector, a white drum on its upper edge
    const heater = (a: number, t: number) => { flat(a, a + 1.9, t, t + 1.5, 49.2, 49.55, 0x8d979c, 0x2f4264); flat(a, a + 1.9, t + 1.5, t + 2.2, 49.55, 50.4, WHITE); };
    for (let a = 4.5; a < 44; a += 2.7) heater(a, 20.6);
    for (let a = 4.5; a < 16; a += 2.7) { heater(a, 16.4); heater(a, 12.2); }
    for (let a = 34; a < 44; a += 2.7) { heater(a, 14); heater(a, 10.4); }
    plant(rect(18, 33, 11, 19), g + 49, 12, 4505); flat(22, 28, 12, 18, 49, 51.6, 0x8a8884, 0x9a9894);

    // ---- the name, red on the dark, at the top of the long face
    flat(4, 20, 8.4, 8.6, 43.2, 47.2, DARK, DARK, { bright: true, neon: 0x1a1a20, sign: { text: "HAMPTON", colours: [RED], cell: 0.48, rise: 0.56, left: 1, up: 0.6 } });

    // ---- the porch to the west: a dark slab with a timber soffit on folded columns, the name on its edge
    flat(-9, 3, 1, 20, 7.6, 7.9, WOOD); flat(-9.4, 3, 0.6, 20.4, 7.9, 9.3, SLIT, 0x45474d);
    for (const t of [1.8, 6.4, 14.6, 19.2]) { const a = F(-7.6, t), b = F(-8.6, t), c = F(-7.6, t); rod(a, g - 0.2, b, g + 3.4, 0.34, 0x6f6c6a); rod(b, g + 3.4, c, g + 7.6, 0.34, 0x6f6c6a); }
    for (let t = 3; t < 19; t += 3.2) flat(-6, 1, t, t + 0.3, 7.5, 7.6, 0xfff0c8, 0xfff0c8, { airy: true, neon: 0xffd48a });
    board(...F(-3, 0.4), g + 9.4, "HAMPTON", 1, RED, SLIT);

    // ---- flags by the corner, the blue sign by the road, planters, cars at the door
    flags([F(10, -3), F(16, -3)], 3, [0xf4f4f0, BLUE, WHITE]);
    { const x = 3471, y = 5162; rod([x, y], g, [x, y], g + 7, 0.34, 0x6f7075); box(x, y + 0.2, [1, 0], 8, 0.4, g + 6, g + 9.6, plain(BLUE, BLUE, { bright: true, neon: BLUE })); board(x, y, g + 6.4, "HAMPTON", 1, 0xffffff, BLUE); }
    hedge([F(1, -1.6), F(8, -1.6)], 0.8, 1.2, 4506); hedge([F(20, -1.6), F(46, -1.6)], 0.8, 1.2, 4507);
    for (const [a, t] of [[-5, 27], [-5, 31], [54, 1]]) palm(F(a, t), 7, Math.round(a + t), 2.2);
    car(...F(-6.5, 11), N, 4508); car(...F(55, -0.5), U, 4509); coach(...F(30, 34), U, 7.5, 0xf4f4f2);
    prism(CABIN, g - 1, g + 3, { wall: Wall.PLAIN, wc: 0xd6d8da, rc: 0xaeb4b8, roof: Roof.METAL });
    hedge([[3471.5, 5084], [3471.5, 5122]], 1.1, 2.4, 4510);
    for (let k = 0; k < 4; k++) coach(3499.5 + k * 3, 5115.5 - k * 0.1, N, 6, 0xf4f4f2);
    for (let k = 0; k < 8; k++) { const q = F(6 + k * 4.6, -4.4); turn(...q, [[g, 0.18], [g + 1, 0.18]], 0xb9bec1); add({ k: "lamp", x: q[0], y: q[1], b: heightAt(...q), h: 1.4, warm: true }); }
  },
};
