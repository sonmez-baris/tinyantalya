// The Türkiye Petrolleri station on Gazi Bulvarı below Mısır Çarşısı: the long white canopy with its red-and-white striped edge and red
// columns over the pumps, the arched sheet roof that leaps the lane to the two-storey office under its great flag, the car wash gantry,
// the price pylon hung about with bunting on the verge, the washing shed and sheds to the west, lorries parked at the back.
// Measured on satellite pictures of 2026 and Street View of September 2024.
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";
import { glaze } from "./kuzey-glaze.ts";

/** The canopy's western corner, along it (south-south-east) and across it (east-north-east). */
const O: P = [-732.2, 3373.1], L: P = [0.564, -0.826], W: P = [0.826, 0.564];
const at = (u: number, v: number): P => [O[0] + L[0] * u + W[0] * v, O[1] + L[1] * u + W[1] * v];
const R = (u0: number, u1: number, v0: number, v1: number): P[] => ccw([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);

const ZONE = ccw([[-773, 3364], [-761, 3350], [-757.5, 3346], [-746, 3329], [-736, 3329.5], [-714, 3345.5], [-665.5, 3380], [-663.5, 3389], [-683, 3420], [-686, 3421.5], [-704.5, 3422], [-716, 3410], [-769, 3373]]);
const HALL = R(5, 20, -18.5, -9.7);
const WHITE = 0xf2f1ec, RED = 0xc8262c, DARK = 0x3a3f45, SHEET = 0xd9d8d0;

export const tpGaziBulvari: Resort = {
  name: "Turkiye Petrolleri Gazi Bulvari", zone: ZONE,

  ground({ paint, way }) {
    paint(ZONE, C.CONCRETE);
    paint(R(-4, 30, -3, 20), C.PAVE);
    // the verge along the boulevard, its planting and the drain before the drive
    paint(ccw([[-713, 3346.5], [-701, 3355], [-703, 3359], [-715, 3350.5]]), C.LAWN);
    paint(ccw([[-694, 3360.5], [-667, 3379.5], [-669.5, 3383], [-696.5, 3364]]), C.LAWN);
    way([[-700, 3355.5], [-695, 3359]], 0.5, C.SLATE);
    for (const u of [3, 9, 15, 21]) for (const v of [4.6, 11]) paint(R(u - 2, u + 2, v - 0.5, v + 0.5), C.SLABS);
  },

  shapes(s) {
    const { add, box, prism, rod, turn, car, coach, heightAt, person, bush, tree } = s, g = heightAt(...at(12, 8));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** White letters along a side from p to q on a red board, centred `t` metres on, its foot at z. */
    const board = (p: P, q: P, t: number, z: number, text: string, size = 0.6) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], cell = size / PPM / u[0], rise = size / PPM / CP, w = wide(text) * cell + 0.8; box(p[0] + u[0] * t + u[1] * 0.3, p[1] + u[1] * t - u[0] * 0.3, u, w, 0.14, g + z, g + z + 6.2 * rise, flat(RED, RED, { bright: true, neon: 0xff6a50, sign: { text, colours: [0xf8f8f8], cell, rise, left: 0.4, up: 0.6 * rise } })); };

    // ---- the canopy: red columns, a flat white roof, the striped fascia round the two sides one sees, pumps beneath
    for (const u of [3, 9, 15, 21]) for (const v of [4.6, 11]) { box(...at(u, v), L, 0.45, 0.45, g - 0.5, g + 5.2, flat(RED)); box(...at(u + 1.3, v), L, 0.7, 0.5, g, g + 1.6, flat(WHITE, RED)); box(...at(u - 1.3, v), L, 0.7, 0.5, g, g + 1.6, flat(WHITE, RED)); box(...at(u + 1.3, v), L, 0.8, 0.56, g + 1.2, g + 1.45, flat(DARK, DARK, { airy: true })); }
    prism(R(0, 25.5, 0, 15.7), g + 5.2, g + 6.2, flat(WHITE, SHEET, { airy: true }));
    for (const v of [5.2, 10.5]) box(...at(12.75, v), L, 25, 0.16, g + 6.2, g + 6.3, flat(0xaaa89f));
    for (let u = 0.6; u < 25.4; u += 1.3) box(...at(u, -0.08), L, 0.62, 0.14, g + 5.2, g + 6.15, flat(RED, RED, { airy: true, neon: 0xff6a50 }));
    for (const u of [2, 9, 16, 23]) s.lamp(at(u, -1.4), 4.6);
    for (let v = 0.6; v < 15.6; v += 1.3) box(...at(25.58, v), W, 0.62, 0.14, g + 5.2, g + 6.15, flat(RED, RED, { airy: true, neon: 0xff6a50 }));
    for (const v of [3, 8, 13]) s.lamp(at(26.8, v), 4.6);
    board(at(0, 0), at(25.5, 0), 8, 5.15, "TURKIYE PETROLLERI");
    board(at(25.5, 0), at(25.5, 15.7), 7.8, 5.15, "TP PETROL");
    for (const [u, v, c] of [[6, 2.6, 0x2b2f35], [13, 7.8, 0xe9eaec], [18, 13, 0x9aa0a6]] as [number, number, number][]) car(...at(u, v), L, 7700 + u, c);

    // ---- the arched roof over the lane between the office and the canopy, on slender posts
    for (let k = 0; k < 12; k++) { const v = -9.7 + (k + 0.5) * (9.7 / 12), z = 5.3 + Math.sin(((k + 0.5) / 12) * Math.PI) * 2.2; box(...at(11, v), L, 9.6, 9.7 / 12 + 0.06, g + z, g + z + 0.3, flat(0xcfcec6, k % 3 ? 0xeceae2 : 0xd6d4cb, { airy: true })); }
    for (const u of [6.4, 15.6]) for (const v of [-9.4, -0.3]) rod(at(u, v), g - 0.4, at(u, v), g + 5.4, 0.12, 0x9da2a6);

    // ---- the office: two white storeys, windows either side of the great flag, air plant and a lit board on the roof
    prism(HALL, g - 1, g + 7.6, flat(WHITE, 0xdbdad3));
    for (let i = 0; i < 4; i++) { const a = HALL[i], b = HALL[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; box((a[0] + b[0]) / 2 - u[1] * 0.15, (a[1] + b[1]) / 2 + u[0] * 0.15, u, l, 0.3, g + 7.6, g + 8.05, flat(WHITE, 0xf8f7f2)); }
    for (const [u, v, q] of [[20.08, -16.9, W], [20.08, -11.3, W]] as [number, number, P][]) box(...at(u, v), q, 1.9, 0.12, g + 4.6, g + 6, flat(0x2f4154, 0x2f4154, { airy: true, neon: 0xffd48a }));
    // the flag hung upright over the front: the crescent opening downwards, the star under it, laid on in strips
    { const q = at(20.12, -14.1), strip = (o: number, t: number, w: number, z0: number, z1: number, c: number) => box(q[0] + W[0] * t + L[0] * o, q[1] + W[1] * t + L[1] * o, W, w, 0.08, g + z0, g + z1, flat(c, c, { bright: true, airy: true }));
      strip(0, 0, 3.8, 1.5, 7.2, 0xd2202a);
      for (const [w, z] of [[1.1, 6.4], [1.8, 6], [2.2, 5.6], [2.4, 5.2], [2.4, 4.8]]) strip(0.1, 0, w, z, z + 0.4, 0xf6f6f4);
      for (const [w, z] of [[0.9, 5.6], [1.5, 5.2], [1.9, 4.8], [2.1, 4.4]]) strip(0.16, 0, w, z, z + 0.4, 0xd2202a);
      for (const [w, z] of [[0.35, 4], [1.1, 3.55], [0.65, 3.1], [1, 2.65]]) strip(0.18, 0, w, z, z + 0.42, 0xf6f6f4);
      strip(0.2, 0, 0.35, 2.65, 3.1, 0xd2202a); }
    glaze(s, g, HALL, 0.3, 1, 0, 2.3);
    for (let k = 0; k < 5; k++) box(...at(6.5 + k * 2.5, -16.5), L, 1.2, 1, g + 7.6, g + 8.5, flat(0xd2d3d0, 0x9aa0a4));
    box(...at(18.5, -11.5), W, 2.6, 0.3, g + 8.2, g + 9.2, flat(0x22262c, 0x22262c, { neon: 0xff5040 }));

    // ---- the washing gantry by the boulevard: a red portal with its brushes
    { const q: P = [-711, 3354.5]; for (const e of [-2.1, 2.1]) box(q[0] + W[0] * e, q[1] + W[1] * e, L, 1, 0.6, g - 0.5, g + 4, flat(RED)); box(q[0], q[1], W, 5.2, 1.1, g + 4, g + 4.8, flat(RED, 0xd8343a)); for (const e of [-1.3, 1.3]) turn(q[0] + W[0] * e, q[1] + W[1] * e, [[g + 0.3, 0.5], [g + 3.4, 0.5]], 0x2f6fae); }

    // ---- the price pylon with the emblem, its strings of red and white pennants, the pole and the flag
    { const q: P = [-699, 3358.5], z = heightAt(...q);
      box(...q, W, 2, 0.7, z - 0.4, z + 9.6, flat(WHITE, RED)); for (const e of [-1.05, 1.05]) box(q[0] + W[0] * e, q[1] + W[1] * e, W, 0.2, 0.8, z - 0.4, z + 9.6, flat(RED));
      for (let k = 0; k < 4; k++) box(q[0] + L[0] * 0.4, q[1] + L[1] * 0.4, W, 1.6, 0.1, z + 5.2 + k * 0.95, z + 5.9 + k * 0.95, flat([0xc8262c, 0xf0b23c, 0x2f8f6b, 0x2f5fa8][k], 0xc8262c, { bright: true, airy: true }));
      box(q[0] + L[0] * 0.4, q[1] + L[1] * 0.4, W, 1.7, 0.1, z + 1.6, z + 4.6, flat(RED, RED, { bright: true, neon: 0xff6a50, airy: true }));
      for (const [w, z0, z1] of [[1.5, 9.6, 10.2], [2.3, 10.2, 11.4], [1.5, 11.4, 12]] as [number, number, number][]) box(...q, W, w, 0.6, z + z0, z + z1, flat(RED));
      box(q[0] + L[0] * 0.4, q[1] + L[1] * 0.4, W, 1.2, 0.1, z + 10.4, z + 11.2, flat(WHITE, WHITE, { bright: true, airy: true }));
      for (const [x, y] of [[-707, 3352], [-702, 3362], [-693, 3360], [-690, 3366.5]] as P[]) { const low = heightAt(x, y) + 0.4; rod(q, z + 9.6, [x, y], low, 0.03, 0x8c9094); for (let k = 1; k < 10; k++) { const t = k / 10; box(q[0] + (x - q[0]) * t, q[1] + (y - q[1]) * t, L, 0.5, 0.08, z + 9.6 + (low - z - 9.6) * t - 0.55, z + 9.6 + (low - z - 9.6) * t, flat(k % 2 ? RED : 0xf6f6f4, k % 2 ? RED : 0xf6f6f4, { airy: true })); } }
    }
    { const q: P = [-716, 3348.5], z = heightAt(...q); rod(q, z, q, z + 9, 0.1, 0xd9dcdb); add({ k: "flag", x: q[0], y: q[1], t: z + 8.8, g: 1.2 }); }

    // ---- the washing shed and the two white sheds to the west, the charging posts
    for (const [i, p] of ([[[-743.7, 3336.9], [-751.7, 3351.2], [-756.9, 3348.3], [-748.9, 3334]], [[-761.4, 3370.9], [-771, 3365.1], [-766, 3356.8], [-756.4, 3362.6]], [[-761, 3371.3], [-757, 3364.7], [-751.2, 3368.2], [-755.2, 3374.8]]] as P[][]).entries()) {
      const q = ccw(p), z = heightAt(...q[0]), h = i ? 3 : 3.8;
      for (const c of q) rod(c, z - 0.4, c, z + h, 0.1, 0x6b7074);
      prism(q, z + h, z + h + 0.3, { wall: Wall.PLAIN, roof: Roof.METAL, wc: SHEET, rc: 0xe4e3dc, airy: true });
    }
    car(-750.5, 3343, [-0.49, 0.87], 7711, 0xb8323c); car(-764, 3364, W, 7712, 0x2f5fa8);
    for (const [x, y] of [[-752, 3372], [-749, 3374]] as P[]) box(x, y, W, 0.5, 0.4, g - 0.4, g + 1.6, flat(0xf2f4f5, 0x2f8f6b));

    // ---- at the back: the white office cabin, the hire desk, the red-roofed booth by the corner, two lorries
    { const p = ccw([[-720, 3401.2], [-709.1, 3408.3], [-706.9, 3405], [-717.8, 3397.9]]), z = heightAt(...p[0]); prism(p, z - 0.8, z + 2.9, flat(0x2f5a4a)); prism(p, z + 2.9, z + 3.15, flat(0xe9e8e2, 0xf4f3ee)); }
    tree([-702.5, 3408.5], 4, "leaf", 7725);
    { const q: P = [-723, 3391.5], z = heightAt(...q); box(...q, W, 5.2, 4.6, z - 0.5, z + 2.8, flat(0xd8d6ce, 0xc4c2ba)); }
    for (const [x, y, wc, rc] of [[-685.6, 3406.4, 0xd98a6a, 0x9c9c98], [-688, 3409.8, 0x50545a, 0x6a6e74]] as [number, number, number, number][]) { const z = heightAt(x, y); box(x, y, W, 6, 2.9, z - 0.4, z + 2.6, flat(wc, rc)); }
    for (const [x, y, c] of [[-697.5, 3397.5, RED], [-701.5, 3403, 0xe9eaec]] as [number, number, number][]) { const z = heightAt(x, y), a = (d: number): P => [x + W[0] * d, y + W[1] * d]; box(...a(-6.6), W, 2.6, 2.5, z + 0.5, z + 3.4, flat(c)); box(...a(-7.9), W, 0.1, 2.2, z + 1.9, z + 2.9, flat(DARK)); box(...a(1.4), W, 11.6, 2.55, z + 1.2, z + 3.9, flat(0xf0efe9, 0xe2e1da)); for (const d of [-6.6, -5.2, 3.4, 5, 6.4]) for (const e of [-1.05, 1.05]) box(x + W[0] * d - W[1] * e, y + W[1] * d + W[0] * e, W, 1.1, 0.4, z - 0.2, z + 1, flat(0x1f2226)); }
    coach(-681, 3392, L, 7, 7720);
    for (const [u, v] of [[4.5, 6], [10, 9.6], [19, 3], [27, 6]]) person(...at(u, v), 7730 + u);
    for (const [x, y] of [[-712, 3348.8], [-708.5, 3351.3], [-691.5, 3363.5], [-684, 3368.8], [-677, 3373.8], [-671, 3378]] as P[]) bush(x, y, 0.6, 7740 + x);
  },
};
