// North-west of the town hall, on Yeşilırmak Caddesi: a Petrol Ofisi station, its square white canopy edged in red on red columns,
// the price pylon by the road, the white two-storey station house and the washing sheds behind; and the coach-body workshop with it,
// Güleryüz Cobra's big white gable-roofed hall and yard full of buses, behind a blue fence with teal posts along 2213 Sokak.
// Measured on OpenStreetMap, satellite pictures of 2026 and Street View of March and September 2024.
import { ccw } from "../craft.ts";
import { CP, type P, PPM } from "../geo.ts";
import { walk } from "../grid.ts";
import type { Resort } from "../kundu/resort.ts";
import { C, type Prism, Roof, Wall } from "../shapes.ts";
import { wide } from "../signs.ts";
import { glaze } from "./kuzey-glaze.ts";

/** The canopy's western corner, along it to the north-east and to the south-south-east. */
const O: P = [-936.9, 3598.5], A: P = [0.855, 0.518], B: P = [0.537, -0.843];
const at = (a: number, b: number): P => [O[0] + A[0] * a + B[0] * b, O[1] + A[1] * a + B[1] * b];
const R = (a0: number, a1: number, b0: number, b1: number): P[] => ccw([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)]);

const ZONE = ccw([[-958, 3610], [-933.5, 3564], [-928, 3555], [-906, 3570], [-884, 3576], [-865, 3580], [-861, 3600], [-850, 3612], [-849.5, 3630], [-861, 3645], [-870, 3650], [-886, 3654.5], [-897, 3650], [-924, 3633], [-951, 3619]]);
const HOUSE: P[] = ccw([[-896.6, 3596.6], [-902, 3593.3], [-905.2, 3598.3], [-910.5, 3594.9], [-915.9, 3603.5], [-910.6, 3606.9], [-913.8, 3611.9], [-908.4, 3615.3]]);
const HALL: P[] = ccw([[-883.8, 3627.9], [-872.5, 3613.5], [-851, 3629.7], [-861.5, 3643.5]]);
const WHITE = 0xefeee9, RED = 0xc9232c, BLUE = 0x2e9bd0, DARK = 0x3a3f45, TEAL = 0x6aa3a6;
/** The buses in the yard: where, along which way, how long. */
const BUSES: [number, number, P, number][] = [
  [-914, 3625, A, 11], [-911.7, 3621.8, A, 11], [-903.9, 3641.8, A, 11], [-902.2, 3638.7, A, 11], [-891.8, 3647.4, A, 10], [-890.3, 3644.6, A, 10],
  [-885.6, 3636, B, 10], [-882.4, 3637.6, B, 10], [-877, 3643.6, B, 9], [-873.6, 3645, B, 9], [-886.6, 3594.8, A, 11], [-877.8, 3602, B, 11],
];

export const poYesilirmak: Resort = {
  name: "Petrol Ofisi ve Guleryuz Cobra", zone: ZONE,

  ground({ paint, way }) {
    paint(ZONE, C.ASPHALT);
    paint(R(-6, 23, -5, 27), C.CONCRETE);
    for (const b of [5, 11, 17]) for (const a of [5, 12]) way([at(a - 3, b - 1.6), at(a + 3, b - 1.6)], 0.2, C.LINE);
  },

  shapes(s) {
    const { add, box, prism, rod, turn, rail, car, coach, heightAt, person, tree, lamp } = s, g = heightAt(...at(9, 11));
    const flat = (wc: number, rc = wc, o: Partial<Prism> = {}): Partial<Prism> => ({ wall: Wall.PLAIN, roof: Roof.PLAIN, wc, rc, ...o });
    /** White letters along the side from p to q, centred `t` metres on, on a board of the colour `ground`. */
    const board = (p: P, q: P, t: number, z: number, text: string, ground: number, ink = 0xf8f8f8, size = 0.6) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u: P = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], cell = size / PPM / u[0], rise = size / PPM / CP, w = wide(text) * cell + 0.8; box(p[0] + u[0] * t + u[1] * 0.3, p[1] + u[1] * t - u[0] * 0.3, u, w, 0.14, g + z, g + z + 6.2 * rise, flat(ground, ground, { bright: true, neon: ground === RED ? 0xff6a50 : undefined, sign: { text, colours: [ink], cell, rise, left: 0.4, up: 0.6 * rise } })); };
    /** The dog's head of the company, white on red, on a face turned along u. */
    const emblem = (q: P, u: P, z: number) => { for (const [t, w, z0, z1] of [[0, 1.5, 0.3, 0.65], [-0.35, 0.9, 0.65, 1], [0.55, 1, 0.55, 0.85], [-0.55, 0.3, 1, 1.35], [-0.15, 0.3, 1, 1.25], [0.15, 0.5, 0, 0.3]]) box(q[0] + u[0] * t + u[1] * 0.14, q[1] + u[1] * t - u[0] * 0.14, u, w, 0.08, g + z + z0, g + z + z1, flat(0xf8f8f8, 0xf8f8f8, { bright: true, airy: true })); };

    // ---- the canopy: red and white piers with the name's colour, one blue for gas, the white roof, red fascia with its white wave
    for (const a of [4.5, 13]) for (const b of [4, 11, 18]) { const gas = a > 10 && b === 11; box(...at(a, b), B, 1.1, 0.8, g - 0.5, g + 5.2, flat(gas ? BLUE : RED)); box(...at(a, b), B, 1.14, 0.84, g - 0.5, g + 1.3, flat(WHITE)); emblem(at(a - 0.42, b), B, 2.6); box(...at(a, b + 1.6), B, 0.8, 0.5, g, g + 1.7, flat(WHITE, gas ? BLUE : RED)); box(...at(a, b - 1.6), B, 0.8, 0.5, g, g + 1.7, flat(WHITE, gas ? BLUE : RED)); }
    prism(R(0, 17.9, 0, 22), g + 5.2, g + 6.4, flat(WHITE, 0xf1f0ea, { airy: true }));
    for (const b of [4, 18]) box(...at(8.9, b), A, 17.4, 0.14, g + 6.4, g + 6.5, flat(0xc9c7bd));
    box(...at(-0.08, 11), B, 22.1, 0.16, g + 5.25, g + 6.45, flat(RED, RED, { airy: true, neon: 0xff6a50 }));
    box(...at(8.95, 22.08), A, 18, 0.16, g + 5.25, g + 6.45, flat(RED, RED, { airy: true, neon: 0xff6a50 }));
    for (let k = 0; k < 9; k++) box(...at(-0.18, 12.5 + k * 0.9), B, 0.92, 0.08, g + 6.45 - 0.16 * (k + 1), g + 6.45, flat(0xf6f6f4, 0xf6f6f4, { airy: true, bright: true }));
    board(at(0, 0), at(0, 22), 6, 5.3, "PETROL OFISI", RED);
    board(at(0, 22), at(17.9, 22), 8, 5.3, "PETROL OFISI", RED);
    for (const [a, b, c] of [[2, 6, 0x2b2f35], [10.5, 14, 0xe9eaec], [15.5, 7, 0x9a3a34]] as [number, number, number][]) car(...at(a, b), B, 8000 + a, c);
    for (const b of [1, 8, 15, 21]) lamp(at(-2, b), 4.8); for (const a of [4, 11, 16]) lamp(at(a, 23.5), 4.8);

    // ---- the pylon by the road with its boards of prices
    { const q: P = [-937, 3577.5], z = heightAt(...q);
      box(...q, A, 2.3, 0.6, z - 0.4, z + 8.6, flat(RED)); emblem(q, A, z - g + 6.8); 
      for (let k = 0; k < 4; k++) { box(q[0] + A[1] * 0.34, q[1] - A[0] * 0.34, A, 1.9, 0.08, z + 2.4 + k * 0.95, z + 3.15 + k * 0.95, flat(0xf6f6f4, 0xf6f6f4, { bright: true, airy: true })); box(q[0] + A[0] * 0.3 + A[1] * 0.4, q[1] + A[1] * 0.3 - A[0] * 0.4, A, 1, 0.06, z + 2.55 + k * 0.95, z + 3 + k * 0.95, flat(0x22262c, 0x22262c, { airy: true })); }
      box(...q, A, 2.6, 0.7, z + 8.6, z + 9, flat(WHITE)); box(...q, A, 2.6, 0.7, z + 9, z + 9.9, flat(RED, RED, { neon: 0xff6a50 })); }

    // ---- the station house: two white storeys with a red band over the shop, the plant on its roof, the sheet lean-to to the canopy
    prism(HOUSE, g - 1, g + 7.4, flat(WHITE, 0xd8d5cb));
    glaze(s, g, HOUSE, 0.2, 1, 0, 2.6); glaze(s, g, HOUSE, 4.6, 1, 0, 1.5);
    for (let i = 0; i < HOUSE.length; i++) { const a = HOUSE[i], b = HOUSE[(i + 1) % HOUSE.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      box((a[0] + b[0]) / 2 - u[1] * 0.15, (a[1] + b[1]) / 2 + u[0] * 0.15, u, l, 0.3, g + 7.4, g + 7.9, flat(WHITE, 0xf8f7f2));
      if (u[0] > 0.05) box((a[0] + b[0]) / 2 + u[1] * 0.16, (a[1] + b[1]) / 2 - u[0] * 0.16, u, l, 0.3, g + 3, g + 3.9, flat(RED, RED, { neon: 0xff6a50 })); }
    for (const [x, y] of [[-908, 3607], [-906, 3603], [-903, 3598]]) box(x, y, A, 1.8, 1.4, g + 7.4, g + 8.5, flat(0xcfcec8, 0x9aa0a4));
    prism(ccw([[-918.5, 3602], [-913.5, 3605.2], [-907.5, 3595.8], [-912.5, 3592.6]]), g + 4.4, g + 4.65, { wall: Wall.PLAIN, wc: 0x9a9d9f, rc: 0xc4c5c2, roof: Roof.METAL, airy: true });
    { const p = R(19.5, 25, 21, 31); for (const q of p) rod(q, g - 0.4, q, g + 3, 0.09, 0x6b7074); prism(p, g + 3, g + 3.2, flat(0xe8e7e1, 0xf0efe9, { airy: true })); }

    // ---- the washing sheds: one open by the side street with a red fascia, the oiling house behind with its stained flat roof
    { const p = ccw([[-949.6, 3604.8], [-938.5, 3611.3], [-941.2, 3615.9], [-952.3, 3609.4]]), z = heightAt(...p[0]); for (const q of p) rod(q, z - 0.4, q, z + 3, 0.1, 0x8a9096); prism(p, z + 3, z + 3.6, flat(RED, 0xc9c8c2, { airy: true })); box(-946.4, 3613.4, A, 11, 0.3, z - 0.4, z + 3, flat(0xd8d9d6)); board([-949.6, 3604.8], [-938.5, 3611.3], 6.4, 3, "OTO YIKAMA", DARK, 0xf8f8f8, 0.45); }
    { const p = ccw([[-902.9, 3611.9], [-888.8, 3620.6], [-880.8, 3608.4], [-895.3, 3600.4]]), z = heightAt(...p[0]);
      prism(p, z - 0.8, z + 4.8, flat(0xd9d5ca, 0xaaa69a)); glaze(s, z, p, 0.3, 1, 0, 2.8, [0x262d36, 0x313b46, 0x3c4754], 3.6);
      box(-889, 3607.5, A, 3, 2, z + 4.8, z + 5.4, flat(0xc9c6bc)); turn(-891, 3614.5, [[z + 4.8, 1.3], [z + 5, 1.3]], 0x8c887c); }

    // ---- the coach works: the great gabled hall with its doors and name, the grey annex beside it
    { const z = heightAt(...HALL[0]);
      prism(HALL, z - 1, z + 6.6, flat(0xe6e5df, 0xe6e5df));
      // two slopes of ribbed sheet from a ridge down the hall's length; `side` points down the south-eastern one
      const [nw, sw, se, ne] = [[-883.8, 3627.9], [-872.5, 3613.5], [-851, 3629.7], [-861.5, 3643.5]] as P[];
      const west: P = [(nw[0] + sw[0]) / 2, (nw[1] + sw[1]) / 2], east: P = [(se[0] + ne[0]) / 2, (se[1] + ne[1]) / 2], side: P = [0.6, -0.8], fall = 2.4 / 9.15;
      for (const [half, k] of [[[west, sw, se, east], 1], [[nw, west, east, ne], -1]] as [P[], number][]) {
        const a = -k * fall * side[0], b = -k * fall * side[1];
        prism(ccw(half), z + 6.6, z + 9, { wall: Wall.PLAIN, roof: Roof.SEAM, plane: [a, b, z + 9 - a * west[0] - b * west[1]], wc: 0xdddcd5, rc: k > 0 ? 0xe9e8e2 : 0xd4d3cd });
      }
      rod(west, z + 9.05, east, z + 9.05, 0.2, 0xaaa9a2);
      const d = Math.hypot(sw[0] - nw[0], sw[1] - nw[1]), v: P = [(sw[0] - nw[0]) / d, (sw[1] - nw[1]) / d];
      for (const [k, t] of [0.2, 0.48, 0.76].entries()) box(nw[0] + v[0] * d * t + v[1] * 0.12, nw[1] + v[1] * d * t - v[0] * 0.12, v, 3.8, 0.14, z, z + 4.4, flat(0x3d4650, 0x3d4650, { airy: true, neon: k === 1 ? 0xd9b878 : undefined }));
      board(nw, sw, 9, 4.8, "GULERYUZ COBRA", 0xf4f4f0, 0x2c4a8a, 0.55); }
    { const p = ccw([[-877.1, 3610.1], [-867.5, 3597.2], [-862.9, 3600.4], [-872.5, 3613.5]]), z = heightAt(...p[0]); prism(p, z - 0.8, z + 4, flat(0xd6d4cc, 0x9aa0a6)); glaze(s, z, p, 1, 1, 0, 1.5); }

    // ---- the buses, white with a red line along their roofs, two cars, the lamp posts of the yard
    for (const [i, [x, y, u, long]] of BUSES.entries()) { const z = heightAt(x, y); coach(x, y, u, long, 0xf4f4f1); for (const d of [-0.85, 0.85]) box(x - u[1] * d, y + u[0] * d, u, long - 1.4, 0.3, z + 3.4, z + 3.48, flat(i % 4 === 3 ? BLUE : RED, i % 4 === 3 ? BLUE : RED)); }
    car(-883.4, 3621.8, B, 8010, 0xf2f2f4); car(-946.5, 3593, B, 8011, 0x8c939b); car(-944, 3588.5, B, 8012, 0xf4f4f4);
    for (const q of [[-920, 3618], [-893, 3632]] as P[]) lamp(q, 6);
    for (const [a, b] of [[2.5, 10], [14, 17], [20, 4]]) person(...at(a, b), 8020 + a);

    // ---- the blue fence with teal posts along the side street, and the trees at the station's southern corner
    const fence: P[] = [[-951.5, 3618.6], [-924, 3632.6], [-897, 3649.6], [-886, 3654]];
    for (let i = 0; i + 1 < fence.length; i++) walk([fence[i], fence[i + 1]], 2.8, 1.4, (x, y, dx, dy) => { const z = heightAt(x, y); box(x, y, [dx, dy], 2.86, 0.3, z - 0.8, z + 0.6, flat(0xb9bcbe, 0xd5d7d6)); box(x + dx * 1.4, y + dy * 1.4, [dx, dy], 0.45, 0.45, z - 0.8, z + 2.3, flat(TEAL, 0xdfe7e4)); });
    rail(fence, 0x3f78a0, 0.06);
    { const q: P = [-931, 3567], z = heightAt(...q); rod(q, z, q, z + 6, 0.1, 0xc9ced0); add({ k: "flag", x: q[0], y: q[1], t: z + 5.8, g: 1 }); }
    for (const [x, y, r] of [[-906, 3576, 3], [-898, 3580, 3.6], [-891, 3583, 3.2], [-884, 3582, 2.6], [-913, 3571.5, 2.4], [-871, 3589, 2.6], [-868, 3584, 2.4]]) tree([x, y], r, r > 3 ? "pine" : "leaf", 8030 + Math.round(x));
  },
};
